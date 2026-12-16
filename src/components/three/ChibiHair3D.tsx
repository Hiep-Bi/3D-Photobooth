import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HairStyleId, parseHairColor } from '../../data/characterParts';

interface ChibiHair3DProps {
  styleId: HairStyleId;
  color: string;
}

function createOmbreHairTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, primary);
  grad.addColorStop(0.45, primary);
  grad.addColorStop(0.78, secondary);
  grad.addColorStop(1, secondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function ChibiHair3D({ styleId, color }: ChibiHair3DProps) {
  const parsed = useMemo(() => parseHairColor(color), [color]);

  const ombreTexture = useMemo(() => {
    if (!parsed.isOmbre) return null;
    return createOmbreHairTexture(parsed.primary, parsed.secondary);
  }, [parsed.isOmbre, parsed.primary, parsed.secondary]);

  useEffect(() => () => ombreTexture?.dispose(), [ombreTexture]);

  const hairMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: parsed.isOmbre ? '#FFFFFF' : parsed.primary,
        map: ombreTexture,
        roughness: 0.34,
        metalness: 0.06,
      }),
    [parsed.isOmbre, parsed.primary, ombreTexture]
  );

  // Secondary tip material highlights the Ombre dye on lower locks, tails & ends
  const hairTipMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: parsed.secondary,
        roughness: 0.32,
        metalness: 0.08,
      }),
    [parsed.secondary]
  );

  const ribbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E11D48',
        roughness: 0.32,
        metalness: 0.14,
      }),
    []
  );

  const scrunchieMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F472B6',
        roughness: 0.55,
        metalness: 0.05,
      }),
    []
  );

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F5C451',
        roughness: 0.22,
        metalness: 0.78,
      }),
    []
  );

  useEffect(() => () => hairMaterial.dispose(), [hairMaterial]);
  useEffect(() => () => hairTipMaterial.dispose(), [hairTipMaterial]);
  useEffect(() => () => ribbonMaterial.dispose(), [ribbonMaterial]);
  useEffect(() => () => scrunchieMaterial.dispose(), [scrunchieMaterial]);
  useEffect(() => () => goldMaterial.dispose(), [goldMaterial]);

  const useStandardDome = styleId !== 'bald' && styleId !== 'undercut';

  return (
    <group position={[0, 0.02, 0]}>
      {/* Base smooth hair dome for standard styles */}
      {useStandardDome && (
        <>
          <mesh
            position={[0, 0.06, -0.045]}
            scale={[1.11, 1.04, 1.07]}
            material={hairMaterial}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.47, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
          </mesh>

          <mesh
            position={[0, -0.04, -0.15]}
            scale={[1.06, 0.96, 0.92]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.44, 28, 24]} />
          </mesh>
        </>
      )}

      {/* 1. BOB NGỐ */}
      {styleId === 'bob' && (
        <group>
          {[-0.22, -0.11, 0, 0.11, 0.22].map((bx, idx) => (
            <mesh
              key={idx}
              position={[bx, 0.24 - Math.abs(bx) * 0.18, 0.42 - Math.abs(bx) * 0.32]}
              rotation={[0.22, bx * 0.85, 0]}
              scale={[1, 1.35, 0.65]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.105, 16, 16]} />
            </mesh>
          ))}
          <mesh
            position={[-0.45, -0.08, 0.04]}
            rotation={[0.08, 0, 0.12]}
            material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
            castShadow
          >
            <capsuleGeometry args={[0.13, 0.34, 12, 16]} />
          </mesh>
          <mesh
            position={[0.45, -0.08, 0.04]}
            rotation={[0.08, 0, -0.12]}
            material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
            castShadow
          >
            <capsuleGeometry args={[0.13, 0.34, 12, 16]} />
          </mesh>
          <mesh
            position={[0, -0.24, -0.22]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[1.1, 0.85, 1]}
            material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
            castShadow
          >
            <torusGeometry args={[0.32, 0.11, 14, 24, Math.PI * 1.15]} />
          </mesh>
        </group>
      )}

      {/* 2. BÚI NA TRA */}
      {styleId === 'buns' && (
        <group>
          {[-0.18, -0.06, 0.06, 0.18].map((bx, idx) => (
            <mesh
              key={idx}
              position={[bx, 0.26 - Math.abs(bx) * 0.12, 0.41 - Math.abs(bx) * 0.25]}
              rotation={[0.25, bx * 0.8, 0]}
              scale={[0.92, 1.3, 0.6]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.095, 16, 16]} />
            </mesh>
          ))}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.42, 0.44, -0.04]}>
              <mesh
                material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
                castShadow
              >
                <sphereGeometry args={[0.19, 24, 24]} />
              </mesh>
              <mesh
                position={[0, -0.08, 0]}
                rotation={[Math.PI / 2, 0, side * 0.35]}
                material={ribbonMaterial}
              >
                <torusGeometry args={[0.145, 0.036, 12, 24]} />
              </mesh>
              <mesh
                position={[side * 0.09, -0.11, 0.09]}
                rotation={[0, 0, -side * 0.4]}
                material={goldMaterial}
              >
                <sphereGeometry args={[0.036, 12, 12]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 3. XOĂN MÂY */}
      {styleId === 'curly' && (
        <group>
          {[
            [-0.36, 0.36, 0.22, 0.16, false],
            [-0.16, 0.46, 0.26, 0.17, false],
            [0.08, 0.48, 0.25, 0.17, false],
            [0.32, 0.39, 0.22, 0.16, false],
            [-0.48, 0.16, 0.12, 0.16, true],
            [0.48, 0.16, 0.12, 0.16, true],
            [-0.48, -0.08, 0.02, 0.15, true],
            [0.48, -0.08, 0.02, 0.15, true],
            [-0.32, 0.42, -0.18, 0.18, false],
            [0.0, 0.5, -0.14, 0.19, false],
            [0.32, 0.42, -0.18, 0.18, false],
            [-0.24, 0.26, 0.38, 0.11, false],
            [0.0, 0.29, 0.42, 0.11, false],
            [0.24, 0.26, 0.38, 0.11, false],
          ].map(([x, y, z, r, isTip], i) => (
            <mesh
              key={i}
              position={[x as number, y as number, z as number]}
              material={parsed.isOmbre && isTip ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <sphereGeometry args={[r as number, 18, 18]} />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. SIDE-PART */}
      {styleId === 'sidepart' && (
        <group>
          <mesh
            position={[-0.15, 0.34, 0.34]}
            rotation={[0.25, -0.25, 0.38]}
            scale={[1.4, 0.72, 0.75]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.17, 20, 20]} />
          </mesh>
          <mesh
            position={[0.22, 0.32, 0.32]}
            rotation={[0.2, 0.35, -0.45]}
            scale={[1.55, 0.72, 0.78]}
            material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.18, 20, 20]} />
          </mesh>
          <mesh
            position={[0.12, 0.51, 0.08]}
            rotation={[0.15, 0.2, -0.5]}
            scale={[1.2, 0.75, 0.9]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.14, 18, 18]} />
          </mesh>
          <mesh position={[-0.47, 0.04, 0.08]} rotation={[0.1, 0, 0.18]} material={hairMaterial}>
            <capsuleGeometry args={[0.075, 0.18, 10, 14]} />
          </mesh>
          <mesh position={[0.47, 0.04, 0.08]} rotation={[0.1, 0, -0.18]} material={hairMaterial}>
            <capsuleGeometry args={[0.075, 0.18, 10, 14]} />
          </mesh>
        </group>
      )}

      {/* 5. ĐUÔI NGỰA */}
      {styleId === 'ponytail' && (
        <group>
          <mesh
            position={[-0.18, 0.27, 0.39]}
            rotation={[0.25, -0.3, 0.3]}
            scale={[1.2, 0.9, 0.65]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.12, 16, 16]} />
          </mesh>
          <mesh
            position={[0.18, 0.27, 0.39]}
            rotation={[0.25, 0.3, -0.3]}
            scale={[1.2, 0.9, 0.65]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.12, 16, 16]} />
          </mesh>
          <group position={[0, 0.36, -0.46]} rotation={[-0.35, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={goldMaterial}>
              <torusGeometry args={[0.105, 0.032, 12, 24]} />
            </mesh>
            <mesh position={[0, -0.04, -0.14]} rotation={[0.65, 0, 0]} material={hairMaterial} castShadow>
              <capsuleGeometry args={[0.135, 0.22, 12, 16]} />
            </mesh>
            <mesh
              position={[0, -0.26, -0.26]}
              rotation={[0.22, 0, 0]}
              material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <capsuleGeometry args={[0.115, 0.24, 12, 16]} />
            </mesh>
            <mesh
              position={[0, -0.46, -0.28]}
              material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.095, 16, 16]} />
            </mesh>
          </group>
        </group>
      )}

      {/* 6. LAYER DÀI THẲNG (Nữ tính mượt mà) */}
      {styleId === 'long-layer' && (
        <group>
          {/* Wispy Korean see-through bangs */}
          {[-0.22, -0.09, 0.09, 0.22].map((bx, idx) => (
            <mesh
              key={idx}
              position={[bx, 0.26 - Math.abs(bx) * 0.14, 0.41 - Math.abs(bx) * 0.24]}
              rotation={[0.24, bx * 0.75, 0]}
              scale={[0.85, 1.4, 0.52]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.09, 14, 14]} />
            </mesh>
          ))}
          {/* Soft face-framing side layers cascading over shoulders */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh
                position={[side * 0.46, -0.16, 0.08]}
                rotation={[0.06, 0, side * -0.08]}
                material={hairMaterial}
                castShadow
              >
                <capsuleGeometry args={[0.11, 0.42, 10, 14]} />
              </mesh>
              <mesh
                position={[side * 0.43, -0.5, 0.1]}
                rotation={[0.12, 0, side * 0.06]}
                material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
                castShadow
              >
                <capsuleGeometry args={[0.085, 0.32, 10, 14]} />
              </mesh>
            </group>
          ))}
          {/* Long silky layered back curtain */}
          {[-0.28, -0.14, 0, 0.14, 0.28].map((lx, idx) => (
            <group key={idx}>
              <mesh
                position={[lx, -0.34, -0.36 + Math.abs(lx) * 0.24]}
                rotation={[0.12, 0, 0]}
                material={hairMaterial}
                castShadow
              >
                <capsuleGeometry args={[0.125, 0.46, 10, 14]} />
              </mesh>
              <mesh
                position={[lx * 0.92, -0.68, -0.39 + Math.abs(lx) * 0.22]}
                rotation={[0.06, 0, 0]}
                material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
                castShadow
              >
                <capsuleGeometry args={[0.1, 0.34, 10, 14]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 7. TÓC TẾT HAI BÊN (Twin Braids) */}
      {styleId === 'twin-braids' && (
        <group>
          {/* Soft center-parted bangs */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.17, 0.28, 0.39]}
              rotation={[0.25, side * 0.34, side * -0.34]}
              scale={[1.25, 0.92, 0.62]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.12, 16, 16]} />
            </mesh>
          ))}
          {/* Twin sculpted braided chains hanging symmetrically down both sides */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.45, -0.06, -0.02]}>
              {[0, 1, 2, 3, 4].map((seg) => {
                const isTip = seg >= 3;
                const radius = 0.098 - seg * 0.008;
                return (
                  <mesh
                    key={seg}
                    position={[
                      side * (seg * 0.014 + (seg % 2 === 0 ? 0.015 : -0.015)),
                      -seg * 0.135,
                      seg * 0.032,
                    ]}
                    scale={[1.05, 0.88, 0.92]}
                    material={parsed.isOmbre && isTip ? hairTipMaterial : hairMaterial}
                    castShadow
                  >
                    <sphereGeometry args={[radius, 14, 14]} />
                  </mesh>
                );
              })}
              {/* Cute ribbon tie + puff tail at end of braid */}
              <mesh
                position={[side * 0.065, -0.66, 0.16]}
                rotation={[Math.PI / 2, 0, 0]}
                material={ribbonMaterial}
              >
                <torusGeometry args={[0.062, 0.022, 10, 18]} />
              </mesh>
              <mesh
                position={[side * 0.072, -0.76, 0.18]}
                scale={[0.85, 1.3, 0.85]}
                material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
                castShadow
              >
                <sphereGeometry args={[0.075, 14, 14]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 8. BÚI CAO CỦ TỎI (Messy Bun) */}
      {styleId === 'messy-bun' && (
        <group>
          {/* Airy swept bangs & cute loose framing tendrils */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh
                position={[side * 0.16, 0.28, 0.39]}
                rotation={[0.22, side * 0.25, side * -0.28]}
                scale={[1.15, 0.85, 0.6]}
                material={hairMaterial}
                castShadow
              >
                <sphereGeometry args={[0.11, 16, 16]} />
              </mesh>
              {/* Playful loose side wisp */}
              <mesh
                position={[side * 0.45, -0.05, 0.12]}
                rotation={[0.15, 0, side * -0.14]}
                material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
                castShadow
              >
                <capsuleGeometry args={[0.048, 0.24, 8, 12]} />
              </mesh>
            </group>
          ))}
          {/* Oversized top-center puffy messy bun + pastel scrunchie */}
          <group position={[0, 0.62, -0.06]}>
            <mesh
              scale={[1.12, 0.92, 1.06]}
              material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.22, 24, 24]} />
            </mesh>
            {/* Messy tucked loop puff */}
            <mesh
              position={[0.14, 0.08, 0.04]}
              rotation={[0.2, 0.3, -0.45]}
              scale={[1.15, 0.82, 0.9]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.11, 14, 14]} />
            </mesh>
            <mesh
              position={[-0.13, 0.06, -0.05]}
              rotation={[-0.2, -0.2, 0.4]}
              scale={[1.1, 0.8, 0.9]}
              material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.1, 14, 14]} />
            </mesh>
            {/* Scrunchie ring around bun base */}
            <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={scrunchieMaterial}>
              <torusGeometry args={[0.165, 0.048, 12, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {/* 9. MULLET CÁ TÍNH (Đuôi dài sau gáy) */}
      {styleId === 'mullet' && (
        <group>
          {/* Textured choppy wolf-cut front bangs */}
          {[-0.24, -0.11, 0.03, 0.16, 0.26].map((bx, idx) => (
            <mesh
              key={idx}
              position={[bx, 0.27 - Math.abs(bx) * 0.18, 0.41 - Math.abs(bx) * 0.26]}
              rotation={[0.3, bx * 0.7, (idx % 2 === 0 ? 1 : -1) * 0.16]}
              scale={[0.85, 1.5, 0.55]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.095, 14, 14]} />
            </mesh>
          ))}
          {/* Crown messy wolf-cut spikes */}
          {[
            [-0.14, 0.51, 0.06, 0.3],
            [0.12, 0.53, -0.02, -0.35],
            [0.0, 0.49, -0.24, 0.15],
          ].map(([x, y, z, rz], idx) => (
            <mesh
              key={idx}
              position={[x, y, z]}
              rotation={[0.2, 0, rz]}
              scale={[1.25, 0.72, 1.0]}
              material={hairMaterial}
              castShadow
            >
              <sphereGeometry args={[0.135, 16, 16]} />
            </mesh>
          ))}
          {/* Short edgy tapered sides */}
          <mesh position={[-0.46, 0.04, 0.06]} rotation={[0.1, 0, 0.16]} material={hairMaterial}>
            <capsuleGeometry args={[0.08, 0.18, 10, 12]} />
          </mesh>
          <mesh position={[0.46, 0.04, 0.06]} rotation={[0.1, 0, -0.16]} material={hairMaterial}>
            <capsuleGeometry args={[0.08, 0.18, 10, 12]} />
          </mesh>
          {/* Iconic flared long mullet tail locks down the nape */}
          {[-0.24, -0.12, 0, 0.12, 0.24].map((mx, idx) => (
            <mesh
              key={idx}
              position={[mx, -0.34 - (idx === 2 ? 0.05 : 0), -0.38 + Math.abs(mx) * 0.2]}
              rotation={[0.32, 0, -mx * 0.65]}
              material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <capsuleGeometry args={[0.092, 0.34, 10, 14]} />
            </mesh>
          ))}
        </group>
      )}

      {/* 10. UNDERCUT VUỐT NGƯỢC (Nam tính gọn gàng) */}
      {styleId === 'undercut' && (
        <group>
          {/* High faded upper cap leaving ears & lower temples clean */}
          <mesh
            position={[0, 0.11, -0.03]}
            scale={[1.05, 0.96, 1.03]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.465, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
          </mesh>
          {/* Tapered back fade */}
          <mesh
            position={[0, 0.04, -0.17]}
            scale={[0.96, 0.82, 0.85]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.41, 24, 20]} />
          </mesh>
          {/* Sculpted slicked-back pompadour / quiff volume */}
          <mesh
            position={[0, 0.49, 0.14]}
            rotation={[-0.36, 0, 0]}
            scale={[1.38, 0.84, 1.52]}
            material={parsed.isOmbre ? hairTipMaterial : hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.2, 22, 20]} />
          </mesh>
          <mesh
            position={[-0.14, 0.46, 0.02]}
            rotation={[-0.25, -0.18, 0.22]}
            scale={[1.0, 0.72, 1.55]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.16, 18, 18]} />
          </mesh>
          <mesh
            position={[0.14, 0.46, 0.02]}
            rotation={[-0.25, 0.18, -0.22]}
            scale={[1.0, 0.72, 1.55]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.16, 18, 18]} />
          </mesh>
          {/* Crisp high temple fade strips */}
          <mesh position={[-0.44, 0.17, 0.04]} rotation={[0.1, 0, 0.12]} material={hairMaterial}>
            <capsuleGeometry args={[0.058, 0.12, 8, 12]} />
          </mesh>
          <mesh position={[0.44, 0.17, 0.04]} rotation={[0.1, 0, -0.12]} material={hairMaterial}>
            <capsuleGeometry args={[0.058, 0.12, 8, 12]} />
          </mesh>
        </group>
      )}

      {/* 11. XOĂN MÌ TÔM / XÙ BÔNG (Afro / Instant Noodle Volume) */}
      {styleId === 'afro-curly' && (
        <group>
          {[
            // Oversized bouncy outer afro ring
            [0.0, 0.62, 0.0, 0.21, false],
            [-0.26, 0.56, 0.12, 0.2, false],
            [0.26, 0.56, 0.12, 0.2, false],
            [-0.26, 0.54, -0.22, 0.2, false],
            [0.26, 0.54, -0.22, 0.2, false],
            [0.0, 0.54, -0.34, 0.21, false],
            [-0.48, 0.36, 0.08, 0.2, true],
            [0.48, 0.36, 0.08, 0.2, true],
            [-0.54, 0.12, 0.04, 0.19, true],
            [0.54, 0.12, 0.04, 0.19, true],
            [-0.52, -0.12, -0.02, 0.17, true],
            [0.52, -0.12, -0.02, 0.17, true],
            [-0.44, 0.32, -0.26, 0.19, true],
            [0.44, 0.32, -0.26, 0.19, true],
            [-0.42, 0.04, -0.34, 0.19, true],
            [0.42, 0.04, -0.34, 0.19, true],
            [0.0, 0.26, -0.46, 0.2, true],
            [0.0, -0.06, -0.45, 0.19, true],
            // Springy tight noodle curls across forehead
            [-0.3, 0.36, 0.32, 0.14, true],
            [-0.12, 0.42, 0.36, 0.15, true],
            [0.12, 0.42, 0.36, 0.15, true],
            [0.3, 0.36, 0.32, 0.14, true],
            [-0.2, 0.26, 0.42, 0.1, false],
            [0.0, 0.28, 0.44, 0.1, false],
            [0.2, 0.26, 0.42, 0.1, false],
          ].map(([x, y, z, r, isTip], idx) => (
            <mesh
              key={idx}
              position={[x as number, y as number, z as number]}
              material={parsed.isOmbre && isTip ? hairTipMaterial : hairMaterial}
              castShadow
            >
              <sphereGeometry args={[r as number, 16, 16]} />
            </mesh>
          ))}
        </group>
      )}

      {/* 12. ĐẦU ĐINH / TRỌC LỐC HÀI HƯỚC (Vibe đi chùa / Vô tri) */}
      {styleId === 'bald' && (
        <group>
          {/* Glossy cartoon shine spot on smooth bald crown */}
          <mesh position={[-0.16, 0.36, 0.24]} rotation={[-0.55, -0.42, 0.22]} scale={[1.4, 0.72, 0.3]}>
            <sphereGeometry args={[0.072, 16, 14]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FFFFFF"
              emissiveIntensity={0.45}
              roughness={0.08}
              transparent
              opacity={0.78}
            />
          </mesh>
          <mesh position={[-0.06, 0.41, 0.18]} scale={[0.9, 0.55, 0.3]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#FFFFFF"
              emissiveIntensity={0.45}
              roughness={0.08}
              transparent
              opacity={0.7}
            />
          </mesh>
          {/* Subtle buzz-cut shadow halo if user chooses a colored hair tint */}
          {color !== '#232026' && (
            <mesh position={[0, 0.04, -0.02]} scale={[1.06, 0.97, 1.01]}>
              <sphereGeometry args={[0.471, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
              <meshStandardMaterial
                color={parsed.primary}
                roughness={0.92}
                transparent
                opacity={0.28}
              />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
}
