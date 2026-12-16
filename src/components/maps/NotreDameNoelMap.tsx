import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBrickPavingTexture,
  createSignBoardTexture,
  createSoftParticleTexture,
} from './mapTextures';

const STAR_COUNT = 160;
const _dummy = new THREE.Object3D();

export function NotreDameNoelMap() {
  const ledMeshRef = useRef<THREE.InstancedMesh>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const plazaTex = useMemo(
    () => createBrickPavingTexture('#8D7F76', '#5C524C', 64, 42, 7),
    []
  );
  const redBrickTex = useMemo(
    () => createBrickPavingTexture('#A94330', '#70261A', 46, 22, 5),
    []
  );
  const cartSignTex = useMemo(
    () => createSignBoardTexture('CÀ PHÊ BỆT · BÁNH TRÁNG NƯỚNG', '#B91C1C', '#FEF08A', '#FACC15'),
    []
  );
  const starTex = useMemo(() => createSoftParticleTexture(), []);

  useEffect(() => {
    return () => {
      plazaTex.dispose();
      redBrickTex.dispose();
      cartSignTex.dispose();
      starTex.dispose();
    };
  }, [plazaTex, redBrickTex, cartSignTex, starTex]);

  // Night sky stars
  const starGeo = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const s = i * 19.37;
      const rx = ((Math.sin(s) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(s + 2.1) * 28471.132) % 1 + 1) % 1;
      const rz = ((Math.sin(s + 5.7) * 19482.771) % 1 + 1) % 1;
      const angle = rx * Math.PI * 2;
      const radius = 15 + rz * 16;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 6.5 + ry * 12;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => () => starGeo.dispose(), [starGeo]);

  // Hundreds of glowing warm golden LED fairy lights draped across both bell towers,
  // cathedral facade, rose window, arches, and park trees (single InstancedMesh = 1 draw call!)
  const ledPositions = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    const catZ = -6.3;

    // 1. Twin Bell Towers: 4 vertical corner chains + horizontal cornice bands + spire outline
    [-2.15, 2.15].forEach((tx) => {
      const half = 0.96;
      // Vertical LED strands on front corners & front face curtain
      for (let row = 0; row < 15; row++) {
        const y = 0.65 + row * 0.42;
        pts.push([tx - half, y, catZ + half + 0.05]);
        pts.push([tx + half, y, catZ + half + 0.05]);
        if (row % 2 === 0) {
          pts.push([tx - 0.45, y, catZ + half + 0.06]);
          pts.push([tx, y, catZ + half + 0.06]);
          pts.push([tx + 0.45, y, catZ + half + 0.06]);
        }
      }

      // Horizontal cornice LED rims at 3 tower tiers
      [3.1, 5.1, 6.75].forEach((cy) => {
        for (let k = -3; k <= 3; k++) {
          pts.push([tx + k * 0.31, cy, catZ + half + 0.08]);
        }
      });

      // Spiraling & edge LED lines climbing the tall pointed spire (y = 6.8 -> 10.1)
      const spireSteps = 22;
      for (let i = 0; i < spireSteps; i++) {
        const t = i / (spireSteps - 1);
        const y = 6.85 + t * 3.15;
        const r = (1 - t * 0.92) * 0.88;
        const a1 = t * Math.PI * 6;
        pts.push([tx + Math.cos(a1) * r, y, catZ + Math.sin(a1) * r]);
        pts.push([tx + Math.cos(a1 + Math.PI) * r, y, catZ + Math.sin(a1 + Math.PI) * r]);
      }
    });

    // 2. Central Facade Gable, Rose Window Ring & Main Arch Curtain
    const gableFrontZ = catZ + 1.02;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const gx = -1.35 + t * 1.35;
      const gy = 5.35 + t * 1.35;
      pts.push([gx, gy, gableFrontZ]);
      if (i < 10) pts.push([-gx, gy, gableFrontZ]);
    }
    // Glowing Rose Window circle
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pts.push([Math.cos(a) * 0.72, 4.35 + Math.sin(a) * 0.72, gableFrontZ + 0.04]);
    }
    // Vertical curtain drape LEDs across central front wall
    [-0.95, -0.48, 0, 0.48, 0.95].forEach((cx) => {
      for (let j = 0; j < 6; j++) {
        pts.push([cx, 1.35 + j * 0.42, gableFrontZ]);
      }
    });

    // 3. LED Fairy Lights wrapped around 4 Saigon park trees flanking the plaza
    const treeCoords: [number, number][] = [
      [-5.3, -2.5],
      [-5.3, 1.4],
      [5.3, -2.5],
      [5.3, 1.6],
    ];
    treeCoords.forEach(([x, z]) => {
      for (let k = 0; k < 14; k++) {
        const t = k / 13;
        const y = 0.55 + t * 2.55;
        const r = t < 0.45 ? 0.23 : 0.88 - (t - 0.45) * 0.4;
        const ang = t * Math.PI * 6;
        pts.push([x + Math.cos(ang) * r, y, z + Math.sin(ang) * r]);
      }
    });

    return pts;
  }, []);

  // Populate InstancedMesh transforms once
  useEffect(() => {
    const mesh = ledMeshRef.current;
    if (!mesh) return;
    ledPositions.forEach(([x, y, z], idx) => {
      _dummy.position.set(x, y, z);
      const scale = idx % 3 === 0 ? 1.15 : 0.85;
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      mesh.setMatrixAt(idx, _dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [ledPositions]);

  // Subtle warm breathing shimmer on the hundreds of Christmas lights
  useFrame((state) => {
    if (ledMatRef.current) {
      const t = state.clock.elapsedTime;
      ledMatRef.current.emissiveIntensity = 1.9 + Math.sin(t * 2.6) * 0.38;
    }
  });

  return (
    <group>
      {/* Night Horizon Ground */}
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[44, 48]} />
        <meshStandardMaterial color="#161D2E" roughness={0.95} />
      </mesh>

      {/* Main Công Xã Paris Brick Plaza Deck */}
      <mesh position={[0, -0.15, 0.5]} receiveShadow castShadow>
        <boxGeometry args={[13.4, 0.3, 13.8]} />
        <meshStandardMaterial map={plazaTex} roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.23, 0.5]} receiveShadow>
        <boxGeometry args={[13.9, 0.24, 14.3]} />
        <meshStandardMaterial color="#3B4254" roughness={0.9} />
      </mesh>

      {/* Side Mini Park Lawn Strips */}
      {[-5.6, 5.6].map((lx, idx) => (
        <group key={idx} position={[lx, 0.03, -0.4]}>
          <mesh receiveShadow>
            <boxGeometry args={[1.9, 0.08, 9.6]} />
            <meshStandardMaterial color="#1E4D31" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[2.04, 0.06, 9.74]} />
            <meshStandardMaterial color="#9CA3AF" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* ================= NHÀ THỜ ĐỨC BÀ SÀI GÒN (CLASSIC RED BRICK) ================= */}
      <group position={[0, 0, -6.3]}>
        {/* Wide Stone Steps */}
        <mesh position={[0, 0.14, 1.55]} receiveShadow castShadow>
          <boxGeometry args={[6.4, 0.28, 1.1]} />
          <meshStandardMaterial color="#9CA3AF" roughness={0.85} />
        </mesh>

        {/* Central Nave Body */}
        <mesh position={[0, 2.7, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 5.4, 2.4]} />
          <meshStandardMaterial map={redBrickTex} roughness={0.84} />
        </mesh>

        {/* Pitched Roof & Triangular Pediment */}
        <mesh position={[0, 6.05, -0.25]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.3, 1.45, 4]} />
          <meshStandardMaterial color="#7C2D12" roughness={0.82} />
        </mesh>

        {/* Side Nave Wings */}
        {[-3.45, 3.45].map((wx, idx) => (
          <mesh key={idx} position={[wx, 2.1, -0.6]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 4.2, 2.0]} />
            <meshStandardMaterial map={redBrickTex} roughness={0.84} />
          </mesh>
        ))}

        {/* Rose Window Frame + Warm Stained Glass Glow */}
        <mesh position={[0, 4.35, 0.98]}>
          <torusGeometry args={[0.68, 0.08, 12, 28]} />
          <meshStandardMaterial color="#E5D5C0" roughness={0.65} />
        </mesh>
        <mesh position={[0, 4.35, 0.96]}>
          <circleGeometry args={[0.64, 24]} />
          <meshStandardMaterial
            color="#FDE68A"
            emissive="#F59E0B"
            emissiveIntensity={1.25}
            roughness={0.35}
          />
        </mesh>

        {/* Three Romanesque Arched Doorways with Warm Cathedral Glow */}
        {[-1.02, 0, 1.02].map((dx, idx) => {
          const isCenter = idx === 1;
          const h = isCenter ? 2.15 : 1.7;
          const w = isCenter ? 0.95 : 0.68;
          return (
            <group key={idx} position={[dx, 0.25, 0.97]}>
              <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[w, h, 0.08]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#D97706"
                  emissiveIntensity={0.85}
                  roughness={0.4}
                />
              </mesh>
              <mesh position={[0, h, 0.02]}>
                <circleGeometry args={[w / 2, 16, 0, Math.PI]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#F59E0B"
                  emissiveIntensity={1.0}
                />
              </mesh>
              {/* Cream Stone Arch Molding */}
              <mesh position={[0, h, 0.04]}>
                <torusGeometry args={[w / 2 + 0.04, 0.055, 8, 16, Math.PI]} />
                <meshStandardMaterial color="#E7DCCB" roughness={0.75} />
              </mesh>
            </group>
          );
        })}

        {/* Two Soaring Twin Bell Towers + Pointed Spires + Golden Crosses */}
        {[-2.15, 2.15].map((tx, idx) => (
          <group key={idx} position={[tx, 0, 0]}>
            {/* Lower Brick Tower Shaft */}
            <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.88, 5.0, 1.88]} />
              <meshStandardMaterial map={redBrickTex} roughness={0.84} />
            </mesh>
            {/* Stone Cornice Band 1 */}
            <mesh position={[0, 3.1, 0]}>
              <boxGeometry args={[2.04, 0.16, 2.04]} />
              <meshStandardMaterial color="#DDD0BC" roughness={0.78} />
            </mesh>
            {/* Upper Belfry Level */}
            <mesh position={[0, 5.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.76, 1.75, 1.76]} />
              <meshStandardMaterial map={redBrickTex} roughness={0.84} />
            </mesh>
            {/* Stone Cornice Band 2 & Top Crown */}
            <mesh position={[0, 5.05, 0]}>
              <boxGeometry args={[2.02, 0.18, 2.02]} />
              <meshStandardMaterial color="#DDD0BC" roughness={0.78} />
            </mesh>
            <mesh position={[0, 6.76, 0]}>
              <boxGeometry args={[1.96, 0.2, 1.96]} />
              <meshStandardMaterial color="#DDD0BC" roughness={0.78} />
            </mesh>
            {/* Glowing Belfry Louver Arch */}
            <mesh position={[0, 5.85, 0.9]}>
              <boxGeometry args={[0.72, 1.15, 0.06]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#F59E0B"
                emissiveIntensity={1.15}
              />
            </mesh>
            {/* Tall Pointed Spire */}
            <mesh position={[0, 8.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[1.05, 3.3, 4]} />
              <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} />
            </mesh>
            {/* Glowing Golden Cross Topper */}
            <group position={[0, 10.35, 0]}>
              <mesh>
                <boxGeometry args={[0.09, 0.65, 0.09]} />
                <meshStandardMaterial
                  color="#FDE047"
                  emissive="#FACC15"
                  emissiveIntensity={2.0}
                />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[0.38, 0.09, 0.09]} />
                <meshStandardMaterial
                  color="#FDE047"
                  emissive="#FACC15"
                  emissiveIntensity={2.0}
                />
              </mesh>
            </group>
          </group>
        ))}

        {/* Warm Cathedral Noel Illumination (Lightweight 2 PointLights) */}
        <pointLight position={[-2.1, 4.6, 2.6]} color="#FFC86B" intensity={11} distance={15} decay={2} />
        <pointLight position={[2.1, 4.6, 2.6]} color="#FFC86B" intensity={11} distance={15} decay={2} />
      </group>

      {/* ================= INSTANCED WARM LED FAIRY LIGHTS (HUNDREDS OF BULBS!) ================= */}
      <instancedMesh
        ref={ledMeshRef}
        args={[undefined, undefined, ledPositions.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.068, 8, 8]} />
        <meshStandardMaterial
          ref={ledMatRef}
          color="#FFF7CC"
          emissive="#FBBF24"
          emissiveIntensity={2.0}
          roughness={0.18}
        />
      </instancedMesh>

      {/* ================= SAIGON PARK TREES WRAPPED IN LED LIGHTS ================= */}
      {[
        [-5.3, -2.5],
        [-5.3, 1.4],
        [5.3, -2.5],
        [5.3, 1.6],
      ].map(([tx, tz], idx) => (
        <group key={idx} position={[tx, 0.06, tz]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 2.3, 10]} />
            <meshStandardMaterial color="#5C4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.75, 0]} castShadow>
            <dodecahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color="#166534" roughness={0.82} />
          </mesh>
          <mesh position={[0.45, 2.35, 0.3]} castShadow>
            <dodecahedronGeometry args={[0.68, 1]} />
            <meshStandardMaterial color="#15803D" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* ================= CLASSIC SAIGON STONE PARK BENCHES (GHẾ ĐÁ) ================= */}
      {[
        { pos: [-4.25, 0, -0.5] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [-4.25, 0, 3.1] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [4.25, 0, -0.8] as [number, number, number], rotY: -Math.PI / 2 },
      ].map((b, idx) => (
        <group key={idx} position={b.pos} rotation={[0, b.rotY, 0]}>
          {/* Seat Slab */}
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.1, 0.56]} />
            <meshStandardMaterial color="#D6D3D1" roughness={0.78} />
          </mesh>
          {/* Backrest */}
          <mesh position={[0, 0.78, -0.22]} rotation={[-0.18, 0, 0]} castShadow>
            <boxGeometry args={[1.65, 0.44, 0.08]} />
            <meshStandardMaterial color="#E7E5E4" roughness={0.78} />
          </mesh>
          {/* Curved Stone Legs */}
          {[-0.6, 0.6].map((lx, li) => (
            <mesh key={li} position={[lx, 0.22, 0]} castShadow>
              <boxGeometry args={[0.14, 0.44, 0.48]} />
              <meshStandardMaterial color="#A8A29E" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================= MINI SAIGON CÀ PHÊ BỆT & BÁNH TRÁNG NƯỚNG CART ================= */}
      <group position={[4.15, 0, 3.35]} rotation={[0, -0.58, 0]}>
        {/* Cart Body */}
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.92, 0.85]} />
          <meshStandardMaterial color="#DC2626" roughness={0.55} />
        </mesh>
        {/* Stainless Countertop */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1.64, 0.07, 0.92]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.28} />
        </mesh>
        {/* Wheels */}
        {[-0.56, 0.56].map((wx, wi) => (
          <mesh key={wi} position={[wx, 0.16, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.08, 14]} />
            <meshStandardMaterial color="#18181B" roughness={0.8} />
          </mesh>
        ))}
        {/* Support Poles + Festive Signboard Canopy */}
        {[-0.7, 0.7].map((px, pi) => (
          <mesh key={pi} position={[px, 1.65, -0.36]}>
            <cylinderGeometry args={[0.03, 0.03, 1.15, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 2.22, -0.25]} castShadow>
          <boxGeometry args={[1.85, 0.44, 0.1]} />
          <meshStandardMaterial
            map={cartSignTex}
            emissive="#F59E0B"
            emissiveIntensity={0.22}
            roughness={0.4}
          />
        </mesh>
        {/* Glowing Mini Grill + Bánh Tráng Nướng */}
        <mesh position={[-0.32, 1.17, 0.06]}>
          <cylinderGeometry args={[0.22, 0.18, 0.12, 14]} />
          <meshStandardMaterial color="#3F3F46" roughness={0.7} />
        </mesh>
        <mesh position={[-0.32, 1.24, 0.06]}>
          <cylinderGeometry args={[0.18, 0.18, 0.02, 14]} />
          <meshStandardMaterial
            color="#F97316"
            emissive="#EA580C"
            emissiveIntensity={1.4}
          />
        </mesh>
        {/* Iced Coffee Cups on Counter */}
        {[0.28, 0.52].map((cx, ci) => (
          <mesh key={ci} position={[cx, 1.24, 0.08]}>
            <cylinderGeometry args={[0.065, 0.05, 0.19, 12]} />
            <meshStandardMaterial color="#D4A373" roughness={0.35} />
          </mesh>
        ))}
        {/* Iconic Saigon Low Red Plastic Stools (Ghế nhựa đỏ cà phê bệt) */}
        {[
          [-1.15, 0.16, 0.45],
          [-0.78, 0.16, 0.85],
          [-1.35, 0.16, 0.92],
        ].map(([sx, sy, sz], si) => (
          <mesh key={si} position={[sx, sy, sz]} castShadow>
            <boxGeometry args={[0.3, 0.32, 0.3]} />
            <meshStandardMaterial color="#E11D48" roughness={0.48} />
          </mesh>
        ))}
        <pointLight position={[0, 1.9, 0.4]} color="#FFE4A0" intensity={3.2} distance={5.5} decay={2} />
      </group>

      {/* Subtle Starry Night Sky Particles */}
      <points geometry={starGeo} frustumCulled={false}>
        <pointsMaterial
          map={starTex}
          color="#FFF7D6"
          size={0.26}
          transparent
          opacity={0.75}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
