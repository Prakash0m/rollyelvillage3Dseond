import { useMemo } from 'react';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const CEILING_ITEM: InspectableItemInfo = {
  id: 'tray-ceiling',
  name: 'Recessed Tray False Ceiling & LED Cove',
  category: 'Architecture',
  dimensions: '3.00 m × 3.13 m recessed tray · 2.72 m soffit / 2.90 m tray height',
  materials: ['Matte Cream Gypsum Plaster', 'Warm 2700K Cove LED Strip', '10 Recessed Downlights'],
  description: 'Multi-level architectural tray ceiling with hidden warm perimeter cove lighting and recessed spotlights.',
  focusPosition: [0.05, 1.15, 1.7],
  focusTarget: [0.0, 2.65, -0.65],
};

interface CeilingProps extends SelectableMeshProps {
  lightsOn: boolean;
  cutawayCeiling?: boolean;
}

const SPOT_Z_POSITIONS = [-2.35, -0.95, 0.45, 2.1, 3.6];

export function Ceiling({ lightsOn, cutawayCeiling = false, onSelect }: CeilingProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const { width, halfWidth, height, soffitHeight, backZ, frontZ } = ROOM_BOUNDS;

  if (cutawayCeiling) {
    return null;
  }

  const soffitThickness = height - soffitHeight; // 0.18m
  const soffitCenterY = soffitHeight + soffitThickness / 2;

  // Inner tray bounds
  const trayMinX = -1.5;
  const trayMaxX = 1.5;
  const trayMinZ = -2.18;
  const trayMaxZ = 0.95;
  const trayWidth = trayMaxX - trayMinX; // 3.0m
  const trayDepth = trayMaxZ - trayMinZ; // 3.13m
  const trayCenterZ = (trayMinZ + trayMaxZ) / 2;

  const sideSoffitWidth = halfWidth - trayMaxX; // 0.65m
  const backSoffitDepth = trayMinZ - backZ; // 0.62m
  const frontSoffitDepth = frontZ - trayMaxZ; // 3.70m
  const totalDepth = frontZ - backZ;
  const roomCenterZ = (backZ + frontZ) / 2;

  return (
    <group
      name="RecessedCeiling"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(CEILING_ITEM);
      }}
    >
      {/* Recessed Inner Tray Deck at Y = 2.90m */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, height - 0.002, trayCenterZ]}
        receiveShadow
        material={lightsOn ? materials.ceilingTrayLit : materials.ceilingTrayUnlit}
      >
        <planeGeometry args={[trayWidth + 0.16, trayDepth + 0.16]} />
      </mesh>

      {/* Left Perimeter Dropped Soffit */}
      <mesh
        position={[-halfWidth + sideSoffitWidth / 2, soffitCenterY, roomCenterZ]}
        receiveShadow
        castShadow
        material={materials.ceilingSoffit}
      >
        <boxGeometry args={[sideSoffitWidth, soffitThickness, totalDepth]} />
      </mesh>

      {/* Right Perimeter Dropped Soffit */}
      <mesh
        position={[halfWidth - sideSoffitWidth / 2, soffitCenterY, roomCenterZ]}
        receiveShadow
        castShadow
        material={materials.ceilingSoffit}
      >
        <boxGeometry args={[sideSoffitWidth, soffitThickness, totalDepth]} />
      </mesh>

      {/* Back Perimeter Dropped Soffit */}
      <mesh
        position={[0, soffitCenterY, backZ + backSoffitDepth / 2]}
        receiveShadow
        castShadow
        material={materials.ceilingSoffit}
      >
        <boxGeometry args={[trayWidth, soffitThickness, backSoffitDepth]} />
      </mesh>

      {/* Front Dropped Soffit */}
      <mesh
        position={[0, soffitCenterY, trayMaxZ + frontSoffitDepth / 2]}
        receiveShadow
        castShadow
        material={materials.ceilingSoffit}
      >
        <boxGeometry args={[trayWidth, soffitThickness, frontSoffitDepth]} />
      </mesh>

      {/* Cove Horizontal Lip & Hidden Warm LED Perimeter Strips */}
      {/* Left cove lip + LED */}
      <mesh position={[trayMinX + 0.03, soffitHeight + 0.015, trayCenterZ]} material={materials.ceilingSoffit}>
        <boxGeometry args={[0.06, 0.03, trayDepth]} />
      </mesh>
      <mesh
        position={[trayMinX + 0.015, soffitHeight + 0.038, trayCenterZ]}
        material={lightsOn ? materials.ledCoveEmissive : materials.ceilingSoffit}
      >
        <boxGeometry args={[0.025, 0.016, trayDepth - 0.04]} />
      </mesh>

      {/* Right cove lip + LED */}
      <mesh position={[trayMaxX - 0.03, soffitHeight + 0.015, trayCenterZ]} material={materials.ceilingSoffit}>
        <boxGeometry args={[0.06, 0.03, trayDepth]} />
      </mesh>
      <mesh
        position={[trayMaxX - 0.015, soffitHeight + 0.038, trayCenterZ]}
        material={lightsOn ? materials.ledCoveEmissive : materials.ceilingSoffit}
      >
        <boxGeometry args={[0.025, 0.016, trayDepth - 0.04]} />
      </mesh>

      {/* Back cove lip + LED */}
      <mesh position={[0, soffitHeight + 0.015, trayMinZ + 0.03]} material={materials.ceilingSoffit}>
        <boxGeometry args={[trayWidth, 0.03, 0.06]} />
      </mesh>
      <mesh
        position={[0, soffitHeight + 0.038, trayMinZ + 0.015]}
        material={lightsOn ? materials.ledCoveEmissive : materials.ceilingSoffit}
      >
        <boxGeometry args={[trayWidth - 0.04, 0.016, 0.025]} />
      </mesh>

      {/* Front cove lip + LED */}
      <mesh position={[0, soffitHeight + 0.015, trayMaxZ - 0.03]} material={materials.ceilingSoffit}>
        <boxGeometry args={[trayWidth, 0.03, 0.06]} />
      </mesh>
      <mesh
        position={[0, soffitHeight + 0.038, trayMaxZ - 0.015]}
        material={lightsOn ? materials.ledCoveEmissive : materials.ceilingSoffit}
      >
        <boxGeometry args={[trayWidth - 0.04, 0.016, 0.025]} />
      </mesh>

      {/* Recessed Ceiling Spotlights (Left & Right Soffits) */}
      {[-1.825, 1.825].map((xPos, sideIdx) =>
        SPOT_Z_POSITIONS.map((zPos, i) => (
          <group key={`spot-${sideIdx}-${i}`} position={[xPos, soffitHeight, zPos]}>
            {/* White trim bezel ring */}
            <mesh position={[0, -0.002, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.ceramicWhite}>
              <ringGeometry args={[0.038, 0.056, 28]} />
            </mesh>
            {/* Dark recessed inner barrel */}
            <mesh position={[0, 0.012, 0]} material={materials.darkMetal}>
              <cylinderGeometry args={[0.038, 0.038, 0.026, 24, 1, true]} />
            </mesh>
            {/* Luminous LED optic disc */}
            <mesh
              position={[0, 0.008, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={lightsOn ? materials.ledWarmEmissive : materials.darkMetal}
            >
              <circleGeometry args={[0.034, 24]} />
            </mesh>
          </group>
        ))
      )}

      {/* Subtle shadow line reveal along outer wall junction */}
      <mesh position={[0, soffitHeight - 0.001, backZ + 0.01]} material={materials.ceilingSoffit}>
        <boxGeometry args={[width, 0.002, 0.02]} />
      </mesh>
    </group>
  );
}
