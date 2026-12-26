import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const PAINTINGS_ITEM: InspectableItemInfo = {
  id: 'wall-paintings',
  name: 'Botanical Framed Triptych Artwork',
  category: 'Wall Decor',
  dimensions: '3 × (58 cm W × 90 cm H × 3.5 cm D) · 18 cm spacing',
  materials: ['Brushed Gold / Light Oak Frame', 'Textured Cotton Watercolor Canvas'],
  description: 'Three aligned portrait-format botanical leaf watercolor artworks in warm beige, ochre, and espresso tones.',
  focusPosition: [0.25, 1.5, -1.11],
  focusTarget: [-2.15, 1.6, -1.11],
};

function FramedPainting({
  position,
  artTexture,
  frameMat,
  matBoardMat,
}: {
  position: [number, number, number];
  artTexture: THREE.Texture;
  frameMat: THREE.Material;
  matBoardMat: THREE.Material;
}) {
  const width = 0.58;
  const height = 0.9;
  const depth = 0.036;
  const border = 0.022;

  const artMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: artTexture,
        roughness: 0.82,
        metalness: 0.0,
      }),
    [artTexture]
  );

  return (
    <group position={position}>
      {/* Backing board */}
      <mesh position={[0.008, 0, 0]} material={matBoardMat} castShadow>
        <boxGeometry args={[0.014, height - border * 0.5, width - border * 0.5]} />
      </mesh>

      {/* Canvas artwork plane facing +X into room */}
      <mesh position={[0.018, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={artMat} receiveShadow>
        <planeGeometry args={[width - border * 2.1, height - border * 2.1]} />
      </mesh>

      {/* Top frame rail */}
      <mesh position={[depth / 2, height / 2 - border / 2, 0]} material={frameMat} castShadow>
        <boxGeometry args={[depth, border, width]} />
      </mesh>
      {/* Bottom frame rail */}
      <mesh position={[depth / 2, -height / 2 + border / 2, 0]} material={frameMat} castShadow>
        <boxGeometry args={[depth, border, width]} />
      </mesh>
      {/* Left (back) frame rail */}
      <mesh position={[depth / 2, 0, -width / 2 + border / 2]} material={frameMat} castShadow>
        <boxGeometry args={[depth, height - border * 2, border]} />
      </mesh>
      {/* Right (front) frame rail */}
      <mesh position={[depth / 2, 0, width / 2 - border / 2]} material={frameMat} castShadow>
        <boxGeometry args={[depth, height - border * 2, border]} />
      </mesh>
    </group>
  );
}

export function WallPaintings({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const wallX = -ROOM_BOUNDS.halfWidth;
  const zPositions = [-0.35, -1.11, -1.87];

  return (
    <group
      name="WallPaintings"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(PAINTINGS_ITEM);
      }}
    >
      {zPositions.map((z, idx) => (
        <FramedPainting
          key={`painting-${idx}`}
          position={[wallX, 1.6, z]}
          artTexture={materials.botanicalArts[idx as 0 | 1 | 2]}
          frameMat={materials.brushedGold}
          matBoardMat={materials.ceramicWhite}
        />
      ))}
    </group>
  );
}
