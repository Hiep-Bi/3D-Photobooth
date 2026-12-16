import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBrickPavingTexture,
  createSignBoardTexture,
  createSoftParticleTexture,
} from './mapTextures';

const SNOW_COUNT = 260;

export function NoelStreetMap() {
  const snowPointsRef = useRef<THREE.Points>(null);
  const ledGroupRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Mesh>(null);

  const brickTex = useMemo(
    () => createBrickPavingTexture('#917E73', '#665850', 64, 38, 6),
    []
  );
  const signTex = useMemo(
    () => createSignBoardTexture('NOEL 2026 · VIỆT NAM', '#8C1D18', '#FDE68A'),
    []
  );
  const snowTex = useMemo(() => createSoftParticleTexture(), []);

  useEffect(() => {
    return () => {
      brickTex.dispose();
      signTex.dispose();
      snowTex.dispose();
    };
  }, [brickTex, signTex, snowTex]);

  // Deterministic initial snow particles + per-flake fall speeds
  const { snowGeo, snowSpeeds, snowDrift } = useMemo(() => {
    const positions = new Float32Array(SNOW_COUNT * 3);
    const speeds = new Float32Array(SNOW_COUNT);
    const drift = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      const seed = i * 12.9898;
      const rx = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(seed + 1.7) * 24634.6345) % 1 + 1) % 1;
      const rz = ((Math.sin(seed + 3.3) * 19283.1928) % 1 + 1) % 1;
      positions[i * 3] = (rx - 0.5) * 18;
      positions[i * 3 + 1] = ry * 11 + 0.4;
      positions[i * 3 + 2] = (rz - 0.5) * 18;
      speeds[i] = 0.7 + (i % 7) * 0.14;
      drift[i] = (i % 5) * 0.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { snowGeo: geo, snowSpeeds: speeds, snowDrift: drift };
  }, []);

  useEffect(() => () => snowGeo.dispose(), [snowGeo]);

  // Spiral LED light positions wrapping around the giant 3D Christmas Tree
  const ledBulbs = useMemo(() => {
    const bulbs: { pos: [number, number, number]; color: string }[] = [];
    const palette = ['#FDE047', '#EF4444', '#38BDF8', '#F472B6', '#4ADE80'];
    const total = 44;
    for (let i = 0; i < total; i++) {
      const ratio = i / (total - 1);
      const y = 1.15 + ratio * 4.9;
      const r = (1 - ratio * 0.88) * 1.92;
      const angle = ratio * Math.PI * 8.5;
      bulbs.push({
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        color: palette[i % palette.length],
      });
    }
    return bulbs;
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // Animate 3D falling snow particles cleanly without allocations
    if (snowPointsRef.current) {
      const posAttr = snowPointsRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < SNOW_COUNT; i++) {
        let y = arr[i * 3 + 1] - snowSpeeds[i] * dt;
        if (y < 0.15) y = 11.2;
        arr[i * 3 + 1] = y;
        arr[i * 3] += Math.sin(t * 0.8 + snowDrift[i]) * 0.18 * dt;
      }
      posAttr.needsUpdate = true;
    }

    // Gentle star shimmer rotation
    if (starRef.current) {
      starRef.current.rotation.y = t * 0.85;
    }

    // Subtle LED pulse on tree lights
    if (ledGroupRef.current) {
      ledGroupRef.current.rotation.y = Math.sin(t * 0.25) * 0.03;
    }
  });

  return (
    <group>
      {/* Extended snowy winter horizon base */}
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[42, 48]} />
        <meshStandardMaterial color="#DCE6F5" roughness={0.92} />
      </mesh>

      {/* Raised Diorama Brick Plaza Deck (12.8 x 12.8 walkable festive stage) */}
      <mesh position={[0, -0.15, 0.6]} receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.3, 12.2]} />
        <meshStandardMaterial map={brickTex} roughness={0.86} />
      </mesh>
      {/* Frosty stone curb border */}
      <mesh position={[0, -0.22, 0.6]} receiveShadow>
        <boxGeometry args={[13.3, 0.26, 12.7]} />
        <meshStandardMaterial color="#E6EEF9" roughness={0.82} />
      </mesh>

      {/* ================= GIANT 3D CHRISTMAS TREE ================= */}
      <group position={[0, 0, -4.5]}>
        {/* Wooden tree base & trunk */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.48, 1.1, 14]} />
          <meshStandardMaterial color="#5C3A21" roughness={0.85} />
        </mesh>

        {/* 4 Layered Evergreen Cones with subtle snowy rims */}
        {[
          { y: 1.85, r: 2.05, h: 2.1, col: '#14532D' },
          { y: 3.1, r: 1.68, h: 1.9, col: '#166534' },
          { y: 4.3, r: 1.26, h: 1.7, col: '#15803D' },
          { y: 5.35, r: 0.82, h: 1.45, col: '#168A42' },
        ].map((tier, idx) => (
          <mesh key={idx} position={[0, tier.y, 0]} castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 16]} />
            <meshStandardMaterial color={tier.col} roughness={0.78} />
          </mesh>
        ))}

        {/* Glowing LED Fairy Lights & Ornaments */}
        <group ref={ledGroupRef}>
          {ledBulbs.map((b, i) => (
            <mesh key={i} position={b.pos}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial
                color={b.color}
                emissive={b.color}
                emissiveIntensity={1.55}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        {/* Glowing Golden Star Topper */}
        <mesh ref={starRef} position={[0, 6.28, 0]} castShadow>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color="#FDE047"
            emissive="#FACC15"
            emissiveIntensity={1.8}
            metalness={0.65}
            roughness={0.18}
          />
        </mesh>
        <pointLight position={[0, 3.6, 1.6]} color="#FFD27D" intensity={9} distance={14} decay={2} />

        {/* Colorful Wrapped Gift Boxes around tree base */}
        {[
          { pos: [-1.45, 0.36, 1.25] as [number, number, number], size: [0.72, 0.72, 0.72] as [number, number, number], box: '#DC2626', rib: '#FACC15', rot: 0.25 },
          { pos: [-0.65, 0.26, 1.65] as [number, number, number], size: [0.54, 0.52, 0.54] as [number, number, number], box: '#2563EB', rib: '#F8FAFC', rot: -0.3 },
          { pos: [1.35, 0.34, 1.25] as [number, number, number], size: [0.68, 0.68, 0.68] as [number, number, number], box: '#16A34A', rib: '#EF4444', rot: -0.2 },
          { pos: [0.58, 0.24, 1.72] as [number, number, number], size: [0.48, 0.48, 0.48] as [number, number, number], box: '#F59E0B', rib: '#991B1B', rot: 0.4 },
        ].map((g, i) => (
          <group key={i} position={g.pos} rotation={[0, g.rot, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={g.size} />
              <meshStandardMaterial color={g.box} roughness={0.48} />
            </mesh>
            <mesh>
              <boxGeometry args={[g.size[0] + 0.03, g.size[1] + 0.03, 0.11]} />
              <meshStandardMaterial color={g.rib} roughness={0.32} metalness={0.2} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.11, g.size[1] + 0.03, g.size[2] + 0.03]} />
              <meshStandardMaterial color={g.rib} roughness={0.32} metalness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= CUTE 3D SNOWMAN ================= */}
      <group position={[-4.2, 0, -2.5]} rotation={[0, 0.48, 0]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.62, 22, 18]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.45, 22, 18]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.62} />
        </mesh>
        <mesh position={[0, 2.02, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.33, 20, 18]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.58} />
        </mesh>
        {/* Red cozy scarf */}
        <mesh position={[0, 1.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.31, 0.075, 10, 24]} />
          <meshStandardMaterial color="#DC2626" roughness={0.6} />
        </mesh>
        {/* Carrot nose */}
        <mesh position={[0, 2.0, 0.38]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.055, 0.24, 12]} />
          <meshStandardMaterial color="#F97316" roughness={0.5} />
        </mesh>
        {/* Coal eyes & buttons */}
        {[-0.12, 0.12].map((ex, i) => (
          <mesh key={i} position={[ex, 2.1, 0.29]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color="#18181B" roughness={0.4} />
          </mesh>
        ))}
        {[1.24, 1.48].map((by, i) => (
          <mesh key={i} position={[0, by, 0.43]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#18181B" roughness={0.4} />
          </mesh>
        ))}
        {/* Classic Top Hat */}
        <mesh position={[0, 2.32, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.06, 20]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.54, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.42, 20]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.38, 0]}>
          <cylinderGeometry args={[0.256, 0.256, 0.08, 20]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
      </group>

      {/* Festive Noel 2026 Arch Banner on Right Side */}
      <group position={[4.1, 0, -2.8]} rotation={[0, -0.42, 0]}>
        <mesh position={[-1.05, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 2.8, 12]} />
          <meshStandardMaterial color="#7C2D12" roughness={0.6} />
        </mesh>
        <mesh position={[1.05, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 2.8, 12]} />
          <meshStandardMaterial color="#7C2D12" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.35, 0]} castShadow>
          <boxGeometry args={[2.5, 0.64, 0.12]} />
          <meshStandardMaterial map={signTex} roughness={0.45} />
        </mesh>
      </group>

      {/* Warm Vintage Street Lamp Posts */}
      {[
        [-5.4, 0, 2.2],
        [5.4, 0, 2.2],
      ].map(([lx, ly, lz], idx) => (
        <group key={idx} position={[lx, ly, lz]}>
          <mesh position={[0, 1.75, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 3.5, 12]} />
            <meshStandardMaterial color="#1F2937" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 3.65, 0]}>
            <sphereGeometry args={[0.26, 16, 14]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#FDE047"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* ================= 3D FALLING SNOW PARTICLES ================= */}
      <points ref={snowPointsRef} geometry={snowGeo} frustumCulled={false}>
        <pointsMaterial
          map={snowTex}
          color="#FFFFFF"
          size={0.22}
          transparent
          opacity={0.88}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
