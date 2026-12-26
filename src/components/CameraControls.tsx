import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ROOM_BOUNDS } from '../types/scene';

export interface ZoomCommand {
  dir: -1 | 1; // -1 = zoom in, +1 = zoom out
  seq: number;
}

interface CameraControlsProps {
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  desiredFov: number;
  transitionTrigger: number;
  cutawayCeiling: boolean;
  zoomCommand: ZoomCommand | null;
}

function getResponsiveFov(baseFov: number, width: number, height: number): number {
  const aspect = width / Math.max(1, height);
  if (aspect >= 1.15) return baseFov;
  // Expand vertical FOV cleanly on portrait phones so full room width stays visible
  const baseRad = THREE.MathUtils.degToRad(baseFov);
  const adaptedRad = 2 * Math.atan(Math.tan(baseRad / 2) * (1.15 / Math.max(aspect, 0.45)));
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(adaptedRad), baseFov, 74);
}

export function CameraControls({
  desiredPosition,
  desiredTarget,
  desiredFov,
  transitionTrigger,
  cutawayCeiling,
  zoomCommand,
}: CameraControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const initializedRef = useRef(false);
  const size = useThree((s) => s.size);

  const responsiveFov = getResponsiveFov(desiredFov, size.width, size.height);

  const animatingRef = useRef(false);
  const goalPosRef = useRef(new THREE.Vector3(...desiredPosition));
  const goalTargetRef = useRef(new THREE.Vector3(...desiredTarget));
  const goalFovRef = useRef(responsiveFov);
  const lastZoomSeqRef = useRef(0);

  useEffect(() => {
    goalFovRef.current = responsiveFov;
  }, [responsiveFov]);

  useEffect(() => {
    goalPosRef.current.set(...desiredPosition);
    goalTargetRef.current.set(...desiredTarget);
    if (initializedRef.current) {
      animatingRef.current = true;
    }
  }, [desiredPosition, desiredTarget, transitionTrigger]);

  // Smooth one-shot zoom step for mobile + / - buttons
  useEffect(() => {
    if (!zoomCommand || zoomCommand.seq === lastZoomSeqRef.current) return;
    lastZoomSeqRef.current = zoomCommand.seq;
    const controls = controlsRef.current;
    if (!controls) return;

    const currentPos = animatingRef.current ? goalPosRef.current.clone() : controls.object.position.clone();
    const currentTgt = animatingRef.current ? goalTargetRef.current.clone() : controls.target.clone();
    const offset = currentPos.clone().sub(currentTgt);
    const dist = offset.length();
    const scale = zoomCommand.dir < 0 ? 0.8 : 1.25;
    const minDist = 0.65;
    const maxDist = cutawayCeiling ? 11.0 : 7.4;
    const nextDist = THREE.MathUtils.clamp(dist * scale, minDist, maxDist);

    offset.normalize().multiplyScalar(nextDist);
    goalPosRef.current.copy(currentTgt).add(offset);
    goalTargetRef.current.copy(currentTgt);
    animatingRef.current = true;
  }, [cutawayCeiling, zoomCommand]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = state.camera;

    if (!initializedRef.current) {
      cam.position.set(...desiredPosition);
      if (cam instanceof THREE.PerspectiveCamera) {
        cam.fov = responsiveFov;
        cam.updateProjectionMatrix();
      }
      controls.target.set(...desiredTarget);
      controls.update();
      initializedRef.current = true;
      animatingRef.current = false;
      return;
    }

    const dt = Math.min(delta, 0.05);

    if (animatingRef.current) {
      const speed = 5.5;
      cam.position.x = THREE.MathUtils.damp(cam.position.x, goalPosRef.current.x, speed, dt);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, goalPosRef.current.y, speed, dt);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, goalPosRef.current.z, speed, dt);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTargetRef.current.x, speed, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTargetRef.current.y, speed, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTargetRef.current.z, speed, dt);

      if (cam instanceof THREE.PerspectiveCamera && Math.abs(cam.fov - goalFovRef.current) > 0.05) {
        cam.fov = THREE.MathUtils.damp(cam.fov, goalFovRef.current, speed, dt);
        cam.updateProjectionMatrix();
      }

      const posDist = cam.position.distanceTo(goalPosRef.current);
      const tgtDist = controls.target.distanceTo(goalTargetRef.current);
      if (posDist < 0.01 && tgtDist < 0.01) {
        cam.position.copy(goalPosRef.current);
        controls.target.copy(goalTargetRef.current);
        if (cam instanceof THREE.PerspectiveCamera) {
          cam.fov = goalFovRef.current;
          cam.updateProjectionMatrix();
        }
        animatingRef.current = false;
      }
    } else if (cam instanceof THREE.PerspectiveCamera && Math.abs(cam.fov - goalFovRef.current) > 0.1) {
      // Smoothly adapt FOV on phone rotation / window resize
      cam.fov = THREE.MathUtils.damp(cam.fov, goalFovRef.current, 6, dt);
      cam.updateProjectionMatrix();
    }

    // Prevent user from accidentally moving camera through walls or below floor
    if (cutawayCeiling) {
      cam.position.x = THREE.MathUtils.clamp(cam.position.x, -5.5, 5.5);
      cam.position.y = THREE.MathUtils.clamp(cam.position.y, 1.8, 10.5);
      cam.position.z = THREE.MathUtils.clamp(cam.position.z, -5.5, 6.8);
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -1.9, 1.9);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.0, 2.2);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -2.6, 4.3);
    } else {
      const margin = 0.22;
      cam.position.x = THREE.MathUtils.clamp(
        cam.position.x,
        -ROOM_BOUNDS.halfWidth + margin,
        ROOM_BOUNDS.halfWidth - margin
      );
      cam.position.y = THREE.MathUtils.clamp(
        cam.position.y,
        0.32,
        ROOM_BOUNDS.soffitHeight - 0.06
      );
      cam.position.z = THREE.MathUtils.clamp(
        cam.position.z,
        ROOM_BOUNDS.backZ + margin + 0.05,
        ROOM_BOUNDS.frontZ - margin
      );

      controls.target.x = THREE.MathUtils.clamp(
        controls.target.x,
        -ROOM_BOUNDS.halfWidth + 0.05,
        ROOM_BOUNDS.halfWidth - 0.05
      );
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.12, ROOM_BOUNDS.height - 0.15);
      controls.target.z = THREE.MathUtils.clamp(
        controls.target.z,
        ROOM_BOUNDS.backZ + 0.05,
        ROOM_BOUNDS.frontZ - 0.2
      );
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enableRotate
      enableZoom
      enablePan
      rotateSpeed={0.76}
      zoomSpeed={0.95}
      panSpeed={0.85}
      minDistance={0.65}
      maxDistance={cutawayCeiling ? 11.0 : 7.4}
      maxPolarAngle={cutawayCeiling ? Math.PI * 0.45 : Math.PI * 0.88}
      minPolarAngle={0.05}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}
