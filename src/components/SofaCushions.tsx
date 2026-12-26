import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';

function createThrowPillowGeometry(size = 0.45, thickness = 0.17): THREE.BufferGeometry {
  const seg = 22;
  const geo = new THREE.BoxGeometry(size, size, thickness, seg, seg, 6);
  const pos = geo.attributes.position;
  const half = size / 2;
  const halfT = thickness / 2;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / half; // -1..1
    const ny = y / half; // -1..1
    const nz = z / halfT; // -1..1

    // Plump dome puff in center, tapered neatly to stitched seam at outer rim
    const r2 = Math.min(1, nx * nx * 0.78 + ny * ny * 0.78);
    const dome = Math.pow(1 - r2, 0.65);

    // Subtle corner pinch ears typical of upholstered throw cushions
    const cornerFactor = Math.abs(nx * ny);
    x *= 1 + 0.06 * cornerFactor;
    y *= 1 + 0.06 * cornerFactor;

    // Taper z to sharp stitched seam around perimeter, plump in middle
    const edgePinch = 0.16 + 0.84 * dome;
    z = nz * halfT * edgePinch;

    // Slight gravity settle (wider slightly near bottom)
    if (ny < 0) {
      x *= 1 + 0.025 * Math.abs(ny);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

interface PillowSpec {
  position: [number, number, number];
  rotation: [number, number, number];
  variant: 'cream' | 'brown';
  scale?: number;
}

const PILLOWS: PillowSpec[] = [
  // 1. Front-left beige/cream pillow angled forward
  {
    position: [-1.54, 0.6, -0.44],
    rotation: [-0.1, 1.32, -0.32],
    variant: 'cream',
    scale: 1.0,
  },
  // 2. Front-left dark brown pillow tucked behind #1
  {
    position: [-1.62, 0.61, -0.74],
    rotation: [-0.08, 1.4, -0.26],
    variant: 'brown',
    scale: 0.98,
  },
  // 3. Corner beige pillow facing into the seating area
  {
    position: [-1.42, 0.6, -1.78],
    rotation: [-0.15, 0.72, -0.22],
    variant: 'cream',
    scale: 1.02,
  },
  // 4. Corner dark brown pillow tucked behind #3
  {
    position: [-1.48, 0.62, -2.26],
    rotation: [-0.26, 0.25, -0.05],
    variant: 'brown',
    scale: 0.98,
  },
  // 5. Back-middle cream pillow (behind/left of flower arrangement)
  {
    position: [-0.46, 0.61, -2.28],
    rotation: [-0.28, -0.06, 0.02],
    variant: 'cream',
    scale: 1.0,
  },
  // 6. Back-right dark brown pillow
  {
    position: [0.22, 0.61, -2.28],
    rotation: [-0.28, -0.08, -0.02],
    variant: 'brown',
    scale: 1.02,
  },
];

export function SofaCushions() {
  const materials = useMemo(() => getRoomMaterials(), []);
  const pillowGeo = useMemo(() => createThrowPillowGeometry(0.44, 0.175), []);

  return (
    <group name="SofaCushions">
      {PILLOWS.map((p, idx) => (
        <mesh
          key={`pillow-${idx}`}
          position={p.position}
          rotation={p.rotation}
          scale={p.scale ?? 1}
          geometry={pillowGeo}
          material={p.variant === 'cream' ? materials.creamCushion : materials.brownCushion}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
