import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { getRoomMaterials } from '../materials/Materials';
import { ROOM_BOUNDS, type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const FLOOR_ITEM: InspectableItemInfo = {
  id: 'floor-tiles',
  name: 'Glossy Beige Marble Floor Tiles',
  category: 'Architecture',
  dimensions: '4.30 m × 7.45 m (86 × 85 cm porcelain slabs)',
  materials: ['Polished Cream Marble Porcelain', 'Warm Sand Grout'],
  description: 'Large-format glossy beige marble-look floor tiles with subtle natural veining and crisp grout joints.',
  focusPosition: [0.0, 1.45, 2.3],
  focusTarget: [0.0, 0.0, -0.5],
};

const WALLS_ITEM: InspectableItemInfo = {
  id: 'room-walls',
  name: 'Architectural Wall Enclosure',
  category: 'Architecture',
  dimensions: '4.30 m W × 7.45 m D × 2.90 m H (18 cm wall depth)',
  materials: ['Warm Cream Matte Plaster', 'Flush Skirting Trim'],
  description: 'Complete four-wall living room shell in warm off-white matte plaster with window opening and entry passage.',
  focusPosition: [0.1, 1.38, 3.8],
  focusTarget: [0.0, 1.25, -1.0],
};

interface RoomStructureProps extends SelectableMeshProps {
  cutawayCeiling?: boolean;
}

export function RoomStructure({ onSelect, cutawayCeiling = false }: RoomStructureProps) {
  const materials = useMemo(() => getRoomMaterials(), []);
  const { width, halfWidth, height, backZ, frontZ, wallThickness } = ROOM_BOUNDS;
  const depth = frontZ - backZ;
  const centerZ = (backZ + frontZ) / 2;

  // Window opening bounds on back wall
  const winMinX = -0.95;
  const winMaxX = 1.4;
  const winMinY = 0.08;
  const winMaxY = 2.66;

  return (
    <group name="RoomStructure">
      {/* Glossy Marble Tile Floor with real planar reflections */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, centerZ]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(FLOOR_ITEM);
        }}
      >
        <planeGeometry args={[width, depth]} />
        <MeshReflectorMaterial
          mirror={0.36}
          blur={[300, 100]}
          resolution={512}
          mixBlur={0.85}
          mixStrength={0.78}
          depthScale={0.4}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#EDE4D7"
          metalness={0.04}
          roughness={0.16}
          map={materials.floorTileTextures.map}
          roughnessMap={materials.floorTileTextures.roughnessMap}
          bumpMap={materials.floorTileTextures.bumpMap}
          bumpScale={0.002}
        />
      </mesh>

      {/* Structural subfloor slab for realistic architectural thickness */}
      <mesh position={[0, -0.09, centerZ]} receiveShadow>
        <boxGeometry args={[width + wallThickness * 2, 0.18, depth + wallThickness * 2]} />
        <meshStandardMaterial color="#D8CFC2" roughness={0.9} />
      </mesh>

      {/* Left Wall */}
      <mesh
        position={[-halfWidth - wallThickness / 2, height / 2, centerZ]}
        receiveShadow
        castShadow
        material={materials.wallPlaster}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(WALLS_ITEM);
        }}
      >
        <boxGeometry args={[wallThickness, height, depth + wallThickness * 2]} />
      </mesh>

      {/* Left Wall Base Skirting */}
      <mesh position={[-halfWidth + 0.006, 0.04, centerZ]} receiveShadow material={materials.wallPlaster}>
        <boxGeometry args={[0.012, 0.08, depth]} />
      </mesh>

      {/* Right Wall */}
      <mesh
        position={[halfWidth + wallThickness / 2, height / 2, centerZ]}
        receiveShadow
        castShadow
        material={materials.wallPlaster}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(WALLS_ITEM);
        }}
      >
        <boxGeometry args={[wallThickness, height, depth + wallThickness * 2]} />
      </mesh>

      {/* Right Wall Base Skirting (for area past TV cabinet) */}
      <mesh position={[halfWidth - 0.006, 0.04, (0.75 + frontZ) / 2]} receiveShadow material={materials.wallPlaster}>
        <boxGeometry args={[0.012, 0.08, frontZ - 0.75]} />
      </mesh>

      {/* Back Wall (with full-height window opening) */}
      <group name="BackWall" position={[0, 0, backZ - wallThickness / 2]}>
        {/* Left pier */}
        <mesh
          position={[(-halfWidth + winMinX) / 2, height / 2, 0]}
          receiveShadow
          castShadow
          material={materials.wallPlaster}
        >
          <boxGeometry args={[winMinX - -halfWidth, height, wallThickness]} />
        </mesh>
        {/* Right pier */}
        <mesh
          position={[(winMaxX + halfWidth) / 2, height / 2, 0]}
          receiveShadow
          castShadow
          material={materials.wallPlaster}
        >
          <boxGeometry args={[halfWidth - winMaxX, height, wallThickness]} />
        </mesh>
        {/* Top lintel above window */}
        <mesh
          position={[(winMinX + winMaxX) / 2, (winMaxY + height) / 2, 0]}
          receiveShadow
          castShadow
          material={materials.wallPlaster}
        >
          <boxGeometry args={[winMaxX - winMinX, height - winMaxY, wallThickness]} />
        </mesh>
        {/* Bottom sill wall below window */}
        <mesh
          position={[(winMinX + winMaxX) / 2, winMinY / 2, 0]}
          receiveShadow
          castShadow
          material={materials.wallPlaster}
        >
          <boxGeometry args={[winMaxX - winMinX, winMinY, wallThickness]} />
        </mesh>
      </group>

      {/* Front Wall (behind reference camera — full closed room enclosure) */}
      <group
        name="FrontWall"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(WALLS_ITEM);
        }}
      >
        <mesh
          position={[0, height / 2, frontZ + wallThickness / 2]}
          receiveShadow
          castShadow
          material={materials.wallPlaster}
        >
          <boxGeometry args={[width, height, wallThickness]} />
        </mesh>
        {/* Front Wall Skirting */}
        <mesh position={[0, 0.04, frontZ - 0.006]} receiveShadow material={materials.wallPlaster}>
          <boxGeometry args={[width, 0.08, 0.012]} />
        </mesh>

        {/* Architectural Flush Passage Door on Front Wall (right side) for 360 realism */}
        <group position={[0.92, 0, frontZ - 0.015]}>
          {/* Door Frame */}
          <mesh position={[0, 1.12, 0]} material={materials.woodSlat} castShadow receiveShadow>
            <boxGeometry args={[1.04, 2.24, 0.035]} />
          </mesh>
          {/* Door Leaf */}
          <mesh position={[0, 1.1, -0.008]} material={materials.cabinetLacquer} castShadow receiveShadow>
            <boxGeometry args={[0.94, 2.18, 0.028]} />
          </mesh>
          {/* Gold Minimalist Door Handle */}
          <mesh position={[-0.38, 1.02, -0.038]} material={materials.brushedGold}>
            <boxGeometry args={[0.12, 0.022, 0.038]} />
          </mesh>
          <mesh position={[-0.43, 1.02, -0.022]} material={materials.brushedGold}>
            <cylinderGeometry args={[0.022, 0.022, 0.016, 20]} />
          </mesh>
        </group>

        {/* Subtle Architectural Wall Panel Molding on Front-Left Wall */}
        <group position={[-0.9, 1.38, frontZ - 0.012]}>
          <mesh material={materials.wallPlaster} receiveShadow>
            <boxGeometry args={[1.45, 1.85, 0.018]} />
          </mesh>
          <mesh position={[0, 0, -0.005]} material={materials.brushedGold}>
            <boxGeometry args={[1.47, 1.87, 0.006]} />
          </mesh>
          <mesh position={[0, 0, -0.008]} material={materials.wallPlaster}>
            <boxGeometry args={[1.43, 1.83, 0.012]} />
          </mesh>
        </group>
      </group>

      {/* Structural Top Roof Slab (hidden during Top Plan cutaway so room interior is unobstructed) */}
      {!cutawayCeiling && (
        <mesh
          position={[0, height + 0.08, centerZ]}
          material={materials.ceilingSoffit}
          receiveShadow
        >
          <boxGeometry args={[width + wallThickness * 2, 0.16, depth + wallThickness * 2]} />
        </mesh>
      )}
    </group>
  );
}
