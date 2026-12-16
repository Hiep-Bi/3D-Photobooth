import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  FaceAccessoryId,
  HandAccessoryId,
  HeadAccessoryId,
} from '../../data/accessories3d';

// ================= 1. HEAD ACCESSORIES 3D =================
export function ChibiHeadAccessory3D({
  accessoryId,
}: {
  accessoryId: HeadAccessoryId;
}) {
  const bambooTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#EFE0B2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(156, 118, 56, 0.34)';
    ctx.lineWidth = 3;
    for (let y = 12; y < 256; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.4)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }, []);

  useEffect(() => () => bambooTexture.dispose(), [bambooTexture]);

  if (accessoryId === 'none') return null;

  if (accessoryId === 'santa-hat') {
    return (
      <group position={[0, 0.38, -0.03]} rotation={[-0.12, 0, -0.14]}>
        {/* Fluffy white fur brim */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.45, 0.11, 16, 32]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
        {/* Main red Santa cone */}
        <mesh position={[0, 0.32, 0]} castShadow>
          <coneGeometry args={[0.44, 0.68, 24]} />
          <meshStandardMaterial color="#DC2626" roughness={0.62} />
        </mesh>
        {/* Tilted floppy tip + white pom-pom */}
        <mesh position={[0.16, 0.56, -0.05]} rotation={[0, 0, -0.85]} castShadow>
          <coneGeometry args={[0.18, 0.42, 16]} />
          <meshStandardMaterial color="#DC2626" roughness={0.62} />
        </mesh>
        <mesh position={[0.36, 0.44, -0.06]} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'reindeer-antlers') {
    return (
      <group position={[0, 0.34, 0.02]}>
        {/* Cozy red velvet headband */}
        <mesh rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.46, 0.042, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.55} />
        </mesh>
        {/* Left & Right branching 3D antlers */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.28, 0.38, 0]}
            rotation={[0, 0, -side * 0.28]}
          >
            <mesh position={[0, 0.18, 0]} castShadow>
              <capsuleGeometry args={[0.042, 0.34, 10, 12]} />
              <meshStandardMaterial color="#7C4D2B" roughness={0.72} />
            </mesh>
            <mesh
              position={[side * 0.12, 0.24, 0]}
              rotation={[0, 0, -side * 0.65]}
              castShadow
            >
              <capsuleGeometry args={[0.032, 0.18, 8, 10]} />
              <meshStandardMaterial color="#7C4D2B" roughness={0.72} />
            </mesh>
            <mesh
              position={[-side * 0.08, 0.34, 0.04]}
              rotation={[0.2, 0, side * 0.52]}
              castShadow
            >
              <capsuleGeometry args={[0.028, 0.14, 8, 10]} />
              <meshStandardMaterial color="#7C4D2B" roughness={0.72} />
            </mesh>
            {/* Cute fuzzy reindeer ear */}
            <mesh
              position={[side * 0.14, 0.02, -0.02]}
              rotation={[0, 0, -side * 0.8]}
              scale={[1, 0.6, 0.45]}
            >
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshStandardMaterial color="#A47148" roughness={0.78} />
            </mesh>
          </group>
        ))}
        {/* Tiny festive holly berries at center */}
        <mesh position={[0, 0.48, 0.08]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#EF4444" roughness={0.35} />
        </mesh>
        {[-0.07, 0.07].map((hx, i) => (
          <mesh key={i} position={[hx, 0.47, 0.07]} scale={[1.2, 0.6, 0.4]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#16A34A" roughness={0.55} />
          </mesh>
        ))}
      </group>
    );
  }

  if (accessoryId === 'non-la') {
    return (
      <group position={[0, 0.44, -0.02]} rotation={[-0.08, 0, 0]}>
        {/* Light-yellow woven Vietnamese conical hat */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.84, 0.5, 36, 1, true]} />
          <meshStandardMaterial
            map={bambooTexture}
            roughness={0.74}
            metalness={0.02}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Outer bamboo rim */}
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.82, 0.022, 10, 36]} />
          <meshStandardMaterial color="#C8A464" roughness={0.68} />
        </mesh>
        {/* Conical tip cap */}
        <mesh position={[0, 0.49, 0]}>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshStandardMaterial color="#C8A464" roughness={0.6} />
        </mesh>
        {/* Red silk chin strap */}
        <mesh position={[0, -0.34, 0.14]} rotation={[0.35, 0, 0]}>
          <torusGeometry args={[0.45, 0.016, 8, 28, Math.PI]} />
          <meshStandardMaterial color="#D92D20" roughness={0.42} />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'khan-dong') {
    return (
      <group position={[0, 0.34, -0.01]} rotation={[-0.14, 0, 0]}>
        {/* Stacked coiled traditional Vietnamese Khăn Đóng rings */}
        {[0, 0.085, 0.17].map((ry, idx) => (
          <mesh key={idx} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.46 - idx * 0.015, 0.068, 16, 36]} />
            <meshStandardMaterial
              color={idx === 1 ? '#C8232C' : '#991B1B'}
              roughness={0.46}
              metalness={0.14}
            />
          </mesh>
        ))}
        {/* Gold brocade top trim */}
        <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.44, 0.022, 10, 36]} />
          <meshStandardMaterial color="#F5C953" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Front golden imperial medallion */}
        <mesh position={[0, 0.1, 0.52]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.035, 20]} />
          <meshStandardMaterial color="#F5C953" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'bunny-hood') {
    return (
      <group position={[0, 0.35, -0.02]}>
        {/* Soft pink plush cap */}
        <mesh position={[0, 0.05, 0]} scale={[1.08, 0.72, 1.05]} castShadow>
          <sphereGeometry args={[0.46, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#F9A8D4" roughness={0.82} />
        </mesh>
        {/* Twin tall cute pink bunny ears */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.21, 0.48, 0.02]}
            rotation={[side === 1 ? 0.25 : 0.08, 0, -side * 0.18]}
          >
            <mesh scale={[0.75, 1.5, 0.45]} castShadow>
              <capsuleGeometry args={[0.11, 0.28, 12, 16]} />
              <meshStandardMaterial color="#F472B6" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0, 0.04]} scale={[0.48, 1.25, 0.25]}>
              <capsuleGeometry args={[0.09, 0.22, 10, 12]} />
              <meshStandardMaterial color="#FFF1F2" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // 'capybara-orange' — Quả quýt đội đầu (vibe capybara cực chill!)
  return (
    <group position={[0, 0.56, 0.04]}>
      {/* Plump tangerine body */}
      <mesh scale={[1.08, 0.86, 1.08]} castShadow>
        <sphereGeometry args={[0.175, 22, 18]} />
        <meshStandardMaterial color="#F97316" roughness={0.48} />
      </mesh>
      {/* Tiny stem */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.015, 0.018, 0.06, 8]} />
        <meshStandardMaterial color="#4D7C0F" roughness={0.7} />
      </mesh>
      {/* Fresh green tangerine leaf */}
      <mesh position={[0.08, 0.17, 0.02]} rotation={[0.2, 0.3, -0.55]} scale={[1.4, 0.28, 0.72]}>
        <sphereGeometry args={[0.068, 12, 10]} />
        <meshStandardMaterial color="#22C55E" roughness={0.58} />
      </mesh>
    </group>
  );
}

