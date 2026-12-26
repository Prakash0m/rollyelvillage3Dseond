import { useMemo } from 'react';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const SLATS_ITEM: InspectableItemInfo = {
  id: 'wooden-slats',
  name: 'Vertical Natural Oak Decorative Slats',
  category: 'TV Wall',
  dimensions: 'Floor-to-Soffit (2.72 m H) · 2.2 cm × 2.8 cm oak battens',
  materials: ['Natural Warm Oak Timber', 'Matte Dark Acoustic Backing'],
  description: 'Equally spaced vertical timber slats framing the back-right corner and shelving bay with warm wood veneer backing.',
  focusPosition: [-0.2, 1.45, 0.35],
  focusTarget: [2.1, 1.5, 0.38],
};

function SlatColumn({
  zStart,
  zEnd,
  yBottom,
  yTop,
  slatCount,
  wallX,
  woodMat,
  backingMat,
}: {
  zStart: number;
  zEnd: number;
  yBottom: number;
  yTop: number;
  slatCount: number;
  wallX: number;
  woodMat: THREE.Material;
  backingMat: THREE.Material;
}) {
  const width = zEnd - zStart;
  const height = yTop - yBottom;
  const centerY = (yBottom + yTop) / 2;
  const centerZ = (zStart + zEnd) / 2;
  const backingThick = 0.014;
  const slatDepth = 0.028;
  const slatWidth = 0.021;

  const slats = useMemo(() => {
    const arr: number[] = [];
    const usable = width - slatWidth;
    const step = slatCount > 1 ? usable / (slatCount - 1) : 0;
    for (let i = 0; i < slatCount; i++) {
      arr.push(zStart + slatWidth / 2 + i * step);
    }
    return arr;
  }, [slatCount, slatWidth, width, zStart]);

  return (
    <group>
      {/* Dark acoustic shadow backing panel */}
      <mesh position={[wallX - backingThick / 2, centerY, centerZ]} material={backingMat} receiveShadow>
        <boxGeometry args={[backingThick, height, width]} />
      </mesh>
      {/* Evenly spaced vertical wooden slats */}
      {slats.map((z, i) => (
        <mesh
          key={i}
          position={[wallX - backingThick - slatDepth / 2, centerY, z]}
          material={woodMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[slatDepth, height, slatWidth]} />
        </mesh>
      ))}
    </group>
  );
}

import * as THREE from 'three';

export function WoodenSlats({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const wallX = ROOM_BOUNDS.halfWidth;
  const soffitH = ROOM_BOUNDS.soffitHeight;

  return (
    <group
      name="WoodenSlats"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(SLATS_ITEM);
      }}
    >
      {/* Back-Right Corner Full-Height Slats (behind tall palm plant) */}
      <SlatColumn
        zStart={-2.8}
        zEnd={-2.42}
        yBottom={0}
        yTop={soffitH}
        slatCount={10}
        wallX={wallX}
        woodMat={materials.woodSlat}
        backingMat={materials.darkMetal}
      />

      {/* Shelf Bay Lower Slats (below floating cabinet) */}
      <SlatColumn
        zStart={0.04}
        zEnd={0.72}
        yBottom={0}
        yTop={0.14}
        slatCount={16}
        wallX={wallX}
        woodMat={materials.woodSlat}
        backingMat={materials.darkMetal}
      />

      {/* Shelf Bay Upper Slats (above top shelf to soffit) */}
      <SlatColumn
        zStart={0.04}
        zEnd={0.72}
        yBottom={2.04}
        yTop={soffitH}
        slatCount={16}
        wallX={wallX}
        woodMat={materials.woodSlat}
        backingMat={materials.darkMetal}
      />

      {/* Smooth Warm Oak Wood Backing inside Illuminated Display Shelf Alcove */}
      <mesh
        position={[wallX - 0.012, (0.44 + 2.04) / 2, 0.38]}
        material={materials.woodBack}
        receiveShadow
      >
        <boxGeometry args={[0.024, 2.04 - 0.44, 0.68]} />
      </mesh>

      {/* Slim vertical oak side frame border on front edge of shelf alcove */}
      <mesh
        position={[wallX - 0.024, (0.44 + 2.04) / 2, 0.71]}
        material={materials.woodSlat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.048, 2.04 - 0.44, 0.024]} />
      </mesh>
    </group>
  );
}
