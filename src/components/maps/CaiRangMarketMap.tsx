import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDayId } from '../../data/maps3d';
import { createSignBoardTexture, createWoodPlankTexture } from './mapTextures';

interface CaiRangMarketMapProps {
  timeOfDay?: TimeOfDayId;
}

type FruitCargoType = 'watermelon' | 'pineapple' | 'dragonfruit';

interface SampanSpec {
  pos: [number, number, number];
  rotY: number;
  cargo: FruitCargoType;
  canopyColor: string;
  phase: number;
}

const SAMPANS: SampanSpec[] = [
  { pos: [-4.7, -0.08, -2.5], rotY: 0.42, cargo: 'watermelon', canopyColor: '#0284C7', phase: 0.2 },
  { pos: [-0.8, -0.08, -4.4], rotY: 1.48, cargo: 'pineapple', canopyColor: '#EA580C', phase: 1.5 },
  { pos: [4.2, -0.08, -3.1], rotY: -0.62, cargo: 'dragonfruit', canopyColor: '#16A34A', phase: 2.7 },
  { pos: [5.2, -0.08, 1.3], rotY: -1.35, cargo: 'watermelon', canopyColor: '#DC2626', phase: 3.9 },
  { pos: [-5.3, -0.08, 1.8], rotY: 1.15, cargo: 'pineapple', canopyColor: '#0D9488', phase: 4.8 },
  { pos: [1.8, -0.08, -6.8], rotY: 2.05, cargo: 'dragonfruit', canopyColor: '#2563EB', phase: 5.6 },
];

