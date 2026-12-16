import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDayId } from '../../data/maps3d';
import {
  createBrickPavingTexture,
  createRailwaySignTexture,
  createSignBoardTexture,
  createWoodPlankTexture,
} from './mapTextures';

interface HanoiTrainStreetMapProps {
  timeOfDay?: TimeOfDayId;
}

const SLEEPER_COUNT = 34;
const _dummy = new THREE.Object3D();

export function HanoiTrainStreetMap({ timeOfDay = 'sunset' }: HanoiTrainStreetMapProps) {
  const sleepersRef = useRef<THREE.InstancedMesh>(null);
  const lanternsRef = useRef<THREE.Group>(null);
  const leftLampRef = useRef<THREE.MeshStandardMaterial>(null);
  const rightLampRef = useRef<THREE.MeshStandardMaterial>(null);

  const alleyTex = useMemo(
    () => createBrickPavingTexture('#7C766D', '#524E48', 54, 42, 7),
    []
  );
  const woodTex = useMemo(() => createWoodPlankTexture('#5A3A22', '#352012', 2, 2), []);
  const signLeftTex = useMemo(
    () => createSignBoardTexture('CÀ PHÊ ĐƯỜNG TÀU · HÀ NỘI', '#7F1D1D', '#FEF08A', '#F59E0B'),
    []
  );
  const signRightTex = useMemo(
    () => createSignBoardTexture('CÀ PHÊ TRỨNG · TRÀ ĐÁ', '#14532D', '#FEF3C7', '#D97706'),
    []
  );
  const railSignTex = useMemo(() => createRailwaySignTexture(), []);

  useEffect(() => {
    return () => {
      alleyTex.dispose();
      woodTex.dispose();
      signLeftTex.dispose();
      signRightTex.dispose();
      railSignTex.dispose();
    };
  }, [alleyTex, woodTex, signLeftTex, signRightTex, railSignTex]);

  // Populate 34 railway wooden sleepers along the Z axis in 1 draw call
  useEffect(() => {
    const mesh = sleepersRef.current;
    if (!mesh) return;
    for (let i = 0; i < SLEEPER_COUNT; i++) {
      const z = -11.5 + i * 0.68;
      _dummy.position.set(0, 0.035, z);
      _dummy.rotation.set(0, ((i % 3) - 1) * 0.015, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Gentle breeze swaying red lantern rows
    if (lanternsRef.current) {
      lanternsRef.current.children.forEach((row, rIdx) => {
        row.children.forEach((node, idx) => {
          if (node.name === 'red-lantern') {
            node.rotation.z = Math.sin(t * 1.85 + rIdx + idx * 0.7) * 0.09;
          }
        });
      });
    }
    // Authentic alternating railway crossing warning flashers!
    const blink = Math.sin(t * 5.2) > 0;
    if (leftLampRef.current && rightLampRef.current) {
      leftLampRef.current.emissiveIntensity = blink ? 2.4 : 0.25;
      rightLampRef.current.emissiveIntensity = blink ? 0.25 : 2.4;
    }
  });

  const lanternGlow = timeOfDay === 'day' ? 0.55 : timeOfDay === 'sunset' ? 1.45 : 2.15;

  return (
    <group>
      {/* Extended Old Quarter Ground */}
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[44, 48]} />
        <meshStandardMaterial color="#383430" roughness={0.95} />
      </mesh>

      {/* Main Narrow Alley Concrete / Brick Base */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[12.8, 0.3, 24]} />
        <meshStandardMaterial map={alleyTex} roughness={0.88} />
      </mesh>

      {/* ================= 3D RAILWAY TRACK (CRUSHED BALLAST + WOOD SLEEPERS + STEEL RAILS) ================= */}
      {/* Gravel Ballast Bed */}
      <mesh position={[0, 0.008, 0]} receiveShadow>
        <boxGeometry args={[2.15, 0.04, 24]} />
        <meshStandardMaterial color="#57534E" roughness={0.96} />
      </mesh>

      {/* Instanced Wooden Sleepers (Tà vẹt gỗ) */}
      <instancedMesh
        ref={sleepersRef}
        args={[undefined, undefined, SLEEPER_COUNT]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.68, 0.075, 0.21]} />
        <meshStandardMaterial map={woodTex} roughness={0.88} />
      </instancedMesh>

      {/* Twin Brushed-Steel Rails (Thanh ray thép) */}
      {[-0.56, 0.56].map((rx, ri) => (
        <group key={ri} position={[rx, 0.11, 0]}>
          {/* Rail Foot */}
          <mesh position={[0, -0.025, 0]} castShadow>
            <boxGeometry args={[0.11, 0.03, 24]} />
            <meshStandardMaterial color="#78716C" metalness={0.75} roughness={0.38} />
          </mesh>
          {/* Rail Shiny Top Head */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.075, 0.06, 24]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* ================= CLOSE-PACKED HANOI OLD QUARTER TUBE HOUSES (LEFT & RIGHT) ================= */}
      {[-1, 1].map((side) => (
        <group key={side}>
          {[
            { z: -7.5, w: 4.0, h: 5.4, wall: '#DDA63E' },
            { z: -3.4, w: 4.1, h: 4.7, wall: '#E5B44C' },
            { z: 0.7, w: 4.0, h: 5.6, wall: '#D49A37' },
            { z: 4.8, w: 4.1, h: 4.9, wall: '#E3B04B' },
            { z: 8.8, w: 3.9, h: 5.2, wall: '#CF9232' },
          ].map((house, hi) => (
            <group
              key={hi}
              position={[side * 4.55, 0, house.z]}
              rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
            >
              {/* Mustard-Yellow Aged Stucco Wall */}
              <mesh position={[0, house.h / 2, -1.25]} castShadow receiveShadow>
                <boxGeometry args={[house.w, house.h, 2.5]} />
                <meshStandardMaterial color={house.wall} roughness={0.86} />
              </mesh>
              {/* Terracotta Tiled Overhang Eaves */}
              <mesh
                position={[0, 2.48, 0.36]}
                rotation={[0.38, 0, 0]}
                castShadow
              >
                <boxGeometry args={[house.w + 0.08, 0.12, 0.92]} />
                <meshStandardMaterial color="#8B3A2B" roughness={0.8} />
              </mesh>
              <mesh
                position={[0, house.h + 0.36, -0.5]}
                rotation={[0.3, 0, 0]}
                castShadow
              >
                <boxGeometry args={[house.w + 0.14, 0.18, 2.9]} />
                <meshStandardMaterial color="#7A3224" roughness={0.8} />
              </mesh>
              {/* Iconic Hanoi Green Wooden Shutters & Doors (Cửa gỗ xanh) */}
              <mesh position={[0, 1.08, 0.04]} castShadow>
                <boxGeometry args={[1.42, 2.12, 0.1]} />
                <meshStandardMaterial color="#165B43" roughness={0.72} />
              </mesh>
              {/* Warm Interior Shop Light Glow */}
              <mesh position={[0, 1.15, 0.1]}>
                <planeGeometry args={[1.05, 1.45]} />
                <meshStandardMaterial
                  color="#FEF3C7"
                  emissive="#F59E0B"
                  emissiveIntensity={timeOfDay === 'day' ? 0.2 : 1.0}
                />
              </mesh>
              {/* Upstairs French Balcony with Green Shutters */}
              {[-1.05, 1.05].map((wx, wi) => (
                <group key={wi} position={[wx, house.h * 0.68, 0.04]}>
                  <mesh>
                    <boxGeometry args={[0.88, 1.15, 0.09]} />
                    <meshStandardMaterial color="#155E44" roughness={0.72} />
                  </mesh>
                  <mesh position={[0, 0, 0.055]}>
                    <planeGeometry args={[0.56, 0.85]} />
                    <meshStandardMaterial
                      color="#FDE68A"
                      emissive="#F59E0B"
                      emissiveIntensity={timeOfDay === 'day' ? 0.12 : 0.85}
                    />
                  </mesh>
                </group>
              ))}
              {/* Mini Iron Balcony Slab + Potted Plant */}
              <mesh position={[0, house.h * 0.54, 0.28]} castShadow>
                <boxGeometry args={[2.75, 0.12, 0.54]} />
                <meshStandardMaterial color="#44403C" roughness={0.82} />
              </mesh>
              <mesh position={[0.9, house.h * 0.54 + 0.28, 0.34]}>
                <sphereGeometry args={[0.24, 10, 10]} />
                <meshStandardMaterial color="#15803D" roughness={0.82} />
              </mesh>

              {/* Vintage Hanoi Café Signboards on Key Middle Houses */}
              {hi === 1 && side === -1 && (
                <mesh position={[0, 2.86, 0.18]}>
                  <boxGeometry args={[2.9, 0.58, 0.08]} />
                  <meshStandardMaterial
                    map={signLeftTex}
                    emissive="#F59E0B"
                    emissiveIntensity={timeOfDay === 'day' ? 0.08 : 0.35}
                  />
                </mesh>
              )}
              {hi === 2 && side === 1 && (
                <mesh position={[0, 2.86, 0.18]}>
                  <boxGeometry args={[2.7, 0.56, 0.08]} />
                  <meshStandardMaterial
                    map={signRightTex}
                    emissive="#F59E0B"
                    emissiveIntensity={timeOfDay === 'day' ? 0.08 : 0.35}
                  />
                </mesh>
              )}
            </group>
          ))}
        </group>
      ))}

      {/* ================= TINY WOODEN CAFÉ TABLES & STOOLS BESIDE THE TRACKS ================= */}
      {[
        { x: -2.15, z: -2.6 },
        { x: -2.1, z: 0.6 },
        { x: -2.15, z: 3.4 },
        { x: 2.15, z: -1.8 },
        { x: 2.1, z: 1.5 },
        { x: 2.15, z: 4.1 },
      ].map((spot, si) => (
        <group key={si} position={[spot.x, 0, spot.z]}>
          {/* Low wooden café table */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.055, 0.58]} />
            <meshStandardMaterial color="#7C4A2D" roughness={0.78} />
          </mesh>
          {[
            [-0.24, -0.22],
            [0.24, -0.22],
            [-0.24, 0.22],
            [0.24, 0.22],
          ].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.225, lz]}>
              <boxGeometry args={[0.045, 0.45, 0.045]} />
              <meshStandardMaterial color="#5C341E" roughness={0.82} />
            </mesh>
          ))}
          {/* Egg coffee cup + plate of sunflower seeds */}
          <mesh position={[-0.1, 0.53, 0]}>
            <cylinderGeometry args={[0.055, 0.045, 0.12, 10]} />
            <meshStandardMaterial color="#FEF3C7" roughness={0.35} />
          </mesh>
          <mesh position={[0.14, 0.5, 0.06]}>
            <cylinderGeometry args={[0.09, 0.07, 0.03, 10]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} />
          </mesh>
          {/* Two tiny wooden stools facing the tracks */}
          {[-0.48, 0.48].map((sz, sti) => (
            <mesh key={sti} position={[0, 0.16, sz]} castShadow>
              <boxGeometry args={[0.28, 0.32, 0.28]} />
              <meshStandardMaterial color="#8B5A3C" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================= RAILWAY CROSSING TRAFFIC WARNING SIGN (BIỂN BÁO ĐƯỜNG SẮT) ================= */}
      <group position={[-1.95, 0, -4.6]} rotation={[0, 0.25, 0]}>
        {/* Red-and-White Striped Pole */}
        <mesh position={[0, 1.55, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 3.1, 10]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
        </mesh>
        {[0.55, 1.15, 1.75, 2.35].map((sy, si) => (
          <mesh key={si} position={[0, sy, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.28, 10]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} />
          </mesh>
        ))}
        {/* St. Andrew's Red-White X Crossbuck */}
        <group position={[0, 2.55, 0.08]}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.15, 0.14, 0.05]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[1.15, 0.14, 0.05]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </mesh>
        </group>
        {/* CanvasTexture Yellow Warning Sign ("CHÚ Ý TÀU HỎA") */}
        <mesh position={[0, 1.65, 0.09]} castShadow>
          <boxGeometry args={[0.82, 0.82, 0.06]} />
          <meshStandardMaterial map={railSignTex} roughness={0.42} />
        </mesh>
        {/* Dual Alternating Blinking Red Signal Lights */}
        <mesh position={[0, 3.05, 0.07]}>
          <boxGeometry args={[0.72, 0.24, 0.12]} />
          <meshStandardMaterial color="#18181B" roughness={0.6} />
        </mesh>
        <mesh position={[-0.2, 3.05, 0.14]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial
            ref={leftLampRef}
            color="#EF4444"
            emissive="#EF4444"
            emissiveIntensity={2.0}
          />
        </mesh>
        <mesh position={[0.2, 3.05, 0.14]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial
            ref={rightLampRef}
            color="#EF4444"
            emissive="#EF4444"
            emissiveIntensity={0.4}
          />
        </mesh>
      </group>

      {/* ================= SWAYING OVERHEAD RED LANTERN STRINGS (DÂY ĐÈN LỒNG ĐỎ) ================= */}
      <group ref={lanternsRef}>
        {[-5.2, -2.1, 1.1, 4.2].map((zPos, rIdx) => (
          <group key={rIdx} position={[0, 4.05, zPos]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.018, 0.018, 6.8, 8]} />
              <meshStandardMaterial color="#1C1917" />
            </mesh>
            {[-2.4, -1.2, 0, 1.2, 2.4].map((lx, lIdx) => {
              const sag = Math.cos((lx / 3.0) * (Math.PI / 2)) * 0.36;
              return (
                <group
                  key={lIdx}
                  name="red-lantern"
                  position={[lx, -0.2 - sag, 0]}
                >
                  <mesh scale={[1, 1.18, 1]} castShadow>
                    <sphereGeometry args={[0.22, 14, 12]} />
                    <meshStandardMaterial
                      color="#DC2626"
                      emissive="#EF4444"
                      emissiveIntensity={lanternGlow}
                      roughness={0.32}
                    />
                  </mesh>
                  <mesh position={[0, 0.25, 0]}>
                    <cylinderGeometry args={[0.08, 0.09, 0.05, 10]} />
                    <meshStandardMaterial color="#FACC15" metalness={0.65} roughness={0.28} />
                  </mesh>
                  <mesh position={[0, -0.32, 0]}>
                    <cylinderGeometry args={[0.02, 0.035, 0.18, 8]} />
                    <meshStandardMaterial color="#FACC15" />
                  </mesh>
                </group>
              );
            })}
          </group>
        ))}
      </group>

      {/* Warm Alley Red-Gold Lantern Glow Lights */}
      <pointLight
        position={[0, 3.6, -2.0]}
        color="#FF9E66"
        intensity={timeOfDay === 'day' ? 1.5 : 8}
        distance={14}
        decay={2}
      />
      <pointLight
        position={[0, 3.6, 2.8]}
        color="#FF8A5B"
        intensity={timeOfDay === 'day' ? 1.5 : 8}
        distance={14}
        decay={2}
      />
    </group>
  );
}
