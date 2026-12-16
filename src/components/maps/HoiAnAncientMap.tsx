import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBrickPavingTexture,
  createSignBoardTexture,
} from './mapTextures';

const LANTERN_COLORS = [
  '#EF4444',
  '#F59E0B',
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#EAB308',
];

export function HoiAnAncientMap() {
  const lanternsRef = useRef<THREE.Group>(null);

  const cobbleTex = useMemo(
    () => createBrickPavingTexture('#8D7B6B', '#6A5B4F', 64, 52, 6),
    []
  );
  const signTex = useMemo(
    () => createSignBoardTexture('PHỐ CỔ HỘI AN', '#7C1D1B', '#F8D46A'),
    []
  );

  useEffect(() => {
    return () => {
      cobbleTex.dispose();
      signTex.dispose();
    };
  }, [cobbleTex, signTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (lanternsRef.current) {
      lanternsRef.current.children.forEach((row, rIdx) => {
        row.children.forEach((node, lIdx) => {
          if (node.name === 'lantern') {
            node.rotation.z = Math.sin(t * 1.6 + rIdx + lIdx * 0.7) * 0.08;
          }
        });
      });
    }
  });

  return (
    <group>
      {/* Extended night-time old quarter ground */}
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[42, 48]} />
        <meshStandardMaterial color="#3A313D" roughness={0.95} />
      </mesh>

      {/* Cobblestone Diorama Street Platform */}
      <mesh position={[0, -0.15, 0.5]} receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.3, 12.2]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.88} />
      </mesh>
      <mesh position={[0, -0.22, 0.5]}>
        <boxGeometry args={[13.2, 0.26, 12.6]} />
        <meshStandardMaterial color="#6A5B4E" roughness={0.86} />
      </mesh>

      {/* Miniature Golden Ochre Hoi An Shophouses with Brown Terracotta Roofs */}
      {[
        { pos: [-4.6, 0, -5.6] as [number, number, number], rotY: 0.06, w: 4.1, h: 3.9 },
        { pos: [0, 0, -5.8] as [number, number, number], rotY: 0, w: 4.8, h: 4.5 },
        { pos: [4.6, 0, -5.6] as [number, number, number], rotY: -0.06, w: 4.1, h: 3.85 },
      ].map((house, i) => (
        <group key={i} position={house.pos} rotation={[0, house.rotY, 0]}>
          {/* Golden ochre stucco wall */}
          <mesh position={[0, house.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[house.w, house.h, 2.8]} />
            <meshStandardMaterial
              color={i === 1 ? '#E8B647' : '#DDA236'}
              roughness={0.82}
            />
          </mesh>
          {/* Dark brown wooden balcony trim */}
          <mesh position={[0, house.h * 0.55, 1.44]}>
            <boxGeometry args={[house.w + 0.12, 0.2, 0.16]} />
            <meshStandardMaterial color="#4D2B1B" roughness={0.72} />
          </mesh>
          {/* Wooden folding shop doors */}
          <mesh position={[0, 1.08, 1.43]} castShadow>
            <boxGeometry args={[1.55, 2.15, 0.12]} />
            <meshStandardMaterial color="#4B2818" roughness={0.7} />
          </mesh>
          {/* Teal wooden louvered shutters */}
          {[-1.25, 1.25].map((wx, wi) => (
            <mesh key={wi} position={[wx, house.h * 0.76, 1.43]}>
              <boxGeometry args={[0.78, 0.86, 0.1]} />
              <meshStandardMaterial color="#2D6A62" roughness={0.68} />
            </mesh>
          ))}
          {/* Brown terracotta Yin-Yang tiled roof */}
          <mesh
            position={[0, house.h + 0.65, 0]}
            rotation={[0, Math.PI / 4, 0]}
            castShadow
          >
            <coneGeometry args={[house.w * 0.78, 1.5, 4]} />
            <meshStandardMaterial color="#6D3324" roughness={0.78} />
          </mesh>
          {i === 1 && (
            <mesh position={[0, 2.55, 1.52]}>
              <boxGeometry args={[2.6, 0.64, 0.08]} />
              <meshStandardMaterial map={signTex} roughness={0.42} />
            </mesh>
          )}
        </group>
      ))}

      {/* ================= GIÀN HOA GIẤY HỒNG (BOUGAINVILLEA TRELLIS) ================= */}
      {[
        { pos: [-5.6, 0, -2.5] as [number, number, number], flip: 1 },
        { pos: [5.6, 0, -2.5] as [number, number, number], flip: -1 },
      ].map((trellis, tIdx) => (
        <group key={tIdx} position={trellis.pos}>
          {/* Wooden planter & trellis posts */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <boxGeometry args={[0.9, 0.64, 1.2]} />
            <meshStandardMaterial color="#7C4A2D" roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.75, -0.3]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 3.1, 10]} />
            <meshStandardMaterial color="#593522" roughness={0.85} />
          </mesh>
          <mesh
            position={[trellis.flip * 0.55, 3.15, -0.1]}
            rotation={[0, 0, trellis.flip * -0.18]}
          >
            <boxGeometry args={[1.6, 0.1, 1.2]} />
            <meshStandardMaterial color="#593522" roughness={0.84} />
          </mesh>
          {/* Cascading vibrant pink & magenta bougainvillea clusters */}
          {[
            [0.05, 2.6, 0.05, 0.55, '#EC4899'],
            [trellis.flip * 0.55, 3.15, 0.1, 0.62, '#F43F5E'],
            [trellis.flip * 1.05, 3.0, -0.12, 0.52, '#EC4899'],
            [trellis.flip * 0.3, 3.35, -0.25, 0.5, '#DB2777'],
            [trellis.flip * 0.85, 2.68, 0.25, 0.42, '#F472B6'],
            [0.0, 2.05, 0.18, 0.42, '#3F7D4C'],
            [trellis.flip * 0.45, 2.85, -0.2, 0.44, '#3F7D4C'],
          ].map(([bx, by, bz, br, col], bIdx) => (
            <mesh
              key={bIdx}
              position={[bx as number, by as number, bz as number]}
              castShadow
            >
              <sphereGeometry args={[br as number, 14, 12]} />
              <meshStandardMaterial color={col as string} roughness={0.76} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================= MULTICOLOR GLOWING NIGHT LANTERNS ================= */}
      <group ref={lanternsRef}>
        {[-3.4, -0.6, 2.2].map((zPos, rowIdx) => (
          <group key={rowIdx} position={[0, 4.1, zPos]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 12.2, 8]} />
              <meshStandardMaterial color="#2E1C14" />
            </mesh>
            {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((lx, lIdx) => {
              const sag = Math.cos((lx / 5.6) * (Math.PI / 2)) * 0.48;
              const col =
                LANTERN_COLORS[(rowIdx * 2 + lIdx) % LANTERN_COLORS.length];
              return (
                <group key={lIdx} name="lantern" position={[lx, -0.22 - sag, 0]}>
                  <mesh scale={[1, 1.2, 1]} castShadow>
                    <sphereGeometry args={[0.25, 16, 14]} />
                    <meshStandardMaterial
                      color={col}
                      emissive={col}
                      emissiveIntensity={1.35}
                      roughness={0.32}
                    />
                  </mesh>
                  <mesh position={[0, 0.27, 0]}>
                    <cylinderGeometry args={[0.09, 0.1, 0.06, 12]} />
                    <meshStandardMaterial color="#F5C953" metalness={0.7} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, -0.34, 0]}>
                    <cylinderGeometry args={[0.025, 0.04, 0.2, 8]} />
                    <meshStandardMaterial color="#F5C953" />
                  </mesh>
                </group>
              );
            })}
          </group>
        ))}
      </group>

      {/* Cozy Vintage Hoi An Wooden Tea Tables & Street Benches */}
      {[
        { pos: [-3.9, 0, 1.4] as [number, number, number], rotY: 0.35 },
        { pos: [3.9, 0, 1.5] as [number, number, number], rotY: -0.35 },
      ].map((spot, si) => (
        <group key={si} position={spot.pos} rotation={[0, spot.rotY, 0]}>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.06, 0.65]} />
            <meshStandardMaterial color="#5C341E" roughness={0.76} />
          </mesh>
          {[
            [-0.36, -0.24],
            [0.36, -0.24],
            [-0.36, 0.24],
            [0.36, 0.24],
          ].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.24, lz]}>
              <boxGeometry args={[0.055, 0.48, 0.055]} />
              <meshStandardMaterial color="#452414" roughness={0.8} />
            </mesh>
          ))}
          {/* Herbal Mot tea cups & glowing tabletop lantern */}
          <mesh position={[-0.16, 0.56, 0]}>
            <cylinderGeometry args={[0.055, 0.042, 0.14, 10]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.35} />
          </mesh>
          <mesh position={[0.18, 0.62, -0.05]}>
            <sphereGeometry args={[0.12, 12, 10]} />
            <meshStandardMaterial
              color="#F97316"
              emissive="#FB923C"
              emissiveIntensity={1.45}
            />
          </mesh>
          {/* Low wooden stools */}
          {[-0.65, 0.65].map((sx, sti) => (
            <mesh key={sti} position={[sx, 0.17, 0]} castShadow>
              <boxGeometry args={[0.3, 0.34, 0.3]} />
              <meshStandardMaterial color="#6D3B22" roughness={0.78} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Warm romantic lantern glow lights */}
      <pointLight position={[-2.8, 3.4, -1.6]} color="#FFB057" intensity={9} distance={15} decay={2} />
      <pointLight position={[2.8, 3.4, 0.6]} color="#FF8657" intensity={9} distance={15} decay={2} />
    </group>
  );
}
