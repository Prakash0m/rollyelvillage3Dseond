import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const CURTAINS_ITEM: InspectableItemInfo = {
  id: 'curtains',
  name: 'Dual-Layer Sheer & Taupe Drapes',
  category: 'Soft Furnishings',
  dimensions: '3.44 m Total Span × 2.71 m Height',
  materials: ['Translucent White Voile Sheer', 'Heavy Taupe Linen Drapery', 'Fabric Tiebacks'],
  description: 'Ceiling-mounted full-height curtains featuring pleated translucent white sheers framed by tied-back taupe drapes.',
  focusPosition: [0.15, 1.38, 1.2],
  focusTarget: [0.22, 1.35, -2.65],
};

function createPleatedSheerGeometry(
  width: number,
  height: number,
  pleatCount: number
): THREE.BufferGeometry {
  const segX = pleatCount * 6;
  const segY = 24;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const u = (x + width / 2) / width; // 0..1
    const yNorm = (pos.getY(i) + height / 2) / height; // 0 at bottom, 1 at top
    const pleat = Math.sin(u * pleatCount * Math.PI * 2);
    const secondary = Math.sin(u * pleatCount * Math.PI * 4 + 0.6) * 0.18;
    const zOffset = (pleat * 0.032 + secondary * 0.014) * (0.75 + 0.25 * (1 - yNorm));
    pos.setZ(i, zOffset);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTiedDrapeGeometry(
  width: number,
  height: number,
  side: 'left' | 'right'
): THREE.BufferGeometry {
  const segX = 72;
  const segY = 48;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  const tieHeightNorm = 0.35; // ~0.95m above floor on 2.71m drape

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x + width / 2) / width; // 0 (left edge) .. 1 (right edge)
    const v = (y + height / 2) / height; // 0 (bottom) .. 1 (top)

    // Smooth pinch envelope centered around tieback height
    const distToTie = Math.abs(v - tieHeightNorm);
    const pinch = Math.exp(-Math.pow(distToTie / 0.22, 2));

    // Outer edge stays near wall, inner edge pulls sharply outward toward wall at tieback
    const outerAnchor = side === 'left' ? -width * 0.38 : width * 0.38;
    const targetSpanScale = 1 - pinch * 0.56;
    const pulledX = outerAnchor + (x - outerAnchor) * targetSpanScale;

    // Slight graceful S-curve sweep away from window center
    const sweepDir = side === 'left' ? -1 : 1;
    const finalX = pulledX + sweepDir * pinch * 0.08;

    // Deep vertical tailoring pleats (8 major folds)
    const foldWave = Math.sin(u * 8.5 * Math.PI * 2);
    const foldDepth = 0.055 * (1 - pinch * 0.35) + 0.015;
    const zOffset = foldWave * foldDepth + pinch * 0.04;

    pos.setXYZ(i, finalX, y, zOffset);
  }

  geo.computeVertexNormals();
  return geo;
}

function TiebackStrap({
  x,
  y,
  z,
  width,
  side,
  material,
}: {
  x: number;
  y: number;
  z: number;
  width: number;
  side: 'left' | 'right';
  material: THREE.Material;
}) {
  const curve = useMemo(() => {
    const dir = side === 'left' ? 1 : -1;
    const halfW = width * 0.25;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(x - dir * halfW * 1.15, y + 0.04, z - 0.04),
      new THREE.Vector3(x - dir * halfW * 0.3, y - 0.02, z + 0.115),
      new THREE.Vector3(x + dir * halfW * 0.65, y - 0.03, z + 0.105),
      new THREE.Vector3(x + dir * halfW * 0.9, y + 0.02, z - 0.03),
    ]);
  }, [side, width, x, y, z]);

  return (
    <mesh material={material} castShadow>
      <tubeGeometry args={[curve, 24, 0.016, 10, false]} />
    </mesh>
  );
}

export function Curtains({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);

  const curtainHeight = ROOM_BOUNDS.soffitHeight - 0.01;
  const centerY = curtainHeight / 2 + 0.005;

  const sheerWidth = 2.42;
  const sheerCenterX = 0.225;
  const sheerZ = ROOM_BOUNDS.backZ + 0.075;

  const drapeWidth = 0.74;
  const drapeZ = ROOM_BOUNDS.backZ + 0.165;
  const leftDrapeX = -1.11;
  const rightDrapeX = 1.6;

  const sheerGeo = useMemo(() => createPleatedSheerGeometry(sheerWidth, curtainHeight, 36), [curtainHeight]);
  const leftDrapeGeo = useMemo(() => createTiedDrapeGeometry(drapeWidth, curtainHeight, 'left'), [curtainHeight]);
  const rightDrapeGeo = useMemo(() => createTiedDrapeGeometry(drapeWidth, curtainHeight, 'right'), [curtainHeight]);

  return (
    <group
      name="Curtains"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(CURTAINS_ITEM);
      }}
    >
      {/* Slim Ceiling Track Rails */}
      <mesh position={[0.24, ROOM_BOUNDS.soffitHeight - 0.01, sheerZ]} material={materials.ceramicWhite}>
        <boxGeometry args={[3.45, 0.018, 0.022]} />
      </mesh>
      <mesh position={[0.24, ROOM_BOUNDS.soffitHeight - 0.01, drapeZ]} material={materials.ceramicWhite}>
        <boxGeometry args={[3.48, 0.018, 0.022]} />
      </mesh>

      {/* Sheer White Voile Curtain (full window width) */}
      <mesh
        position={[sheerCenterX, centerY, sheerZ]}
        geometry={sheerGeo}
        material={materials.sheerCurtain}
      />

      {/* Left Taupe/Brown Side Curtain */}
      <mesh
        position={[leftDrapeX, centerY, drapeZ]}
        geometry={leftDrapeGeo}
        material={materials.taupeCurtain}
        castShadow
        receiveShadow
      />
      <TiebackStrap
        x={leftDrapeX - 0.18}
        y={0.94}
        z={drapeZ}
        width={drapeWidth}
        side="left"
        material={materials.taupeCurtain}
      />

      {/* Right Taupe/Brown Side Curtain */}
      <mesh
        position={[rightDrapeX, centerY, drapeZ]}
        geometry={rightDrapeGeo}
        material={materials.taupeCurtain}
        castShadow
        receiveShadow
      />
      <TiebackStrap
        x={rightDrapeX + 0.18}
        y={0.94}
        z={drapeZ}
        width={drapeWidth}
        side="right"
        material={materials.taupeCurtain}
      />
    </group>
  );
}
