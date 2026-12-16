import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CheckInSpot } from '../../data/maps3d';

interface CheckInSpots3DProps {
  spots: CheckInSpot[];
  activeSpotId: string | null;
  accentColor: string;
  activePosRef: MutableRefObject<THREE.Vector3>;
  onSelectSpot: (spot: CheckInSpot) => void;
  onProximitySpotChange?: (spotId: string | null) => void;
}

function createSoftHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, size * 0.08, cx, cx, size * 0.5);
    grad.addColorStop(0, 'rgba(255,255,255,0.42)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.82, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function SpotFloorRing({
  spot,
  isActive,
  accentColor,
  haloTexture,
  index,
  onSelect,
}: {
  spot: CheckInSpot;
  isActive: boolean;
  accentColor: string;
  haloTexture: THREE.CanvasTexture;
  index: number;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const phaseRef = useRef(index * 1.15);

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.cursor = 'auto';
      }
    };
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    phaseRef.current += dt * (isActive ? 2.4 : 1.7);
    const wave = 0.5 + 0.5 * Math.sin(phaseRef.current);

    if (pulseRingRef.current) {
      const s = isActive ? 1.0 + wave * 0.14 : 0.96 + wave * 0.12;
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = isActive ? 0.52 + wave * 0.3 : 0.28 + wave * 0.22;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += dt * (isActive ? 0.65 : 0.35);
    }

    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = isActive
        ? 0.15 + wave * 0.08
        : hovered
          ? 0.16
          : 0.06 + wave * 0.04;
    }
  });

  const ringColor = isActive ? '#FDE047' : hovered ? '#FFFFFF' : accentColor;
  const glowColor = isActive ? '#FBBF24' : accentColor;

  return (
    <group
      position={[spot.playerPos[0], spot.playerPos[1] + 0.032, spot.playerPos[2]]}
      userData={{ hideOnCapture: true }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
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
      {/* Soft Radial Ground Glow Disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <circleGeometry args={[0.72, 32]} />
        <meshBasicMaterial
          map={haloTexture}
          color={glowColor}
          transparent
          opacity={isActive ? 0.72 : hovered ? 0.65 : 0.44}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
          toneMapped={false}
        />
      </mesh>

      {/* Crisp Breathing Outer Halo Ring */}
      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.004, 0]}
        renderOrder={2}
      >
        <ringGeometry args={[0.56, 0.65, 36]} />
        <meshBasicMaterial
          color={ringColor}
          transparent
          opacity={0.7}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
          toneMapped={false}
        />
      </mesh>

      {/* Delicate Inner Dashed-Feel Diamond Ring */}
      <mesh
        ref={innerRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.006, 0]}
        renderOrder={2}
      >
        <ringGeometry args={[0.38, 0.43, 8]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={isActive ? 0.75 : 0.42}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle Translucent Vertical Light Rim Column */}
      <mesh ref={beamRef} position={[0, 0.22, 0]} renderOrder={1}>
        <cylinderGeometry args={[0.58, 0.62, 0.42, 28, 1, true]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export function CheckInSpots3D({
  spots,
  activeSpotId,
  accentColor,
  activePosRef,
  onSelectSpot,
  onProximitySpotChange,
}: CheckInSpots3DProps) {
  const haloTexture = useMemo(() => createSoftHaloTexture(), []);
  const lastNearIdRef = useRef<string | null>(null);
  const checkTimerRef = useRef(0);

  useEffect(() => {
    return () => {
      haloTexture.dispose();
    };
  }, [haloTexture]);

  useFrame((_, rawDelta) => {
    if (!onProximitySpotChange) return;
    checkTimerRef.current += rawDelta;
    if (checkTimerRef.current < 0.14) return;
    checkTimerRef.current = 0;

    const px = activePosRef.current.x;
    const pz = activePosRef.current.z;
    let nearestId: string | null = null;
    let bestDistSq = 0.78 * 0.78;

    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const dx = px - s.playerPos[0];
      const dz = pz - s.playerPos[2];
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        nearestId = s.id;
      }
    }

    if (nearestId !== lastNearIdRef.current) {
      lastNearIdRef.current = nearestId;
      if (nearestId !== null) {
        onProximitySpotChange(nearestId);
      }
    }
  });

  return (
    <group name="checkin-spots-layer" userData={{ hideOnCapture: true }}>
      {spots.map((spot, idx) => (
        <SpotFloorRing
          key={spot.id}
          spot={spot}
          isActive={activeSpotId === spot.id}
          accentColor={accentColor}
          haloTexture={haloTexture}
          index={idx}
          onSelect={() => onSelectSpot(spot)}
        />
      ))}
    </group>
  );
}
