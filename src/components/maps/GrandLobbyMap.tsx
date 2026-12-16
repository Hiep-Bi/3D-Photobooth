import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  LOBBY_PORTALS,
  LobbyPortalConfig,
  Map3DId,
  TimeOfDayId,
} from '../../data/maps3d';

interface GrandLobbyMapProps {
  timeOfDay: TimeOfDayId;
  characterPosRef: MutableRefObject<THREE.Vector3>;
  mapOnlineCounts: Partial<Record<Map3DId, number>>;
  onEnterPortal: (targetMapId: Map3DId) => void;
}

function createPlazaTileTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EAE4D8';
    ctx.fillRect(0, 0, size, size);

    // Subtle terrazzo stone paving blocks
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const shade = ((x / step + y / step) % 2 === 0 ? '#F2ECE1' : '#E5DEC9');
        ctx.fillStyle = shade;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }

    // Fine grout lines & subtle speckles
    ctx.strokeStyle = 'rgba(120, 110, 96, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  tex.needsUpdate = true;
  return tex;
}

function createPortalSignTexture(
  portal: LobbyPortalConfig,
  onlineCount: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rounded dark card backing
    const x = 12;
    const y = 12;
    const w = 488;
    const h = 124;
    const r = 28;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = 'rgba(14, 16, 28, 0.9)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = portal.color;
    ctx.stroke();

    // Title + Live Online Count: e.g. "⛪ Đức Bà Noel • 14 người"
    ctx.font = '800 34px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(
      `${portal.emoji} ${portal.label} • ${onlineCount} người`,
      canvas.width / 2,
      58
    );

    // Subtitle action cue
    ctx.font = '600 22px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('Chạy vào cổng hoặc bấm để dịch chuyển →', canvas.width / 2, 102);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVortexTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 8, cx, cx, cx);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.28, primary);
    grad.addColorStop(0.68, secondary);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Swirling light streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cx, 42 + i * 11, a0, a0 + 1.15);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function TeleporterPortal3D({
  portal,
  onlineCount,
  index,
  onEnter,
}: {
  portal: LobbyPortalConfig;
  onlineCount: number;
  index: number;
  onEnter: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const vortexRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const signRef = useRef<THREE.Sprite>(null);
  const phaseRef = useRef(index * 1.1);

  const vortexTexture = useMemo(
    () => createVortexTexture(portal.color, portal.secondaryColor),
    [portal.color, portal.secondaryColor]
  );

  const signTexture = useMemo(
    () => createPortalSignTexture(portal, onlineCount),
    [portal, onlineCount]
  );

  useEffect(() => () => vortexTexture.dispose(), [vortexTexture]);
  useEffect(() => () => signTexture.dispose(), [signTexture]);
  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    phaseRef.current += dt * 1.9;
    if (vortexRef.current) {
      vortexRef.current.rotation.z -= dt * (hovered ? 2.4 : 1.15);
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.65;
    }
    if (signRef.current) {
      signRef.current.position.y = 3.12 + Math.sin(phaseRef.current) * 0.06;
    }
  });

  return (
    <group
      position={portal.position}
      rotation={[0, portal.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onEnter();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
      }}
    >
      {/* Sculpted Marble Step Base */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.15, 1.28, 0.16, 24]} />
        <meshStandardMaterial color="#E5DED2" roughness={0.62} metalness={0.08} />
      </mesh>

      {/* Luminous Stepping Pad Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.17, 0]}>
        <ringGeometry args={[0.72, 1.05, 32]} />
        <meshBasicMaterial
          color={portal.color}
          transparent
          opacity={hovered ? 0.92 : 0.68}
          toneMapped={false}
        />
      </mesh>

      {/* Twin Stone & Brushed Gold Portal Pillars */}
      {([-0.92, 0.92] as const).map((px, i) => (
        <group key={i} position={[px, 0.16, 0]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.17, 1.9, 12]} />
            <meshStandardMaterial color="#F3EFE6" roughness={0.48} metalness={0.12} />
          </mesh>
          <mesh position={[0, 1.88, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive={portal.color}
              emissiveIntensity={0.45}
              roughness={0.28}
              metalness={0.75}
            />
          </mesh>
        </group>
      ))}

      {/* Main Luminous Portal Arch Ring */}
      <mesh position={[0, 1.38, 0]} castShadow>
        <torusGeometry args={[0.96, 0.11, 16, 40]} />
        <meshStandardMaterial
          color="#F8FAFC"
          emissive={portal.color}
          emissiveIntensity={hovered ? 1.45 : 0.95}
          roughness={0.22}
          metalness={0.65}
        />
      </mesh>

      {/* Inner Rotating Energy Halo */}
      <mesh ref={outerRingRef} position={[0, 1.38, 0.03]}>
        <torusGeometry args={[0.82, 0.035, 10, 28]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} toneMapped={false} />
      </mesh>

      {/* Swirling Translucent Portal Vortex Disc */}
      <mesh ref={vortexRef} position={[0, 1.38, 0]}>
        <circleGeometry args={[0.86, 32]} />
        <meshBasicMaterial
          map={vortexTexture}
          transparent
          opacity={hovered ? 0.92 : 0.78}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Floating Crisp Billboard Sign with Real-Time Online Count */}
      <sprite ref={signRef} position={[0, 3.12, 0]} scale={[2.7, 0.78, 1]}>
        <spriteMaterial
          map={signTexture}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

