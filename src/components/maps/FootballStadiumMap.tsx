import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FootballStadiumMapProps {
  characterPosRef: MutableRefObject<THREE.Vector3>;
}

function createPitchTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Striped mowed stadium turf
  const stripes = 12;
  const stripeH = H / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2E8B47' : '#359B50';
    ctx.fillRect(0, i * stripeH, W, stripeH + 1);
  }

  // Crisp white chalk pitch lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 10;

  // Outer touchline rectangle
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Penalty area near the goal (top / -Z edge)
  ctx.strokeRect(240, 48, W - 480, 260);
  // 6-yard goal box
  ctx.strokeRect(360, 48, W - 720, 110);
  // Penalty spot & arc
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(W / 2, 232, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W / 2, 232, 110, 0.23 * Math.PI, 0.77 * Math.PI);
  ctx.stroke();

  // Halfway line & center circle near front
  ctx.beginPath();
  ctx.moveTo(48, H - 180);
  ctx.lineTo(W - 48, H - 180);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(W / 2, H - 180, 130, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createNetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 128; i += 21.33) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  return tex;
}

function createSoccerBallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#18181B';
  const spots = [
    [40, 48],
    [128, 48],
    [216, 48],
    [84, 128],
    [172, 128],
    [40, 208],
    [128, 208],
    [216, 208],
  ];
  for (const [cx, cy] of spots) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * 24;
      const y = cy + Math.sin(a) * 24;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function FootballStadiumMap({ characterPosRef }: FootballStadiumMapProps) {
  const ballRef = useRef<THREE.Mesh>(null);
  const ballVelRef = useRef({ x: 0.55, z: 0.28 });

  const pitchTex = useMemo(() => createPitchTexture(), []);
  const netTex = useMemo(() => createNetTexture(), []);
  const ballTex = useMemo(() => createSoccerBallTexture(), []);

  useEffect(() => {
    return () => {
      pitchTex.dispose();
      netTex.dispose();
      ballTex.dispose();
    };
  }, [pitchTex, netTex, ballTex]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const ball = ballRef.current;
    if (!ball) return;

    const vel = ballVelRef.current;
    const charPos = characterPosRef.current;

    // Playful nudge kick if Chibi walks close to the soccer ball
    const dx = ball.position.x - charPos.x;
    const dz = ball.position.z - charPos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.72 && dist > 0.001) {
      vel.x = (dx / dist) * 3.8;
      vel.z = (dz / dist) * 3.8;
    }

    ball.position.x += vel.x * dt;
    ball.position.z += vel.z * dt;

    // Gentle friction while maintaining a lively subtle roll floor
    const speed = Math.hypot(vel.x, vel.z);
    if (speed > 0.48) {
      const damp = Math.exp(-1.5 * dt);
      vel.x *= damp;
      vel.z *= damp;
    }

    // Bounce cleanly inside pitch boundaries
    if (ball.position.x > 4.6) {
      ball.position.x = 4.6;
      vel.x = -Math.abs(vel.x);
    } else if (ball.position.x < -4.6) {
      ball.position.x = -4.6;
      vel.x = Math.abs(vel.x);
    }
    if (ball.position.z > 4.2) {
      ball.position.z = 4.2;
      vel.z = -Math.abs(vel.z);
    } else if (ball.position.z < -3.8) {
      ball.position.z = -3.8;
      vel.z = Math.abs(vel.z);
    }

    // Realistic rolling spin matched to velocity
    ball.rotation.x += (vel.z * dt) / 0.24;
    ball.rotation.z -= (vel.x * dt) / 0.24;
  });

  const floodlightCorners: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [-6.8, 0, -6.4], rotY: Math.PI * 0.25 },
    { pos: [6.8, 0, -6.4], rotY: -Math.PI * 0.25 },
    { pos: [-6.8, 0, 6.6], rotY: Math.PI * 0.75 },
    { pos: [6.8, 0, 6.6], rotY: -Math.PI * 0.75 },
  ];

  return (
    <group>
      {/* Extended stadium outer concourse */}
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[46, 48]} />
        <meshStandardMaterial color="#1E293B" roughness={0.92} />
      </mesh>

      {/* Main Striped Grass Pitch Diorama */}
      <mesh position={[0, -0.14, 0.5]} receiveShadow castShadow>
        <boxGeometry args={[13.4, 0.28, 12.8]} />
        <meshStandardMaterial map={pitchTex} roughness={0.84} />
      </mesh>
      {/* Perimeter track border */}
      <mesh position={[0, -0.22, 0.5]}>
        <boxGeometry args={[14.4, 0.24, 13.8]} />
        <meshStandardMaterial color="#B4533C" roughness={0.82} />
      </mesh>

      {/* Sleek LED Pitchside Sponsor Boards */}
      <mesh position={[0, 0.36, -6.15]} castShadow>
        <boxGeometry args={[12.8, 0.68, 0.22]} />
        <meshStandardMaterial
          color="#1D4ED8"
          emissive="#1E40AF"
          emissiveIntensity={0.45}
          roughness={0.4}
        />
      </mesh>

      {/* ================= 3D GOALPOST & WOVEN NET ================= */}
      <group position={[0, 0, -5.2]}>
        {/* Left & Right Goal Posts */}
        {[-2.25, 2.25].map((gx, i) => (
          <mesh key={i} position={[gx, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 2.3, 14]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} metalness={0.25} />
          </mesh>
        ))}
        {/* Top Crossbar */}
        <mesh position={[0, 2.3, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 4.62, 14]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.25} metalness={0.25} />
        </mesh>
        {/* Back frame stanchions */}
        {[-2.25, 2.25].map((gx, i) => (
          <group key={i} position={[gx, 0, 0]}>
            <mesh position={[0, 1.15, -1.25]}>
              <cylinderGeometry args={[0.045, 0.045, 2.3, 10]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
            </mesh>
            <mesh position={[0, 2.3, -0.62]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 1.25, 10]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.3, -1.25]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 4.5, 10]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
        </mesh>

        {/* Back, Top, and Side Goal Nets */}
        <mesh position={[0, 1.15, -1.25]}>
          <planeGeometry args={[4.5, 2.3]} />
          <meshStandardMaterial
            map={netTex}
            transparent
            opacity={0.72}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 2.3, -0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.5, 1.25]} />
          <meshStandardMaterial
            map={netTex}
            transparent
            opacity={0.68}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {[-2.25, 2.25].map((sx, i) => (
          <mesh key={i} position={[sx, 1.15, -0.62]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.25, 2.3]} />
            <meshStandardMaterial
              map={netTex}
              transparent
              opacity={0.68}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* ================= INTERACTIVE ROLLING SOCCER BALL ================= */}
      <mesh ref={ballRef} position={[1.35, 0.24, 0.65]} castShadow receiveShadow>
        <sphereGeometry args={[0.24, 24, 20]} />
        <meshStandardMaterial map={ballTex} roughness={0.42} metalness={0.05} />
      </mesh>

      {/* ================= 4 STADIUM FLOODLIGHT TOWERS ================= */}
      {floodlightCorners.map((tower, idx) => (
        <group key={idx} position={tower.pos} rotation={[0, tower.rotY, 0]}>
          {/* Steel mast tower */}
          <mesh position={[0, 3.6, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.22, 7.2, 12]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.68} roughness={0.32} />
          </mesh>
          {/* Tilted LED Floodlight Panel Housing */}
          <group position={[0, 7.2, 0.15]} rotation={[0.42, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.1, 1.15, 0.28]} />
              <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
            </mesh>
            {/* Glowing LED Floodlight Lamp Array */}
            <mesh position={[0, 0, 0.16]}>
              <planeGeometry args={[1.9, 0.95]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#FFFCE8"
                emissiveIntensity={2.2}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Crisp bright stadium overhead illumination */}
      <pointLight position={[-4.5, 6.2, -4.0]} color="#FFFCE8" intensity={14} distance={22} decay={2} />
      <pointLight position={[4.5, 6.2, 4.0]} color="#E6F2FF" intensity={12} distance={22} decay={2} />
    </group>
  );
}
