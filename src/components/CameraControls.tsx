import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ROOM_BOUNDS } from '../types/scene';

interface CameraControlsProps {
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  desiredFov: number;
  transitionTrigger: number;
  cutawayCeiling: boolean;
}

export function CameraControls({
  desiredPosition,
  desiredTarget,
  desiredFov,
  transitionTrigger,
  cutawayCeiling,
}: CameraControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const initializedRef = useRef(false);

  const animatingRef = useRef(false);
  const goalPosRef = useRef(new THREE.Vector3(...desiredPosition));
  const goalTargetRef = useRef(new THREE.Vector3(...desiredTarget));
  const goalFovRef = useRef(desiredFov);

  useEffect(() => {
    goalPosRef.current.set(...desiredPosition);
    goalTargetRef.current.set(...desiredTarget);
    goalFovRef.current = desiredFov;
    if (initializedRef.current) {
      animatingRef.current = true;
    }
  }, [desiredFov, desiredPosition, desiredTarget, transitionTrigger]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = state.camera;

    if (!initializedRef.current) {
      cam.position.set(...desiredPosition);
      if (cam instanceof THREE.PerspectiveCamera) {
        cam.fov = desiredFov;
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
      rotateSpeed={0.68}
      zoomSpeed={0.85}
      panSpeed={0.75}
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
