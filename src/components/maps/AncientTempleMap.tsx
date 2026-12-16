import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBrickPavingTexture,
  createSignBoardTexture,
} from './mapTextures';

const SMOKE_PUFFS = 12;

export function AncientTempleMap() {
  const smokeGroupRef = useRef<THREE.Group>(null);
  const lanternGroupRef = useRef<THREE.Group>(null);

  const stoneTex = useMemo(
    () => createBrickPavingTexture('#CFC5B6', '#A79B8B', 72, 72, 6),
    []
  );
  const plaqueTex = useMemo(
    () => createSignBoardTexture('CHÙA CẦU AN', '#7F1D1D', '#FDE047', '#F59E0B'),
    []
  );

  useEffect(() => {
    return () => {
      stoneTex.dispose();
      plaqueTex.dispose();
    };
  }, [stoneTex, plaqueTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Gentle rising incense smoke wisps from the bronze Lư Hương
    if (smokeGroupRef.current) {
      smokeGroupRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const cycle = ((t * 0.36 + idx / SMOKE_PUFFS) % 1);
        mesh.position.y = 1.5 + cycle * 2.25;
        mesh.position.x = Math.sin(t * 1.4 + idx * 1.1) * (0.08 + cycle * 0.28);
        mesh.position.z = Math.cos(t * 1.1 + idx * 0.9) * (0.06 + cycle * 0.22);
        const s = 0.08 + cycle * 0.26;
        mesh.scale.set(s, s * 1.25, s);
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = Math.sin(cycle * Math.PI) * 0.36;
      });
    }

    // Soft swaying hanging red lanterns
    if (lanternGroupRef.current) {
      lanternGroupRef.current.children.forEach((child, i) => {
        child.rotation.z = Math.sin(t * 1.5 + i * 1.2) * 0.08;
      });
    }
  });

  return (
    <group>
      {/* Extended warm tranquil temple hills */}
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[42, 48]} />
        <meshStandardMaterial color="#7C8F67" roughness={0.92} />
      </mesh>

      {/* Diorama Stone Temple Courtyard */}
      <mesh position={[0, -0.15, 0.8]} receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.3, 11.6]} />
        <meshStandardMaterial map={stoneTex} roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.22, 0.8]}>
        <boxGeometry args={[13.3, 0.26, 12.1]} />
        <meshStandardMaterial color="#9E9384" roughness={0.84} />
      </mesh>

      {/* ================= CỔNG TAM QUAN (3-ARCH RED TILED GATE) ================= */}
      <group position={[0, 0, -5.0]}>
        {/* Raised stone base */}
        <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
          <boxGeometry args={[10.4, 0.4, 2.2]} />
          <meshStandardMaterial color="#B5ABA0" roughness={0.85} />
        </mesh>

        {/* Four main vermilion columns */}
        {[-4.3, -1.75, 1.75, 4.3].map((px, idx) => (
          <group key={idx} position={[px, 0.4, 0]}>
            <mesh position={[0, 1.65, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.26, 3.3, 14]} />
              <meshStandardMaterial color="#991B1B" roughness={0.55} />
            </mesh>
            {/* Stone pillar pedestal */}
            <mesh position={[0, 0.16, 0]}>
              <boxGeometry args={[0.64, 0.32, 0.64]} />
              <meshStandardMaterial color="#9C9286" roughness={0.84} />
            </mesh>
          </group>
        ))}

        {/* Side wing ochre masonry walls with arch cutouts */}
        {[-3.02, 3.02].map((wx, idx) => (
          <group key={idx} position={[wx, 2.65, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.3, 1.45, 0.62]} />
              <meshStandardMaterial color="#EED6A8" roughness={0.8} />
            </mesh>
            {/* Side curved red tiled roofs */}
            <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[2.1, 1.15, 4]} />
              <meshStandardMaterial color="#B83227" roughness={0.68} />
            </mesh>
          </group>
        ))}

        {/* Center Grand Pavilion Roof (2 tiers) */}
        <mesh position={[0, 3.5, 0]} castShadow>
          <boxGeometry args={[3.8, 0.85, 0.95]} />
          <meshStandardMaterial color="#F1D9AE" roughness={0.78} />
        </mesh>
        {/* Golden Calligraphy Plaque */}
        <mesh position={[0, 3.52, 0.54]}>
          <boxGeometry args={[2.65, 0.66, 0.1]} />
          <meshStandardMaterial map={plaqueTex} roughness={0.42} />
        </mesh>
        <mesh position={[0, 4.42, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.4, 1.25, 4]} />
          <meshStandardMaterial color="#B83227" roughness={0.66} />
        </mesh>
        <mesh position={[0, 5.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.25, 1.15, 4]} />
          <meshStandardMaterial color="#C8362B" roughness={0.64} />
        </mesh>
        {/* Golden lotus roof finial */}
        <mesh position={[0, 6.22, 0]}>
          <sphereGeometry args={[0.2, 14, 14]} />
          <meshStandardMaterial color="#F5C953" metalness={0.8} roughness={0.22} />
        </mesh>
      </group>

      {/* ================= BRONZE LƯ HƯƠNG + RISING SMOKE ================= */}
      <group position={[0, 0, -3.55]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.84, 0.36, 20]} />
          <meshStandardMaterial color="#A39B8F" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.38, 0.84, 22]} />
          <meshStandardMaterial color="#8B6334" metalness={0.68} roughness={0.3} />
        </mesh>
        {/* Decorative bronze handles */}
        {[-0.58, 0.58].map((hx, i) => (
          <mesh key={i} position={[hx, 0.92, 0]} rotation={[0, 0, i === 0 ? 0.4 : -0.4]}>
            <torusGeometry args={[0.14, 0.04, 10, 18]} />
            <meshStandardMaterial color="#A2743B" metalness={0.7} roughness={0.28} />
          </mesh>
        ))}
        {/* Ash bed & glowing incense sticks */}
        <mesh position={[0, 1.22, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.08, 18]} />
          <meshStandardMaterial color="#5E554D" roughness={0.95} />
        </mesh>
        {[-0.1, 0, 0.1].map((ix, i) => (
          <group key={i} position={[ix, 1.42, 0]} rotation={[0, 0, ix * 1.3]}>
            <mesh>
              <cylinderGeometry args={[0.013, 0.013, 0.38, 8]} />
              <meshStandardMaterial color="#D97706" />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color="#FF5722" emissive="#FF5722" emissiveIntensity={1.8} />
            </mesh>
          </group>
        ))}

        {/* Live drifting translucent incense smoke puffs */}
        <group ref={smokeGroupRef}>
          {Array.from({ length: SMOKE_PUFFS }).map((_, i) => (
            <mesh key={i} position={[0, 1.5, 0]}>
              <sphereGeometry args={[1, 10, 10]} />
              <meshStandardMaterial
                color="#F5F0E8"
                transparent
                opacity={0.25}
                roughness={1}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* ================= HANGING RED LANTERNS ================= */}
      <group ref={lanternGroupRef}>
        {[
          [-3.0, 2.75, -4.3],
          [-1.35, 3.1, -4.3],
          [1.35, 3.1, -4.3],
          [3.0, 2.75, -4.3],
        ].map(([lx, ly, lz], i) => (
          <group key={i} position={[lx, ly, lz]}>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.52, 8]} />
              <meshStandardMaterial color="#F5C953" />
            </mesh>
            <mesh scale={[1, 1.15, 1]} castShadow>
              <sphereGeometry args={[0.24, 16, 14]} />
              <meshStandardMaterial
                color="#DC2626"
                emissive="#EF4444"
                emissiveIntensity={1.1}
                roughness={0.38}
              />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.03, 0.045, 0.22, 8]} />
              <meshStandardMaterial color="#F5C953" />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= CÂY BỒ ĐỀ (LEFT) & HOA MAI VÀNG (RIGHT) ================= */}
      {/* Sacred Bodhi Tree (Lush green canopy) */}
      <group position={[-5.1, 0, -2.1]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.34, 2.7, 12]} />
          <meshStandardMaterial color="#6D4C3D" roughness={0.88} />
        </mesh>
        <mesh position={[0, 3.1, 0]} castShadow>
          <sphereGeometry args={[1.3, 18, 14]} />
          <meshStandardMaterial color="#3A7D44" roughness={0.8} />
        </mesh>
        <mesh position={[0.75, 2.75, 0.45]} castShadow>
          <sphereGeometry args={[0.88, 16, 12]} />
          <meshStandardMaterial color="#4D9454" roughness={0.78} />
        </mesh>
        <mesh position={[-0.7, 2.85, -0.3]} castShadow>
          <sphereGeometry args={[0.92, 16, 12]} />
          <meshStandardMaterial color="#2F6A38" roughness={0.82} />
        </mesh>
      </group>

      {/* Golden Hoa Mai Blossom Tree */}
      <group position={[5.0, 0, -2.0]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.28, 2.5, 12]} />
          <meshStandardMaterial color="#5C4033" roughness={0.86} />
        </mesh>
        <mesh position={[0, 2.85, 0]} castShadow>
          <sphereGeometry args={[1.15, 18, 14]} />
          <meshStandardMaterial color="#FACC15" roughness={0.72} />
        </mesh>
        <mesh position={[-0.72, 2.45, 0.35]} castShadow>
          <sphereGeometry args={[0.76, 16, 12]} />
          <meshStandardMaterial color="#FDE047" roughness={0.7} />
        </mesh>
        <mesh position={[0.68, 2.55, -0.25]} castShadow>
          <sphereGeometry args={[0.8, 16, 12]} />
          <meshStandardMaterial color="#EAB308" roughness={0.74} />
        </mesh>
      </group>
    </group>
  );
}
