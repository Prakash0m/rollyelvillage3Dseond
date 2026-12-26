import { useMemo } from 'react';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const CABINET_ITEM: InspectableItemInfo = {
  id: 'floating-cabinet',
  name: 'Floating Minimalist TV Credenza',
  category: 'TV Wall',
  dimensions: '2.78 m L × 0.42 m D × 0.30 m H (14 cm floor clearance)',
  materials: ['Satin Off-White Lacquer', '4 Handle-Free Push Doors', 'Warm Recessed Under-Cabinet LED'],
  description: 'Long wall-hung handleless off-white TV console with four crisp door reveals and continuous warm LED underglow.',
  focusPosition: [0.1, 0.95, 0.6],
  focusTarget: [1.9, 0.32, -0.65],
};

interface FloatingCabinetProps extends SelectableMeshProps {
  lightsOn: boolean;
}

export function FloatingCabinet({ lightsOn, onSelect }: FloatingCabinetProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const wallX = ROOM_BOUNDS.halfWidth;

  const zStart = -2.06;
  const zEnd = 0.72;
  const length = zEnd - zStart; // 2.78m
  const centerZ = (zStart + zEnd) / 2; // -0.67m
  const depth = 0.42;
  const height = 0.3;
  const bottomY = 0.14;
  const centerY = bottomY + height / 2; // 0.29m

  // 4 equal handleless doors along front
  const doorCount = 4;
  const gap = 0.005;
  const doorWidth = (length - gap * (doorCount + 1)) / doorCount;

  return (
    <group
      name="FloatingCabinet"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(CABINET_ITEM);
      }}
    >
      {/* Main Cabinet Carcass (recessed slightly behind front doors) */}
      <mesh
        position={[wallX - (depth - 0.022) / 2, centerY - 0.01, centerZ]}
        material={materials.cabinetLacquer}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth - 0.022, height - 0.022, length - 0.008]} />
      </mesh>

      {/* Top Countertop Slab */}
      <mesh
        position={[wallX - depth / 2, bottomY + height - 0.011, centerZ]}
        material={materials.cabinetLacquer}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[depth, 0.022, length]} />
      </mesh>

      {/* 4 Handle-Free Doors with Crisp Shadow Reveals */}
      {Array.from({ length: doorCount }).map((_, idx) => {
        const doorZ = zStart + gap + doorWidth / 2 + idx * (doorWidth + gap);
        return (
          <mesh
            key={`door-${idx}`}
            position={[wallX - depth + 0.011, centerY - 0.011, doorZ]}
            material={materials.cabinetLacquer}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.022, height - 0.026, doorWidth]} />
          </mesh>
        );
      })}

      {/* Continuous Warm LED Strip Under Floating Cabinet */}
      <mesh
        position={[wallX - depth + 0.055, bottomY - 0.004, centerZ]}
        material={lightsOn ? materials.ledWarmEmissive : materials.darkMetal}
      >
        <boxGeometry args={[0.018, 0.008, length - 0.04]} />
      </mesh>
    </group>
  );
}
