import { useMemo } from 'react';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const TV_ITEM: InspectableItemInfo = {
  id: 'television',
  name: '65" Ultra-Slim Wall-Mounted OLED TV',
  category: 'Electronics',
  dimensions: '1.44 m W × 0.83 m H × 2.4 cm D',
  materials: ['Black Anodized Aluminum Bezel', 'Reflective Dark OLED Glass', 'Recessed Steel Mount'],
  description: 'Large flat-screen wall-mounted television centered on the white marble feature panel.',
  focusPosition: [0.15, 1.32, -1.01],
  focusTarget: [2.06, 1.29, -1.01],
};

export function Television({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const marbleFrontX = ROOM_BOUNDS.halfWidth - 0.045;
  const centerZ = -1.01;
  const centerY = 1.29;
  const tvW = 1.44;
  const tvH = 0.83;
  const tvD = 0.024;
  const mountDepth = 0.02;

  return (
    <group
      name="Television"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(TV_ITEM);
      }}
    >
      {/* Recessed Wall Mount Bracket */}
      <mesh
        position={[marbleFrontX - mountDepth / 2, centerY, centerZ]}
        material={materials.darkMetal}
        castShadow
      >
        <boxGeometry args={[mountDepth, 0.36, 0.54]} />
      </mesh>

      {/* TV Main Chassis & Outer Bezel */}
      <mesh
        position={[marbleFrontX - mountDepth - tvD / 2, centerY, centerZ]}
        material={materials.tvBezel}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[tvD, tvH, tvW]} />
      </mesh>

      {/* Glossy Dark OLED Screen Surface */}
      <mesh
        position={[marbleFrontX - mountDepth - tvD - 0.001, centerY, centerZ]}
        rotation={[0, -Math.PI / 2, 0]}
        material={materials.tvScreen}
      >
        <planeGeometry args={[tvW - 0.016, tvH - 0.016]} />
      </mesh>

      {/* Subtle Tiny Standby LED Dot at Bottom Center */}
      <mesh position={[marbleFrontX - mountDepth - tvD - 0.002, centerY - tvH / 2 + 0.005, centerZ]}>
        <sphereGeometry args={[0.003, 8, 8]} />
        <meshBasicMaterial color="#EAECEF" />
      </mesh>
    </group>
  );
}
