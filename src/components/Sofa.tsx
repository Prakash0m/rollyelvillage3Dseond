import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';
import { SofaCushions } from './SofaCushions';

const SOFA_ITEM: InspectableItemInfo = {
  id: 'l-shaped-sofa',
  name: 'L-Shaped Beige Sectional Sofa',
  category: 'Seating',
  dimensions: '2.98 m W × 3.20 m L × 0.88 m H',
  materials: ['Woven Oatmeal Beige Linen', 'Beige & Dark Espresso Accent Pillows', 'Dark Timber Feet'],
  description: 'Deep modular L-shaped sectional sofa with thick upholstered armrests, crowned seat cushions, piping seams, and six throw pillows.',
  focusPosition: [1.35, 1.22, 1.25],
  focusTarget: [-1.15, 0.62, -1.35],
};

function createCushionGeometry(
  width: number,
  height: number,
  depth: number,
  radius = 0.035,
  crown = 0.022
): THREE.BufferGeometry {
  const segW = 14;
  const segH = 8;
  const segD = 14;
  const geo = new THREE.BoxGeometry(width, height, depth, segW, segH, segD);
  const pos = geo.attributes.position;
  const hw = width / 2;
  const hh = height / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.4, hh * 0.45, hd * 0.4);

  const innerX = Math.max(0.001, hw - r);
  const innerY = Math.max(0.001, hh - r);
  const innerZ = Math.max(0.001, hd - r);

  const v = new THREE.Vector3();
  const clamped = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    clamped.set(
      THREE.MathUtils.clamp(v.x, -innerX, innerX),
      THREE.MathUtils.clamp(v.y, -innerY, innerY),
      THREE.MathUtils.clamp(v.z, -innerZ, innerZ)
    );
    const diff = v.clone().sub(clamped);
    if (diff.lengthSq() > 1e-6) {
      diff.normalize().multiplyScalar(r);
      v.copy(clamped).add(diff);
    }

    // Soft upholstery crown on top & front faces
    const nx = v.x / hw;
    const nz = v.z / hd;
    const ny = v.y / hh;
    const centerFalloff = Math.max(0, 1 - nx * nx * 0.72) * Math.max(0, 1 - nz * nz * 0.72);
    if (ny > 0) {
      v.y += crown * centerFalloff * ny;
    }
    // Subtle natural cushion puff on sides
    v.x *= 1 + 0.012 * (1 - ny * ny) * (1 - nz * nz);
    v.z *= 1 + 0.012 * (1 - ny * ny) * (1 - nx * nx);

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

function RoundedUpholsteryBlock({
  size,
  position,
  rotation = [0, 0, 0],
  radius = 0.03,
  crown = 0.015,
  material,
}: {
  size: [number, number, number];
  position: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  crown?: number;
  material: THREE.Material;
}) {
  const geometry = useMemo(
    () => createCushionGeometry(size[0], size[1], size[2], radius, crown),
    [crown, radius, size]
  );

  return (
    <mesh
      position={position}
      rotation={rotation}
      geometry={geometry}
      material={material}
      castShadow
      receiveShadow
    />
  );
}

