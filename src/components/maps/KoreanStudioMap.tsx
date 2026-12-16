import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { STUDIO_BACKDROPS, StudioBackdropId } from '../../data/maps3d';

interface KoreanStudioMapProps {
  backdropId: StudioBackdropId;
}

/**
 * Generates a seamless curved Infinity Wall (Cyclorama) geometry:
 * Flat floor extending to +Z curving smoothly upward into a vertical backdrop at -Z.
 */
function createInfinityWallGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // 2D cross-section in (X = world Z, Y = world Y)
  shape.moveTo(6.5, -0.25);
  shape.lineTo(6.5, 0);
  shape.lineTo(-1.2, 0);
  // Smooth quarter-circle cyclorama cove curve up into the seamless back wall
  shape.quadraticCurveTo(-4.0, 0, -4.0, 2.8);
  shape.lineTo(-4.0, 9.2);
  shape.lineTo(-4.35, 9.2);
  shape.lineTo(-4.35, -0.25);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 13.6,
    bevelEnabled: false,
    curveSegments: 28,
  });

  // Rotate so extrusion spans along X (-6.8..+6.8) and profile spans Z/Y cleanly
  geo.rotateY(-Math.PI / 2);
  geo.translate(6.8, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

function StudioSoftboxLight({
  position,
  rotationY,
  accentHex,
}: {
  position: [number, number, number];
  rotationY: number;
  accentHex: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Tripod stand */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 2.7, 10]} />
        <meshStandardMaterial color="#27272A" metalness={0.65} roughness={0.35} />
      </mesh>
      {[0, 2.1, 4.2].map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * 0.3, 0.25, Math.sin(a) * 0.3]}
          rotation={[Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55]}
        >
          <cylinderGeometry args={[0.025, 0.025, 0.72, 8]} />
          <meshStandardMaterial color="#18181B" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* Softbox housing & glowing diffuser panel */}
      <group position={[0, 2.65, 0]} rotation={[0.18, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.15, 1.45, 0.36]} />
          <meshStandardMaterial color="#18181B" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.19]}>
          <planeGeometry args={[1.02, 1.32]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={accentHex}
            emissiveIntensity={1.65}
          />
        </mesh>
      </group>
    </group>
  );
}

export function KoreanStudioMap({ backdropId }: KoreanStudioMapProps) {
  const backdrop = useMemo(
    () => STUDIO_BACKDROPS.find((b) => b.id === backdropId) ?? STUDIO_BACKDROPS[0],
    [backdropId]
  );

  const wallGeo = useMemo(() => createInfinityWallGeometry(), []);
  useEffect(() => () => wallGeo.dispose(), [wallGeo]);

  const isBlackGold = backdrop.id === 'black-gold';

  return (
    <group>
      {/* Seamless Curved Infinity Wall Cyclorama */}
      <mesh geometry={wallGeo} receiveShadow>
        <meshStandardMaterial
          color={backdrop.wallColor}
          roughness={isBlackGold ? 0.58 : 0.76}
          metalness={isBlackGold ? 0.12 : 0.02}
        />
      </mesh>

      {/* Aesthetic Korean Photobooth Geometric Props (Plinth & Pastel/Gold Stool) */}
      <group position={[-2.9, 0, -1.65]}>
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.84, 28]} />
          <meshStandardMaterial
            color={isBlackGold ? '#29272E' : '#FFFFFF'}
            roughness={isBlackGold ? 0.32 : 0.45}
            metalness={isBlackGold ? 0.3 : 0.05}
          />
        </mesh>
        <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.022, 10, 28]} />
          <meshStandardMaterial
            color={backdrop.accentColor}
            metalness={isBlackGold ? 0.85 : 0.25}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Low aesthetic photo stool on right */}
      <group position={[2.8, 0, -1.4]}>
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.52, 0.78]} />
          <meshStandardMaterial
            color={isBlackGold ? '#25232B' : '#FFFDFB'}
            roughness={0.42}
          />
        </mesh>
        {isBlackGold && (
          <mesh position={[0, 0.53, 0]}>
            <boxGeometry args={[0.8, 0.035, 0.8]} />
            <meshStandardMaterial color="#F2C14E" metalness={0.85} roughness={0.2} />
          </mesh>
        )}
      </group>

      {/* Minimalist Decorative Arch Ring behind center */}
      <mesh position={[0, 2.25, -3.55]} castShadow>
        <torusGeometry args={[1.95, 0.055, 16, 48]} />
        <meshStandardMaterial
          color={isBlackGold ? '#F2C14E' : '#FFFFFF'}
          emissive={isBlackGold ? '#F2C14E' : backdrop.rimLightColor}
          emissiveIntensity={isBlackGold ? 0.85 : 0.45}
          metalness={isBlackGold ? 0.85 : 0.15}
          roughness={0.22}
        />
      </mesh>

      {/* Flanking Softbox Studio Lights */}
      <StudioSoftboxLight
        position={[-4.6, 0, 1.4]}
        rotationY={0.78}
        accentHex={backdrop.rimLightColor}
      />
      <StudioSoftboxLight
        position={[4.6, 0, 1.4]}
        rotationY={-0.78}
        accentHex={backdrop.rimLightColor}
      />

      {/* Flattering soft studio fill & rim lights */}
      <pointLight
        position={[-3.4, 3.0, 2.2]}
        color={backdrop.rimLightColor}
        intensity={isBlackGold ? 11 : 8}
        distance={14}
        decay={2}
      />
      <pointLight
        position={[3.4, 3.0, 2.2]}
        color="#FFFFFF"
        intensity={isBlackGold ? 10 : 8}
        distance={14}
        decay={2}
      />
    </group>
  );
}