// ================= 2. FACE ACCESSORIES 3D (WORN SIMULTANEOUSLY!) =================
export function ChibiFaceAccessory3D({
  accessoryId,
}: {
  accessoryId: FaceAccessoryId;
}) {
  if (accessoryId === 'none') return null;

  if (accessoryId === 'sunglasses') {
    return (
      <group position={[0, 0.01, 0.49]}>
        {/* Left & Right sleek dark sunglasses */}
        {[-0.165, 0.165].map((lx, i) => (
          <group key={i} position={[lx, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.24, 0.155, 0.032]} />
              <meshPhysicalMaterial
                color="#0F172A"
                roughness={0.08}
                metalness={0.35}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, 0, -0.006]}>
              <boxGeometry args={[0.265, 0.18, 0.022]} />
              <meshStandardMaterial color="#18181B" roughness={0.35} />
            </mesh>
          </group>
        ))}
        {/* Center bridge */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.1, 0.032, 0.028]} />
          <meshStandardMaterial color="#18181B" roughness={0.35} />
        </mesh>
        {/* Side temples */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.33, 0.03, -0.22]} rotation={[0, side * 0.26, 0]}>
            <boxGeometry args={[0.024, 0.032, 0.46]} />
            <meshStandardMaterial color="#18181B" roughness={0.35} />
          </mesh>
        ))}
      </group>
    );
  }

  if (accessoryId === 'thug-life') {
    // Iconic 8-bit Pixel Thug Life Sunglasses built from crisp stepped voxel cubes
    return (
      <group position={[0, 0.02, 0.505]}>
        {/* Top solid pixel bar */}
        <mesh position={[0, 0.065, 0]} castShadow>
          <boxGeometry args={[0.66, 0.05, 0.04]} />
          <meshStandardMaterial color="#09090B" roughness={0.3} />
        </mesh>
        {/* Left & Right stepped pixel lens blocks */}
        {[-0.175, 0.175].map((lx, i) => (
          <group key={i} position={[lx, 0, 0]}>
            <mesh position={[0, 0.015, 0]} castShadow>
              <boxGeometry args={[0.26, 0.055, 0.04]} />
              <meshStandardMaterial color="#09090B" roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.035, 0]} castShadow>
              <boxGeometry args={[0.2, 0.05, 0.04]} />
              <meshStandardMaterial color="#09090B" roughness={0.3} />
            </mesh>
            {/* Iconic diagonal white pixel glints */}
            <mesh position={[-0.065, 0.025, 0.022]}>
              <boxGeometry args={[0.042, 0.042, 0.008]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[-0.02, -0.018, 0.022]}>
              <boxGeometry args={[0.042, 0.042, 0.008]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.04, 0.025, 0.022]}>
              <boxGeometry args={[0.036, 0.036, 0.008]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}
        {/* Pixel side arms */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.34, 0.055, -0.22]} rotation={[0, side * 0.25, 0]}>
            <boxGeometry args={[0.032, 0.045, 0.46]} />
            <meshStandardMaterial color="#09090B" roughness={0.35} />
          </mesh>
        ))}
      </group>
    );
  }

  // 'round-glasses' — Kính cận tròn thư sinh
  return (
    <group position={[0, 0.01, 0.495]}>
      {[-0.165, 0.165].map((lx, i) => (
        <group key={i} position={[lx, 0, 0]}>
          <mesh>
            <torusGeometry args={[0.132, 0.015, 12, 28]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.008, 24]} />
            <meshPhysicalMaterial
              color="#E0F2FE"
              transparent
              opacity={0.22}
              roughness={0.05}
              clearcoat={1}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.015, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 0.09, 10]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.2} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.33, 0.02, -0.22]} rotation={[0, side * 0.26, 0]}>
          <boxGeometry args={[0.014, 0.018, 0.46]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

// ================= 3. HANDHELD ACCESSORIES 3D =================
export function ChibiHandAccessory3D({
  accessoryId,
}: {
  accessoryId: HandAccessoryId;
}) {
  const soccerTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#18181B';
    [
      [48, 52],
      [128, 52],
      [208, 52],
      [88, 128],
      [168, 128],
      [48, 204],
      [128, 204],
      [208, 204],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * 23;
        const y = cy + Math.sin(a) * 23;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const liXiTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 192;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 0, 128, 192);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 112, 176);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(64, 96, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B91C1C';
    ctx.font = '900 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TẾT', 64, 98);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      soccerTex.dispose();
      liXiTex.dispose();
    };
  }, [soccerTex, liXiTex]);

  if (accessoryId === 'none') return null;

  if (accessoryId === 'boba-tea') {
    return (
      <group position={[0, -0.02, 0.1]} rotation={[0.35, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.09, 0.068, 0.22, 20]} />
          <meshStandardMaterial color="#E8C79B" roughness={0.32} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.056, -0.075, Math.sin(a) * 0.056]}>
              <sphereGeometry args={[0.018, 10, 10]} />
              <meshStandardMaterial color="#271811" roughness={0.22} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.112, 0]}>
          <cylinderGeometry args={[0.094, 0.094, 0.012, 20]} />
          <meshStandardMaterial color="#F43F5E" roughness={0.35} />
        </mesh>
        <mesh position={[0.012, 0.155, 0]} rotation={[0, 0, -0.1]}>
          <cylinderGeometry args={[0.018, 0.018, 0.22, 12]} />
          <meshStandardMaterial color="#18181B" roughness={0.3} />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'ca-phe-sua') {
    return (
      <group position={[0, -0.02, 0.1]} rotation={[0.35, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.088, 0.066, 0.22, 20]} />
          <meshStandardMaterial color="#F5EFE6" transparent opacity={0.42} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.068, 0]}>
          <cylinderGeometry args={[0.068, 0.058, 0.065, 18]} />
          <meshStandardMaterial color="#F4E3C1" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.078, 0.068, 0.11, 18]} />
          <meshStandardMaterial color="#4A2714" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <sphereGeometry args={[0.088, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.46} roughness={0.15} />
        </mesh>
        <mesh position={[0.018, 0.15, 0]} rotation={[0, 0, -0.14]}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 10]} />
          <meshStandardMaterial color="#22C55E" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'football') {
    return (
      <mesh position={[0.04, -0.03, 0.15]} castShadow>
        <sphereGeometry args={[0.165, 22, 18]} />
        <meshStandardMaterial map={soccerTex} roughness={0.42} />
      </mesh>
    );
  }

  if (accessoryId === 'wooden-sword') {
    return (
      <group position={[0, 0.04, 0.12]} rotation={[0.72, 0, -0.1]}>
        {/* Wrapped handle */}
        <mesh position={[0, -0.08, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.024, 0.2, 10]} />
          <meshStandardMaterial color="#7C2D12" roughness={0.72} />
        </mesh>
        {/* Golden pommel + red tassel */}
        <mesh position={[0, -0.19, 0]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#F5C953" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.27, 0]}>
          <coneGeometry args={[0.024, 0.12, 8]} />
          <meshStandardMaterial color="#DC2626" roughness={0.6} />
        </mesh>
        {/* Crossguard */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <boxGeometry args={[0.18, 0.038, 0.045]} />
          <meshStandardMaterial color="#F5C953" metalness={0.78} roughness={0.25} />
        </mesh>
        {/* Carved wooden sword blade */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[0.068, 0.58, 0.02]} />
          <meshStandardMaterial color="#C8935B" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.67, 0]} scale={[1, 1, 0.32]} castShadow>
          <coneGeometry args={[0.048, 0.12, 4]} />
          <meshStandardMaterial color="#C8935B" roughness={0.62} />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'paper-fan') {
    return (
      <group position={[0.02, 0.06, 0.11]} rotation={[0.2, 0.2, -0.35]}>
        {/* Wooden pivot handle */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.04, 10]} />
          <meshStandardMaterial color="#5C3A21" />
        </mesh>
        {/* Fan semicircle crimson silk leaf */}
        <mesh position={[0, 0.04, 0]} rotation={[0, 0, Math.PI * 0.18]} castShadow>
          <circleGeometry args={[0.26, 16, 0, Math.PI * 0.64]} />
          <meshStandardMaterial
            color="#DC2626"
            roughness={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Gold decorative arc rim & ribs */}
        <mesh position={[0, 0.04, 0.004]} rotation={[0, 0, Math.PI * 0.18]}>
          <ringGeometry args={[0.22, 0.255, 16, 1, 0, Math.PI * 0.64]} />
          <meshStandardMaterial
            color="#F5C953"
            metalness={0.65}
            roughness={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    );
  }

  if (accessoryId === 'red-envelope') {
    return (
      <mesh position={[0.02, 0.02, 0.12]} rotation={[0.2, -0.25, -0.15]} castShadow>
        <boxGeometry args={[0.16, 0.24, 0.02]} />
        <meshStandardMaterial map={liXiTex} roughness={0.45} />
      </mesh>
    );
  }

  // 'christmas-gift' — Hộp quà Noel
  return (
    <group position={[0.02, 0.01, 0.14]} rotation={[0.2, 0.35, -0.1]}>
      <mesh castShadow>
        <boxGeometry args={[0.21, 0.21, 0.21]} />
        <meshStandardMaterial color="#16A34A" roughness={0.48} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.22, 0.22, 0.045]} />
        <meshStandardMaterial color="#EF4444" roughness={0.35} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.045, 0.22, 0.22]} />
        <meshStandardMaterial color="#EF4444" roughness={0.35} />
      </mesh>
      {/* Ribbon bow on top */}
      <mesh position={[-0.04, 0.125, 0]} rotation={[0, 0, 0.45]}>
        <torusGeometry args={[0.036, 0.012, 8, 14]} />
        <meshStandardMaterial color="#FACC15" roughness={0.3} />
      </mesh>
      <mesh position={[0.04, 0.125, 0]} rotation={[0, 0, -0.45]}>
        <torusGeometry args={[0.036, 0.012, 8, 14]} />
        <meshStandardMaterial color="#FACC15" roughness={0.3} />
      </mesh>
    </group>
  );
}
