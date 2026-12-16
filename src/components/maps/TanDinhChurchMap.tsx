import { useEffect, useMemo } from 'react';
import { TimeOfDayId } from '../../data/maps3d';
import {
  createBrickPavingTexture,
  createSignBoardTexture,
} from './mapTextures';

interface TanDinhChurchMapProps {
  timeOfDay?: TimeOfDayId;
}

const PINK_MAIN = '#F07FA7';
const PINK_DARK = '#DA628E';
const PINK_LIGHT = '#F8B4CD';
const TRIM_WHITE = '#FFF7FA';

export function TanDinhChurchMap({ timeOfDay = 'day' }: TanDinhChurchMapProps) {
  const streetTex = useMemo(
    () => createBrickPavingTexture('#9C8F8A', '#726762', 64, 44, 7),
    []
  );
  const cafeSignTex = useMemo(
    () =>
      createSignBoardTexture(
        'CONG CAFE · VIEW NHÀ THỜ HỒNG',
        '#3E543C',
        '#FEF3C7',
        '#D97706'
      ),
    []
  );

  useEffect(() => {
    return () => {
      streetTex.dispose();
      cafeSignTex.dispose();
    };
  }, [streetTex, cafeSignTex]);

  const windowGlow = timeOfDay === 'day' ? 0.15 : timeOfDay === 'sunset' ? 0.75 : 1.35;

  return (
    <group>
      {/* Extended Saigon District 3 Ground */}
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[46, 48]} />
        <meshStandardMaterial color="#474247" roughness={0.94} />
      </mesh>

      {/* Courtyard & Hai Bà Trưng Sidewalk Plaza */}
      <mesh position={[0, -0.15, 0.8]} receiveShadow>
        <boxGeometry args={[14.2, 0.3, 13.8]} />
        <meshStandardMaterial map={streetTex} roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.22, 0.8]}>
        <boxGeometry args={[14.6, 0.24, 14.2]} />
        <meshStandardMaterial color="#6B6266" roughness={0.9} />
      </mesh>

      {/* ================= NHÀ THỜ TÂN ĐỊNH (PASTEL PINK GOTHIC FACADE) ================= */}
      <group position={[0, 0, -5.8]}>
        {/* Entrance Stone Steps */}
        <mesh position={[0, 0.12, 1.55]} receiveShadow castShadow>
          <boxGeometry args={[6.6, 0.24, 1.15]} />
          <meshStandardMaterial color="#E7E0E4" roughness={0.82} />
        </mesh>

        {/* Main Nave Facade Body */}
        <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 5.1, 2.5]} />
          <meshStandardMaterial color={PINK_MAIN} roughness={0.76} />
        </mesh>

        {/* Crisp White Horizontal Gothic Moldings */}
        {[1.6, 3.25, 4.95].map((my, mi) => (
          <mesh key={mi} position={[0, my, 0.02]}>
            <boxGeometry args={[7.05, 0.15, 2.62]} />
            <meshStandardMaterial color={TRIM_WHITE} roughness={0.62} />
          </mesh>
        ))}

        {/* Vertical White Gothic Pilasters */}
        {[-3.32, -1.55, 1.55, 3.32].map((px, pi) => (
          <mesh key={pi} position={[px, 2.55, 1.26]} castShadow>
            <boxGeometry args={[0.24, 5.15, 0.18]} />
            <meshStandardMaterial color={TRIM_WHITE} roughness={0.62} />
          </mesh>
        ))}

        {/* Three Gothic Arched Portals with White Tracery Frames */}
        {[
          { x: -2.4, w: 0.92, h: 1.95 },
          { x: 0, w: 1.38, h: 2.55 },
          { x: 2.4, w: 0.92, h: 1.95 },
        ].map((door, di) => (
          <group key={di} position={[door.x, 0.24, 1.28]}>
            {/* White outer Gothic arch surround */}
            <mesh position={[0, door.h / 2, 0]}>
              <boxGeometry args={[door.w + 0.24, door.h, 0.12]} />
              <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
            </mesh>
            {/* Pointed Gothic pediment triangle above portal */}
            <mesh position={[0, door.h + 0.45, 0.04]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[door.w * 0.72, door.w * 0.72, 0.12]} />
              <meshStandardMaterial color={PINK_LIGHT} roughness={0.68} />
            </mesh>
            {/* Warm stained-glass / carved doorway */}
            <mesh position={[0, door.h / 2, 0.06]}>
              <boxGeometry args={[door.w, door.h - 0.14, 0.08]} />
              <meshStandardMaterial
                color={timeOfDay === 'day' ? '#8A4F5E' : '#FDE68A'}
                emissive="#F59E0B"
                emissiveIntensity={windowGlow}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[0, door.h - 0.06, 0.07]}>
              <circleGeometry args={[door.w / 2, 16, 0, Math.PI]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#F59E0B"
                emissiveIntensity={windowGlow * 1.1}
              />
            </mesh>
          </group>
        ))}

        {/* Upper Gothic Arched Windows with White Mullions */}
        {[-2.4, 2.4].map((wx, wi) => (
          <group key={wi} position={[wx, 4.05, 1.29]}>
            <mesh>
              <boxGeometry args={[0.92, 1.2, 0.1]} />
              <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.72, 1.0, 0.06]} />
              <meshStandardMaterial
                color="#FDE68A"
                emissive="#F59E0B"
                emissiveIntensity={windowGlow}
              />
            </mesh>
            <mesh position={[0, 0.5, 0.06]}>
              <torusGeometry args={[0.38, 0.05, 8, 16, Math.PI]} />
              <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Central Soaring Multi-Tier Pink Gothic Bell Tower (Signature Landmark!) */}
        <group position={[0, 5.05, 0.1]}>
          {/* Tier 1 Tower */}
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.35, 2.3, 2.25]} />
            <meshStandardMaterial color={PINK_MAIN} roughness={0.75} />
          </mesh>
          {/* White Rose Window Medallion */}
          <mesh position={[0, 1.18, 1.16]}>
            <torusGeometry args={[0.56, 0.08, 10, 24]} />
            <meshStandardMaterial color={TRIM_WHITE} roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.18, 1.14]}>
            <circleGeometry args={[0.52, 20]} />
            <meshStandardMaterial
              color="#FFF1F2"
              emissive="#F59E0B"
              emissiveIntensity={windowGlow * 0.9}
            />
          </mesh>
          {/* Tier 1 White Crown */}
          <mesh position={[0, 2.32, 0]}>
            <boxGeometry args={[2.56, 0.18, 2.46]} />
            <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
          </mesh>

          {/* Tier 2 Octagonal/Square Belfry */}
          <mesh position={[0, 3.25, 0]} castShadow>
            <boxGeometry args={[1.72, 1.72, 1.72]} />
            <meshStandardMaterial color={PINK_DARK} roughness={0.75} />
          </mesh>
          {/* White Belfry Louver Arches on Front & Sides */}
          <mesh position={[0, 3.25, 0.88]}>
            <boxGeometry args={[0.7, 1.1, 0.08]} />
            <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
          </mesh>
          <mesh position={[0, 3.25, 0.91]}>
            <boxGeometry args={[0.52, 0.92, 0.06]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F59E0B"
              emissiveIntensity={windowGlow * 1.1}
            />
          </mesh>
          <mesh position={[0, 4.14, 0]}>
            <boxGeometry args={[1.92, 0.16, 1.92]} />
            <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
          </mesh>

          {/* Steep Gothic Octagonal Pink-White Spire */}
          <mesh position={[0, 5.75, 0]} castShadow>
            <coneGeometry args={[1.02, 3.15, 8]} />
            <meshStandardMaterial color={PINK_LIGHT} roughness={0.65} />
          </mesh>
          {/* Ornate White Cross Finial */}
          <group position={[0, 7.62, 0]}>
            <mesh>
              <boxGeometry args={[0.09, 0.72, 0.09]} />
              <meshStandardMaterial color={TRIM_WHITE} emissive="#FFFFFF" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[0.42, 0.09, 0.09]} />
              <meshStandardMaterial color={TRIM_WHITE} emissive="#FFFFFF" emissiveIntensity={0.35} />
            </mesh>
          </group>
        </group>

        {/* Flanking Twin Side Turrets with Pointed Multi-Tiered Roofs */}
        {[-2.55, 2.55].map((tx, ti) => (
          <group key={ti} position={[tx, 5.05, 0.05]}>
            <mesh position={[0, 0.85, 0]} castShadow>
              <boxGeometry args={[1.25, 1.7, 1.25]} />
              <meshStandardMaterial color={PINK_MAIN} roughness={0.76} />
            </mesh>
            <mesh position={[0, 1.72, 0]}>
              <boxGeometry args={[1.42, 0.14, 1.42]} />
              <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
            </mesh>
            <mesh position={[0, 2.72, 0]} castShadow>
              <coneGeometry args={[0.74, 1.92, 6]} />
              <meshStandardMaterial color={PINK_DARK} roughness={0.68} />
            </mesh>
            <mesh position={[0, 3.82, 0]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color={TRIM_WHITE} />
            </mesh>
          </group>
        ))}

        {/* Soft architectural uplights for Sunset / Night */}
        {timeOfDay !== 'day' && (
          <>
            <pointLight position={[-2.2, 3.2, 2.6]} color="#FBCFE8" intensity={7} distance={13} decay={2} />
            <pointLight position={[2.2, 3.2, 2.6]} color="#FBCFE8" intensity={7} distance={13} decay={2} />
          </>
        )}
      </group>

      {/* ================= WROUGHT-IRON FENCE & BOUGAINVILLEA PLANTERS ================= */}
      <group position={[0, 0, -3.2]}>
        {/* Left & Right Fence Segments leaving wide central entrance */}
        {[-4.7, 4.7].map((fx, fi) => (
          <group key={fi} position={[fx, 0, 0]}>
            {/* Low pink stone curb */}
            <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.4, 0.48, 0.24]} />
              <meshStandardMaterial color={PINK_LIGHT} roughness={0.78} />
            </mesh>
            {/* End pink stone pillars with white caps */}
            {[-2.15, 2.15].map((px, pi) => (
              <group key={pi} position={[px, 0, 0]}>
                <mesh position={[0, 0.88, 0]} castShadow>
                  <boxGeometry args={[0.38, 1.76, 0.38]} />
                  <meshStandardMaterial color={PINK_MAIN} roughness={0.75} />
                </mesh>
                <mesh position={[0, 1.82, 0]}>
                  <boxGeometry args={[0.46, 0.14, 0.46]} />
                  <meshStandardMaterial color={TRIM_WHITE} roughness={0.6} />
                </mesh>
              </group>
            ))}
            {/* Black iron top & bottom rails */}
            <mesh position={[0, 1.48, 0]}>
              <boxGeometry args={[4.1, 0.05, 0.05]} />
              <meshStandardMaterial color="#18181B" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <boxGeometry args={[4.1, 0.05, 0.05]} />
              <meshStandardMaterial color="#18181B" metalness={0.65} roughness={0.35} />
            </mesh>
            {/* Vertical iron pickets */}
            {[-1.7, -1.28, -0.86, -0.44, 0, 0.44, 0.86, 1.28, 1.7].map((bx, bi) => (
              <mesh key={bi} position={[bx, 1.04, 0]}>
                <cylinderGeometry args={[0.022, 0.022, 1.02, 6]} />
                <meshStandardMaterial color="#18181B" metalness={0.7} roughness={0.35} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Terracotta Planters overflowing with Magenta Bougainvillea (Chậu hoa giấy) */}
        {[-2.7, 2.7, -5.6, 5.6].map((px, pi) => (
          <group key={pi} position={[px, 0, 0.55]}>
            <mesh position={[0, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.3, 0.6, 14]} />
              <meshStandardMaterial color="#C2410C" roughness={0.82} />
            </mesh>
            {[
              [0, 0.78, 0, 0.42, '#DB2777'],
              [-0.28, 0.94, 0.1, 0.32, '#EC4899'],
              [0.26, 0.9, -0.08, 0.34, '#F43F5E'],
              [0.05, 1.12, 0.05, 0.3, '#F472B6'],
              [-0.18, 0.68, -0.15, 0.28, '#166534'],
            ].map(([bx, by, bz, br, col], bi) => (
              <mesh
                key={bi}
                position={[bx as number, by as number, bz as number]}
                castShadow
              >
                <sphereGeometry args={[br as number, 12, 10]} />
                <meshStandardMaterial color={col as string} roughness={0.75} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ================= OPPOSITE-SIDE SAIGON CAFÉ CORNER WITH VIEWING BALCONY ================= */}
      <group position={[5.65, 0, 2.75]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Vintage Olive-Cream Saigon Café Building */}
        <mesh position={[0, 2.45, -1.25]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 4.9, 2.5]} />
          <meshStandardMaterial color="#E7DFC6" roughness={0.84} />
        </mesh>
        {/* Ground-floor Wooden Café Front & Striped Awning */}
        <mesh position={[0, 1.1, 0.02]}>
          <boxGeometry args={[3.4, 2.1, 0.1]} />
          <meshStandardMaterial color="#3E543C" roughness={0.74} />
        </mesh>
        <mesh position={[0, 2.38, 0.48]} rotation={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[3.9, 0.09, 1.1]} />
          <meshStandardMaterial color="#BE185D" roughness={0.7} />
        </mesh>
        {/* Café Signboard */}
        <mesh position={[0, 2.86, 0.08]}>
          <boxGeometry args={[2.8, 0.56, 0.08]} />
          <meshStandardMaterial map={cafeSignTex} roughness={0.45} />
        </mesh>

        {/* Upstairs Viewing Balcony looking right across to the Pink Church! */}
        <group position={[0, 3.15, 0.45]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.16, 1.1]} />
            <meshStandardMaterial color="#7C543A" roughness={0.8} />
          </mesh>
          {/* Balcony wooden railing */}
          <mesh position={[0, 0.72, 0.5]}>
            <boxGeometry args={[4.2, 0.07, 0.07]} />
            <meshStandardMaterial color="#4A2E1B" roughness={0.75} />
          </mesh>
          {[-1.9, -1.2, -0.5, 0.2, 0.9, 1.6, 1.95].map((rx, ri) => (
            <mesh key={ri} position={[rx, 0.38, 0.5]}>
              <cylinderGeometry args={[0.025, 0.025, 0.68, 6]} />
              <meshStandardMaterial color="#4A2E1B" />
            </mesh>
          ))}
          {/* Balcony Bistro Table & Glowing Pendant Lamp */}
          <mesh position={[0.6, 0.45, 0.05]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.05, 14]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>
          <mesh position={[0.6, 0.22, 0.05]}>
            <cylinderGeometry args={[0.04, 0.06, 0.44, 8]} />
            <meshStandardMaterial color="#18181B" />
          </mesh>
          {/* Potted greenery on balcony */}
          <mesh position={[-1.4, 0.34, 0.12]} castShadow>
            <sphereGeometry args={[0.32, 12, 10]} />
            <meshStandardMaterial color="#15803D" roughness={0.8} />
          </mesh>
        </group>

        {/* Sidewalk Bistro Table & Chairs + Iced Coffee Cups */}
        <group position={[-0.4, 0, 1.15]}>
          <mesh position={[0, 0.68, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.06, 16]} />
            <meshStandardMaterial color="#FEF3C7" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.045, 0.08, 0.68, 10]} />
            <meshStandardMaterial color="#27272A" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Two Vietnamese iced coffees */}
          {[-0.14, 0.14].map((cx, ci) => (
            <mesh key={ci} position={[cx, 0.79, 0.04]}>
              <cylinderGeometry args={[0.06, 0.045, 0.18, 12]} />
              <meshStandardMaterial color="#C69260" roughness={0.35} />
            </mesh>
          ))}
          {[-0.68, 0.68].map((chx, chi) => (
            <group key={chi} position={[chx, 0, 0]}>
              <mesh position={[0, 0.42, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.22, 0.05, 12]} />
                <meshStandardMaterial color="#7C4A2D" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.21, 0]}>
                <cylinderGeometry args={[0.035, 0.04, 0.42, 8]} />
                <meshStandardMaterial color="#27272A" />
              </mesh>
            </group>
          ))}
        </group>

        {/* Warm Café Globe Bulbs */}
        {[-1.4, 0, 1.4].map((lx, li) => (
          <mesh key={li} position={[lx, 2.28, 0.85]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#F59E0B"
              emissiveIntensity={timeOfDay === 'day' ? 0.5 : 1.9}
            />
          </mesh>
        ))}
        <pointLight
          position={[0, 2.4, 1.2]}
          color="#FDE68A"
          intensity={timeOfDay === 'day' ? 1.0 : 5.5}
          distance={8}
          decay={2}
        />
      </group>

      {/* Saigon Street Tree & Retro Lamp on Left Flank */}
      <group position={[-5.4, 0, 2.2]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 2.7, 10]} />
          <meshStandardMaterial color="#5C4033" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.05, 0]} castShadow>
          <dodecahedronGeometry args={[1.15, 1]} />
          <meshStandardMaterial color="#15803D" roughness={0.82} />
        </mesh>
        <mesh position={[0.48, 2.65, 0.3]} castShadow>
          <dodecahedronGeometry args={[0.75, 1]} />
          <meshStandardMaterial color="#16A34A" roughness={0.84} />
        </mesh>
      </group>
    </group>
  );
}
