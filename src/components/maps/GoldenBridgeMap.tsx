import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDayId } from '../../data/maps3d';
import { createStoneMossTexture, createWoodPlankTexture } from './mapTextures';

interface GoldenBridgeMapProps {
  timeOfDay?: TimeOfDayId;
}

const SEA_CLOUD_SPOTS = [
  { x: -9, y: -3.2, z: -7, scale: 2.3, speed: 0.35 },
  { x: -3, y: -4.1, z: -9.5, scale: 2.8, speed: 0.28 },
  { x: 4.5, y: -3.5, z: -8.2, scale: 2.4, speed: 0.32 },
  { x: 11, y: -2.8, z: -6.5, scale: 2.6, speed: 0.25 },
  { x: -11, y: -2.4, z: 5.5, scale: 2.2, speed: 0.3 },
  { x: 0, y: -4.6, z: 6.2, scale: 2.9, speed: 0.22 },
  { x: 9.5, y: -3.1, z: 5.8, scale: 2.4, speed: 0.29 },
  { x: -5.5, y: 1.8, z: -13.5, scale: 2.1, speed: 0.38 },
  { x: 6.2, y: 2.4, z: -14.2, scale: 2.5, speed: 0.31 },
];

/** Sculpted Giant Weathered Mossy Stone Hand cradling the Golden Bridge */
function GiantStoneHand({
  side,
  stoneTex,
}: {
  side: -1 | 1;
  stoneTex: THREE.CanvasTexture;
}) {
  // side = -1 (left hand), side = 1 (right hand)
  const fingerConfigs = [
    // Pinky -> Ring -> Middle -> Index (curling visibly up around the FRONT rim of the bridge!)
    { xOffset: side * -1.42, scale: 0.78, curlZ: 1.56, height: 1.95, rotZ: side * 0.16 },
    { xOffset: side * -0.52, scale: 0.94, curlZ: 1.72, height: 2.32, rotZ: side * 0.06 },
    { xOffset: side * 0.42, scale: 1.0, curlZ: 1.78, height: 2.48, rotZ: side * -0.02 },
    { xOffset: side * 1.32, scale: 0.9, curlZ: 1.66, height: 2.18, rotZ: side * -0.1 },
  ];

  return (
    <group position={[side * 2.55, -0.35, -0.35]} rotation={[0, side * -0.16, 0]}>
      {/* Monumental Weathered Stone Forearm / Wrist Emerging from Mountain Mist */}
      <mesh position={[side * 0.2, -5.2, -1.8]} rotation={[0.38, 0, side * -0.12]} castShadow receiveShadow>
        <cylinderGeometry args={[1.25, 1.85, 8.6, 14]} />
        <meshStandardMaterial map={stoneTex} roughness={0.94} />
      </mesh>

      {/* Broad Sculpted Palm Base Cradling Directly Underneath the Golden Bridge */}
      <mesh position={[0, -0.95, 0.1]} scale={[1.45, 0.68, 1.32]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.55, 2]} />
        <meshStandardMaterial map={stoneTex} roughness={0.94} />
      </mesh>
      {/* Moss accents growing on knuckles & palm edge */}
      <mesh position={[side * 0.65, -0.52, 1.25]} scale={[1.2, 0.45, 0.6]}>
        <dodecahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#4D6B42" roughness={0.96} />
      </mesh>

      {/* 4 Articulated Giant Sculpted Fingers curling gracefully up past the golden railing */}
      {fingerConfigs.map((f, idx) => (
        <group
          key={idx}
          position={[f.xOffset, -0.75, f.curlZ]}
          rotation={[-0.24, 0, f.rotZ]}
        >
          {/* Proximal Finger Phalanx */}
          <mesh position={[0, f.height * 0.34, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.34 * f.scale, f.height * 0.42, 8, 12]} />
            <meshStandardMaterial map={stoneTex} roughness={0.93} />
          </mesh>
          {/* Middle Knuckle Joint */}
          <mesh position={[0, f.height * 0.64, -0.06]} castShadow>
            <sphereGeometry args={[0.35 * f.scale, 10, 10]} />
            <meshStandardMaterial map={stoneTex} roughness={0.94} />
          </mesh>
          {/* Distal Fingertip curling slightly inward over bridge rim */}
          <mesh
            position={[0, f.height * 0.92, -0.3]}
            rotation={[-0.48, 0, 0]}
            castShadow
          >
            <capsuleGeometry args={[0.28 * f.scale, f.height * 0.34, 8, 12]} />
            <meshStandardMaterial map={stoneTex} roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Giant Opposing Stone Thumb rising up behind the BACK edge of the Golden Bridge */}
      <group
        position={[side * 1.48, -0.65, -1.62]}
        rotation={[0.32, 0, side * -0.22]}
      >
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.42, 0.95, 8, 12]} />
          <meshStandardMaterial map={stoneTex} roughness={0.93} />
        </mesh>
        <mesh position={[0, 1.55, 0.32]} rotation={[0.46, 0, 0]} castShadow>
          <capsuleGeometry args={[0.34, 0.72, 8, 12]} />
          <meshStandardMaterial map={stoneTex} roughness={0.92} />
        </mesh>
        {/* Moss tuft on thumb */}
        <mesh position={[0.1, 1.15, -0.18]} scale={[1.1, 0.6, 0.7]}>
          <dodecahedronGeometry args={[0.28, 1]} />
          <meshStandardMaterial color="#4D6B42" roughness={0.96} />
        </mesh>
      </group>
    </group>
  );
}

