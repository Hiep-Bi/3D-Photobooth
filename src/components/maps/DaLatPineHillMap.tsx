import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createSignBoardTexture } from './mapTextures';

function MultiTierPineTree({
  position,
  scale = 1,
  tint = '#2D6A4F',
}: {
  position: [number, number, number];
  scale?: number;
  tint?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.9, 10]} />
        <meshStandardMaterial color="#6A4A36" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow>
        <coneGeometry args={[1.28, 1.85, 10]} />
        <meshStandardMaterial color={tint} roughness={0.82} />
      </mesh>
      <mesh position={[0, 3.15, 0]} castShadow>
        <coneGeometry args={[1.0, 1.75, 10]} />
        <meshStandardMaterial color={tint} roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.15, 0]} castShadow>
        <coneGeometry args={[0.72, 1.55, 10]} />
        <meshStandardMaterial color={tint} roughness={0.78} />
      </mesh>
      <mesh position={[0, 4.95, 0]} castShadow>
        <coneGeometry args={[0.42, 1.15, 10]} />
        <meshStandardMaterial color={tint} roughness={0.76} />
      </mesh>
    </group>
  );
}

export function DaLatPineHillMap() {
  const sign1Tex = useMemo(
    () => createSignBoardTexture('ĐỒI THÔNG ĐÀ LẠT', '#6D4325', '#FFF8E8', '#A67C52'),
    []
  );
  const sign2Tex = useMemo(
    () => createSignBoardTexture('TIỆM CÀ PHÊ CHILL', '#7C4D2B', '#FDE68A', '#B48356'),
    []
  );

  useEffect(() => {
    return () => {
      sign1Tex.dispose();
      sign2Tex.dispose();
    };
  }, [sign1Tex, sign2Tex]);

  const pines: { pos: [number, number, number]; scale: number; tint: string }[] = [
    { pos: [-5.8, 0, -5.8], scale: 1.15, tint: '#2B6247' },
    { pos: [-2.8, 0.15, -6.5], scale: 1.32, tint: '#337153' },
    { pos: [0.5, 0.2, -6.8], scale: 1.24, tint: '#265840' },
    { pos: [3.6, 0.12, -6.2], scale: 1.36, tint: '#357456' },
    { pos: [6.2, 0, -4.8], scale: 1.1, tint: '#2B6247' },
    { pos: [-6.8, 0, -2.0], scale: 1.08, tint: '#377758' },
    { pos: [6.9, 0, -1.2], scale: 1.18, tint: '#2A6046' },
    { pos: [-6.6, 0, 2.4], scale: 0.96, tint: '#337153' },
    { pos: [6.5, 0, 2.8], scale: 0.94, tint: '#265840' },
    { pos: [-8.5, 0.4, -9.2], scale: 1.48, tint: '#3E7A5D' },
    { pos: [8.4, 0.4, -8.8], scale: 1.5, tint: '#3E7A5D' },
  ];

  const wildflowers: [number, number, number, string][] = [
    [-2.4, 0.06, 1.8, '#F9A8D4'],
    [-2.1, 0.06, 2.2, '#FDE047'],
    [2.6, 0.06, -1.5, '#F9A8D4'],
    [3.1, 0.06, -1.1, '#FFFFFF'],
    [-3.4, 0.06, -2.8, '#FDE047'],
    [1.8, 0.06, 3.2, '#FBCFE8'],
    [-1.2, 0.06, -3.4, '#FFFFFF'],
  ];

  return (
    <group>
      {/* Extended rolling pastel-mist highland valley */}
      <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[48, 48]} />
        <meshStandardMaterial color="#6D9B71" roughness={0.92} />
      </mesh>

      {/* Gently sloped green Da Lat meadow diorama plateau */}
      <mesh position={[0, -0.22, 0.4]} receiveShadow castShadow>
        <cylinderGeometry args={[7.4, 8.2, 0.44, 40]} />
        <meshStandardMaterial color="#7CB37A" roughness={0.9} />
      </mesh>

      {/* Soft sloped green hillside mounds framing the back & sides */}
      <mesh position={[-4.2, -0.35, -7.2]} scale={[1.6, 0.45, 1.1]} receiveShadow>
        <sphereGeometry args={[4.4, 24, 16]} />
        <meshStandardMaterial color="#679D6B" roughness={0.92} />
      </mesh>
      <mesh position={[4.5, -0.35, -7.0]} scale={[1.7, 0.5, 1.15]} receiveShadow>
        <sphereGeometry args={[4.5, 24, 16]} />
        <meshStandardMaterial color="#5F9464" roughness={0.92} />
      </mesh>

      {/* Stepping stone footpath across the grass */}
      {[
        [0, 0.02, 3.6],
        [-0.4, 0.02, 2.3],
        [0.2, 0.02, 1.0],
        [-0.25, 0.02, -0.4],
        [0.3, 0.02, -1.8],
        [-0.1, 0.02, -3.1],
      ].map(([sx, sy, sz], i) => (
        <mesh key={i} position={[sx, sy, sz]} rotation={[-Math.PI / 2, 0, i * 0.5]} receiveShadow>
          <circleGeometry args={[0.42 + (i % 2) * 0.08, 12]} />
          <meshStandardMaterial color="#D6CFC2" roughness={0.86} />
        </mesh>
      ))}

      {/* ================= MULTI-TIERED PINE FOREST ================= */}
      {pines.map((p, idx) => (
        <MultiTierPineTree key={idx} position={p.pos} scale={p.scale} tint={p.tint} />
      ))}

      {/* ================= WOODEN DIRECTIONAL SIGNPOST ================= */}
      <group position={[-3.4, 0, -2.5]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 2.5, 10]} />
          <meshStandardMaterial color="#6B4226" roughness={0.86} />
        </mesh>
        <mesh position={[0.45, 2.05, 0.06]} rotation={[0, 0.1, 0.04]} castShadow>
          <boxGeometry args={[1.65, 0.42, 0.08]} />
          <meshStandardMaterial map={sign1Tex} roughness={0.72} />
        </mesh>
        <mesh position={[-0.38, 1.52, -0.06]} rotation={[0, -0.18, -0.05]} castShadow>
          <boxGeometry args={[1.55, 0.4, 0.08]} />
          <meshStandardMaterial map={sign2Tex} roughness={0.72} />
        </mesh>
      </group>

      {/* ================= COZY CHILL WOODEN BENCH ================= */}
      <group position={[3.35, 0, -2.45]} rotation={[0, -0.42, 0]}>
        {/* Bench legs */}
        {[-0.85, 0.85].map((lx, i) => (
          <group key={i} position={[lx, 0, 0]}>
            <mesh position={[0, 0.25, 0.24]} castShadow>
              <boxGeometry args={[0.1, 0.5, 0.1]} />
              <meshStandardMaterial color="#4A2F1D" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.52, -0.24]} castShadow>
              <boxGeometry args={[0.1, 1.04, 0.1]} />
              <meshStandardMaterial color="#4A2F1D" roughness={0.82} />
            </mesh>
          </group>
        ))}
        {/* Slatted wooden seat */}
        <mesh position={[0, 0.5, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.09, 0.68]} />
          <meshStandardMaterial color="#9A6842" roughness={0.74} />
        </mesh>
        {/* Slatted backrest */}
        <mesh position={[0, 0.92, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[2.1, 0.34, 0.08]} />
          <meshStandardMaterial color="#9A6842" roughness={0.74} />
        </mesh>
      </group>

      {/* Pastel Wildflower Tufts */}
      {wildflowers.map(([fx, fy, fz, col], idx) => (
        <group key={idx} position={[fx, fy, fz]}>
          <mesh>
            <sphereGeometry args={[0.1, 10, 8]} />
            <meshStandardMaterial color={col} roughness={0.65} />
          </mesh>
          <mesh position={[0.14, -0.02, 0.08]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color="#FDE047" roughness={0.65} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
