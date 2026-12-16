import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIME_OF_DAY_PRESETS, TimeOfDayId } from '../../data/maps3d';
import { createSkyGradientTexture, createSoftParticleTexture } from './mapTextures';

interface ScenicAtmosphere3DProps {
  timeOfDay: TimeOfDayId;
  enabled: boolean;
}

const CLOUD_SEEDS = [
  { angle: 0.25, radius: 27, y: 12.8, scale: 1.45, speed: 0.018 },
  { angle: 1.1, radius: 31, y: 15.2, scale: 1.85, speed: 0.014 },
  { angle: 2.05, radius: 26, y: 11.4, scale: 1.25, speed: 0.022 },
  { angle: 2.95, radius: 33, y: 14.5, scale: 1.7, speed: 0.015 },
  { angle: 3.8, radius: 29, y: 12.2, scale: 1.5, speed: 0.02 },
  { angle: 4.7, radius: 34, y: 15.8, scale: 1.9, speed: 0.012 },
  { angle: 5.5, radius: 28, y: 13.0, scale: 1.35, speed: 0.019 },
];

const STAR_COUNT = 220;

export function ScenicAtmosphere3D({ timeOfDay, enabled }: ScenicAtmosphere3DProps) {
  const cloudGroupRef = useRef<THREE.Group>(null);
  const birdsRef = useRef<THREE.Group>(null);

  const preset = TIME_OF_DAY_PRESETS[timeOfDay];

  const skyTex = useMemo(
    () =>
      createSkyGradientTexture(
        preset.skyTop,
        preset.skyMid,
        preset.skyHorizon
      ),
    [preset.skyTop, preset.skyMid, preset.skyHorizon]
  );

  const starTex = useMemo(() => createSoftParticleTexture(), []);

  const starGeo = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const s = i * 21.73;
      const rx = ((Math.sin(s) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(s + 3.1) * 28471.132) % 1 + 1) % 1;
      const rz = ((Math.sin(s + 6.7) * 19482.771) % 1 + 1) % 1;
      const theta = rx * Math.PI * 2;
      const phi = 0.14 + ry * 0.38 * Math.PI;
      const r = 42 + rz * 6;
      positions[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      positions[i * 3 + 1] = Math.cos(phi) * r * 0.72 + 4;
      positions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      skyTex.dispose();
    };
  }, [skyTex]);

  useEffect(() => {
    return () => {
      starTex.dispose();
      starGeo.dispose();
    };
  }, [starTex, starGeo]);

  useFrame((state) => {
    if (!enabled) return;
    const t = state.clock.elapsedTime;
    if (cloudGroupRef.current) {
      cloudGroupRef.current.children.forEach((cloud, idx) => {
        const seed = CLOUD_SEEDS[idx];
        if (!seed) return;
        const a = seed.angle + t * seed.speed;
        cloud.position.x = Math.cos(a) * seed.radius;
        cloud.position.z = Math.sin(a) * seed.radius;
        cloud.position.y = seed.y + Math.sin(t * 0.45 + idx) * 0.25;
        cloud.rotation.y = -a + Math.PI / 2;
      });
    }
    if (birdsRef.current) {
      birdsRef.current.children.forEach((bird, idx) => {
        const orbit = t * (0.28 + idx * 0.04) + idx * 1.9;
        bird.position.x = Math.cos(orbit) * (14 + idx * 2.4);
        bird.position.z = Math.sin(orbit) * (12 + idx * 2.1) - 6;
        bird.position.y = 7.4 + idx * 0.8 + Math.sin(t * 2.2 + idx) * 0.35;
        bird.rotation.y = -orbit;
        const flap = Math.sin(t * 7.5 + idx * 1.5) * 0.42;
        if (bird.children[0]) bird.children[0].rotation.z = flap;
        if (bird.children[1]) bird.children[1].rotation.z = -flap;
      });
    }
  });

  if (!enabled) return null;

  return (
    <group>
      {/* Smooth Procedural Gradient Sky Dome */}
      <mesh renderOrder={-2}>
        <sphereGeometry args={[56, 28, 20]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} depthWrite={false} fog={false} />
      </mesh>

      {/* Glowing Sun (Day/Sunset) or Moon (Night) */}
      <group position={preset.orbPosition}>
        <mesh>
          <sphereGeometry args={[timeOfDay === 'sunset' ? 3.2 : 2.1, 20, 20]} />
          <meshBasicMaterial color={preset.orbColor} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[timeOfDay === 'sunset' ? 4.8 : 3.2, 16, 16]} />
          <meshBasicMaterial
            color={preset.orbColor}
            transparent
            opacity={timeOfDay === 'sunset' ? 0.28 : 0.18}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>

      {/* Twinkling Night / Twilight Stars */}
      {preset.starOpacity > 0.02 && (
        <points geometry={starGeo} frustumCulled={false}>
          <pointsMaterial
            map={starTex}
            color="#FFF9E0"
            size={0.46}
            transparent
            opacity={preset.starOpacity}
            depthWrite={false}
            fog={false}
            sizeAttenuation
          />
        </points>
      )}

      {/* Drifting Multi-Puff 3D Clouds */}
      <group ref={cloudGroupRef}>
        {CLOUD_SEEDS.map((c, idx) => (
          <group
            key={idx}
            position={[Math.cos(c.angle) * c.radius, c.y, Math.sin(c.angle) * c.radius]}
            scale={[c.scale, c.scale * 0.72, c.scale]}
          >
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.55, 14, 12]} />
              <meshStandardMaterial
                color={preset.cloudColor}
                roughness={0.95}
                transparent
                opacity={preset.cloudOpacity}
                fog={false}
              />
            </mesh>
            <mesh position={[-1.35, -0.22, 0.18]}>
              <sphereGeometry args={[1.15, 12, 10]} />
              <meshStandardMaterial
                color={preset.cloudColor}
                roughness={0.95}
                transparent
                opacity={preset.cloudOpacity}
                fog={false}
              />
            </mesh>
            <mesh position={[1.38, -0.2, -0.14]}>
              <sphereGeometry args={[1.22, 12, 10]} />
              <meshStandardMaterial
                color={preset.cloudColor}
                roughness={0.95}
                transparent
                opacity={preset.cloudOpacity}
                fog={false}
              />
            </mesh>
            <mesh position={[0.45, 0.45, 0.25]}>
              <sphereGeometry args={[1.05, 12, 10]} />
              <meshStandardMaterial
                color={preset.cloudColor}
                roughness={0.95}
                transparent
                opacity={preset.cloudOpacity}
                fog={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Soaring Silhouetted Birds during Day & Sunset */}
      {timeOfDay !== 'night' && (
        <group ref={birdsRef}>
          {[0, 1, 2, 3].map((b) => (
            <group key={b}>
              <mesh position={[-0.22, 0, 0]}>
                <boxGeometry args={[0.42, 0.03, 0.14]} />
                <meshBasicMaterial
                  color={timeOfDay === 'sunset' ? '#3B1E2E' : '#334155'}
                  fog={false}
                />
              </mesh>
              <mesh position={[0.22, 0, 0]}>
                <boxGeometry args={[0.42, 0.03, 0.14]} />
                <meshBasicMaterial
                  color={timeOfDay === 'sunset' ? '#3B1E2E' : '#334155'}
                  fog={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