export function Sofa({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);

  // Foot positions under left run & back run
  const feetPositions: [number, number, number][] = [
    [-2.04, 0.02, 0.34],
    [-1.2, 0.02, 0.34],
    [-2.04, 0.02, -0.88],
    [-1.2, 0.02, -0.88],
    [-2.04, 0.02, -1.82],
    [-2.04, 0.02, -2.7],
    [-1.12, 0.02, -1.86],
    [-0.25, 0.02, -1.86],
    [0.77, 0.02, -1.86],
    [0.77, 0.02, -2.7],
  ];

  return (
    <group
      name="LShapedSofa"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(SOFA_ITEM);
      }}
    >
      {/* Low dark timber feet */}
      {feetPositions.map((pos, i) => (
        <mesh key={`foot-${i}`} position={pos} material={materials.darkMetal} castShadow>
          <cylinderGeometry args={[0.028, 0.022, 0.04, 14]} />
        </mesh>
      ))}

      {/* Lower Upholstered Plinth Base Sections */}
      {/* Left Run Base (excluding front armrest) */}
      <RoundedUpholsteryBlock
        size={[1.02, 0.2, 1.0]}
        position={[-1.62, 0.14, -0.35]}
        radius={0.018}
        crown={0.004}
        material={materials.sofaFabric}
      />
      <RoundedUpholsteryBlock
        size={[1.02, 0.2, 0.94]}
        position={[-1.62, 0.14, -1.32]}
        radius={0.018}
        crown={0.004}
        material={materials.sofaFabric}
      />
      {/* Corner Base */}
      <RoundedUpholsteryBlock
        size={[1.02, 0.2, 1.0]}
        position={[-1.62, 0.14, -2.28]}
        radius={0.018}
        crown={0.004}
        material={materials.sofaFabric}
      />
      {/* Back Run Bases */}
      <RoundedUpholsteryBlock
        size={[0.86, 0.2, 1.0]}
        position={[-0.68, 0.14, -2.28]}
        radius={0.018}
        crown={0.004}
        material={materials.sofaFabric}
      />
      <RoundedUpholsteryBlock
        size={[0.86, 0.2, 1.0]}
        position={[0.18, 0.14, -2.28]}
        radius={0.018}
        crown={0.004}
        material={materials.sofaFabric}
      />

      {/* Thick Upholstered Armrests */}
      {/* Front-Left Armrest */}
      <RoundedUpholsteryBlock
        size={[1.02, 0.58, 0.27]}
        position={[-1.62, 0.33, 0.285]}
        radius={0.048}
        crown={0.016}
        material={materials.sofaFabric}
      />
      {/* Back-Right Armrest */}
      <RoundedUpholsteryBlock
        size={[0.24, 0.58, 1.0]}
        position={[0.73, 0.33, -2.28]}
        radius={0.048}
        crown={0.016}
        material={materials.sofaFabric}
      />

      {/* Upholstered Rear Backrest Frame */}
      {/* Left Wall Back Frame */}
      <RoundedUpholsteryBlock
        size={[0.19, 0.56, 2.93]}
        position={[-2.035, 0.5, -1.315]}
        radius={0.028}
        crown={0.006}
        material={materials.sofaFabric}
      />
      {/* Back Wall Back Frame */}
      <RoundedUpholsteryBlock
        size={[2.56, 0.56, 0.19]}
        position={[-0.66, 0.5, -2.685]}
        radius={0.028}
        crown={0.006}
        material={materials.sofaFabric}
      />

      {/* Plump Individual Seat Cushions */}
      {/* Left Front Seat Cushion */}
      <RoundedUpholsteryBlock
        size={[0.84, 0.19, 0.99]}
        position={[-1.53, 0.335, -0.345]}
        radius={0.036}
        crown={0.024}
        material={materials.sofaFabric}
      />
      {/* Left Mid Seat Cushion */}
      <RoundedUpholsteryBlock
        size={[0.84, 0.19, 0.93]}
        position={[-1.53, 0.335, -1.31]}
        radius={0.036}
        crown={0.024}
        material={materials.sofaFabric}
      />
      {/* Corner Square Seat Cushion */}
      <RoundedUpholsteryBlock
        size={[0.84, 0.19, 0.84]}
        position={[-1.53, 0.335, -2.195]}
        radius={0.036}
        crown={0.024}
        material={materials.sofaFabric}
      />
      {/* Back-Middle Seat Cushion */}
      <RoundedUpholsteryBlock
        size={[0.855, 0.19, 0.84]}
        position={[-0.68, 0.335, -2.195]}
        radius={0.036}
        crown={0.024}
        material={materials.sofaFabric}
      />
      {/* Back-Right Seat Cushion */}
      <RoundedUpholsteryBlock
        size={[0.855, 0.19, 0.84]}
        position={[0.18, 0.335, -2.195]}
        radius={0.036}
        crown={0.024}
        material={materials.sofaFabric}
      />

      {/* Plush Backrest Cushions (slightly reclined for natural comfort) */}
      {/* Left Run Back Cushions */}
      <RoundedUpholsteryBlock
        size={[0.2, 0.46, 0.97]}
        position={[-1.83, 0.64, -0.34]}
        rotation={[0, 0, 0.14]}
        radius={0.045}
        crown={0.028}
        material={materials.sofaFabric}
      />
      <RoundedUpholsteryBlock
        size={[0.2, 0.46, 0.91]}
        position={[-1.83, 0.64, -1.3]}
        rotation={[0, 0, 0.14]}
        radius={0.045}
        crown={0.028}
        material={materials.sofaFabric}
      />
      <RoundedUpholsteryBlock
        size={[0.2, 0.46, 0.78]}
        position={[-1.83, 0.64, -2.16]}
        rotation={[0, 0, 0.14]}
        radius={0.045}
        crown={0.028}
        material={materials.sofaFabric}
      />

      {/* Back Run Back Cushions */}
      <RoundedUpholsteryBlock
        size={[0.76, 0.46, 0.2]}
        position={[-1.46, 0.64, -2.49]}
        rotation={[-0.14, 0, 0]}
        radius={0.045}
        crown={0.028}
        material={materials.sofaFabric}
      />
      <RoundedUpholsteryBlock
        size={[0.85, 0.46, 0.2]}
        position={[-0.68, 0.64, -2.49]}
        rotation={[-0.14, 0, 0]}
        radius={0.045}
        crown={0.028}
        material={materials.sofaFabric}
      />
      <RoundedUpholsteryBlock
        size={[0.85, 0.46, 0.2]}
        position={[0.18, 0.64, -2.49]}
        rotation={[-0.14, 0, 0]}
        radius={0.045}
        crown={0.028}
        material={materials.sofaFabric}
      />

      {/* Six Decorative Accent Cushions */}
      <SofaCushions />
    </group>
  );
}
