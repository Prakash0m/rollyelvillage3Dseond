import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const RUG_ITEM: InspectableItemInfo = {
  id: 'area-rug',
  name: 'Textured Beige Wool & Viscose Area Rug',
  category: 'Soft Furnishings',
  dimensions: '2.60 m W × 2.42 m L · 1.5 cm plush pile',
  materials: ['High-Pile Mottled Beige Wool', 'Whipstitched Edge Binding'],
  description: 'Soft mottled oatmeal-beige textured area rug grounding the sofa and central coffee table.',
  focusPosition: [0.1, 1.55, 1.4],
  focusTarget: [-0.05, 0.02, -0.7],
};

function createBeveledRugGeometry(width: number, depth: number, thickness: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, thickness, depth, 24, 2, 24);
  const pos = geo.attributes.position;
  const hw = width / 2;
  const hd = depth / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    if (y > 0) {
      // Soft pillowed taper near border edges so rug sits organically on marble tiles
      const edgeX = Math.max(0, 1 - (hw - Math.abs(x)) / 0.04);
      const edgeZ = Math.max(0, 1 - (hd - Math.abs(z)) / 0.04);
      const edgeDrop = Math.max(edgeX, edgeZ) * (thickness * 0.48);
      // Subtle organic pile ripple
      const pileRipple = Math.sin(x * 13) * Math.cos(z * 11) * 0.0012;
      pos.setY(i, y - edgeDrop + pileRipple);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function Rug({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const rugGeo = useMemo(() => createBeveledRugGeometry(2.6, 2.42, 0.015), []);

  return (
    <group
      name="AreaRug"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(RUG_ITEM);
      }}
    >
      <mesh position={[-0.05, 0.0075, -0.71]} geometry={rugGeo} material={materials.rugFabric} receiveShadow castShadow />
    </group>
  );
}