const FOUNTAIN_DROPS = Array.from({ length: 18 }, (_, i) => ({
  angle: (i / 18) * Math.PI * 2,
  phase: (i % 6) / 6,
  radius: i % 2 === 0 ? 0.92 : 0.56,
  height: i % 2 === 0 ? 1.65 : 2.15,
}));

function PlazaFountain3D() {
  const dropGroupRef = useRef<THREE.Group>(null);
  const waterSurfaceRef = useRef<THREE.Mesh>(null);
  const clockRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    clockRef.current += dt;

    if (waterSurfaceRef.current) {
      waterSurfaceRef.current.position.y = 0.44 + Math.sin(clockRef.current * 2.5) * 0.014;
    }

    if (dropGroupRef.current) {
      const children = dropGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const drop = FOUNTAIN_DROPS[i];
        const t = (clockRef.current * 0.95 + drop.phase) % 1;
        const r = t * drop.radius;
        const y = 0.55 + Math.sin(t * Math.PI) * drop.height;
        children[i].position.set(Math.cos(drop.angle) * r, y, Math.sin(drop.angle) * r);
        const s = 0.65 + Math.sin(t * Math.PI) * 0.55;
        children[i].scale.setScalar(s);
      }
    }
  });

  return (
    <group position={[0, 0, -0.35]}>
      {/* Outer Octagonal/Circular Marble Basin */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.55, 1.68, 0.56, 24]} />
        <meshStandardMaterial color="#F1ECE1" roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.52, 0.09, 10, 28]} />
        <meshStandardMaterial color="#E5DEC9" roughness={0.45} />
      </mesh>

      {/* Sparkling Turquoise Fountain Pool */}
      <mesh ref={waterSurfaceRef} position={[0, 0.44, 0]}>
        <cylinderGeometry args={[1.42, 1.42, 0.14, 24]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.35}
          roughness={0.14}
          metalness={0.28}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Center Pedestal & Tiered Bowls */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.34, 1.1, 14]} />
        <meshStandardMaterial color="#F5F0E6" roughness={0.46} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.78, 0.32, 0.24, 20]} />
        <meshStandardMaterial color="#EFE8DA" roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.05, 20]} />
        <meshStandardMaterial
          color="#7DD3FC"
          emissive="#38BDF8"
          emissiveIntensity={0.4}
          roughness={0.12}
        />
      </mesh>

      {/* Golden Lotus Finial Crown */}
      <mesh position={[0, 1.85, 0]} castShadow>
        <coneGeometry args={[0.22, 0.52, 8]} />
        <meshStandardMaterial
          color="#FBBF24"
          emissive="#D97706"
          emissiveIntensity={0.28}
          roughness={0.24}
          metalness={0.82}
        />
      </mesh>

      {/* Animated Arcing Water Droplets */}
      <group ref={dropGroupRef}>
        {FOUNTAIN_DROPS.map((_, idx) => (
          <mesh key={idx}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshBasicMaterial color="#E0F7FF" transparent opacity={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PlazaBench3D({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Metal legs */}
      {([-0.68, 0.68] as const).map((lx, i) => (
        <mesh key={i} position={[lx, 0.22, 0]} castShadow>
          <boxGeometry args={[0.1, 0.44, 0.46]} />
          <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.65} />
        </mesh>
      ))}
      {/* Warm wooden slatted seat */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.08, 0.52]} />
        <meshStandardMaterial color="#B46936" roughness={0.68} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.76, -0.22]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.65, 0.34, 0.07]} />
        <meshStandardMaterial color="#A05A2C" roughness={0.68} />
      </mesh>
    </group>
  );
}

function PlazaTree3D({
  position,
  scale = 1,
  blossomColor = '#4ADE80',
}: {
  position: [number, number, number];
  scale?: number;
  blossomColor?: string;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Stone planter box */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.68, 0.76, 0.48, 12]} />
        <meshStandardMaterial color="#E2DDD5" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.08, 12]} />
        <meshStandardMaterial color="#5C4033" roughness={0.95} />
      </mesh>
      {/* Tree trunk */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.9, 8]} />
        <meshStandardMaterial color="#6D4C41" roughness={0.85} />
      </mesh>
      {/* Layered lush foliage puffs */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <dodecahedronGeometry args={[0.88, 1]} />
        <meshStandardMaterial color={blossomColor} roughness={0.72} />
      </mesh>
      <mesh position={[0.45, 2.25, 0.28]} castShadow>
        <dodecahedronGeometry args={[0.56, 1]} />
        <meshStandardMaterial color={blossomColor} roughness={0.75} />
      </mesh>
      <mesh position={[-0.44, 2.32, -0.22]} castShadow>
        <dodecahedronGeometry args={[0.58, 1]} />
        <meshStandardMaterial color={blossomColor} roughness={0.75} />
      </mesh>
    </group>
  );
}

