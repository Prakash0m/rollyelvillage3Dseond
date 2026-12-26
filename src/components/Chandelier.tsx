import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const CHANDELIER_ITEM: InspectableItemInfo = {
  id: 'chandelier',
  name: 'Modern Dual-Ring LED Chandelier',
  category: 'Lighting',
  dimensions: 'Ø 96 cm outer ring · Ø 58 cm inner ring · 72 cm drop',
  materials: ['Brushed Champagne Gold Brass', 'Frosted Warm-White Acrylic Diffuser', 'Steel Suspension Wires'],
  description: 'Suspended two-tier circular modern chandelier with gold metal frames, thin suspension cables, and glowing LED rings.',
  focusPosition: [0.05, 1.85, 1.05],
  focusTarget: [0.0, 2.38, -0.65],
};

interface ChandelierProps extends SelectableMeshProps {
  lightsOn: boolean;
  cutawayCeiling?: boolean;
}

interface RingConfig {
  radius: number;
  radialThickness: number;
  height: number;
  y: number;
  canopyAttachRadius: number;
  wireAngleOffset: number;
}

function RingTier({
  config,
  lightsOn,
  goldMat,
  ledMat,
  wireMat,
  canopyY,
}: {
  config: RingConfig;
  lightsOn: boolean;
  goldMat: THREE.Material;
  ledMat: THREE.Material;
  wireMat: THREE.Material;
  canopyY: number;
}) {
  const { radius, radialThickness, height, y, canopyAttachRadius, wireAngleOffset } = config;
  const innerR = radius - radialThickness;
  const midR = radius - radialThickness * 0.5;

  // Compute 4 suspension cables connecting canopy bottom to top rim of ring
  const wires = useMemo(() => {
    return [0, 1, 2, 3].map((idx) => {
      const theta = wireAngleOffset + (idx * Math.PI) / 2;
      const start = new THREE.Vector3(
        Math.cos(theta) * canopyAttachRadius,
        canopyY,
        Math.sin(theta) * canopyAttachRadius
      );
      const end = new THREE.Vector3(
        Math.cos(theta) * midR,
        y + height / 2,
        Math.sin(theta) * midR
      );
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.clone().normalize()
      );
      return { len, mid, quat };
    });
  }, [canopyAttachRadius, canopyY, height, midR, wireAngleOffset, y]);

  // Create flat gold cap ring geometry (top & bottom lip)
  const capRingGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
      curveSegments: 72,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, [innerR, radius]);

  // Glowing acrylic outer-bottom diffuser collar
  const diffuserOuterGeo = useMemo(() => {
    return new THREE.CylinderGeometry(radius + 0.001, radius + 0.001, height - 0.014, 72, 1, true);
  }, [height, radius]);

  // Brushed gold inner wall
  const innerGoldGeo = useMemo(() => {
    return new THREE.CylinderGeometry(innerR, innerR, height - 0.004, 72, 1, true);
  }, [height, innerR]);

  const unlitAcrylic = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F2EDE4',
        roughness: 0.35,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    []
  );

  const activeDiffuserMat = lightsOn ? ledMat : unlitAcrylic;

  return (
    <group>
      {/* Suspension cables */}
      {wires.map((w, i) => (
        <mesh key={i} position={w.mid} quaternion={w.quat} material={wireMat}>
          <cylinderGeometry args={[0.0018, 0.0018, w.len, 8]} />
        </mesh>
      ))}

      {/* Ring assembly */}
      <group position={[0, y, 0]}>
        {/* Top brushed gold flange */}
        <mesh position={[0, height / 2, 0]} geometry={capRingGeo} material={goldMat} castShadow />

        {/* Bottom luminous LED diffuser ring */}
        <mesh position={[0, -height / 2 + 0.004, 0]} rotation={[Math.PI / 2, 0, 0]} material={activeDiffuserMat}>
          <ringGeometry args={[innerR + 0.004, radius - 0.003, 72]} />
        </mesh>

        {/* Bottom thin gold inner & outer rim */}
        <mesh position={[0, -height / 2 + 0.001, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <ringGeometry args={[innerR, innerR + 0.006, 72]} />
        </mesh>
        <mesh position={[0, -height / 2 + 0.001, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <ringGeometry args={[radius - 0.005, radius + 0.002, 72]} />
        </mesh>

        {/* Outer glowing LED band */}
        <mesh geometry={diffuserOuterGeo} material={activeDiffuserMat} />

        {/* Inner brushed gold band */}
        <mesh geometry={innerGoldGeo} material={goldMat} />
      </group>
    </group>
  );
}

export function Chandelier({ lightsOn, cutawayCeiling = false, onSelect }: ChandelierProps) {
  const materials = useMemo(() => getRoomMaterials(), []);

  if (cutawayCeiling) {
    return null;
  }

  const canopyY = 2.845;

  const upperRing: RingConfig = {
    radius: 0.48,
    radialThickness: 0.042,
    height: 0.046,
    y: 2.38,
    canopyAttachRadius: 0.12,
    wireAngleOffset: Math.PI / 4,
  };

  const lowerRing: RingConfig = {
    radius: 0.285,
    radialThickness: 0.036,
    height: 0.042,
    y: 2.18,
    canopyAttachRadius: 0.075,
    wireAngleOffset: 0.18,
  };

  return (
    <group
      name="Chandelier"
      position={[0, 0, -0.65]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(CHANDELIER_ITEM);
      }}
    >
      {/* Brushed Gold Ceiling Mount Canopy */}
      <mesh position={[0, 2.872, 0]} material={materials.brushedGold} castShadow>
        <cylinderGeometry args={[0.165, 0.16, 0.056, 48]} />
      </mesh>
      <mesh position={[0, 2.844, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedGold}>
        <circleGeometry args={[0.16, 48]} />
      </mesh>

      <RingTier
        config={upperRing}
        lightsOn={lightsOn}
        goldMat={materials.brushedGold}
        ledMat={materials.chandelierLedEmissive}
        wireMat={materials.brushedGold}
        canopyY={canopyY}
      />

      <RingTier
        config={lowerRing}
        lightsOn={lightsOn}
        goldMat={materials.brushedGold}
        ledMat={materials.chandelierLedEmissive}
        wireMat={materials.brushedGold}
        canopyY={canopyY}
      />
    </group>
  );
}
