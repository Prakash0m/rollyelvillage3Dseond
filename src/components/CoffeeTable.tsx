import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const COFFEE_TABLE_ITEM: InspectableItemInfo = {
  id: 'coffee-table',
  name: 'White Marble & Gold Coffee Table',
  category: 'Tables',
  dimensions: '1.08 m W × 0.90 m D × 0.42 m H',
  materials: ['Polished White Carrara Marble', 'Brushed Gold Steel Frame', 'Clear Blown Glass & Fresh Roses'],
  description: 'Low rectangular polished marble coffee table on slender gold rectangular framing with floral glass vase centerpiece.',
  focusPosition: [0.08, 1.05, 0.72],
  focusTarget: [0.06, 0.45, -0.68],
};

function WhiteRoseBlossom({
  position,
  scale = 1,
  rotation = [0, 0, 0],
  petalMat,
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
  petalMat: THREE.Material;
}) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Dense center bud */}
      <mesh material={petalMat} castShadow>
        <sphereGeometry args={[0.016, 10, 10]} />
      </mesh>
      {/* Layered outer petals */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i * Math.PI * 2) / 5;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.013, -0.002, Math.sin(a) * 0.013]}
            rotation={[0.42, -a, 0]}
            material={petalMat}
            castShadow
          >
            <sphereGeometry args={[0.016, 9, 9, 0, Math.PI * 1.4, 0, Math.PI * 0.7]} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI * 2) / 6 + 0.35;
        return (
          <mesh
            key={`outer-${i}`}
            position={[Math.cos(a) * 0.022, -0.006, Math.sin(a) * 0.022]}
            rotation={[0.68, -a, 0]}
            material={petalMat}
            castShadow
          >
            <sphereGeometry args={[0.018, 9, 9, 0, Math.PI * 1.3, 0, Math.PI * 0.7]} />
          </mesh>
        );
      })}
    </group>
  );
}

