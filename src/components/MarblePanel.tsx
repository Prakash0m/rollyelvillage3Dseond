import { useMemo } from 'react';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const MARBLE_PANEL_ITEM: InspectableItemInfo = {
  id: 'marble-panel',
  name: 'Calacatta White Marble Feature Panel',
  category: 'TV Wall',
  dimensions: '2.10 m W × 1.50 m H × 4.5 cm D',
  materials: ['Honed White Marble Slab', 'Natural Grey Veining', 'Warm Recessed Bottom LED'],
  description: 'Architectural floating marble wall panel framing the flat-screen television with warm perimeter LED backlighting.',
  focusPosition: [-0.3, 1.32, -0.5],
  focusTarget: [2.1, 1.29, -1.01],
};

interface MarblePanelProps extends SelectableMeshProps {
  lightsOn: boolean;
}

export function MarblePanel({ lightsOn, onSelect }: MarblePanelProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const wallX = ROOM_BOUNDS.halfWidth;
  const thickness = 0.045;
  const width = 2.1; // Z: -2.06 to +0.04
  const height = 1.5; // Y: 0.54 to 2.04
  const centerZ = -1.01;
  const centerY = 1.29;

  return (
    <group
      name="MarblePanel"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(MARBLE_PANEL_ITEM);
      }}
    >
      {/* Main White Marble Slab */}
      <mesh
        position={[wallX - thickness / 2, centerY, centerZ]}
        material={materials.tvMarble}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[thickness, height, width]} />
      </mesh>

      {/* Warm LED Strip tucked under bottom edge of Marble Panel */}
      <mesh
        position={[wallX - 0.012, centerY - height / 2 + 0.004, centerZ]}
        material={lightsOn ? materials.ledWarmEmissive : materials.darkMetal}
      >
        <boxGeometry args={[0.012, 0.008, width - 0.04]} />
      </mesh>
    </group>
  );
}
