import { useMemo } from 'react';
import * as THREE from 'three';
import { getRoomMaterials } from '../materials/Materials';
import { type InspectableItemInfo, type SelectableMeshProps } from '../types/scene';

const PALM_ITEM: InspectableItemInfo = {
  id: 'corner-palm',
  name: 'Tall Indoor Areca Palm & Planter',
  category: 'Plants & Greenery',
  dimensions: 'Ø 32 cm pot · 1.48 m overall height',
  materials: ['Matte White Ceramic Planter', 'Natural Potting Soil', 'Layered Tropical Palm Fronds'],
  description: 'Full-height indoor palm plant positioned in the bright corner between the sofa and TV feature wall.',
  focusPosition: [0.35, 1.15, -1.2],
  focusTarget: [1.56, 0.9, -2.35],
};

function PalmFrond({
  start,
  control,
  end,
  leafMatA,
  leafMatB,
  stemMat,
  leafletCount = 16,
  scale = 1,
}: {
  start: THREE.Vector3;
  control: THREE.Vector3;
  end: THREE.Vector3;
  leafMatA: THREE.Material;
  leafMatB: THREE.Material;
  stemMat: THREE.Material;
  leafletCount?: number;
  scale?: number;
}) {
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(start, control, end), [control, end, start]);

  const leaflets = useMemo(() => {
    const items: {
      pos: THREE.Vector3;
      quat: THREE.Quaternion;
      len: number;
      wid: number;
      side: number;
    }[] = [];

    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 3; i <= leafletCount; i++) {
      const t = i / leafletCount;
      const pt = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const right = new THREE.Vector3().crossVectors(tangent, up);
      if (right.lengthSq() < 1e-4) right.set(1, 0, 0);
      right.normalize();

      const sizeProfile = Math.sin(t * Math.PI * 0.92);
      const len = (0.14 + sizeProfile * 0.14) * scale;
      const wid = (0.014 + sizeProfile * 0.008) * scale;

      for (const side of [-1, 1]) {
        const leafDir = right
          .clone()
          .multiplyScalar(side * 0.72)
          .add(tangent.clone().multiplyScalar(0.55))
          .add(new THREE.Vector3(0, -0.22 * t, 0))
          .normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), leafDir);
        items.push({
          pos: pt.clone().add(leafDir.clone().multiplyScalar(len * 0.45)),
          quat,
          len,
          wid,
          side,
        });
      }
    }
    return items;
  }, [curve, leafletCount, scale]);

  return (
    <group>
      <mesh material={stemMat} castShadow>
        <tubeGeometry args={[curve, 14, 0.006 * scale, 6, false]} />
      </mesh>
      {leaflets.map((lf, idx) => (
        <mesh
          key={idx}
          position={lf.pos}
          quaternion={lf.quat}
          scale={[lf.wid, lf.len * 0.52, lf.wid * 0.25]}
          material={idx % 3 === 0 ? leafMatB : leafMatA}
          castShadow
        >
          <sphereGeometry args={[1, 6, 6]} />
        </mesh>
      ))}
    </group>
  );
}