export function CoffeeTable({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);

  const tableW = 1.08;
  const tableD = 0.9;
  const frameW = 1.04;
  const frameD = 0.86;
  const frameH = 0.38;
  const tube = 0.022;
  const slabThick = 0.028;

  const waterMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#D5E5DE',
        roughness: 0.06,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
    []
  );

  // Floral dome coordinates relative to vase top
  const roseSpots: { pos: [number, number, number]; s: number; rot: [number, number, number] }[] = [
    { pos: [0, 0.3, 0], s: 1.15, rot: [0, 0, 0] },
    { pos: [0.055, 0.285, 0.03], s: 1.05, rot: [0.25, 0.4, -0.3] },
    { pos: [-0.055, 0.285, 0.025], s: 1.05, rot: [0.25, -0.5, 0.3] },
    { pos: [0.025, 0.285, -0.055], s: 1.02, rot: [-0.35, 0.2, -0.15] },
    { pos: [-0.03, 0.28, -0.05], s: 1.0, rot: [-0.35, -0.2, 0.2] },
    { pos: [0.095, 0.25, 0.055], s: 0.98, rot: [0.45, 0.8, -0.4] },
    { pos: [-0.095, 0.25, 0.055], s: 0.98, rot: [0.45, -0.8, 0.4] },
    { pos: [0.0, 0.255, 0.095], s: 1.05, rot: [0.55, 0, 0] },
    { pos: [0.098, 0.25, -0.03], s: 0.95, rot: [-0.25, 1.1, -0.45] },
    { pos: [-0.098, 0.25, -0.03], s: 0.95, rot: [-0.25, -1.1, 0.45] },
    { pos: [0.048, 0.245, -0.092], s: 0.94, rot: [-0.55, 0.4, -0.2] },
    { pos: [-0.048, 0.245, -0.092], s: 0.94, rot: [-0.55, -0.4, 0.2] },
    { pos: [0.06, 0.22, 0.09], s: 0.92, rot: [0.68, 0.5, -0.2] },
    { pos: [-0.06, 0.22, 0.09], s: 0.92, rot: [0.68, -0.5, 0.2] },
    { pos: [0.115, 0.215, 0.01], s: 0.9, rot: [0.1, 1.4, -0.65] },
    { pos: [-0.115, 0.215, 0.01], s: 0.9, rot: [0.1, -1.4, 0.65] },
  ];

  // Beveled marble slab geometry
  const marbleSlabGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const hw = tableW / 2 - 0.004;
    const hd = tableD / 2 - 0.004;
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: slabThick - 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, [slabThick, tableD, tableW]);

  const topY = frameH + slabThick;

  return (
    <group
      name="CoffeeTable"
      position={[0.06, 0.015, -0.68]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(COFFEE_TABLE_ITEM);
      }}
    >
      {/* Gold Tubular Rectangular Base Frame */}
      {/* Bottom perimeter rails */}
      <mesh position={[0, tube / 2, frameD / 2 - tube / 2]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[frameW, tube, tube]} />
      </mesh>
      <mesh position={[0, tube / 2, -frameD / 2 + tube / 2]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[frameW, tube, tube]} />
      </mesh>
      <mesh position={[-frameW / 2 + tube / 2, tube / 2, 0]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[tube, tube, frameD - tube * 2]} />
      </mesh>
      <mesh position={[frameW / 2 - tube / 2, tube / 2, 0]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[tube, tube, frameD - tube * 2]} />
      </mesh>

      {/* Top perimeter apron rails */}
      <mesh position={[0, frameH - tube / 2, frameD / 2 - tube / 2]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[frameW, tube, tube]} />
      </mesh>
      <mesh position={[0, frameH - tube / 2, -frameD / 2 + tube / 2]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[frameW, tube, tube]} />
      </mesh>
      <mesh position={[-frameW / 2 + tube / 2, frameH - tube / 2, 0]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[tube, tube, frameD - tube * 2]} />
      </mesh>
      <mesh position={[frameW / 2 - tube / 2, frameH - tube / 2, 0]} material={materials.brushedGold} castShadow>
        <boxGeometry args={[tube, tube, frameD - tube * 2]} />
      </mesh>

      {/* 4 Vertical Gold Legs */}
      {[
        [-frameW / 2 + tube / 2, frameH / 2, frameD / 2 - tube / 2],
        [frameW / 2 - tube / 2, frameH / 2, frameD / 2 - tube / 2],
        [-frameW / 2 + tube / 2, frameH / 2, -frameD / 2 + tube / 2],
        [frameW / 2 - tube / 2, frameH / 2, -frameD / 2 + tube / 2],
      ].map((pos, i) => (
        <mesh key={`leg-${i}`} position={pos as [number, number, number]} material={materials.brushedGold} castShadow>
          <boxGeometry args={[tube, frameH - tube * 2, tube]} />
        </mesh>
      ))}

      {/* Polished White Marble Tabletop */}
      <mesh
        position={[0, frameH + slabThick - 0.003, 0]}
        geometry={marbleSlabGeo}
        material={materials.coffeeMarble}
        castShadow
        receiveShadow
      />

      {/* Centerpiece Gold Tray & Floral Vase */}
      <group position={[0.02, topY, -0.04]}>
        {/* Round Brushed Gold Tray */}
        <mesh position={[0, 0.004, 0]} material={materials.brushedGold} castShadow receiveShadow>
          <cylinderGeometry args={[0.205, 0.205, 0.008, 48]} />
        </mesh>
        <mesh position={[0, 0.015, 0]} material={materials.brushedGold} castShadow>
          <cylinderGeometry args={[0.21, 0.208, 0.024, 48, 1, true]} />
        </mesh>
        <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedGold}>
          <torusGeometry args={[0.209, 0.0035, 10, 48]} />
        </mesh>

        {/* Clear Glass Vase */}
        <group position={[-0.045, 0.008, 0.0]}>
          {/* Glass wall */}
          <mesh position={[0, 0.105, 0]} material={materials.vaseGlass} castShadow>
            <cylinderGeometry args={[0.072, 0.056, 0.21, 36, 1, true]} />
          </mesh>
          {/* Thick glass base */}
          <mesh position={[0, 0.007, 0]} material={materials.vaseGlass}>
            <cylinderGeometry args={[0.056, 0.056, 0.014, 32]} />
          </mesh>
          {/* Water inside vase */}
          <mesh position={[0, 0.072, 0]} material={waterMat}>
            <cylinderGeometry args={[0.064, 0.053, 0.115, 28]} />
          </mesh>

          {/* Visible green flower stems inside the glass vase */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const ang = (i * Math.PI * 2) / 8;
            return (
              <mesh
                key={`stem-${i}`}
                position={[Math.cos(ang) * 0.022, 0.12, Math.sin(ang) * 0.022]}
                rotation={[Math.sin(ang) * 0.16, 0, -Math.cos(ang) * 0.16]}
                material={materials.plantLeafDark}
              >
                <cylinderGeometry args={[0.0035, 0.0035, 0.21, 6]} />
              </mesh>
            );
          })}

          {/* Foliage leaves around rim of vase */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const ang = (i * Math.PI * 2) / 10 + 0.15;
            return (
              <mesh
                key={`leaf-${i}`}
                position={[Math.cos(ang) * 0.088, 0.205, Math.sin(ang) * 0.088]}
                rotation={[0.95, -ang, 0]}
                scale={[0.8, 1.4, 0.3]}
                material={i % 2 === 0 ? materials.plantLeafMain : materials.plantLeafBright}
                castShadow
              >
                <sphereGeometry args={[0.032, 8, 8]} />
              </mesh>
            );
          })}

          {/* Lush White Rose Bouquet */}
          {roseSpots.map((r, i) => (
            <WhiteRoseBlossom
              key={`rose-${i}`}
              position={r.pos}
              scale={r.s}
              rotation={r.rot}
              petalMat={materials.whiteFlowerPetal}
            />
          ))}
        </group>

        {/* Cream Pillar Candle on right side of tray */}
        <mesh position={[0.085, 0.048, 0.045]} material={materials.ceramicWhite} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 24]} />
        </mesh>

        {/* Gold / Amber Diffuser Bottle behind candle */}
        <group position={[0.075, 0.008, -0.045]}>
          <mesh position={[0, 0.055, 0]} material={materials.brushedGold} castShadow>
            <cylinderGeometry args={[0.017, 0.019, 0.11, 20]} />
          </mesh>
          <mesh position={[0, 0.122, 0]} material={materials.darkMetal}>
            <cylinderGeometry args={[0.008, 0.01, 0.025, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
