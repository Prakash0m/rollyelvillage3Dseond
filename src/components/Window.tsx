import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const WINDOW_ITEM: InspectableItemInfo = {
  id: 'window',
  name: 'Full-Height Daylight Window',
  category: 'Architecture',
  dimensions: '2.35 m W × 2.58 m H · Double-Glazed Aluminum Frame',
  materials: ['Matte White Aluminum Frame', 'Clear Architectural Glass'],
  description: 'Tall two-panel central window behind the sofa admitting soft natural daylight into the living area.',
  focusPosition: [0.15, 1.45, 0.85],
  focusTarget: [0.22, 1.4, -2.8],
};

function createSkyBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#DCE9F6');
    grad.addColorStop(0.55, '#EEF4FA');
    grad.addColorStop(0.82, '#FAFBFD');
    grad.addColorStop(1, '#DCE5EE');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Very soft distant skyline haze visible faintly through sheer voile
    ctx.fillStyle = 'rgba(200, 214, 228, 0.35)';
    ctx.fillRect(0, 395, 512, 117);
    ctx.fillStyle = 'rgba(186, 202, 218, 0.25)';
    ctx.fillRect(40, 365, 65, 45);
    ctx.fillRect(140, 355, 50, 55);
    ctx.fillRect(280, 360, 85, 50);
    ctx.fillRect(400, 370, 60, 40);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Window({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const skyTex = useMemo(() => createSkyBackdropTexture(), []);

  const winMinX = -0.95;
  const winMaxX = 1.4;
  const winW = winMaxX - winMinX; // 2.35m
  const winCenterX = (winMinX + winMaxX) / 2; // 0.225m
  const winMinY = 0.08;
  const winMaxY = 2.66;
  const winH = winMaxY - winMinY; // 2.58m
  const winCenterY = (winMinY + winMaxY) / 2; // 1.37m
  const frameZ = ROOM_BOUNDS.backZ - 0.07;

  return (
    <group
      name="Window"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(WINDOW_ITEM);
      }}
    >
      {/* Window Outer Frame */}
      {/* Top */}
      <mesh position={[winCenterX, winMaxY - 0.025, frameZ]} material={materials.ceramicWhite} castShadow>
        <boxGeometry args={[winW, 0.05, 0.08]} />
      </mesh>
      {/* Bottom sill */}
      <mesh position={[winCenterX, winMinY + 0.025, frameZ + 0.01]} material={materials.ceramicWhite} receiveShadow>
        <boxGeometry args={[winW + 0.04, 0.05, 0.12]} />
      </mesh>
      {/* Left jamb */}
      <mesh position={[winMinX + 0.025, winCenterY, frameZ]} material={materials.ceramicWhite} castShadow>
        <boxGeometry args={[0.05, winH, 0.08]} />
      </mesh>
      {/* Right jamb */}
      <mesh position={[winMaxX - 0.025, winCenterY, frameZ]} material={materials.ceramicWhite} castShadow>
        <boxGeometry args={[0.05, winH, 0.08]} />
      </mesh>
      {/* Center Vertical Mullion */}
      <mesh position={[winCenterX, winCenterY, frameZ]} material={materials.ceramicWhite} castShadow>
        <boxGeometry args={[0.055, winH - 0.08, 0.085]} />
      </mesh>

      {/* Window Glass Panes */}
      <mesh position={[winCenterX, winCenterY, frameZ]} material={materials.windowGlass}>
        <planeGeometry args={[winW - 0.08, winH - 0.08]} />
      </mesh>

      {/* Bright Natural Daylight Backdrop Outside Window */}
      <mesh position={[winCenterX, winCenterY, ROOM_BOUNDS.backZ - 0.65]}>
        <planeGeometry args={[winW + 2.2, winH + 1.4]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>
    </group>
  );
}
