import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';
import { SmallGoldFloralVase, SmallTabletopPlant, TrailingVinePlant } from './Plants';

const SHELVES_ITEM: InspectableItemInfo = {
  id: 'display-shelves',
  name: 'Illuminated Display Shelves & Decor',
  category: 'TV Wall',
  dimensions: '3 × (66 cm W × 26 cm D × 2.6 cm H)',
  materials: ['Off-White Matte Lacquer', 'Warm Recessed LED Strips', 'Brushed Gold Sculpture & Framed Art'],
  description: 'Three vertical illuminated display shelves featuring a cascading trailing vine, sculptural gold vase, framed print, and cabinet accents.',
  focusPosition: [0.05, 1.38, 0.48],
  focusTarget: [1.96, 1.32, 0.36],
};

function SculpturalGoldLoopVase({
  position,
  material,
}: {
  position: [number, number, number];
  material: THREE.Material;
}) {
  // Teardrop hollow sculptural loop matching middle shelf gold ornament
  const geo = useMemo(() => {
    const outer = new THREE.Shape();
    outer.moveTo(0, 0);
    outer.bezierCurveTo(0.085, 0.01, 0.095, 0.11, 0.055, 0.19);
    outer.bezierCurveTo(0.025, 0.25, 0.008, 0.285, 0, 0.3);
    outer.bezierCurveTo(-0.008, 0.285, -0.025, 0.25, -0.055, 0.19);
    outer.bezierCurveTo(-0.095, 0.11, -0.085, 0.01, 0, 0);

    const hole = new THREE.Path();
    hole.moveTo(0, 0.045);
    hole.bezierCurveTo(0.048, 0.052, 0.054, 0.115, 0.026, 0.178);
    hole.bezierCurveTo(0.01, 0.212, 0.004, 0.23, 0, 0.238);
    hole.bezierCurveTo(-0.004, 0.23, -0.01, 0.212, -0.026, 0.178);
    hole.bezierCurveTo(-0.054, 0.115, -0.048, 0.052, 0, 0.045);
    outer.holes.push(hole);

    const g = new THREE.ExtrudeGeometry(outer, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 32,
    });
    g.center();
    return g;
  }, []);

  return (
    <mesh
      position={[position[0], position[1] + 0.155, position[2]]}
      rotation={[0, -0.95, 0]}
      geometry={geo}
      material={material}
      castShadow
    />
  );
}

function SmallShelfPictureFrame({
  position,
  frameMat,
  matBoardMat,
  artTexture,
}: {
  position: [number, number, number];
  frameMat: THREE.Material;
  matBoardMat: THREE.Material;
  artTexture: THREE.Texture;
}) {
  const artMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: artTexture, roughness: 0.78 }),
    [artTexture]
  );

  const w = 0.175;
  const h = 0.22;
  const t = 0.016;

  return (
    <group position={[position[0], position[1] + h / 2, position[2]]} rotation={[0, -1.2, -0.14]}>
      {/* Frame body */}
      <mesh material={frameMat} castShadow>
        <boxGeometry args={[t, h, w]} />
      </mesh>
      {/* Cream Mat */}
      <mesh position={[-t / 2 - 0.001, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={matBoardMat}>
        <planeGeometry args={[w - 0.022, h - 0.022]} />
      </mesh>
      {/* Inner Art Print */}
      <mesh position={[-t / 2 - 0.002, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={artMat}>
        <planeGeometry args={[w - 0.052, h - 0.058]} />
      </mesh>
      {/* Rear Easel Prop */}
      <mesh position={[0.036, -0.025, 0]} rotation={[0, 0, 0.35]} material={frameMat}>
        <boxGeometry args={[0.008, 0.15, 0.03]} />
      </mesh>
    </group>
  );
}

interface DisplayShelvesProps extends SelectableMeshProps {
  lightsOn: boolean;
  showDecor: boolean;
}

export function DisplayShelves({ lightsOn, showDecor, onSelect }: DisplayShelvesProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const wallX = ROOM_BOUNDS.halfWidth;
  const shelfDepth = 0.26;
  const shelfWidth = 0.65;
  const shelfThick = 0.026;
  const centerZ = 0.37;
  const shelfHeights = [2.04, 1.5, 0.98];

  return (
    <group
      name="DisplayShelves"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(SHELVES_ITEM);
      }}
    >
      {/* Three Floating Illuminated Shelves */}
      {shelfHeights.map((y, idx) => (
        <group key={`shelf-${idx}`} position={[wallX - shelfDepth / 2 - 0.015, y, centerZ]}>
          {/* Shelf body */}
          <mesh material={materials.cabinetLacquer} castShadow receiveShadow>
            <boxGeometry args={[shelfDepth, shelfThick, shelfWidth]} />
          </mesh>
          {/* Warm LED Strip tucked under rear underside of each shelf */}
          <mesh
            position={[shelfDepth / 2 - 0.025, -shelfThick / 2 - 0.003, 0]}
            material={lightsOn ? materials.ledWarmEmissive : materials.darkMetal}
          >
            <boxGeometry args={[0.016, 0.006, shelfWidth - 0.03]} />
          </mesh>
        </group>
      ))}

      {showDecor && (
        <>
          {/* Top Shelf: Cascading Trailing Green Plant */}
          <TrailingVinePlant position={[wallX - 0.14, 2.04 + shelfThick / 2, 0.19]} />

          {/* Middle Shelf: Sculptural Gold Hollow Teardrop Vase */}
          <SculpturalGoldLoopVase
            position={[wallX - 0.14, 1.5 + shelfThick / 2, 0.37]}
            material={materials.brushedGold}
          />

          {/* Bottom Shelf: Tilted Small Framed Photograph */}
          <SmallShelfPictureFrame
            position={[wallX - 0.14, 0.98 + shelfThick / 2, 0.37]}
            frameMat={materials.darkMetal}
            matBoardMat={materials.ceramicWhite}
            artTexture={materials.botanicalArts[1]}
          />

          {/* Floating Cabinet Top Decorations (Y = 0.44m) */}
          {/* Far-left small golden sculptural ornament */}
          <group position={[wallX - 0.2, 0.44, -1.91]} rotation={[0, -0.6, 0]}>
            <mesh position={[0, 0.015, 0]} material={materials.brushedGold} castShadow>
              <cylinderGeometry args={[0.032, 0.038, 0.03, 18]} />
            </mesh>
            <mesh position={[0, 0.055, 0]} material={materials.brushedGold} castShadow>
              <torusKnotGeometry args={[0.026, 0.008, 48, 8]} />
            </mesh>
          </group>

          {/* Round Gold Vase with White Flowers on Cabinet under Shelves */}
          <SmallGoldFloralVase position={[wallX - 0.19, 0.44, 0.13]} />

          {/* Small White Potted Plant on Front-Right of Cabinet */}
          <SmallTabletopPlant position={[wallX - 0.18, 0.44, 0.51]} />
        </>
      )}
    </group>
  );
}
