import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

function createPlatformTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E8EEF5';
  ctx.fillRect(0, 0, 512, 512);

  // Clean modern Japanese-Saigon large ceramic tile grid
  const step = 64;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle tile luster variation
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      ctx.fillStyle =
        (x / step + y / step) % 2 === 0
          ? 'rgba(255,255,255,0.22)'
          : 'rgba(148,163,184,0.06)';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  tex.anisotropy = 8;
  return tex;
}

function createMetroStationSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Clean white transit header with vibrant Saigon Metro Line 1 blue bottom bar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = '#0072CE';
  ctx.fillRect(0, 186, 1024, 70);

  // Blue Line 1 Badge "M1"
  ctx.fillStyle = '#0072CE';
  ctx.beginPath();
  ctx.roundRect(34, 34, 120, 118, 22);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 58px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M1', 94, 96);

  // Station Name Bilingual
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 56px "Be Vietnam Pro", sans-serif';
  ctx.fillText('GA BẾN THÀNH', 184, 78);

  ctx.fillStyle = '#475569';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BEN THANH STATION  ·  SAIGON METRO', 186, 136);

  // Route strip in bottom blue bar
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TUYẾN SỐ 1 :   BẾN THÀNH   •   NHÀ HÁT TP   •   BA SON   •   SUỐI TIÊN', 512, 222);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createMetroLiveryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Gleaming pearl white aluminum body
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 1024, 256);

  // Signature Saigon Metro Line 1 Ocean Blue upper & sweeping lower waves
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(0, 0, 1024, 34);

  const grad = ctx.createLinearGradient(0, 165, 1024, 256);
  grad.addColorStop(0, '#0369A1');
  grad.addColorStop(0.5, '#0284C7');
  grad.addColorStop(1, '#38BDF8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 184, 1024, 72);

  // Thin bright cyan accent stripe
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, 168, 1024, 10);

  // Tinted sleek passenger windows & double sliding doors
  const doorPositions = [190, 480, 770];
  doorPositions.forEach((dx) => {
    // Door frame outline
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.strokeRect(dx, 44, 118, 198);
    ctx.beginPath();
    ctx.moveTo(dx + 59, 44);
    ctx.lineTo(dx + 59, 242);
    ctx.stroke();

    // Door dual windows
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(dx + 12, 58, 38, 84, 8);
    ctx.roundRect(dx + 68, 58, 38, 84, 8);
    ctx.fill();

    // Subtle glass sky reflection
    ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
    ctx.fillRect(dx + 16, 62, 12, 74);
    ctx.fillRect(dx + 72, 62, 12, 74);
  });

  // Wide panoramic side windows between doors
  [44, 336, 626, 916].forEach((wx) => {
    const ww = wx === 916 ? 88 : 116;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(wx, 56, ww, 88, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
    ctx.fillRect(wx + 8, 62, ww - 16, 22);
  });

  // Subtle "HURC1 · LINE 1" badge
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAIGON METRO · LINE 1', 538, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createTotemSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(0, 0, 256, 130);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('M1', 128, 76);
  ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
  ctx.fillText('TUYẾN SỐ 1', 128, 112);

  // Station dots vertical diagram
  const stops = ['Bến Thành', 'Nhà Hát TP', 'Ba Son', 'Văn Thánh', 'Thảo Điền', 'Suối Tiên'];
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(46, 178);
  ctx.lineTo(46, 452);
  ctx.stroke();

  stops.forEach((st, idx) => {
    const sy = 178 + idx * 54;
    ctx.fillStyle = idx === 0 ? '#FACC15' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(46, sy, idx === 0 ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = idx === 0 ? '#FEF08A' : '#E2E8F0';
    ctx.font = `${idx === 0 ? '800' : '600'} 22px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(st, 72, sy + 7);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function MetroLine1Map() {
  const tileTex = useMemo(() => createPlatformTileTexture(), []);
  const signTex = useMemo(() => createMetroStationSignTexture(), []);
  const liveryTex = useMemo(() => createMetroLiveryTexture(), []);
  const totemTex = useMemo(() => createTotemSignTexture(), []);

  useEffect(() => {
    return () => {
      tileTex.dispose();
      signTex.dispose();
      liveryTex.dispose();
      totemTex.dispose();
    };
  }, [tileTex, signTex, liveryTex, totemTex]);

  return (
    <group>
      {/* Clean Bright Urban Sky Horizon Floor */}
      <mesh position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[48, 48]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.88} />
      </mesh>

      {/* ================= GLOSSY MODERN STATION PLATFORM ================= */}
      {/* Main Polished Tile Platform Deck (z = -1.6 to +5.6) */}
      <mesh position={[0, -0.18, 2.0]} receiveShadow castShadow>
        <boxGeometry args={[13.6, 0.36, 7.2]} />
        <meshStandardMaterial
          map={tileTex}
          roughness={0.22}
          metalness={0.12}
        />
      </mesh>
      {/* Platform concrete under-apron */}
      <mesh position={[0, -0.62, 2.0]}>
        <boxGeometry args={[13.5, 0.56, 7.0]} />
        <meshStandardMaterial color="#64748B" roughness={0.85} />
      </mesh>

      {/* Iconic Bright Yellow Tactile Safety Paving Line along Platform Edge */}
      <mesh position={[0, 0.008, -1.25]} receiveShadow>
        <boxGeometry args={[13.5, 0.02, 0.34]} />
        <meshStandardMaterial color="#FACC15" roughness={0.45} />
      </mesh>

      {/* ================= HALF-HEIGHT GLASS PLATFORM SCREEN DOORS (PSD) ================= */}
      <group position={[0, 0, -1.56]}>
        {[-4.8, -2.4, 0, 2.4, 4.8].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            {/* Brushed Steel Post */}
            <mesh position={[-1.15, 0.62, 0]} castShadow>
              <boxGeometry args={[0.14, 1.24, 0.14]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.25} />
            </mesh>
            {/* Glass Barrier Panel */}
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[2.16, 1.05, 0.04]} />
              <meshStandardMaterial
                color="#E0F2FE"
                transparent
                opacity={0.42}
                roughness={0.1}
                metalness={0.15}
              />
            </mesh>
            {/* Signature Metro Line 1 Blue Safety Band across Glass */}
            <mesh position={[0, 0.64, 0.025]}>
              <boxGeometry args={[2.16, 0.12, 0.01]} />
              <meshStandardMaterial color="#0284C7" roughness={0.35} />
            </mesh>
            {/* Metallic Top Handrail */}
            <mesh position={[0, 1.22, 0]}>
              <boxGeometry args={[2.3, 0.06, 0.12]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.22} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= TRACK BED & STEEL RAILS ================= */}
      <group position={[0, -0.88, -3.5]}>
        <mesh receiveShadow>
          <boxGeometry args={[20, 0.25, 4.4]} />
          <meshStandardMaterial color="#475569" roughness={0.95} />
        </mesh>
        {/* Twin Steel Rails */}
        {[-0.78, 0.78].map((rz, ri) => (
          <mesh key={ri} position={[0, 0.18, rz]}>
            <boxGeometry args={[20, 0.09, 0.1]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* ================= 3D SAIGON METRO LINE 1 TRAIN (BLUE & PEARL WHITE) ================= */}
      <group position={[-0.3, -0.58, -3.55]}>
        {/* Bogies / Undercarriage Skirt */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[12.8, 0.52, 2.25]} />
          <meshStandardMaterial color="#334155" roughness={0.72} />
        </mesh>

        {/* Main Sleek Passenger Car Body */}
        <mesh position={[-0.4, 1.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.6, 2.55, 2.52]} />
          <meshStandardMaterial
            map={liveryTex}
            roughness={0.22}
            metalness={0.18}
          />
        </mesh>

        {/* Smooth Rounded Roof Shell + AC Pods */}
        <mesh position={[-0.4, 3.22, 0]} castShadow>
          <boxGeometry args={[11.6, 0.22, 2.34]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.3} metalness={0.25} />
        </mesh>
        {[-3.4, 0.2, 3.2].map((ax, ai) => (
          <mesh key={ai} position={[ax, 3.45, 0]} castShadow>
            <boxGeometry args={[1.85, 0.28, 1.55]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.38} metalness={0.2} />
          </mesh>
        ))}

        {/* Aerodynamic Front Cab Nose (Japanese Hitachi Line 1 Silhouette) */}
        <group position={[5.85, 1.85, 0]}>
          {/* Pearl White Cab Shell */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.15, 2.52, 2.5]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.22} metalness={0.2} />
          </mesh>
          {/* Vibrant Ocean Blue Lower Nose Bumper */}
          <mesh position={[0.14, -0.82, 0]} castShadow>
            <boxGeometry args={[1.05, 0.88, 2.52]} />
            <meshStandardMaterial color="#0284C7" roughness={0.26} metalness={0.22} />
          </mesh>
          {/* Blue Crown Accent Stripe */}
          <mesh position={[0.1, 1.08, 0]}>
            <boxGeometry args={[1.06, 0.34, 2.52]} />
            <meshStandardMaterial color="#0284C7" roughness={0.26} />
          </mesh>
          {/* Sleek Wraparound Dark Cockpit Windshield */}
          <mesh position={[0.56, 0.32, 0]}>
            <boxGeometry args={[0.12, 1.05, 2.15]} />
            <meshStandardMaterial color="#0F172A" roughness={0.1} metalness={0.5} />
          </mesh>
          {/* Glowing White LED Headlights */}
          {[-0.78, 0.78].map((hz, hi) => (
            <mesh key={hi} position={[0.65, -0.58, hz]}>
              <boxGeometry args={[0.08, 0.16, 0.34]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#BAE6FD"
                emissiveIntensity={2.2}
              />
            </mesh>
          ))}
        </group>

        {/* Second Connecting Car Hint Extending Left */}
        <mesh position={[-8.8, 1.85, 0]} castShadow>
          <boxGeometry args={[4.8, 2.55, 2.52]} />
          <meshStandardMaterial map={liveryTex} roughness={0.24} metalness={0.18} />
        </mesh>
        <mesh position={[-6.3, 1.85, 0]}>
          <boxGeometry args={[0.38, 2.35, 2.25]} />
          <meshStandardMaterial color="#1E293B" roughness={0.8} />
        </mesh>
      </group>

      {/* ================= MODERN ARCHITECTURAL CANOPY & OVERHEAD METRO SIGN ================= */}
      {/* Sleek Structural Steel Columns */}
      {[-5.6, 5.6].map((cx, ci) => (
        <group key={ci} position={[cx, 0, 2.2]}>
          <mesh position={[0, 2.65, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.22, 5.3, 16]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.28} />
          </mesh>
          {/* Base Ring */}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.34, 0.38, 0.24, 16]} />
            <meshStandardMaterial color="#0284C7" roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Overhead Bright Canopy Roof Deck */}
      <mesh position={[0, 5.35, 0.3]} castShadow>
        <boxGeometry args={[14.2, 0.22, 9.6]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
      </mesh>
      {/* Glowing Linear LED Ceiling Light Strips */}
      {[-1.2, 2.0].map((lz, li) => (
        <mesh key={li} position={[0, 5.21, lz]}>
          <boxGeometry args={[11.6, 0.06, 0.28]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#E0F2FE"
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}

      {/* Hanging Bilingual "M1 GA BẾN THÀNH" Station Signboard */}
      <group position={[0, 4.18, -0.65]}>
        {[-1.7, 1.7].map((rx, ri) => (
          <mesh key={ri} position={[rx, 0.56, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.15, 8]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
        <mesh castShadow>
          <boxGeometry args={[4.6, 1.15, 0.14]} />
          <meshStandardMaterial
            map={signTex}
            emissive="#FFFFFF"
            emissiveIntensity={0.22}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* ================= LEFT ROUTE TOTEM & RIGHT STAINLESS PLATFORM BENCH ================= */}
      {/* Route Information Totem Pillar on Left */}
      <group position={[-4.95, 0, 0.65]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 2.7, 0.22]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.48, 0.12]}>
          <planeGeometry args={[0.82, 2.0]} />
          <meshStandardMaterial map={totemTex} roughness={0.3} />
        </mesh>
      </group>

      {/* Sleek Stainless Steel & Blue Accent Station Bench on Right */}
      <group position={[4.55, 0, 1.65]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.08, 0.54]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.68} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.495, 0]}>
          <boxGeometry args={[1.75, 0.02, 0.42]} />
          <meshStandardMaterial color="#0284C7" roughness={0.42} />
        </mesh>
        {[-0.72, 0.72].map((bx, bi) => (
          <mesh key={bi} position={[bx, 0.22, 0]} castShadow>
            <boxGeometry args={[0.1, 0.44, 0.44]} />
            <meshStandardMaterial color="#64748B" metalness={0.65} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
