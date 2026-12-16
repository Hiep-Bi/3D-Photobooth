import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDayId } from '../../data/maps3d';
import {
  createBrickPavingTexture,
  createNeonCafeSignTexture,
} from './mapTextures';

interface Apartment42MapProps {
  timeOfDay?: TimeOfDayId;
}

const BALCONY_PALETTE = [
  { glow: '#FBBF24', interior: '#FEF3C7' }, // warm gold
  { glow: '#F472B6', interior: '#FCE7F3' }, // pastel pink
  { glow: '#22D3EE', interior: '#CFFAFE' }, // neon cyan
  { glow: '#FB923C', interior: '#FFEDD5' }, // cozy amber
  { glow: '#A78BFA', interior: '#EDE9FE' }, // soft lavender
  { glow: '#34D399', interior: '#D1FAE5' }, // mint green
];

const FLOORS = 9;
const COLS = 5;

export function Apartment42Map({ timeOfDay = 'night' }: Apartment42MapProps) {
  const pulseSignRef = useRef<THREE.Group>(null);

  const plazaTex = useMemo(
    () => createBrickPavingTexture('#7C838E', '#575E68', 58, 58, 7),
    []
  );

  // 6 Vibrant Neon Café Signboard Textures mounted across the iconic 9-floor facade
  const cafeSigns = useMemo(
    () => [
      {
        tex: createNeonCafeSignTexture('SAIGON ƠI', 'CAFÉ & BOUTIQUE · 5F', '#18181B', '#F472B6', '#FDE68A'),
        pos: [-2.85, 5.2, 1.52] as [number, number, number],
        w: 1.78,
        h: 0.66,
      },
      {
        tex: createNeonCafeSignTexture('THE LETTER', 'COFFEE & TEA · 6F', '#1E1B4B', '#22D3EE', '#A5F3FC'),
        pos: [1.45, 6.28, 1.52] as [number, number, number],
        w: 1.85,
        h: 0.68,
      },
      {
        tex: createNeonCafeSignTexture('PARTTEA', 'ENGLISH TEA ROOM · 4F', '#3B0764', '#E879F9', '#FDE047'),
        pos: [0.0, 4.15, 1.52] as [number, number, number],
        w: 1.72,
        h: 0.64,
      },
      {
        tex: createNeonCafeSignTexture('BOO COFFEE', 'ROOFTOP VIEW · 8F', '#0F172A', '#FB923C', '#FEF08A'),
        pos: [-1.42, 8.42, 1.52] as [number, number, number],
        w: 1.78,
        h: 0.66,
      },
      {
        tex: createNeonCafeSignTexture('THINKER', '& DREAMER · 3F', '#064E3B', '#34D399', '#D1FAE5'),
        pos: [2.85, 3.1, 1.52] as [number, number, number],
        w: 1.7,
        h: 0.64,
      },
      {
        tex: createNeonCafeSignTexture('42 NGUYỄN HUỆ', 'CAFE APARTMENT · SAIGON', '#7F1D1D', '#FACC15', '#FEF08A'),
        pos: [0, 1.98, 1.58] as [number, number, number],
        w: 3.1,
        h: 0.72,
      },
    ],
    []
  );

  useEffect(() => {
    return () => {
      plazaTex.dispose();
      cafeSigns.forEach((s) => s.tex.dispose());
    };
  }, [plazaTex, cafeSigns]);

  // Precompute all 45 balcony cells (9 floors × 5 columns) deterministically
  const balconyCells = useMemo(() => {
    const cells: {
      floor: number;
      col: number;
      x: number;
      y: number;
      glow: string;
      interior: string;
      hasVines: boolean;
      hasAcUnit: boolean;
    }[] = [];

    for (let f = 1; f < FLOORS; f++) {
      for (let c = 0; c < COLS; c++) {
        const seed = f * 13 + c * 7;
        const pal = BALCONY_PALETTE[seed % BALCONY_PALETTE.length];
        cells.push({
          floor: f,
          col: c,
          x: (c - 2) * 1.46,
          y: 1.15 + f * 1.06,
          glow: pal.glow,
          interior: pal.interior,
          hasVines: seed % 2 === 0,
          hasAcUnit: seed % 3 === 1,
        });
      }
    }
    return cells;
  }, []);

  useFrame((state) => {
    if (pulseSignRef.current) {
      const t = state.clock.elapsedTime;
      pulseSignRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          const base = timeOfDay === 'day' ? 0.35 : 1.25;
          mat.emissiveIntensity = base + Math.sin(t * 2.2 + idx * 1.1) * 0.22;
        }
      });
    }
  });

  const balconyGlowIntensity = timeOfDay === 'day' ? 0.35 : timeOfDay === 'sunset' ? 1.1 : 1.75;

  return (
    <group>
      {/* Extended Nguyen Hue Walking Street Ground */}
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[46, 48]} />
        <meshStandardMaterial color="#1E2433" roughness={0.94} />
      </mesh>

      {/* Wide Granite-Brick Nguyen Hue Walking Street Plaza */}
      <mesh position={[0, -0.15, 1.2]} receiveShadow>
        <boxGeometry args={[15.2, 0.3, 14.5]} />
        <meshStandardMaterial map={plazaTex} roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.22, 1.2]}>
        <boxGeometry args={[15.6, 0.24, 14.9]} />
        <meshStandardMaterial color="#3B4252" roughness={0.88} />
      </mesh>

      {/* Subtle Decorative Pedestrian Light Strip on Walking Street */}
      <mesh position={[0, 0.015, 2.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.6, 0.26]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0EA5E9"
          emissiveIntensity={timeOfDay === 'day' ? 0.2 : 1.1}
        />
      </mesh>

      {/* ================= CHUNG CƯ CŨ 42 NGUYỄN HUỆ (9-STORY CAFE APARTMENT) ================= */}
      <group position={[0, 0, -5.8]}>
        {/* Main 9-Story Vintage Concrete Building Shell */}
        <mesh position={[0, 5.45, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[8.1, 10.9, 2.8]} />
          <meshStandardMaterial color="#B5A68E" roughness={0.88} />
        </mesh>

        {/* Ground Floor Fahasa Bookstore & Café Arcade */}
        <mesh position={[0, 0.9, 1.18]}>
          <boxGeometry args={[7.4, 1.75, 0.14]} />
          <meshStandardMaterial
            color="#FEF3C7"
            emissive="#F59E0B"
            emissiveIntensity={balconyGlowIntensity * 0.65}
            roughness={0.35}
          />
        </mesh>
        {/* Ground floor structural concrete columns */}
        {[-3.65, -1.8, 1.8, 3.65].map((cx, ci) => (
          <mesh key={ci} position={[cx, 0.95, 1.28]} castShadow>
            <boxGeometry args={[0.38, 1.9, 0.34]} />
            <meshStandardMaterial color="#9F9078" roughness={0.86} />
          </mesh>
        ))}

        {/* Horizontal Concrete Floor Slabs & Vertical Grid Fin Dividers */}
        {Array.from({ length: FLOORS }, (_, f) => (
          <mesh key={f} position={[0, 1.85 + f * 1.06, 1.25]} castShadow>
            <boxGeometry args={[8.22, 0.13, 0.42]} />
            <meshStandardMaterial color="#9E8F77" roughness={0.85} />
          </mesh>
        ))}
        {[-3.68, -2.2, -0.73, 0.73, 2.2, 3.68].map((vx, vi) => (
          <mesh key={vi} position={[vx, 6.2, 1.22]} castShadow>
            <boxGeometry args={[0.14, 8.95, 0.34]} />
            <meshStandardMaterial color="#9A8B73" roughness={0.86} />
          </mesh>
        ))}

        {/* 40 Glowing Multi-Color Balcony Cafés + Trailing Vines & Railings */}
        {balconyCells.map((cell) => (
          <group key={`${cell.floor}-${cell.col}`} position={[cell.x, cell.y, 1.18]}>
            {/* Glowing Interior Café Window/Wall */}
            <mesh position={[0, 0.08, -0.02]}>
              <planeGeometry args={[1.28, 0.88]} />
              <meshStandardMaterial
                color={cell.interior}
                emissive={cell.glow}
                emissiveIntensity={balconyGlowIntensity}
                roughness={0.32}
              />
            </mesh>
            {/* Dark Iron Balcony Railing */}
            <mesh position={[0, -0.18, 0.24]}>
              <boxGeometry args={[1.32, 0.36, 0.04]} />
              <meshStandardMaterial color="#27272A" metalness={0.5} roughness={0.5} />
            </mesh>
            {/* Cascading Hanging Balcony Plants (Cây xanh rủ xuống từ ban công) */}
            {cell.hasVines && (
              <group position={[(cell.col % 2 === 0 ? -0.35 : 0.35), -0.05, 0.28]}>
                <mesh>
                  <sphereGeometry args={[0.2, 8, 8]} />
                  <meshStandardMaterial color="#15803D" roughness={0.82} />
                </mesh>
                <mesh position={[0.04, -0.26, 0.02]} scale={[0.7, 1.45, 0.6]}>
                  <sphereGeometry args={[0.15, 8, 8]} />
                  <meshStandardMaterial color="#22C55E" roughness={0.82} />
                </mesh>
              </group>
            )}
            {/* Vintage Air-Conditioner Outdoor Unit */}
            {cell.hasAcUnit && (
              <mesh position={[0.42, 0.28, 0.16]}>
                <boxGeometry args={[0.3, 0.22, 0.16]} />
                <meshStandardMaterial color="#E5E7EB" roughness={0.68} />
              </mesh>
            )}
          </group>
        ))}

        {/* 6 Glowing Neon Café Signboards Mounted on Balconies */}
        <group ref={pulseSignRef}>
          {cafeSigns.map((sign, si) => (
            <mesh key={si} position={sign.pos}>
              <boxGeometry args={[sign.w, sign.h, 0.09]} />
              <meshStandardMaterial
                map={sign.tex}
                emissive="#FFFFFF"
                emissiveMap={sign.tex}
                emissiveIntensity={timeOfDay === 'day' ? 0.35 : 1.25}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>

        {/* Rooftop Water Tank, Neon Edge & Skyline Parapet */}
        <mesh position={[0, 11.05, -0.15]}>
          <boxGeometry args={[8.28, 0.32, 2.95]} />
          <meshStandardMaterial color="#78716C" roughness={0.85} />
        </mesh>
        <mesh position={[2.6, 11.75, -0.5]} castShadow>
          <cylinderGeometry args={[0.55, 0.55, 1.15, 14]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.28} />
        </mesh>

        {/* Neighboring Silhouette Saigon Buildings Left & Right for Depth */}
        <mesh position={[-6.4, 4.2, -1.0]} castShadow>
          <boxGeometry args={[4.2, 8.4, 3.0]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[6.5, 5.2, -1.0]} castShadow>
          <boxGeometry args={[4.4, 10.4, 3.0]} />
          <meshStandardMaterial color="#1E293B" roughness={0.75} />
        </mesh>

        {/* Vibrant Colorful Building Glow Spill onto Walking Street */}
        <pointLight
          position={[-2.4, 4.5, 3.2]}
          color="#F472B6"
          intensity={timeOfDay === 'day' ? 2 : 9}
          distance={14}
          decay={2}
        />
        <pointLight
          position={[2.4, 5.0, 3.2]}
          color="#22D3EE"
          intensity={timeOfDay === 'day' ? 2 : 9}
          distance={14}
          decay={2}
        />
      </group>

      {/* ================= NGUYỄN HUỆ STREET FURNITURE, LAMPS & PLANTERS ================= */}
      {/* Sleek Modern Wooden Street Benches */}
      {[
        { pos: [-4.6, 0, 1.4] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [4.6, 0, 1.4] as [number, number, number], rotY: -Math.PI / 2 },
      ].map((b, bi) => (
        <group key={bi} position={b.pos} rotation={[0, b.rotY, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.12, 0.62]} />
            <meshStandardMaterial color="#92400E" roughness={0.72} />
          </mesh>
          {[-0.78, 0.78].map((lx, li) => (
            <mesh key={li} position={[lx, 0.22, 0]} castShadow>
              <boxGeometry args={[0.16, 0.44, 0.56]} />
              <meshStandardMaterial color="#3F3F46" metalness={0.5} roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Modern Glowing Walking Street Lamps + Potted Trees */}
      {[
        [-5.6, -1.6],
        [5.6, -1.6],
        [-5.6, 4.2],
        [5.6, 4.2],
      ].map(([lx, lz], li) => (
        <group key={li} position={[lx, 0, lz]}>
          {/* Square Concrete Planter + Tropical Tree */}
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 0.68, 1.15]} />
            <meshStandardMaterial color="#52525B" roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 1.7, 10]} />
            <meshStandardMaterial color="#5C4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.55, 0]} castShadow>
            <dodecahedronGeometry args={[0.88, 1]} />
            <meshStandardMaterial color="#166534" roughness={0.82} />
          </mesh>
          {/* Sleek Streetlamp Post next to planter */}
          <group position={[lx < 0 ? 0.85 : -0.85, 0, 0]}>
            <mesh position={[0, 2.1, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.08, 4.2, 10]} />
              <meshStandardMaterial color="#27272A" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 4.25, 0]}>
              <sphereGeometry args={[0.2, 12, 12]} />
              <meshStandardMaterial
                color="#FEF9C3"
                emissive="#FDE047"
                emissiveIntensity={timeOfDay === 'day' ? 0.3 : 2.1}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
