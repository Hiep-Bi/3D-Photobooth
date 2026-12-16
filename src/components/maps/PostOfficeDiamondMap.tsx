import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBrickPavingTexture,
  createSignBoardTexture,
} from './mapTextures';

const _dummy = new THREE.Object3D();

function createPostOfficeClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F1DF';
  ctx.fillRect(0, 0, 512, 512);

  // Outer brass ring
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(256, 256, 206, 0, Math.PI * 2);
  ctx.stroke();

  // Roman numerals around dial
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#1C1917';
  ctx.font = '800 34px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((num, idx) => {
    const a = (idx / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(num, 256 + Math.cos(a) * 164, 256 + Math.sin(a) * 164);
  });

  // Historic years inscription
  ctx.fillStyle = '#78350F';
  ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('1886 - 1891', 256, 330);

  // Clock hands (pointing to festive 8:10 evening)
  ctx.strokeStyle = '#18181B';
  ctx.lineCap = 'round';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(176, 304);
  ctx.stroke();

  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(364, 194);
  ctx.stroke();

  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.arc(256, 256, 16, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function PostOfficeDiamondMap() {
  const archLedRef = useRef<THREE.InstancedMesh>(null);
  const archMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const treeStarRef = useRef<THREE.Mesh>(null);

  const plazaTex = useMemo(
    () => createBrickPavingTexture('#D5C8B5', '#A99B88', 64, 44, 7),
    []
  );
  const clockTex = useMemo(() => createPostOfficeClockTexture(), []);
  const postSignTex = useMemo(
    () => createSignBoardTexture('BƯU ĐIỆN THÀNH PHỐ', '#14532D', '#FEF08A', '#FACC15'),
    []
  );
  const diamondSignTex = useMemo(
    () => createSignBoardTexture('DIAMOND NOEL 2026', '#991B1B', '#FEF9C3', '#F59E0B'),
    []
  );

  useEffect(() => {
    return () => {
      plazaTex.dispose();
      clockTex.dispose();
      postSignTex.dispose();
      diamondSignTex.dispose();
    };
  }, [plazaTex, clockTex, postSignTex, diamondSignTex]);

  // Warm LED fairy lights outlining the Diamond Plaza walk-through arch + giant tree
  const ledPoints = useMemo<[number, number, number][]>(() => {
    const pts: [number, number, number][] = [];
    // Walk-through Festive LED Archway at [0, 0, -1.65]
    const archZ = -1.65;
    const archR = 2.05;
    const archCenterY = 1.65;
    // Left & right vertical pillars
    for (let i = 0; i < 8; i++) {
      const y = 0.22 + i * 0.2;
      pts.push([-archR, y, archZ + 0.14]);
      pts.push([-archR, y, archZ - 0.14]);
      pts.push([archR, y, archZ + 0.14]);
      pts.push([archR, y, archZ - 0.14]);
    }
    // Semicircular glowing crown
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI;
      const x = Math.cos(a) * archR;
      const y = archCenterY + Math.sin(a) * archR;
      pts.push([x, y, archZ + 0.15]);
      pts.push([x, y, archZ - 0.15]);
    }
    // Giant Noel Tree spiral LEDs at [4.05, 0, -2.55]
    for (let i = 0; i < 42; i++) {
      const t = i / 41;
      const y = 1.05 + t * 4.55;
      const r = (1 - t * 0.88) * 1.65;
      const ang = t * Math.PI * 8;
      pts.push([4.05 + Math.cos(ang) * r, y, -2.55 + Math.sin(ang) * r]);
    }
    // Post Office roofline warm holiday string
    for (let i = -10; i <= 10; i++) {
      pts.push([i * 0.56, 4.95, -5.05]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const mesh = archLedRef.current;
    if (!mesh) return;
    ledPoints.forEach(([x, y, z], idx) => {
      _dummy.position.set(x, y, z);
      _dummy.scale.setScalar(idx % 2 === 0 ? 1.05 : 0.82);
      _dummy.updateMatrix();
      mesh.setMatrixAt(idx, _dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [ledPoints]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (treeStarRef.current) {
      treeStarRef.current.rotation.y = t * 0.9;
    }
    if (archMatRef.current) {
      archMatRef.current.emissiveIntensity = 1.85 + Math.sin(t * 2.4) * 0.35;
    }
  });

  return (
    <group>
      {/* Extended Evening City Horizon */}
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[44, 48]} />
        <meshStandardMaterial color="#272D40" roughness={0.94} />
      </mesh>

      {/* Main Warm Stone Plaza Deck */}
      <mesh position={[0, -0.15, 0.55]} receiveShadow castShadow>
        <boxGeometry args={[13.4, 0.3, 13.4]} />
        <meshStandardMaterial map={plazaTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.23, 0.55]} receiveShadow>
        <boxGeometry args={[13.9, 0.24, 13.9]} />
        <meshStandardMaterial color="#8B7E6A" roughness={0.86} />
      </mesh>

      {/* Festive Red Carpet Runner leading through the LED Archway */}
      <mesh position={[0, 0.012, 0.4]} receiveShadow>
        <boxGeometry args={[2.5, 0.025, 6.8]} />
        <meshStandardMaterial color="#991B1B" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.015, 0.4]}>
        <boxGeometry args={[2.68, 0.018, 6.84]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.45} metalness={0.25} />
      </mesh>

      {/* ================= BƯU ĐIỆN TRUNG TÂM TP.HCM (COLONIAL CREAM-YELLOW FACADE) ================= */}
      <group position={[0, 0, -6.1]}>
        {/* Main Colonial Building Mass */}
        <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.6, 5.0, 2.0]} />
          <meshStandardMaterial color="#F2CC6B" roughness={0.78} />
        </mesh>

        {/* Classical White Trim Cornice & Base Plinth */}
        <mesh position={[0, 5.08, 0.06]} castShadow>
          <boxGeometry args={[11.95, 0.28, 2.18]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.25, 0.12]}>
          <boxGeometry args={[11.8, 0.5, 2.1]} />
          <meshStandardMaterial color="#EDE4D3" roughness={0.82} />
        </mesh>

        {/* Terracotta Pitched Roof */}
        <mesh position={[0, 5.75, -0.1]} castShadow>
          <boxGeometry args={[11.4, 1.15, 1.75]} />
          <meshStandardMaterial color="#A8422D" roughness={0.82} />
        </mesh>

        {/* Elevated Center Pavilion + Iconic Grand Colonial Clock */}
        <mesh position={[0, 3.8, 0.16]} castShadow>
          <boxGeometry args={[3.8, 5.6, 2.15]} />
          <meshStandardMaterial color="#F5D379" roughness={0.75} />
        </mesh>
        {/* Sculpted Pediment Crown above Clock */}
        <mesh position={[0, 6.75, 0.22]} castShadow>
          <cylinderGeometry args={[1.55, 1.85, 0.42, 24, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.7} />
        </mesh>
        {/* Big Iconic Post Office Clock */}
        <mesh position={[0, 5.65, 1.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.88, 0.88, 0.12, 32]} />
          <meshStandardMaterial map={clockTex} roughness={0.35} />
        </mesh>
        <mesh position={[0, 5.65, 1.26]}>
          <torusGeometry args={[0.92, 0.09, 12, 32]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.55} />
        </mesh>

        {/* "BƯU ĐIỆN THÀNH PHỐ" Classic Green-Gold Banner */}
        <mesh position={[0, 4.18, 1.27]}>
          <boxGeometry args={[3.35, 0.62, 0.08]} />
          <meshStandardMaterial map={postSignTex} roughness={0.45} />
        </mesh>

        {/* Grand Central Green Arched Entrance */}
        <group position={[0, 0.25, 1.25]}>
          <mesh position={[0, 1.45, 0]}>
            <boxGeometry args={[2.1, 2.9, 0.12]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F59E0B"
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh position={[0, 2.9, 0.02]}>
            <circleGeometry args={[1.05, 22, 0, Math.PI]} />
            <meshStandardMaterial
              color="#FEF3C7"
              emissive="#F59E0B"
              emissiveIntensity={0.75}
            />
          </mesh>
          {/* Signature Emerald Green Arch Frame & Mullions */}
          <mesh position={[0, 2.9, 0.06]}>
            <torusGeometry args={[1.08, 0.11, 10, 22, Math.PI]} />
            <meshStandardMaterial color="#166534" roughness={0.58} />
          </mesh>
          {[-1.06, 0, 1.06].map((mx, mi) => (
            <mesh key={mi} position={[mx, 1.45, 0.07]}>
              <boxGeometry args={[0.12, 2.9, 0.08]} />
              <meshStandardMaterial color="#166534" roughness={0.58} />
            </mesh>
          ))}
        </group>

        {/* Signature Green Arched Shuttered Windows across Both Wings */}
        {[-4.35, -2.95, 2.95, 4.35].map((wx, wi) => (
          <group key={wi} position={[wx, 0, 1.03]}>
            {/* White Classical Pilaster Separator */}
            <mesh position={[wx < 0 ? -0.7 : 0.7, 2.65, 0.02]}>
              <boxGeometry args={[0.24, 4.4, 0.14]} />
              <meshStandardMaterial color="#FFFBEB" roughness={0.74} />
            </mesh>
            {/* Upper & Lower Green Arched Windows */}
            {[1.4, 3.45].map((wy, yi) => (
              <group key={yi} position={[0, wy, 0]}>
                <mesh>
                  <boxGeometry args={[0.92, 1.35, 0.09]} />
                  <meshStandardMaterial color="#166534" roughness={0.62} />
                </mesh>
                <mesh position={[0, 0.67, 0.01]}>
                  <circleGeometry args={[0.46, 16, 0, Math.PI]} />
                  <meshStandardMaterial color="#14532D" roughness={0.62} />
                </mesh>
                {/* White Window Arch Trim */}
                <mesh position={[0, 0.67, 0.05]}>
                  <torusGeometry args={[0.49, 0.06, 8, 16, Math.PI]} />
                  <meshStandardMaterial color="#FFFBEB" roughness={0.7} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        <pointLight position={[0, 4.8, 3.0]} color="#FFE29E" intensity={10} distance={15} decay={2} />
      </group>

      {/* ================= WALK-THROUGH GLOWING GOLDEN LED ARCHWAY ================= */}
      <group position={[0, 0, -1.65]}>
        {/* Arch Base Pedestals */}
        {[-2.05, 2.05].map((ax, ai) => (
          <group key={ai} position={[ax, 0, 0]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[0.56, 0.5, 0.56]} />
              <meshStandardMaterial color="#B91C1C" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.95, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.15, 1.45, 14]} />
              <meshStandardMaterial color="#D97706" metalness={0.65} roughness={0.28} />
            </mesh>
          </group>
        ))}
        {/* Golden Luminous Arch Ring */}
        <mesh position={[0, 1.65, 0]} castShadow>
          <torusGeometry args={[2.05, 0.12, 12, 36, Math.PI]} />
          <meshStandardMaterial
            color="#FDE047"
            emissive="#D97706"
            emissiveIntensity={0.75}
            metalness={0.55}
            roughness={0.25}
          />
        </mesh>
        {/* Top Noel Wreath & Golden Star */}
        <mesh position={[0, 3.7, 0.1]}>
          <torusGeometry args={[0.38, 0.1, 10, 22]} />
          <meshStandardMaterial color="#15803D" roughness={0.75} />
        </mesh>
        <mesh position={[0, 3.7, 0.14]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#FACC15"
            emissiveIntensity={1.9}
          />
        </mesh>
      </group>

      {/* ================= GIANT DIAMOND PLAZA CHRISTMAS TREE ================= */}
      <group position={[4.05, 0, -2.55]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.44, 1.0, 14]} />
          <meshStandardMaterial color="#5C3A21" roughness={0.85} />
        </mesh>
        {[
          { y: 1.75, r: 1.75, h: 1.9, col: '#14532D' },
          { y: 2.85, r: 1.42, h: 1.7, col: '#166534' },
          { y: 3.9, r: 1.06, h: 1.5, col: '#15803D' },
          { y: 4.82, r: 0.68, h: 1.25, col: '#168A42' },
        ].map((tier, idx) => (
          <mesh key={idx} position={[0, tier.y, 0]} castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 16]} />
            <meshStandardMaterial color={tier.col} roughness={0.76} />
          </mesh>
        ))}
        <mesh ref={treeStarRef} position={[0, 5.65, 0]} castShadow>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial
            color="#FDE047"
            emissive="#FACC15"
            emissiveIntensity={2.0}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
        <pointLight position={[0, 3.2, 1.5]} color="#FFD27D" intensity={8} distance={11} decay={2} />
      </group>

      {/* ================= GIANT RED GIFT BOXES & DIAMOND PLAZA CORNER SIGN ================= */}
      {[
        { pos: [-3.95, 0.48, -2.45] as [number, number, number], size: [0.96, 0.96, 0.96] as [number, number, number], box: '#DC2626', rib: '#FACC15', rot: 0.28 },
        { pos: [-2.9, 0.34, -2.05] as [number, number, number], size: [0.68, 0.68, 0.68] as [number, number, number], box: '#B91C1C', rib: '#FFFBEB', rot: -0.22 },
        { pos: [-4.45, 0.3, -1.45] as [number, number, number], size: [0.6, 0.6, 0.6] as [number, number, number], box: '#EAB308', rib: '#DC2626', rot: 0.45 },
        { pos: [2.75, 0.4, -1.65] as [number, number, number], size: [0.8, 0.8, 0.8] as [number, number, number], box: '#DC2626', rib: '#FACC15', rot: -0.3 },
        { pos: [3.65, 0.3, -1.15] as [number, number, number], size: [0.6, 0.6, 0.6] as [number, number, number], box: '#15803D', rib: '#FDE047', rot: 0.25 },
      ].map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.rot, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.box} roughness={0.44} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] + 0.03, g.size[1] + 0.03, 0.12]} />
            <meshStandardMaterial color={g.rib} metalness={0.3} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.12, g.size[1] + 0.03, g.size[2] + 0.03]} />
            <meshStandardMaterial color={g.rib} metalness={0.3} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Diamond Plaza Holiday Totem Banner on Left */}
      <group position={[-4.55, 0, -3.3]} rotation={[0, 0.42, 0]}>
        <mesh position={[-0.95, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 2.9, 10]} />
          <meshStandardMaterial color="#7C2D12" roughness={0.6} />
        </mesh>
        <mesh position={[0.95, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 2.9, 10]} />
          <meshStandardMaterial color="#7C2D12" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.38, 0]} castShadow>
          <boxGeometry args={[2.35, 0.6, 0.1]} />
          <meshStandardMaterial map={diamondSignTex} roughness={0.42} />
        </mesh>
      </group>

      {/* Instanced Warm Fairy Lights (Archway + Giant Tree + Roofline) */}
      <instancedMesh
        ref={archLedRef}
        args={[undefined, undefined, ledPoints.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.068, 8, 8]} />
        <meshStandardMaterial
          ref={archMatRef}
          color="#FFFBEB"
          emissive="#FBBF24"
          emissiveIntensity={1.9}
          roughness={0.2}
        />
      </instancedMesh>
    </group>
  );
}