export function GoldenBridgeMap({ timeOfDay = 'day' }: GoldenBridgeMapProps) {
  const cloudSeaRef = useRef<THREE.Group>(null);

  const woodDeckTex = useMemo(
    () => createWoodPlankTexture('#A8764C', '#6E492B', 8, 2),
    []
  );
  const stoneTex = useMemo(() => createStoneMossTexture(), []);

  useEffect(() => {
    return () => {
      woodDeckTex.dispose();
      stoneTex.dispose();
    };
  }, [woodDeckTex, stoneTex]);

  // Sweeping curved bridge segments spanning from x = -12 to +12 (flat playable center, graceful arc!)
  const bridgeSegments = useMemo(() => {
    const segs: { x: number; z: number; rotY: number }[] = [];
    const count = 17;
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * 2 - 1; // -1..1
      const x = t * 12.2;
      const z = -Math.pow(t, 2) * 3.1; // gentle concave sweep embracing the camera
      const slopeDzDx = (-2 * t * 3.1) / 12.2;
      const rotY = -Math.atan(slopeDzDx);
      segs.push({ x, z, rotY });
    }
    return segs;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (cloudSeaRef.current) {
      cloudSeaRef.current.children.forEach((cloud, idx) => {
        const seed = SEA_CLOUD_SPOTS[idx];
        if (!seed) return;
        cloud.position.x = seed.x + Math.sin(t * seed.speed + idx * 1.4) * 1.8;
        cloud.position.y = seed.y + Math.cos(t * 0.45 + idx) * 0.22;
      });
    }
  });

  const cloudCol =
    timeOfDay === 'sunset' ? '#FFD7BE' : timeOfDay === 'night' ? '#475569' : '#FFFFFF';
  const mountainNearCol =
    timeOfDay === 'sunset' ? '#3B5249' : timeOfDay === 'night' ? '#17282A' : '#2D6A4F';
  const mountainFarCol =
    timeOfDay === 'sunset' ? '#524966' : timeOfDay === 'night' ? '#1E293B' : '#4B8673';

  return (
    <group>
      {/* ================= SWEPT CURVED GOLDEN BRIDGE DECK & GOLD BALUSTRADES ================= */}
      {/* Central Playable Flat Timber Deck (y = 0) */}
      <mesh position={[0, -0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.28, 3.3]} />
        <meshStandardMaterial map={woodDeckTex} roughness={0.78} />
      </mesh>
      {/* Brushed Gold Steel Under-Girder */}
      <mesh position={[0, -0.44, 0]} castShadow>
        <boxGeometry args={[12.6, 0.36, 2.75]} />
        <meshStandardMaterial color="#D49B27" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Curved Wing Segments + Golden Railings + Purple Lobelia Flower Boxes */}
      {bridgeSegments.map((seg, idx) => (
        <group key={idx} position={[seg.x, 0, seg.z]} rotation={[0, seg.rotY, 0]}>
          {/* Extending bridge wings beyond central flat span */}
          {(idx < 4 || idx > 12) && (
            <>
              <mesh position={[0, -0.15, 0]} receiveShadow castShadow>
                <boxGeometry args={[1.75, 0.28, 3.25]} />
                <meshStandardMaterial map={woodDeckTex} roughness={0.78} />
              </mesh>
              <mesh position={[0, -0.44, 0]}>
                <boxGeometry args={[1.72, 0.34, 2.7]} />
                <meshStandardMaterial color="#D49B27" metalness={0.82} roughness={0.28} />
              </mesh>
            </>
          )}

          {/* Front & Back Gleaming Brushed-Gold Balustrades (Lan can mạ vàng) */}
          {[-1.56, 1.56].map((rz, ri) => (
            <group key={ri} position={[0, 0, rz]}>
              {/* Bottom gold plinth */}
              <mesh position={[0, 0.08, 0]}>
                <boxGeometry args={[1.76, 0.16, 0.14]} />
                <meshStandardMaterial color="#EAB308" metalness={0.86} roughness={0.22} />
              </mesh>
              {/* Top golden handrail */}
              <mesh position={[0, 0.96, 0]} castShadow>
                <boxGeometry args={[1.78, 0.085, 0.12]} />
                <meshStandardMaterial color="#FACC15" metalness={0.9} roughness={0.18} />
              </mesh>
              {/* Middle gold accent bar */}
              <mesh position={[0, 0.56, 0]}>
                <boxGeometry args={[1.76, 0.04, 0.05]} />
                <meshStandardMaterial color="#EAB308" metalness={0.88} roughness={0.22} />
              </mesh>
              {/* Vertical gold balusters */}
              {[-0.6, -0.2, 0.2, 0.6].map((bx, bi) => (
                <mesh key={bi} position={[bx, 0.52, 0]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.86, 8]} />
                  <meshStandardMaterial color="#F59E0B" metalness={0.88} roughness={0.22} />
                </mesh>
              ))}
              {/* Signature Bà Nà Purple Lobelia Flower Strip along railing */}
              <mesh position={[0, 0.22, rz > 0 ? -0.16 : 0.16]}>
                <boxGeometry args={[1.55, 0.18, 0.22]} />
                <meshStandardMaterial color="#166534" roughness={0.85} />
              </mesh>
              {[-0.45, 0, 0.45].map((fx, fi) => (
                <mesh
                  key={fi}
                  position={[fx, 0.34, rz > 0 ? -0.16 : 0.16]}
                >
                  <sphereGeometry args={[0.13, 8, 8]} />
                  <meshStandardMaterial color="#A855F7" roughness={0.78} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Decorative Golden Lamp Posts every 4 segments */}
          {idx % 4 === 2 && (
            <group position={[0, 0, -1.62]}>
              <mesh position={[0, 1.45, 0]}>
                <cylinderGeometry args={[0.035, 0.05, 2.9, 8]} />
                <meshStandardMaterial color="#D49B27" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[0, 2.95, 0]}>
                <sphereGeometry args={[0.16, 12, 12]} />
                <meshStandardMaterial
                  color="#FEF9C3"
                  emissive="#FDE047"
                  emissiveIntensity={timeOfDay === 'day' ? 0.25 : 2.2}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* ================= TWO MONUMENTAL GIANT MOSSY STONE HANDS (2 BÀN TAY KHỔNG LỒ) ================= */}
      <GiantStoneHand side={-1} stoneTex={stoneTex} />
      <GiantStoneHand side={1} stoneTex={stoneTex} />

      {/* ================= DRIFTING 3D SEA OF WHITE CLOUDS ================= */}
      <group ref={cloudSeaRef}>
        {SEA_CLOUD_SPOTS.map((c, idx) => (
          <group key={idx} position={[c.x, c.y, c.z]} scale={[c.scale, c.scale * 0.56, c.scale]}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.4, 14, 12]} />
              <meshStandardMaterial
                color={cloudCol}
                roughness={0.96}
                transparent
                opacity={0.86}
              />
            </mesh>
            <mesh position={[-1.25, -0.18, 0.2]}>
              <sphereGeometry args={[1.05, 12, 10]} />
              <meshStandardMaterial
                color={cloudCol}
                roughness={0.96}
                transparent
                opacity={0.82}
              />
            </mesh>
            <mesh position={[1.25, -0.15, -0.15]}>
              <sphereGeometry args={[1.15, 12, 10]} />
              <meshStandardMaterial
                color={cloudCol}
                roughness={0.96}
                transparent
                opacity={0.82}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= DISTANT LAYERED BÀ NÀ GREEN MOUNTAIN PEAKS ================= */}
      {[
        { pos: [-19, -7, -22] as [number, number, number], r: 12, h: 17, col: mountainFarCol },
        { pos: [-6, -7, -26] as [number, number, number], r: 14, h: 21, col: mountainNearCol },
        { pos: [10, -7, -24] as [number, number, number], r: 13, h: 19, col: mountainFarCol },
        { pos: [22, -7, -18] as [number, number, number], r: 12, h: 16, col: mountainNearCol },
        { pos: [-22, -8, 10] as [number, number, number], r: 13, h: 15, col: mountainFarCol },
        { pos: [20, -8, 12] as [number, number, number], r: 14, h: 16, col: mountainNearCol },
      ].map((mt, mi) => (
        <mesh key={mi} position={mt.pos}>
          <coneGeometry args={[mt.r, mt.h, 7]} />
          <meshStandardMaterial color={mt.col} roughness={0.94} />
        </mesh>
      ))}
    </group>
  );
}