export function TrailingVinePlant({ position }: { position: [number, number, number] }) {
  const materials = useMemo(() => getRoomMaterials(), []);

  const vines = useMemo(() => {
    const configs = [
      { dx: -0.06, dz: -0.04, drop: 0.48, sway: -0.08 },
      { dx: -0.02, dz: -0.06, drop: 0.54, sway: -0.06 },
      { dx: -0.08, dz: 0.03, drop: 0.42, sway: -0.1 },
      { dx: -0.04, dz: 0.08, drop: 0.36, sway: -0.07 },
      { dx: 0.02, dz: -0.01, drop: 0.24, sway: -0.05 },
      { dx: -0.09, dz: -0.09, drop: 0.46, sway: -0.11 },
      { dx: -0.01, dz: 0.04, drop: 0.39, sway: -0.04 },
    ];
    return configs.map((c, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.09, 0),
        new THREE.Vector3(c.dx * 0.8, 0.12, c.dz * 0.8),
        new THREE.Vector3(c.dx + c.sway, 0.02, c.dz + 0.02),
        new THREE.Vector3(c.dx + c.sway * 1.1, -c.drop * 0.55, c.dz + 0.03),
        new THREE.Vector3(c.dx + c.sway * 0.85, -c.drop, c.dz + 0.01),
      ]);
      const leaves: { pos: THREE.Vector3; rot: [number, number, number]; scale: number }[] = [];
      for (let i = 2; i <= 11; i++) {
        const t = i / 11;
        const p = curve.getPoint(t);
        const side = i % 2 === 0 ? 1 : -1;
        leaves.push({
          pos: new THREE.Vector3(p.x + side * 0.014, p.y, p.z + (idx % 2 === 0 ? 0.012 : -0.012)),
          rot: [0.45 * side, idx * 0.6 + i * 0.5, 0.3 * side],
          scale: 0.022 + (1 - t) * 0.008,
        });
      }
      return { curve, leaves };
    });
  }, []);

  return (
    <group position={position}>
      {/* Planter Pot */}
      <mesh position={[0, 0.055, 0]} material={materials.ceramicWhite} castShadow>
        <cylinderGeometry args={[0.072, 0.058, 0.11, 22]} />
      </mesh>
      <mesh position={[0, 0.105, 0]} material={materials.soilDark}>
        <cylinderGeometry args={[0.068, 0.068, 0.012, 18]} />
      </mesh>
      {/* Top foliage crown */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI * 2) / 8;
        return (
          <mesh
            key={`crown-${i}`}
            position={[Math.cos(a) * 0.045, 0.13, Math.sin(a) * 0.045]}
            rotation={[0.4, -a, 0.2]}
            scale={[0.025, 0.036, 0.01]}
            material={i % 2 === 0 ? materials.plantLeafMain : materials.plantLeafBright}
            castShadow
          >
            <sphereGeometry args={[1, 7, 7]} />
          </mesh>
        );
      })}
      {/* Cascading vine strands */}
      {vines.map((v, vIdx) => (
        <group key={`vine-${vIdx}`}>
          <mesh material={materials.plantLeafDark}>
            <tubeGeometry args={[v.curve, 16, 0.0028, 5, false]} />
          </mesh>
          {v.leaves.map((lf, lIdx) => (
            <mesh
              key={`vl-${lIdx}`}
              position={lf.pos}
              rotation={lf.rot}
              scale={[lf.scale, lf.scale * 1.35, lf.scale * 0.28]}
              material={(vIdx + lIdx) % 2 === 0 ? materials.plantLeafMain : materials.plantLeafBright}
              castShadow
            >
              <sphereGeometry args={[1, 7, 7]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function SmallTabletopPlant({ position }: { position: [number, number, number] }) {
  const materials = useMemo(() => getRoomMaterials(), []);

  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} material={materials.ceramicWhite} castShadow>
        <cylinderGeometry args={[0.072, 0.056, 0.12, 24]} />
      </mesh>
      <mesh position={[0, 0.115, 0]} material={materials.soilDark}>
        <cylinderGeometry args={[0.068, 0.068, 0.01, 20]} />
      </mesh>
      {/* Upright spiky lush foliage blades */}
      {Array.from({ length: 18 }).map((_, i) => {
        const ring = i < 7 ? 0 : 1;
        const idx = ring === 0 ? i : i - 7;
        const count = ring === 0 ? 7 : 11;
        const a = (idx * Math.PI * 2) / count + ring * 0.25;
        const tilt = ring === 0 ? 0.25 : 0.55;
        const h = ring === 0 ? 0.19 : 0.16;
        return (
          <mesh
            key={`sp-${i}`}
            position={[Math.cos(a) * (ring === 0 ? 0.025 : 0.048), 0.11 + h * 0.45, Math.sin(a) * (ring === 0 ? 0.025 : 0.048)]}
            rotation={[Math.sin(a) * tilt, -a, -Math.cos(a) * tilt]}
            scale={[0.016, h * 0.55, 0.005]}
            material={i % 2 === 0 ? materials.plantLeafMain : materials.plantLeafBright}
            castShadow
          >
            <sphereGeometry args={[1, 7, 7]} />
          </mesh>
        );
      })}
    </group>
  );
}

export function SmallGoldFloralVase({ position }: { position: [number, number, number] }) {
  const materials = useMemo(() => getRoomMaterials(), []);

  const blossoms: [number, number, number][] = [
    [0, 0.17, 0],
    [0.038, 0.16, 0.02],
    [-0.038, 0.16, 0.018],
    [0.02, 0.155, -0.036],
    [-0.022, 0.155, -0.034],
    [0.055, 0.135, 0.03],
    [-0.055, 0.135, 0.025],
    [0.0, 0.14, 0.055],
    [0.042, 0.135, -0.042],
  ];

  return (
    <group position={position}>
      {/* Spherical Gold Vase */}
      <mesh position={[0, 0.058, 0]} material={materials.brushedGold} castShadow>
        <sphereGeometry args={[0.068, 28, 22]} />
      </mesh>
      <mesh position={[0, 0.118, 0]} material={materials.brushedGold} castShadow>
        <cylinderGeometry args={[0.028, 0.034, 0.024, 24]} />
      </mesh>
      {/* Leaves */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI * 2) / 6;
        return (
          <mesh
            key={`gl-${i}`}
            position={[Math.cos(a) * 0.055, 0.135, Math.sin(a) * 0.055]}
            rotation={[0.8, -a, 0]}
            scale={[0.022, 0.038, 0.008]}
            material={materials.plantLeafMain}
            castShadow
          >
            <sphereGeometry args={[1, 6, 6]} />
          </mesh>
        );
      })}
      {/* White Flower Heads */}
      {blossoms.map((b, i) => (
        <mesh key={`fb-${i}`} position={b} material={materials.whiteFlowerPetal} castShadow>
          <sphereGeometry args={[0.024, 10, 10]} />
        </mesh>
      ))}
    </group>
  );
}

export function Plants({ onSelect }: SelectableMeshProps) {
  const materials = useMemo(() => getRoomMaterials(), []);

  const fronds = useMemo(() => {
    const specs = [
      { ang: 0.2, r: 0.42, h: 1.44, s: 1.05 },
      { ang: 1.1, r: 0.46, h: 1.38, s: 1.0 },
      { ang: 2.0, r: 0.4, h: 1.48, s: 1.08 },
      { ang: 2.85, r: 0.48, h: 1.32, s: 0.96 },
      { ang: 3.7, r: 0.44, h: 1.4, s: 1.0 },
      { ang: 4.5, r: 0.38, h: 1.46, s: 1.02 },
      { ang: 5.35, r: 0.46, h: 1.34, s: 0.95 },
      { ang: 0.65, r: 0.24, h: 1.52, s: 0.9 },
      { ang: 3.2, r: 0.26, h: 1.5, s: 0.9 },
    ];

    return specs.map((sp) => {
      const start = new THREE.Vector3(Math.cos(sp.ang) * 0.03, 0.36, Math.sin(sp.ang) * 0.03);
      const control = new THREE.Vector3(Math.cos(sp.ang) * (sp.r * 0.45), sp.h * 0.78, Math.sin(sp.ang) * (sp.r * 0.45));
      const end = new THREE.Vector3(Math.cos(sp.ang) * sp.r, sp.h * 0.72, Math.sin(sp.ang) * sp.r);
      return { start, control, end, s: sp.s };
    });
  }, []);

  return (
    <group
      name="CornerPalmPlant"
      position={[1.56, 0, -2.35]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(PALM_ITEM);
      }}
    >
      {/* Matte White Tapered Planter */}
      <mesh position={[0, 0.2, 0]} material={materials.ceramicWhite} castShadow receiveShadow>
        <cylinderGeometry args={[0.165, 0.122, 0.4, 32]} />
      </mesh>
      <mesh position={[0, 0.385, 0]} material={materials.soilDark}>
        <cylinderGeometry args={[0.155, 0.155, 0.018, 24]} />
      </mesh>

      {/* Lush Multi-Frond Palm Canopy */}
      {fronds.map((f, i) => (
        <PalmFrond
          key={`frond-${i}`}
          start={f.start}
          control={f.control}
          end={f.end}
          leafMatA={materials.plantLeafMain}
          leafMatB={materials.plantLeafBright}
          stemMat={materials.plantLeafDark}
          scale={f.s}
        />
      ))}
    </group>
  );
}
