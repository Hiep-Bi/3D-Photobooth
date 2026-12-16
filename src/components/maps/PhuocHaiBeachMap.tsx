import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDayId } from '../../data/maps3d';
import {
  createPhuocHaiMuralTexture,
  createSandTexture,
  createSignBoardTexture,
  createWoodPlankTexture,
} from './mapTextures';

interface PhuocHaiBeachMapProps {
  timeOfDay?: TimeOfDayId;
}

const CORACLE_SPOTS: {
  pos: [number, number, number];
  rotY: number;
  tilt: number;
  scale: number;
}[] = [
  { pos: [-3.9, 0.04, -1.6], rotY: 0.45, tilt: 0.14, scale: 1.05 },
  { pos: [-1.7, 0.04, -2.5], rotY: -0.6, tilt: -0.1, scale: 0.96 },
  { pos: [1.5, 0.04, -2.2], rotY: 0.95, tilt: 0.12, scale: 1.08 },
  { pos: [4.2, 0.04, -1.3], rotY: -0.35, tilt: -0.14, scale: 0.94 },
  { pos: [2.9, 0.02, -3.5], rotY: 1.3, tilt: 0.08, scale: 0.98 },
];

export function PhuocHaiBeachMap({ timeOfDay = 'sunset' }: PhuocHaiBeachMapProps) {
  const oceanMeshRef = useRef<THREE.Mesh>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const smokeGroupRef = useRef<THREE.Group>(null);
  const palmGroupRef = useRef<THREE.Group>(null);

  const sandTex = useMemo(() => createSandTexture(), []);
  const muralTex = useMemo(() => createPhuocHaiMuralTexture(), []);
  const oysterSignTex = useMemo(
    () =>
      createSignBoardTexture(
        'HÀU NƯỚNG MỠ HÀNH 35K · PHƯỚC HẢI',
        '#9A3412',
        '#FEF08A',
        '#FB923C'
      ),
    []
  );
  const woodTex = useMemo(() => createWoodPlankTexture('#6B4423', '#3F2510', 2, 2), []);

  // Subdivided ocean plane for real-time animated waves
  const oceanGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(70, 40, 46, 26);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const baseOceanPos = useMemo(() => {
    return new Float32Array(oceanGeo.attributes.position.array);
  }, [oceanGeo]);

  useEffect(() => {
    return () => {
      sandTex.dispose();
      muralTex.dispose();
      oysterSignTex.dispose();
      woodTex.dispose();
      oceanGeo.dispose();
    };
  }, [sandTex, muralTex, oysterSignTex, woodTex, oceanGeo]);

  const waterColor =
    timeOfDay === 'sunset'
      ? '#1E5B7A'
      : timeOfDay === 'night'
      ? '#0D243E'
      : '#0EA5E9';
  const waterEmissive =
    timeOfDay === 'sunset'
      ? '#7C2D12'
      : timeOfDay === 'night'
      ? '#08182E'
      : '#0369A1';
  const stringGlow = timeOfDay === 'day' ? 0.85 : 2.1;

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // 1. Animate 3D ocean waves cleanly (zero GC)
    if (oceanMeshRef.current) {
      const posAttr = oceanGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = baseOceanPos[i];
        const bz = baseOceanPos[i + 2];
        const wave1 = Math.sin(bx * 0.42 + t * 1.65) * 0.14;
        const wave2 = Math.cos(bz * 0.58 - t * 1.95) * 0.11;
        const wave3 = Math.sin((bx + bz) * 0.28 + t * 1.1) * 0.06;
        arr[i + 1] = wave1 + wave2 + wave3;
      }
      posAttr.needsUpdate = true;
      oceanGeo.computeVertexNormals();
    }

    // 2. Gentle shore foam ebb & flow
    if (foamRef.current) {
      foamRef.current.position.z = -4.25 + Math.sin(t * 1.45) * 0.32;
      const mat = foamRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.48 + Math.sin(t * 1.45) * 0.2;
    }

    // 3. Rising charcoal oyster grill smoke puffs
    if (smokeGroupRef.current) {
      smokeGroupRef.current.children.forEach((puff, idx) => {
        const cycle = (t * 0.42 + idx * 0.24) % 1;
        puff.position.y = 0.15 + cycle * 2.1;
        puff.position.x = Math.sin(t * 1.6 + idx * 1.3) * 0.16 * cycle;
        puff.position.z = Math.cos(t * 1.3 + idx) * 0.12 * cycle;
        const s = 0.45 + cycle * 1.05;
        puff.scale.setScalar(s);
        const mesh = puff as THREE.Mesh;
        const m = mesh.material as THREE.MeshStandardMaterial;
        m.opacity = (1 - cycle) * 0.48;
      });
    }

    // 4. Coastal breeze swaying palm crowns
    if (palmGroupRef.current) {
      palmGroupRef.current.children.forEach((palm, idx) => {
        palm.rotation.z = Math.sin(t * 1.15 + idx * 1.7) * 0.035;
      });
    }
  });

  return (
    <group>
      {/* ================= ANIMATED 3D OCEAN WAVES ================= */}
      <mesh
        ref={oceanMeshRef}
        geometry={oceanGeo}
        position={[0, -0.22, -23.5]}
        receiveShadow
      >
        <meshStandardMaterial
          color={waterColor}
          emissive={waterEmissive}
          emissiveIntensity={timeOfDay === 'sunset' ? 0.36 : 0.18}
          roughness={0.22}
          metalness={0.48}
        />
      </mesh>

      {/* Sunset / Sunlight shimmering water reflection path */}
      <mesh position={[-3.5, -0.05, -16.5]} rotation={[-Math.PI / 2, 0, 0.18]}>
        <planeGeometry args={[5.8, 22]} />
        <meshBasicMaterial
          color={timeOfDay === 'sunset' ? '#FFB570' : timeOfDay === 'night' ? '#CBD5E1' : '#E0F2FE'}
          transparent
          opacity={timeOfDay === 'sunset' ? 0.28 : 0.15}
          depthWrite={false}
        />
      </mesh>

      {/* Animated White Shore Foam Strip */}
      <mesh ref={foamRef} position={[0, -0.02, -4.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[38, 1.35]} />
        <meshStandardMaterial
          color="#FFF7ED"
          transparent
          opacity={0.58}
          roughness={0.5}
          depthWrite={false}
        />
      </mesh>

      {/* ================= GOLDEN SAND BEACH ================= */}
      <mesh position={[0, -0.18, 2.4]} receiveShadow>
        <boxGeometry args={[36, 0.36, 13.6]} />
        <meshStandardMaterial map={sandTex} roughness={0.92} />
      </mesh>
      {/* Wet darker shoreline sand transition */}
      <mesh position={[0, -0.14, -3.75]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 1.8]} />
        <meshStandardMaterial color="#B58958" roughness={0.55} />
      </mesh>

      {/* ================= 5 WOVEN 3D CORACLE BOATS (THUYỀN THÚNG) ================= */}
      {CORACLE_SPOTS.map((boat, idx) => (
        <group
          key={idx}
          position={boat.pos}
          rotation={[boat.tilt, boat.rotY, boat.tilt * 0.6]}
          scale={boat.scale}
        >
          {/* Woven dark-brown/black bamboo basket hull */}
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.88, 20, 14, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#2C221E' : '#3E2719'} roughness={0.86} />
          </mesh>
          {/* Inner woven basket floor */}
          <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[0.72, 18]} />
            <meshStandardMaterial color="#5C3D28" roughness={0.88} />
          </mesh>
          {/* Thick natural bamboo rim hoop */}
          <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.88, 0.068, 10, 24]} />
            <meshStandardMaterial color="#C89B5B" roughness={0.74} />
          </mesh>
          {/* Wooden cross seat plank */}
          <mesh position={[0, 0.36, 0]} castShadow>
            <boxGeometry args={[1.55, 0.06, 0.26]} />
            <meshStandardMaterial map={woodTex} roughness={0.82} />
          </mesh>
          {/* Resting wooden oar */}
          <group position={[0.15, 0.56, 0.1]} rotation={[0.12, 0.4, 0.22]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 1.85, 8]} />
              <meshStandardMaterial color="#A47148" roughness={0.78} />
            </mesh>
            <mesh position={[0.88, 0, 0]} castShadow>
              <boxGeometry args={[0.42, 0.03, 0.16]} />
              <meshStandardMaterial color="#8B5A3C" roughness={0.78} />
            </mesh>
          </group>
        </group>
      ))}

      {/* ================= FISHING NETS & COLORFUL MARKET BASINS (THAU CHẬU XANH ĐỎ) ================= */}
      {/* Draped blue-green fishing net pile */}
      <group position={[-2.9, 0.05, -0.5]}>
        <mesh position={[0, 0.14, 0]} scale={[1.35, 0.42, 1.05]} castShadow>
          <dodecahedronGeometry args={[0.52, 1]} />
          <meshStandardMaterial color="#0F766E" roughness={0.92} wireframe={false} />
        </mesh>
        <mesh position={[0.35, 0.09, 0.28]} scale={[1.1, 0.32, 0.9]} castShadow>
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color="#115E59" roughness={0.92} />
        </mesh>
        {/* Orange net floats */}
        {[-0.35, 0, 0.38, 0.62].map((fx, fi) => (
          <mesh key={fi} position={[fx, 0.12, 0.35 - fi * 0.12]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color="#F97316" roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* Blue & Red Fish-Market Plastic Basins with tiny silver fish */}
      {[
        { pos: [-0.9, 0.14, -1.05] as [number, number, number], col: '#2563EB', r: 0.38 },
        { pos: [-0.25, 0.13, -1.35] as [number, number, number], col: '#DC2626', r: 0.34 },
        { pos: [3.2, 0.14, -0.35] as [number, number, number], col: '#0284C7', r: 0.36 },
        { pos: [3.85, 0.13, -0.62] as [number, number, number], col: '#E11D48', r: 0.32 },
      ].map((basin, bi) => (
        <group key={bi} position={basin.pos}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[basin.r, basin.r * 0.78, 0.26, 18]} />
            <meshStandardMaterial color={basin.col} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[basin.r, 0.028, 8, 20]} />
            <meshStandardMaterial color={basin.col} roughness={0.38} />
          </mesh>
          {/* Silver fish inside basin */}
          {[-0.1, 0.08, 0.02].map((ox, fi) => (
            <mesh
              key={fi}
              position={[ox, 0.1, (fi - 1) * 0.09]}
              rotation={[0, fi * 1.1, 0.1]}
              scale={[1.5, 0.55, 0.7]}
            >
              <sphereGeometry args={[0.08, 10, 8]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.22} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================= CONCRETE SEAWALL WITH COLORFUL OCEAN MURAL (BỜ KÈ BÍCH HỌA) ================= */}
      <group position={[0, 0, 5.95]}>
        {/* Raised concrete seawall promenade */}
        <mesh position={[0, 0.38, 1.35]} receiveShadow castShadow>
          <boxGeometry args={[18.5, 0.76, 3.2]} />
          <meshStandardMaterial color="#9CA3AF" roughness={0.88} />
        </mesh>
        {/* Main Mural Wall facing the beach (-Z direction so players see it behind/beside!) */}
        <mesh position={[0, 1.25, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[15.6, 2.45, 0.34]} />
          <meshStandardMaterial color="#E5E7EB" roughness={0.85} />
        </mesh>
        {/* Painted Mural Panel on beach-facing side */}
        <mesh position={[0, 1.28, -0.29]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[15.2, 2.25]} />
          <meshStandardMaterial map={muralTex} roughness={0.72} />
        </mesh>
        {/* Painted Mural Panel on front-facing side too so orbiting shows artwork both ways */}
        <mesh position={[0, 1.28, 0.09]}>
          <planeGeometry args={[15.2, 2.25]} />
          <meshStandardMaterial map={muralTex} roughness={0.72} />
        </mesh>
        {/* Concrete coping cap */}
        <mesh position={[0, 2.52, -0.1]}>
          <boxGeometry args={[15.9, 0.12, 0.46]} />
          <meshStandardMaterial color="#D1D5DB" roughness={0.8} />
        </mesh>
      </group>

      {/* ================= QUÁN HÀU NƯỚNG & LOW PLASTIC TABLES/STOOLS ================= */}
      <group position={[-4.5, 0, 3.65]} rotation={[0, 0.22, 0]}>
        {/* Oyster Grill Cart & Charcoal Stove */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.84, 0.82]} />
          <meshStandardMaterial color="#EA580C" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.96, 0]} castShadow>
          <boxGeometry args={[1.72, 0.08, 0.88]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.28} />
        </mesh>
        {/* Glowing Charcoal Grate + Grilled Oysters */}
        <mesh position={[-0.25, 1.03, 0]}>
          <boxGeometry args={[0.85, 0.08, 0.56]} />
          <meshStandardMaterial color="#27272A" roughness={0.8} />
        </mesh>
        <mesh position={[-0.25, 1.08, 0]}>
          <boxGeometry args={[0.76, 0.03, 0.48]} />
          <meshStandardMaterial
            color="#FB923C"
            emissive="#EA580C"
            emissiveIntensity={1.6}
          />
        </mesh>
        {[-0.45, -0.25, -0.05, -0.35, -0.15].map((ox, oi) => (
          <mesh
            key={oi}
            position={[ox, 1.12, oi < 3 ? -0.1 : 0.11]}
            scale={[1.2, 0.45, 0.9]}
          >
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color="#F5F5F4" roughness={0.65} />
          </mesh>
        ))}
        {/* Rising Oyster Smoke Puffs */}
        <group ref={smokeGroupRef} position={[-0.25, 1.15, 0]}>
          {[0, 1, 2, 3, 4].map((s) => (
            <mesh key={s}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshStandardMaterial
                color="#F8FAFC"
                transparent
                opacity={0.42}
                depthWrite={false}
                roughness={1}
              />
            </mesh>
          ))}
        </group>

        {/* Canopy Poles & Quán Hàu Signboard */}
        {[-0.75, 0.75].map((px, pi) => (
          <mesh key={pi} position={[px, 1.65, -0.34]}>
            <cylinderGeometry args={[0.032, 0.032, 1.35, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 2.32, -0.26]} castShadow>
          <boxGeometry args={[2.1, 0.48, 0.1]} />
          <meshStandardMaterial
            map={oysterSignTex}
            emissive="#F59E0B"
            emissiveIntensity={timeOfDay === 'day' ? 0.12 : 0.45}
            roughness={0.4}
          />
        </mesh>
        <pointLight
          position={[0, 2.0, 0.5]}
          color="#FDBA74"
          intensity={timeOfDay === 'day' ? 1.5 : 5.5}
          distance={7}
          decay={2}
        />
      </group>

      {/* Low Vietnamese Blue & Red Plastic Tables & Stools (Bàn ghế nhựa thấp) */}
      {[
        { pos: [-1.8, 0, 4.15] as [number, number, number], tableCol: '#2563EB', stoolCol: '#DC2626' },
        { pos: [1.3, 0, 4.25] as [number, number, number], tableCol: '#DC2626', stoolCol: '#2563EB' },
        { pos: [4.2, 0, 3.85] as [number, number, number], tableCol: '#2563EB', stoolCol: '#DC2626' },
      ].map((set, si) => (
        <group key={si} position={set.pos}>
          {/* Low plastic table */}
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.06, 0.64]} />
            <meshStandardMaterial color={set.tableCol} roughness={0.45} />
          </mesh>
          {[
            [-0.38, -0.24],
            [0.38, -0.24],
            [-0.38, 0.24],
            [0.38, 0.24],
          ].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.24, lz]}>
              <cylinderGeometry args={[0.025, 0.02, 0.48, 8]} />
              <meshStandardMaterial color={set.tableCol} roughness={0.45} />
            </mesh>
          ))}
          {/* Plate of grilled oysters + dipping bowl on table */}
          <mesh position={[-0.12, 0.53, 0]}>
            <cylinderGeometry args={[0.16, 0.13, 0.04, 14]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          <mesh position={[0.2, 0.56, 0.08]}>
            <cylinderGeometry args={[0.05, 0.04, 0.14, 10]} />
            <meshStandardMaterial color="#FDE047" roughness={0.3} />
          </mesh>
          {/* 3 Low Plastic Stools */}
          {[
            [-0.68, 0.16, 0.05],
            [0.68, 0.16, -0.04],
            [0.05, 0.16, -0.58],
          ].map(([sx, sy, sz], sti) => (
            <mesh key={sti} position={[sx, sy, sz]} castShadow>
              <boxGeometry args={[0.3, 0.32, 0.3]} />
              <meshStandardMaterial color={set.stoolCol} roughness={0.48} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================= WARM YELLOW FAIRY LIGHT STRING ALONG SEAWALL ================= */}
      <group position={[0, 0, 5.25]}>
        {[-6.5, -2.2, 2.2, 6.5].map((px, pi) => (
          <mesh key={pi} position={[px, 1.85, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 3.7, 8]} />
            <meshStandardMaterial color="#5C3D28" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 3.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.015, 13.2, 6]} />
          <meshStandardMaterial color="#27272A" />
        </mesh>
        {Array.from({ length: 15 }, (_, i) => {
          const lx = -6.2 + i * 0.88;
          const sag = Math.abs(Math.sin((i / 14) * Math.PI * 3)) * 0.28;
          return (
            <mesh key={i} position={[lx, 3.45 - sag, 0]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#F59E0B"
                emissiveIntensity={stringGlow}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>

      {/* ================= COASTAL COCONUT PALM TREES ================= */}
      <group ref={palmGroupRef}>
        {[
          { pos: [-7.2, 0, 2.8] as [number, number, number], lean: 0.14, scale: 1.05 },
          { pos: [7.4, 0, 2.1] as [number, number, number], lean: -0.16, scale: 1.12 },
          { pos: [8.4, 0, -1.2] as [number, number, number], lean: -0.1, scale: 0.92 },
        ].map((palm, pi) => (
          <group key={pi} position={palm.pos} scale={palm.scale}>
            <mesh position={[palm.lean * 2, 2.1, 0]} rotation={[0, 0, -palm.lean]} castShadow>
              <cylinderGeometry args={[0.14, 0.24, 4.3, 10]} />
              <meshStandardMaterial color="#7C543A" roughness={0.9} />
            </mesh>
            <group position={[palm.lean * 4.2, 4.15, 0]}>
              {[0, 1, 2, 3, 4, 5, 6].map((f) => {
                const a = (f / 7) * Math.PI * 2;
                return (
                  <group key={f} rotation={[0, a, 0]}>
                    <mesh position={[0.95, 0.12, 0]} rotation={[0, 0, -0.32]} castShadow>
                      <boxGeometry args={[2.05, 0.08, 0.42]} />
                      <meshStandardMaterial color="#15803D" roughness={0.78} />
                    </mesh>
                  </group>
                );
              })}
              {/* Cluster of green coconuts */}
              {[0, 2.1, 4.2].map((ca, ci) => (
                <mesh key={ci} position={[Math.cos(ca) * 0.2, -0.18, Math.sin(ca) * 0.2]}>
                  <sphereGeometry args={[0.14, 10, 10]} />
                  <meshStandardMaterial color="#65A30D" roughness={0.65} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