/** Single 3D Mekong Fruit item (Watermelon / Pineapple / Dragonfruit) */
function TropicalFruitMesh({
  type,
  position,
  scale = 1,
}: {
  type: FruitCargoType;
  position: [number, number, number];
  scale?: number;
}) {
  if (type === 'watermelon') {
    return (
      <mesh position={position} scale={[1.2 * scale, 0.92 * scale, 0.92 * scale]} castShadow>
        <sphereGeometry args={[0.2, 12, 10]} />
        <meshStandardMaterial color="#15803D" roughness={0.55} />
      </mesh>
    );
  }
  if (type === 'pineapple') {
    return (
      <group position={position} scale={scale}>
        <mesh scale={[0.85, 1.25, 0.85]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#EAB308" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <coneGeometry args={[0.11, 0.2, 6]} />
          <meshStandardMaterial color="#16A34A" roughness={0.72} />
        </mesh>
      </group>
    );
  }
  // Dragonfruit (Thanh long)
  return (
    <group position={position} scale={scale}>
      <mesh scale={[0.88, 1.22, 0.88]} castShadow>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#DB2777" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <coneGeometry args={[0.09, 0.14, 5]} />
        <meshStandardMaterial color="#84CC16" roughness={0.7} />
      </mesh>
    </group>
  );
}

/** Composite 3D Mekong Wooden Sampan Boat with Cargo & Signature Cây Bẹo Pole */
function MekongSampanBoat({
  spec,
  woodTex,
}: {
  spec: SampanSpec;
  woodTex: THREE.CanvasTexture;
}) {
  return (
    <group>
      {/* Sculpted Tapered Wooden Hull */}
      <mesh position={[0, 0.16, 0]} scale={[1.0, 0.46, 2.65]} castShadow receiveShadow>
        <sphereGeometry args={[0.92, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
        <meshStandardMaterial map={woodTex} roughness={0.84} />
      </mesh>
      {/* Wooden Gunwale Rim & Inner Deck */}
      <mesh position={[0, 0.16, 0]} scale={[0.94, 0.06, 2.38]} receiveShadow>
        <cylinderGeometry args={[0.82, 0.82, 1, 16]} />
        <meshStandardMaterial color="#6B4423" roughness={0.86} />
      </mesh>
      {/* Traditional Painted Mekong Boat "Eyes" on Bow */}
      {[-0.36, 0.36].map((ex, ei) => (
        <group key={ei} position={[ex, 0.24, 1.82]} rotation={[0, ei === 0 ? -0.42 : 0.42, 0]}>
          <mesh>
            <circleGeometry args={[0.11, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <circleGeometry args={[0.055, 10]} />
            <meshBasicMaterial color="#18181B" />
          </mesh>
        </group>
      ))}

      {/* Curved Woven Bamboo / Tarp Boat Canopy (Mui thuyền) at Stern */}
      <mesh position={[0, 0.78, -1.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.78, 0.78, 1.48, 14, 1, true, -Math.PI * 0.48, Math.PI * 0.96]} />
        <meshStandardMaterial
          color={spec.canopyColor}
          side={THREE.DoubleSide}
          roughness={0.72}
        />
      </mesh>

      {/* Heaped 3D Tropical Fruit Cargo Mound in Mid-Boat */}
      {[
        [-0.3, 0.34, 0.25],
        [0.05, 0.36, 0.15],
        [0.34, 0.34, 0.3],
        [-0.22, 0.35, 0.65],
        [0.2, 0.35, 0.72],
        [0.0, 0.58, 0.45],
        [-0.24, 0.56, 0.4],
        [0.24, 0.54, 0.52],
        [0.02, 0.35, 1.05],
      ].map(([fx, fy, fz], fi) => (
        <TropicalFruitMesh
          key={fi}
          type={spec.cargo}
          position={[fx, fy, fz]}
          scale={0.95 + (fi % 3) * 0.08}
        />
      ))}

      {/* Signature Tall Bamboo "Cây Bẹo" Pole Hanging Sample Fruits! */}
      <group position={[0.12, 0.28, 1.55]} rotation={[0.26, 0, -0.08]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.045, 2.9, 8]} />
          <meshStandardMaterial color="#B59B57" roughness={0.78} />
        </mesh>
        {/* Cross bamboo tie-bar near top of cây bẹo */}
        <mesh position={[0, 2.45, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.78, 6]} />
          <meshStandardMaterial color="#C8AC66" roughness={0.78} />
        </mesh>
        {/* Sample fruits hanging proudly on the cây bẹo */}
        <TropicalFruitMesh type={spec.cargo} position={[-0.28, 2.25, 0]} scale={0.92} />
        <TropicalFruitMesh type={spec.cargo} position={[0.0, 2.65, 0]} scale={1.0} />
        <TropicalFruitMesh type={spec.cargo} position={[0.28, 2.22, 0]} scale={0.92} />
      </group>
    </group>
  );
}

export function CaiRangMarketMap({ timeOfDay = 'day' }: CaiRangMarketMapProps) {
  const boatsGroupRef = useRef<THREE.Group>(null);
  const riverRef = useRef<THREE.Mesh>(null);
  const palmsGroupRef = useRef<THREE.Group>(null);

  const woodTex = useMemo(() => createWoodPlankTexture('#8C5C38', '#56341C', 3, 3), []);
  const pierTex = useMemo(() => createWoodPlankTexture('#9A6B46', '#613E23', 4, 4), []);
  const marketSignTex = useMemo(
    () =>
      createSignBoardTexture(
        'CHỢ NỔI CÁI RĂNG · CẦN THƠ',
        '#14532D',
        '#FEF08A',
        '#FACC15'
      ),
    []
  );

  // Subdivided Mekong river surface for subtle ripple animation
  const riverGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(76, 76, 36, 36);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const baseRiverPos = useMemo(
    () => new Float32Array(riverGeo.attributes.position.array),
    [riverGeo]
  );

  useEffect(() => {
    return () => {
      woodTex.dispose();
      pierTex.dispose();
      marketSignTex.dispose();
      riverGeo.dispose();
    };
  }, [woodTex, pierTex, marketSignTex, riverGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // 1. Gently bobbing Mekong wooden sampans on the water
    if (boatsGroupRef.current) {
      boatsGroupRef.current.children.forEach((boat, idx) => {
        const spec = SAMPANS[idx];
        if (!spec) return;
        boat.position.y = spec.pos[1] + Math.sin(t * 1.55 + spec.phase) * 0.08;
        boat.rotation.z = Math.sin(t * 1.3 + spec.phase) * 0.045;
        boat.rotation.x = Math.cos(t * 1.1 + spec.phase) * 0.03;
      });
    }

    // 2. Gentle Mekong river ripples
    if (riverRef.current) {
      const posAttr = riverGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = baseRiverPos[i];
        const bz = baseRiverPos[i + 2];
        arr[i + 1] =
          Math.sin(bx * 0.35 + t * 1.2) * 0.055 +
          Math.cos(bz * 0.42 - t * 1.35) * 0.045;
      }
      posAttr.needsUpdate = true;
      riverGeo.computeVertexNormals();
    }

    // 3. Soft river breeze swaying water coconut palm groves
    if (palmsGroupRef.current) {
      palmsGroupRef.current.children.forEach((cluster, idx) => {
        cluster.rotation.z = Math.sin(t * 0.95 + idx) * 0.03;
      });
    }
  });

  const riverColor =
    timeOfDay === 'sunset'
      ? '#695C42'
      : timeOfDay === 'night'
      ? '#1E2D2F'
      : '#4E7A65'; // authentic turbid emerald-ochre Mekong delta water!

  return (
    <group>
      {/* ================= MEKONG RIVER SURFACE (MẶT SÔNG XANH ĐỤC) ================= */}
      <mesh ref={riverRef} geometry={riverGeo} position={[0, -0.22, 0]} receiveShadow>
        <meshStandardMaterial
          color={riverColor}
          roughness={0.28}
          metalness={0.35}
        />
      </mesh>

      {/* ================= CENTRAL FLOATING WOODEN PIER / BÈ GỖ CHECK-IN ================= */}
      <group position={[0, 0, 0.3]}>
        {/* Main Playable Timber Raft Deck (y = 0) */}
        <mesh position={[0, -0.1, 0]} receiveShadow castShadow>
          <boxGeometry args={[7.4, 0.2, 5.6]} />
          <meshStandardMaterial map={pierTex} roughness={0.86} />
        </mesh>
        {/* Bamboo Floats & Wooden Support Pilings */}
        {[
          [-3.45, -2.55],
          [3.45, -2.55],
          [-3.45, 2.55],
          [3.45, 2.55],
          [0, -2.55],
          [0, 2.55],
        ].map(([px, pz], pi) => (
          <mesh key={pi} position={[px, 0.12, pz]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 1.45, 10]} />
            <meshStandardMaterial color="#5C3A21" roughness={0.9} />
          </mesh>
        ))}

        {/* Rustic Wooden Welcome Arch Signboard at Back Corner */}
        <group position={[-2.45, 0, -2.35]} rotation={[0, 0.25, 0]}>
          {[-0.95, 0.95].map((px, pi) => (
            <mesh key={pi} position={[px, 1.25, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.06, 2.5, 8]} />
              <meshStandardMaterial color="#6B4423" roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[0, 2.28, 0]} castShadow>
            <boxGeometry args={[2.35, 0.56, 0.09]} />
            <meshStandardMaterial
              map={marketSignTex}
              emissive="#F59E0B"
              emissiveIntensity={timeOfDay === 'day' ? 0.06 : 0.4}
            />
          </mesh>
        </group>

        {/* Bamboo Fruit Baskets right on the Floating Deck for cute photo props */}
        <group position={[2.65, 0, -1.85]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.32, 0.44, 14]} />
            <meshStandardMaterial color="#B5894C" roughness={0.86} />
          </mesh>
          <TropicalFruitMesh type="watermelon" position={[-0.12, 0.48, 0]} scale={0.88} />
          <TropicalFruitMesh type="watermelon" position={[0.16, 0.48, 0.1]} scale={0.85} />
          <TropicalFruitMesh type="pineapple" position={[0.02, 0.58, -0.1]} scale={0.9} />
        </group>

        {/* Warm Hanging Boat-Lantern on Pier Corner */}
        <group position={[3.45, 0.85, 2.55]}>
          <mesh position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.5, 8]} />
            <meshStandardMaterial color="#5C3A21" />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F59E0B"
              emissiveIntensity={timeOfDay === 'day' ? 0.3 : 2.1}
            />
          </mesh>
          <pointLight
            position={[0, 1.5, 0]}
            color="#FDE68A"
            intensity={timeOfDay === 'day' ? 0.8 : 6}
            distance={10}
            decay={2}
          />
        </group>
      </group>

      {/* ================= 6 BOBBING MEKONG WOODEN SAMPANS WITH FRUIT & CÂY BẸO ================= */}
      <group ref={boatsGroupRef}>
        {SAMPANS.map((spec, idx) => (
          <group key={idx} position={spec.pos} rotation={[0, spec.rotY, 0]}>
            <MekongSampanBoat spec={spec} woodTex={woodTex} />
          </group>
        ))}
      </group>

      {/* ================= LUSH WATER COCONUT PALM GROVES (RẶNG DỪA NƯỚC XANH MƯỚT) ================= */}
      {/* Distant Riverbank Strips */}
      <mesh position={[0, -0.18, -14.5]} receiveShadow>
        <boxGeometry args={[48, 0.7, 6.5]} />
        <meshStandardMaterial color="#2F5A38" roughness={0.94} />
      </mesh>

      <group ref={palmsGroupRef}>
        {Array.from({ length: 15 }, (_, i) => {
          const px = -18 + i * 2.55 + ((i % 2) * 0.4);
          const pz = -12.6 - (i % 3) * 1.15;
          const sc = 0.85 + (i % 4) * 0.14;
          return (
            <group key={i} position={[px, -0.05, pz]} scale={sc}>
              {/* Fan of arching Nipa / Water Coconut Fronds rising right from river edge */}
              {[0, 1, 2, 3, 4, 5, 6].map((f) => {
                const a = (f / 7) * Math.PI * 2 + i * 0.3;
                return (
                  <group key={f} rotation={[0, a, 0]}>
                    <mesh position={[0.68, 1.35, 0]} rotation={[0, 0, -0.52]} castShadow>
                      <boxGeometry args={[0.38, 2.85, 0.14]} />
                      <meshStandardMaterial
                        color={f % 2 === 0 ? '#15803D' : '#16A34A'}
                        roughness={0.82}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>
          );
        })}
      </group>
    </group>
  );
}