export function GrandLobbyMap({
  timeOfDay,
  characterPosRef,
  mapOnlineCounts,
  onEnterPortal,
}: GrandLobbyMapProps) {
  const plazaTexture = useMemo(() => createPlazaTileTexture(), []);
  const spawnGraceRef = useRef(0);
  const triggeredPortalRef = useRef(false);

  useEffect(() => {
    spawnGraceRef.current = 0;
    triggeredPortalRef.current = false;
  }, []);

  useEffect(() => () => plazaTexture.dispose(), [plazaTexture]);

  // Walk straight into any glowing 3D portal to teleport immediately!
  useFrame((_, rawDelta) => {
    spawnGraceRef.current += Math.min(rawDelta, 0.05);
    if (spawnGraceRef.current < 1.35 || triggeredPortalRef.current) return;

    const px = characterPosRef.current.x;
    const pz = characterPosRef.current.z;

    for (let i = 0; i < LOBBY_PORTALS.length; i++) {
      const p = LOBBY_PORTALS[i];
      const dx = px - p.position[0];
      const dz = pz - p.position[2];
      if (dx * dx + dz * dz < 0.92 * 0.92) {
        triggeredPortalRef.current = true;
        onEnterPortal(p.targetMapId);
        return;
      }
    }
  });

  const isNight = timeOfDay === 'night';

  return (
    <group name="grand-lobby-map">
      {/* Extended Park Lawn Surroundings (Natural Horizon Perimeter) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <circleGeometry args={[56, 48]} />
        <meshStandardMaterial
          color={isNight ? '#1E3A2F' : '#5EA86A'}
          roughness={0.92}
        />
      </mesh>

      {/* Main Bright Grand Plaza Deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[9.2, 48]} />
        <meshStandardMaterial map={plazaTexture} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* Decorative Golden Compass Mosaic Ring around Central Fountain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.35]}>
        <ringGeometry args={[2.15, 2.38, 48]} />
        <meshStandardMaterial color="#D9A13B" roughness={0.38} metalness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.35]}>
        <ringGeometry args={[4.85, 5.05, 56]} />
        <meshStandardMaterial color="#C8B99E" roughness={0.55} />
      </mesh>

      {/* Central Sculpted Animated Water Fountain */}
      <PlazaFountain3D />

      {/* 5 Glowing 3D Teleporter Portals with Live Online Counts */}
      {LOBBY_PORTALS.map((portal, idx) => (
        <TeleporterPortal3D
          key={portal.id}
          portal={portal}
          onlineCount={mapOnlineCounts[portal.targetMapId] ?? 0}
          index={idx}
          onEnter={() => onEnterPortal(portal.targetMapId)}
        />
      ))}

      {/* Cozy Chill Plaza Benches */}
      <PlazaBench3D position={[4.55, 0, 2.1]} rotationY={-0.62} />
      <PlazaBench3D position={[-4.55, 0, 2.1]} rotationY={0.62} />
      <PlazaBench3D position={[2.8, 0, 5.1]} rotationY={-2.65} />
      <PlazaBench3D position={[-2.8, 0, 5.1]} rotationY={2.65} />

      {/* Festive Vietnamese Plaza Trees & Blossom Planters */}
      <PlazaTree3D position={[-7.2, 0, 0.8]} scale={1.08} blossomColor="#34D399" />
      <PlazaTree3D position={[7.2, 0, 0.8]} scale={1.08} blossomColor="#34D399" />
      <PlazaTree3D position={[-6.4, 0, 4.4]} scale={0.95} blossomColor="#F472B6" />
      <PlazaTree3D position={[6.4, 0, 4.4]} scale={0.95} blossomColor="#FBBF24" />
      <PlazaTree3D position={[-7.4, 0, -4.6]} scale={1.15} blossomColor="#4ADE80" />
      <PlazaTree3D position={[7.4, 0, -4.6]} scale={1.15} blossomColor="#4ADE80" />

      {/* Warm Classic Plaza Lamp Posts */}
      {(
        [
          [-5.8, 0, 3.1],
          [5.8, 0, 3.1],
          [-6.4, 0, -0.6],
          [6.4, 0, -0.6],
        ] as [number, number, number][]
      ).map(([lx, ly, lz], idx) => (
        <group key={idx} position={[lx, ly, lz]}>
          <mesh position={[0, 1.55, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.1, 3.1, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 3.18, 0]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial
              color="#FFFBEB"
              emissive="#FDE047"
              emissiveIntensity={isNight ? 2.0 : 0.85}
              roughness={0.18}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
