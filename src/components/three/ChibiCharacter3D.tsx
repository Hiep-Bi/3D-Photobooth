import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChibiOverheadLabel3D } from './ChibiOverheadLabel3D';
import {
  CharacterConfig,
  JoystickVector,
  SKIN_TONES,
} from '../../types/photobooth';
import {
  OUTFITS_3D,
  createFloralPantsTexture,
  createOutfitCanvasTexture,
  createScarfTexture,
} from '../../data/outfits3d';
import {
  FaceAccessoryId,
  HandAccessoryId,
  HeadAccessoryId,
} from '../../data/accessories3d';
import { createFaceCanvasTexture } from '../../utils/faceTexture';
import { ChibiHair3D } from './ChibiHair3D';
import {
  ChibiFaceAccessory3D,
  ChibiHandAccessory3D,
  ChibiHeadAccessory3D,
} from './ChibiAccessories3D';
import { WalkBounds } from '../../data/maps3d';

interface ChibiCharacter3DProps {
  config: CharacterConfig;
  bounds: WalkBounds;
  joystickRef: MutableRefObject<JoystickVector>;
  keysRef: MutableRefObject<Record<string, boolean>>;
  characterPosRef: MutableRefObject<THREE.Vector3>;
  yawRef?: MutableRefObject<number>;
  initialPosition?: [number, number];
  initialYaw?: number;
  isControllable?: boolean;
  showSelectionRing?: boolean;
  hideRingRef?: MutableRefObject<boolean>;
  nickname?: string;
  chatBubbleText?: string;
  isLocalPlayer?: boolean;
  remoteTarget?: { x: number; z: number; yaw: number };
  onTransformReport?: (x: number, z: number, yaw: number) => void;
  isPoseFrozen?: boolean;
  teleportRef?: MutableRefObject<{ x: number; z: number; yaw: number; seq: number } | null>;
  resetSignal: number;
}

// Reusable scratch vectors to guarantee zero GC allocations inside useFrame
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _remoteTargetVec = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

export function ChibiCharacter3D({
  config,
  bounds,
  joystickRef,
  keysRef,
  characterPosRef,
  yawRef,
  initialPosition = [0, 0],
  initialYaw = 0,
  isControllable = true,
  showSelectionRing = false,
  hideRingRef,
  nickname,
  chatBubbleText,
  isLocalPlayer = false,
  remoteTarget,
  onTransformReport,
  isPoseFrozen = false,
  teleportRef,
  resetSignal,
}: ChibiCharacter3DProps) {
  const { camera } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const frontFlapRef = useRef<THREE.Mesh>(null);
  const backFlapRef = useRef<THREE.Mesh>(null);

  const facingYawRef = useRef(0);
  const walkCycleRef = useRef(0);
  const animTimeRef = useRef(0);
  const lastTeleportSeqRef = useRef(0);
  const juggleBallRef = useRef<THREE.Group>(null);
  const levitateAuraRef = useRef<THREE.Mesh>(null);

  const skin = useMemo(
    () => SKIN_TONES.find((s) => s.id === config.skinToneId) ?? SKIN_TONES[0],
    [config.skinToneId]
  );

  const outfit = useMemo(
    () => OUTFITS_3D.find((o) => o.id === config.outfitId) ?? OUTFITS_3D[0],
    [config.outfitId]
  );

  const faceDetailsKey = (config.faceDetails ?? ['round-blush']).join(',');

  const faceTexture = useMemo(
    () =>
      createFaceCanvasTexture(
        skin,
        config.expressionId,
        config.faceDetails ?? ['round-blush']
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [skin, config.expressionId, faceDetailsKey]
  );

  const heightScale = THREE.MathUtils.clamp(config.bodyHeight ?? 1.0, 0.82, 1.18);
  const chubScale = THREE.MathUtils.clamp(config.bodyChubbiness ?? 1.0, 0.82, 1.22);
  // Keep head adorably round while gently reflecting chubbiness & never stretching vertically
  const headCounterScaleY = 1 / heightScale;
  const headCounterScaleXZ = (0.68 + 0.32 * chubScale) / chubScale;
  const heartPoseAccentRef = useRef<THREE.Group>(null);

  const outfitTexture = useMemo(() => createOutfitCanvasTexture(outfit), [outfit]);

  const floralPantsTexture = useMemo(() => {
    if (outfit.pantsPattern !== 'floral') return null;
    return createFloralPantsTexture();
  }, [outfit.pantsPattern]);

  const scarfTexture = useMemo(() => {
    if (!outfit.hasScarf || !outfit.scarfPattern) return null;
    return createScarfTexture(outfit.scarfPattern);
  }, [outfit.hasScarf, outfit.scarfPattern]);

  useEffect(() => () => faceTexture.dispose(), [faceTexture]);
  useEffect(() => () => outfitTexture.dispose(), [outfitTexture]);
  useEffect(() => () => floralPantsTexture?.dispose(), [floralPantsTexture]);
  useEffect(() => () => scarfTexture?.dispose(), [scarfTexture]);

  useEffect(() => {
    const startX = THREE.MathUtils.clamp(initialPosition[0], bounds.minX, bounds.maxX);
    const startZ = THREE.MathUtils.clamp(initialPosition[1], bounds.minZ, bounds.maxZ);
    if (rootRef.current) {
      rootRef.current.position.set(startX, 0, startZ);
      rootRef.current.rotation.set(0, initialYaw, 0);
    }
    facingYawRef.current = initialYaw;
    characterPosRef.current.set(startX, 0, startZ);
    if (yawRef) yawRef.current = initialYaw;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal, characterPosRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const root = rootRef.current;
    const body = bodyGroupRef.current;
    const head = headGroupRef.current;
    const lArm = leftArmRef.current;
    const rArm = rightArmRef.current;
    const lLeg = leftLegRef.current;
    const rLeg = rightLegRef.current;

    if (!root || !body || !head || !lArm || !rArm || !lLeg || !rLeg) return;

    if (ringRef.current) {
      ringRef.current.visible = showSelectionRing && !(hideRingRef?.current ?? false);
    }

    // One-shot Check-in Spot teleport for active controlled character
    const tp = teleportRef?.current;
    if (tp && tp.seq !== lastTeleportSeqRef.current) {
      lastTeleportSeqRef.current = tp.seq;
      const tx = THREE.MathUtils.clamp(tp.x, bounds.minX, bounds.maxX);
      const tz = THREE.MathUtils.clamp(tp.z, bounds.minZ, bounds.maxZ);
      root.position.set(tx, 0, tz);
      root.rotation.set(0, tp.yaw, 0);
      facingYawRef.current = tp.yaw;
      characterPosRef.current.set(tx, 0, tz);
      if (yawRef) yawRef.current = tp.yaw;
      onTransformReport?.(tx, tz, tp.yaw);
    }

    let isMoving = false;

    if (remoteTarget) {
      // Smoothly interpolate remote multiplayer / bot avatar via THREE.Vector3.lerp (synced every 100ms)
      const targetX = THREE.MathUtils.clamp(remoteTarget.x, bounds.minX, bounds.maxX);
      const targetZ = THREE.MathUtils.clamp(remoteTarget.z, bounds.minZ, bounds.maxZ);
      const dx = targetX - root.position.x;
      const dz = targetZ - root.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.025) {
        isMoving = true;
        _remoteTargetVec.set(targetX, 0, targetZ);
        root.position.lerp(_remoteTargetVec, 1 - Math.exp(-8.5 * dt));
        const moveYaw = Math.atan2(dx, dz);
        facingYawRef.current = dampAngle(facingYawRef.current, moveYaw, 10, dt);
        walkCycleRef.current += dt * Math.min(11, 7 + dist * 3);
      } else {
        facingYawRef.current = dampAngle(facingYawRef.current, remoteTarget.yaw, 9, dt);
      }
    } else {
      let inputX = 0;
      let inputY = 0;

      if (isControllable) {
        const keys = keysRef.current;
        if (keys['KeyW'] || keys['ArrowUp']) inputY += 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputY -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;

        if (joystickRef.current.active) {
          inputX += joystickRef.current.x;
          inputY += joystickRef.current.y;
        }
      }

      const inputMag = Math.min(1, Math.hypot(inputX, inputY));
      isMoving = inputMag > 0.08;

      if (isMoving) {
        camera.getWorldDirection(_camForward);
        _camForward.y = 0;
        if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
        _camForward.normalize();

        _camRight.crossVectors(_camForward, _up).normalize();

        _moveDir
          .set(0, 0, 0)
          .addScaledVector(_camForward, inputY)
          .addScaledVector(_camRight, inputX);

        if (_moveDir.lengthSq() > 0.0001) {
          _moveDir.normalize();
          const speed = 3.2 * inputMag;
          root.position.x += _moveDir.x * speed * dt;
          root.position.z += _moveDir.z * speed * dt;

          // Strictly clamp X and Z within diorama floor bounds
          root.position.x = THREE.MathUtils.clamp(
            root.position.x,
            bounds.minX,
            bounds.maxX
          );
          root.position.z = THREE.MathUtils.clamp(
            root.position.z,
            bounds.minZ,
            bounds.maxZ
          );

          const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
          facingYawRef.current = dampAngle(facingYawRef.current, targetYaw, 11, dt);
        }

        walkCycleRef.current += dt * (8.5 + inputMag * 3.5);
      }
    }

    root.rotation.y = facingYawRef.current;
    characterPosRef.current.copy(root.position);
    if (yawRef) yawRef.current = facingYawRef.current;
    if (onTransformReport && isMoving) {
      onTransformReport(root.position.x, root.position.z, facingYawRef.current);
    }

    // Freeze Pose: lock the exact split-second pose frame when player pauses motion
    if (isPoseFrozen && !isMoving) {
      return;
    }

    animTimeRef.current += dt;
    const t = animTimeRef.current;

    let bodyY = 0;
    let bodyZ = 0;
    let bodyRotX = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;

    let lArmX = 0;
    let lArmY = 0;
    let lArmZ = 0.24;
    let rArmX = 0;
    let rArmY = 0;
    let rArmZ = -0.24;
    let lLegX = 0;
    let lLegY = 0;
    let lLegZ = 0;
    let rLegX = 0;
    let rLegY = 0;
    let rLegZ = 0;

    if (isMoving) {
      const w = walkCycleRef.current;
      bodyY = Math.abs(Math.sin(w)) * 0.095;
      bodyRotX = 0.09;
      bodyRotZ = Math.sin(w) * 0.06;
      headRotX = -0.05;
      headRotZ = -Math.sin(w) * 0.05;

      lLegX = Math.sin(w) * 0.68;
      rLegX = -Math.sin(w) * 0.68;
      lArmX = -Math.sin(w) * 0.56;
      rArmX = Math.sin(w) * 0.56;
      lArmZ = 0.28;
      rArmZ = -0.28;
    } else {
      switch (config.poseId) {
        // ==================== 1. NHÓM CUTE / PHOTOBOOTH HÀN ====================
        case 'bounce': {
          const beat = t * 5.2;
          bodyY = Math.abs(Math.sin(beat)) * 0.085;
          bodyRotZ = Math.sin(beat * 0.5) * 0.07;
          headRotZ = -Math.sin(beat * 0.5) * 0.1;
          headRotX = Math.sin(beat) * 0.05;
          lArmZ = 0.38 + Math.sin(beat) * 0.18;
          rArmZ = -0.38 - Math.sin(beat) * 0.18;
          lArmX = Math.sin(beat * 0.5) * 0.22;
          rArmX = -Math.sin(beat * 0.5) * 0.22;
          break;
        }
        case 'wave': {
          bodyY = Math.sin(t * 2.8) * 0.025;
          bodyRotZ = -0.05;
          headRotZ = 0.12 + Math.sin(t * 2.8) * 0.04;
          headRotY = Math.sin(t * 1.4) * 0.08;
          rArmZ = -2.45 + Math.sin(t * 8.5) * 0.28;
          rArmX = -0.22;
          lArmZ = 0.34;
          lArmX = 0.12;
          break;
        }
        case 'heart': {
          // Bắn tim trên đầu: 2 tay vòng cong lên đỉnh đầu tạo hình trái tim lớn
          const pulse = Math.sin(t * 4.2);
          bodyY = 0.02 + Math.abs(pulse) * 0.045;
          bodyRotZ = Math.sin(t * 2.1) * 0.045;
          headRotZ = -Math.sin(t * 2.1) * 0.08;
          headRotX = -0.06;
          lArmZ = 2.68 + pulse * 0.06;
          rArmZ = -2.68 - pulse * 0.06;
          lArmX = -0.34;
          rArmX = -0.34;
          lLegZ = -0.08;
          rLegZ = 0.08;
          break;
        }
        case 'peace': {
          // Chữ V Peace: 1 tay giơ cao ngang má, nghiêng đầu nhẹ dễ thương
          bodyY = Math.sin(t * 3.2) * 0.025;
          bodyRotZ = 0.08;
          bodyRotY = -0.14;
          headRotZ = -0.16 + Math.sin(t * 2.4) * 0.04;
          headRotY = 0.12;
          rArmX = -1.65 + Math.sin(t * 3.2) * 0.07;
          rArmZ = -0.45;
          lArmZ = 0.62;
          lArmX = 0.22;
          lLegZ = -0.12;
          rLegZ = 0.08;
          break;
        }
        case 'chin-rest': {
          // Chống cằm suy tư: 1 tay đỡ má, đầu hơi nghiêng, 1 chân đá nhẹ
          const sway = Math.sin(t * 2.4);
          bodyY = Math.sin(t * 2.4) * 0.018;
          bodyRotZ = -0.06;
          headRotZ = 0.18 + sway * 0.04;
          headRotX = 0.08;
          headRotY = -0.1;
          rArmX = -1.48;
          rArmZ = 0.48;
          rArmY = 0.35;
          lArmX = -0.52;
          lArmZ = -0.35;
          lLegX = 0.32 + Math.sin(t * 3.8) * 0.26;
          lLegZ = -0.12;
          rLegZ = 0.06;
          break;
        }
        case 'shy': {
          // Ngại ngùng: 2 tay áp lên má, người lắc lư nhẹ thẹn thùng
          const wiggle = Math.sin(t * 4.4);
          bodyY = Math.abs(wiggle) * 0.02;
          bodyRotZ = wiggle * 0.09;
          bodyRotY = wiggle * 0.14;
          headRotZ = -wiggle * 0.12;
          headRotX = 0.11;
          lArmX = -1.65;
          rArmX = -1.65;
          lArmZ = -0.34 + wiggle * 0.05;
          rArmZ = 0.34 + wiggle * 0.05;
          lLegZ = 0.12;
          rLegZ = -0.12;
          lLegY = 0.24;
          rLegY = -0.24;
          break;
        }

        // ==================== 2. NHÓM HÀI HƯỚC / VÔ TRI (TREND VN) ====================
        case 'pray': {
          // Đi chùa chắp tay: 2 tay chắp trước ngực, gật đầu nhẹ thành tâm
          bodyY = Math.sin(t * 2.1) * 0.015;
          bodyRotX = 0.08;
          headRotX = 0.16 + Math.sin(t * 2.2) * 0.05;
          lArmX = -1.18;
          rArmX = -1.18;
          lArmZ = -0.44;
          rArmZ = 0.44;
          break;
        }
        case 'siuuu': {
          // Siuuu!: nhảy cao lên rồi giang rộng 2 tay ra sau cực cháy
          const cycle = (t * 1.45) % (Math.PI * 2);
          const jumpPhase = Math.max(0, Math.sin(cycle));
          const spread = Math.max(0, -Math.sin(cycle));
          bodyY = jumpPhase * 0.42;
          bodyRotY = jumpPhase * 0.42;
          bodyRotX = -0.12 - spread * 0.08;
          headRotX = -0.18;
          lArmZ = 0.65 + spread * 0.95 + jumpPhase * 0.4;
          rArmZ = -0.65 - spread * 0.95 - jumpPhase * 0.4;
          lArmX = 0.28 + spread * 0.45;
          rArmX = 0.28 + spread * 0.45;
          lLegZ = -0.28 - spread * 0.14;
          rLegZ = 0.28 + spread * 0.14;
          lLegX = jumpPhase * 0.25;
          rLegX = jumpPhase * 0.25;
          break;
        }
        case 'dab': {
          // Dab chất chơi: 1 tay gập trước mặt, 1 tay duỗi thẳng chéo lên trời
          const bounce = Math.sin(t * 3.8);
          bodyY = Math.abs(bounce) * 0.035;
          bodyRotZ = -0.16;
          bodyRotY = -0.24;
          headRotX = 0.42;
          headRotY = -0.44;
          headRotZ = -0.16;
          // Left arm bent sharply across face
          lArmX = -1.68;
          lArmZ = -0.92;
          lArmY = -0.45;
          // Right arm extended diagonally skyward
          rArmX = -0.25;
          rArmZ = -2.38 + bounce * 0.06;
          rArmY = -0.15;
          lLegZ = -0.22;
          rLegZ = 0.26;
          lLegX = -0.12;
          rLegX = 0.14;
          break;
        }
        case 'lazy-lie': {
          // Nằm dài "Hết Pin": nằm thẳng đơ trên sàn, tay chân duỗi lười biếng
          const sigh = Math.sin(t * 1.9);
          bodyY = 0.28 + sigh * 0.01;
          bodyZ = -0.62;
          bodyRotX = 1.48;
          headRotX = -0.92 + sigh * 0.05;
          headRotZ = Math.sin(t * 1.2) * 0.08;
          lArmX = -0.25;
          rArmX = -0.25;
          lArmZ = 1.15 + sigh * 0.04;
          rArmZ = -1.15 - sigh * 0.04;
          lLegX = 0.15 + Math.sin(t * 2.8) * 0.14;
          rLegX = 0.15 - Math.sin(t * 2.8) * 0.14;
          lLegZ = -0.22;
          rLegZ = 0.22;
          break;
        }
        case 'kneel-pray': {
          // Quỳ lạy / Xin vía: quỳ gối sát sàn, 2 tay vái liên tục cực hợp cảnh chùa
          const bow = (Math.sin(t * 5.4) + 1) * 0.5; // 0..1 rhythmic bowing
          bodyY = -0.28;
          bodyRotX = 0.24 + bow * 0.58;
          headRotX = 0.15 + bow * 0.35;
          lArmX = -1.55 - bow * 0.55;
          rArmX = -1.55 - bow * 0.55;
          lArmZ = -0.38;
          rArmZ = 0.38;
          lLegX = 1.38;
          rLegX = 1.38;
          lLegZ = -0.1;
          rLegZ = 0.1;
          break;
        }
        case 'run-deadline': {
          // Chạy trốn deadline: tay vung mạnh, chân chạy tại chỗ tốc độ cao, người đổ về trước
          const sprint = t * 17.5;
          bodyY = Math.abs(Math.sin(sprint)) * 0.14;
          bodyRotX = 0.36;
          bodyRotZ = Math.sin(sprint) * 0.12;
          headRotX = -0.26;
          headRotY = Math.sin(sprint * 0.5) * 0.24;
          headRotZ = -Math.sin(sprint) * 0.12;
          lArmX = -Math.sin(sprint) * 1.35 - 0.35;
          rArmX = Math.sin(sprint) * 1.35 - 0.35;
          lArmZ = 0.42;
          rArmZ = -0.42;
          lLegX = Math.sin(sprint) * 1.15;
          rLegX = -Math.sin(sprint) * 1.15;
          break;
        }

        // ==================== 3. NHÓM QUẨY & THỂ THAO ====================
        case 'disco': {
          // Nhảy Disco / Quẩy: 2 tay chỉ chéo lên xuống luân phiên theo nhịp, hông lắc mạnh
          const beat = t * 6.8;
          const phase = Math.sin(beat);
          bodyY = Math.abs(Math.sin(beat * 2)) * 0.12;
          bodyRotZ = phase * 0.18;
          bodyRotY = phase * 0.28;
          headRotZ = -phase * 0.14;
          headRotX = Math.sin(beat * 2) * 0.08;
          // Alternating Saturday Night Fever diagonal finger points!
          rArmZ = -1.45 - phase * 1.1;
          rArmX = -0.45 - phase * 0.35;
          lArmZ = 1.45 - phase * 1.1;
          lArmX = -0.45 + phase * 0.35;
          lLegX = Math.sin(beat) * 0.36;
          rLegX = -Math.sin(beat) * 0.36;
          lLegZ = -0.18;
          rLegZ = 0.18;
          break;
        }
        case 'knee-slide': {
          // Ăn mừng trượt cỏ: quỳ nghiêng ra sau trượt tới, 2 tay nắm đấm kéo về ngực
          const thrill = Math.sin(t * 7.5);
          bodyY = -0.26 + Math.abs(thrill) * 0.015;
          bodyZ = 0.16;
          bodyRotX = -0.34;
          headRotX = -0.22;
          headRotZ = thrill * 0.06;
          // Both fists pulled victoriously tight to chest
          lArmX = -1.05 + thrill * 0.08;
          rArmX = -1.05 + thrill * 0.08;
          lArmZ = 0.56;
          rArmZ = -0.56;
          lArmY = -0.35;
          rArmY = 0.35;
          // Kneeling backwards slide legs
          lLegX = 1.42;
          rLegX = 1.42;
          lLegZ = -0.16;
          rLegZ = 0.16;
          break;
        }
        case 'juggle-ball': {
          // Đá bóng / Tâng bóng: 1 chân co lên đá nhẹ liên tục, 2 tay giang giữ thăng bằng
          const kick = t * 6.4;
          const lift = Math.max(0, Math.sin(kick));
          bodyY = lift * 0.04;
          bodyRotZ = -0.1 - lift * 0.06;
          bodyRotX = -0.06;
          headRotX = 0.24;
          headRotZ = 0.1;
          // Arms out wide for football balance
          lArmZ = 1.12 + Math.sin(kick) * 0.18;
          rArmZ = -1.12 - Math.sin(kick) * 0.18;
          lArmX = -0.18;
          rArmX = 0.18;
          // Right leg kicks rhythmically while left leg plants steady
          rLegX = -0.32 - lift * 0.92;
          rLegZ = 0.12;
          lLegX = 0.08;
          lLegZ = -0.1;
          break;
        }

        // ==================== 4. NHÓM CHILL & CỔ TRANG ====================
        case 'chill': {
          // Ngồi chill: ngồi thảnh thơi, đung đưa chân nhẹ nhàng
          bodyY = -0.29 + Math.sin(t * 2.2) * 0.012;
          bodyRotX = -0.06;
          headRotZ = Math.sin(t * 1.5) * 0.09;
          headRotX = 0.04;
          lLegX = -1.42 + Math.sin(t * 3.2) * 0.14;
          rLegX = -1.42 - Math.sin(t * 3.2) * 0.14;
          lLegZ = -0.1;
          rLegZ = 0.1;
          lArmX = 0.28;
          rArmX = 0.28;
          lArmZ = 0.42;
          rArmZ = -0.42;
          break;
        }
        case 'levitate': {
          // Thiền bay lơ lửng: ngồi khoanh chân, thân bay nhẹ lên khỏi mặt đất nhấp nhô chậm
          const floatWave = Math.sin(t * 2.1);
          bodyY = 0.34 + floatWave * 0.11;
          bodyRotY = Math.sin(t * 0.8) * 0.08;
          headRotX = 0.08 + floatWave * 0.03;
          // Crossed lotus legs
          lLegX = -1.45;
          rLegX = -1.45;
          lLegZ = -0.58;
          rLegZ = 0.58;
          lLegY = -0.55;
          rLegY = 0.55;
          // Hands resting calmly outward on knees in meditation mudra
          lArmX = -0.78;
          rArmX = -0.78;
          lArmZ = 0.48;
          rArmZ = -0.48;
          break;
        }
        case 'martial-salute': {
          // Thế võ Cổ trang / Chắp tay hành lễ: 1 tay nắm đấm, 1 tay bọc ngoài đưa ra trước ngực, chân đứng tấn
          const salute = Math.sin(t * 2.4);
          bodyY = -0.12 + salute * 0.015;
          bodyRotX = 0.1 + Math.max(0, salute) * 0.08;
          bodyRotY = -0.14;
          headRotX = 0.12 + Math.max(0, salute) * 0.08;
          headRotY = 0.14;
          // Right fist + left palm cupping fist in front of chest (Bào quyền lễ!)
          rArmX = -1.32 - salute * 0.08;
          rArmZ = 0.46;
          rArmY = 0.35;
          lArmX = -1.38 - salute * 0.08;
          lArmZ = -0.48;
          lArmY = -0.35;
          // Wide grounded martial arts horse stance (Trung bình tấn)
          lLegZ = -0.42;
          rLegZ = 0.42;
          lLegX = -0.22;
          rLegX = 0.22;
          break;
        }
      }
    }

    const dampK = 10;
    body.position.y = THREE.MathUtils.damp(body.position.y, bodyY, dampK, dt);
    body.position.z = THREE.MathUtils.damp(body.position.z, bodyZ, dampK, dt);
    body.rotation.x = THREE.MathUtils.damp(body.rotation.x, bodyRotX, dampK, dt);
    body.rotation.y = THREE.MathUtils.damp(body.rotation.y, bodyRotY, dampK, dt);
    body.rotation.z = THREE.MathUtils.damp(body.rotation.z, bodyRotZ, dampK, dt);

    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, headRotX, dampK, dt);
    head.rotation.y = THREE.MathUtils.damp(head.rotation.y, headRotY, dampK, dt);
    head.rotation.z = THREE.MathUtils.damp(head.rotation.z, headRotZ, dampK, dt);

    lArm.rotation.x = THREE.MathUtils.damp(lArm.rotation.x, lArmX, dampK, dt);
    lArm.rotation.y = THREE.MathUtils.damp(lArm.rotation.y, lArmY, dampK, dt);
    lArm.rotation.z = THREE.MathUtils.damp(lArm.rotation.z, lArmZ, dampK, dt);
    rArm.rotation.x = THREE.MathUtils.damp(rArm.rotation.x, rArmX, dampK, dt);
    rArm.rotation.y = THREE.MathUtils.damp(rArm.rotation.y, rArmY, dampK, dt);
    rArm.rotation.z = THREE.MathUtils.damp(rArm.rotation.z, rArmZ, dampK, dt);

    lLeg.rotation.x = THREE.MathUtils.damp(lLeg.rotation.x, lLegX, dampK, dt);
    lLeg.rotation.y = THREE.MathUtils.damp(lLeg.rotation.y, lLegY, dampK, dt);
    lLeg.rotation.z = THREE.MathUtils.damp(lLeg.rotation.z, lLegZ, dampK, dt);
    rLeg.rotation.x = THREE.MathUtils.damp(rLeg.rotation.x, rLegX, dampK, dt);
    rLeg.rotation.y = THREE.MathUtils.damp(rLeg.rotation.y, rLegY, dampK, dt);
    rLeg.rotation.z = THREE.MathUtils.damp(rLeg.rotation.z, rLegZ, dampK, dt);

    if (heartPoseAccentRef.current) {
      heartPoseAccentRef.current.position.y = 2.08 + Math.sin(t * 4.2) * 0.05;
      const hs = 1 + Math.sin(t * 6.0) * 0.08;
      heartPoseAccentRef.current.scale.setScalar(hs);
    }

    if (juggleBallRef.current) {
      // Bounce mini football synchronously with the kicking right foot!
      const bounce = Math.abs(Math.sin(t * 6.4 - 0.55));
      juggleBallRef.current.position.y = 0.24 + bounce * 0.52;
      juggleBallRef.current.rotation.x = t * 5.2;
      juggleBallRef.current.rotation.z = t * 3.1;
    }

    if (levitateAuraRef.current) {
      levitateAuraRef.current.rotation.z = t * 1.1;
      const pulse = 1 + Math.sin(t * 2.1) * 0.08;
      levitateAuraRef.current.scale.setScalar(pulse);
    }

    if (frontFlapRef.current && backFlapRef.current) {
      const targetFront = isMoving
        ? -0.22 - Math.abs(Math.sin(walkCycleRef.current)) * 0.18
        : config.poseId === 'chill' || config.poseId === 'levitate'
          ? -1.05
          : -0.05 + Math.sin(t * 2.2) * 0.04;
      const targetBack = isMoving
        ? 0.24 + Math.abs(Math.sin(walkCycleRef.current)) * 0.18
        : 0.08 - Math.sin(t * 2.2) * 0.04;
      frontFlapRef.current.rotation.x = THREE.MathUtils.damp(
        frontFlapRef.current.rotation.x,
        targetFront,
        8,
        dt
      );
      backFlapRef.current.rotation.x = THREE.MathUtils.damp(
        backFlapRef.current.rotation.x,
        targetBack,
        8,
        dt
      );
    }
  });

  const resolvedSleeveColor = outfit.isTankTop ? skin.hex : outfit.sleeveColor;

  return (
    <group ref={rootRef} name="ChibiCharacter3D">
      {/* Ground contact shadow disc */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.46, 32]} />
        <meshBasicMaterial color="#181210" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* Active Duo Mode selection ring (auto-hidden during photo capture) */}
      <mesh
        ref={ringRef}
        visible={showSelectionRing}
        position={[0, 0.025, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.5, 0.62, 36]} />
        <meshBasicMaterial color="#FBBF24" transparent opacity={0.85} depthWrite={false} />
      </mesh>

      <group ref={bodyGroupRef} scale={[chubScale, heightScale, chubScale]}>
        {/* ================= LEGS & CHUNKY SHOES ================= */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={side === -1 ? leftLegRef : rightLegRef}
            position={[side * 0.145, 0.42, 0]}
          >
            <mesh position={[0, -0.15, 0]} castShadow receiveShadow>
              <capsuleGeometry args={[0.088, 0.14, 12, 16]} />
              {floralPantsTexture ? (
                <meshStandardMaterial map={floralPantsTexture} roughness={0.72} />
              ) : (
                <meshStandardMaterial color={outfit.pantsColor} roughness={0.72} />
              )}
            </mesh>
            <group position={[0, -0.34, 0.045]}>
              <mesh scale={[1, 0.72, 1.32]} castShadow receiveShadow>
                <sphereGeometry args={[0.105, 18, 16]} />
                <meshStandardMaterial color={outfit.shoeColor} roughness={0.42} />
              </mesh>
              <mesh position={[0, -0.055, 0]} scale={[1.04, 0.35, 1.36]}>
                <cylinderGeometry args={[0.1, 0.105, 0.08, 18]} />
                <meshStandardMaterial color={outfit.shoeSoleColor} roughness={0.62} />
              </mesh>
            </group>
          </group>
        ))}

        {/* ================= TAPERED CHIBI TORSO ================= */}
        <group position={[0, 0.72, 0]}>
          {/* Rounded pelvis cap */}
          <mesh position={[0, -0.25, 0]} scale={[1, 0.58, 0.94]} castShadow>
            <sphereGeometry args={[0.285, 24, 16]} />
            {floralPantsTexture ? (
              <meshStandardMaterial map={floralPantsTexture} roughness={0.74} />
            ) : (
              <meshStandardMaterial color={outfit.pantsColor} roughness={0.74} />
            )}
          </mesh>

          {/* Main torso with 1024x512 CanvasTexture (u=0.5 front, u=0/1 back) */}
          <mesh rotation={[0, Math.PI, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.205, 0.295, 0.56, 36]} />
            <meshStandardMaterial map={outfitTexture} roughness={0.68} metalness={0.04} />
          </mesh>

          {/* Soft shoulder cap */}
          <mesh position={[0, 0.26, 0]} scale={[1.02, 0.55, 0.95]} castShadow>
            <sphereGeometry args={[0.208, 22, 16]} />
            <meshStandardMaterial color={outfit.shirtBaseColor} roughness={0.66} />
          </mesh>

          {/* Neck connector */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.095, 0.11, 0.12, 18]} />
            <meshStandardMaterial color={skin.hex} roughness={0.44} />
          </mesh>

          {/* 3D Traditional Flowing Flaps (Tà áo dài / Cổ trang / Thần Tài) */}
          {outfit.hasAoDaiFlaps && (
            <group position={[0, -0.22, 0]}>
              <mesh
                ref={frontFlapRef}
                position={[0, -0.19, 0.22]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.42, 0.42, 0.036]} />
                <meshStandardMaterial
                  color={outfit.aoDaiFlapColor ?? outfit.shirtBaseColor}
                  roughness={0.64}
                />
              </mesh>
              <mesh
                ref={backFlapRef}
                position={[0, -0.19, -0.22]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.42, 0.42, 0.036]} />
                <meshStandardMaterial
                  color={outfit.aoDaiFlapColor ?? outfit.shirtBaseColor}
                  roughness={0.64}
                />
              </mesh>
            </group>
          )}

          {/* 3D Santa Plush Fur Collar & Lower Hem Trim */}
          {outfit.hasSantaTrim && (
            <group>
              <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.19, 0.055, 12, 24]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.26, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.29, 0.055, 12, 28]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
              </mesh>
            </group>
          )}

          {/* 3D Dinosaur Back Spikes & Cute Tail */}
          {outfit.hasDinoSpikes && (
            <group position={[0, 0, -0.25]}>
              {[0.18, 0.03, -0.12, -0.26].map((sy, idx) => (
                <mesh
                  key={idx}
                  position={[0, sy, -0.05 - idx * 0.015]}
                  rotation={[-Math.PI / 2.2, 0, 0]}
                  castShadow
                >
                  <coneGeometry args={[0.065, 0.14, 4]} />
                  <meshStandardMaterial color="#FACC15" roughness={0.62} />
                </mesh>
              ))}
              {/* Cute Chubby Dino Tail */}
              <mesh position={[0, -0.26, -0.16]} rotation={[-1.15, 0, 0]} castShadow>
                <coneGeometry args={[0.12, 0.36, 12]} />
                <meshStandardMaterial color="#3BB273" roughness={0.72} />
              </mesh>
            </group>
          )}

          {/* 3D Capybara Cozy Round Tail */}
          {outfit.hasCapybaraTail && (
            <mesh position={[0, -0.24, -0.28]} castShadow>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshStandardMaterial color="#8B5E3C" roughness={0.82} />
            </mesh>
          )}

          {/* Optional Vietnamese Scarf (Khăn Quàng Đỏ) */}
          {outfit.hasScarf && scarfTexture && (
            <group position={[0, 0.28, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.175, 0.048, 12, 26]} />
                <meshStandardMaterial map={scarfTexture} roughness={0.78} />
              </mesh>
              <mesh position={[-0.06, -0.12, 0.19]} rotation={[0.12, 0, 0.18]} castShadow>
                <boxGeometry args={[0.075, 0.22, 0.025]} />
                <meshStandardMaterial map={scarfTexture} roughness={0.78} />
              </mesh>
              <mesh position={[0.06, -0.14, 0.19]} rotation={[0.12, 0, -0.18]} castShadow>
                <boxGeometry args={[0.075, 0.24, 0.025]} />
                <meshStandardMaterial map={scarfTexture} roughness={0.78} />
              </mesh>
            </group>
          )}
        </group>

        {/* ================= LEFT ARM (WITH OPTIONAL 3D WIDE CỔ TRANG SLEEVE) ================= */}
        <group ref={leftArmRef} position={[-0.27, 0.94, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.076, 0.16, 12, 16]} />
            <meshStandardMaterial color={resolvedSleeveColor} roughness={0.66} />
          </mesh>
          {outfit.hasWideSleeves && (
            <group position={[0, -0.18, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.088, 0.165, 0.28, 18]} />
                <meshStandardMaterial color={outfit.sleeveColor} roughness={0.64} />
              </mesh>
              {outfit.hasRainbowCuffs &&
                ['#DC2626', '#FACC15', '#22C55E', '#3B82F6', '#FFFFFF'].map((c, idx) => (
                  <mesh key={idx} position={[0, -0.095 - idx * 0.014, 0]}>
                    <cylinderGeometry args={[0.148 + idx * 0.005, 0.153 + idx * 0.005, 0.015, 18]} />
                    <meshStandardMaterial color={c} roughness={0.55} />
                  </mesh>
                ))}
            </group>
          )}
          <mesh position={[0, -0.29, 0]} castShadow>
            <sphereGeometry args={[0.076, 16, 16]} />
            <meshStandardMaterial color={skin.hex} roughness={0.44} />
          </mesh>
        </group>

        {/* ================= RIGHT ARM + WIDE SLEEVE + HANDHELD 3D PROP ================= */}
        <group ref={rightArmRef} position={[0.27, 0.94, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.076, 0.16, 12, 16]} />
            <meshStandardMaterial color={resolvedSleeveColor} roughness={0.66} />
          </mesh>
          {outfit.hasWideSleeves && (
            <group position={[0, -0.18, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.088, 0.165, 0.28, 18]} />
                <meshStandardMaterial color={outfit.sleeveColor} roughness={0.64} />
              </mesh>
              {outfit.hasRainbowCuffs &&
                ['#DC2626', '#FACC15', '#22C55E', '#3B82F6', '#FFFFFF'].map((c, idx) => (
                  <mesh key={idx} position={[0, -0.095 - idx * 0.014, 0]}>
                    <cylinderGeometry args={[0.148 + idx * 0.005, 0.153 + idx * 0.005, 0.015, 18]} />
                    <meshStandardMaterial color={c} roughness={0.55} />
                  </mesh>
                ))}
            </group>
          )}
          <group position={[0, -0.29, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.076, 16, 16]} />
              <meshStandardMaterial color={skin.hex} roughness={0.44} />
            </mesh>
            {/* Cute 3D V-Sign Peace Fingers when poseId === 'peace' */}
            {config.poseId === 'peace' && (
              <group position={[0, -0.06, 0.03]}>
                <mesh position={[-0.028, -0.04, 0]} rotation={[0, 0, -0.28]} castShadow>
                  <capsuleGeometry args={[0.018, 0.07, 6, 10]} />
                  <meshStandardMaterial color={skin.hex} roughness={0.44} />
                </mesh>
                <mesh position={[0.028, -0.04, 0]} rotation={[0, 0, 0.28]} castShadow>
                  <capsuleGeometry args={[0.018, 0.07, 6, 10]} />
                  <meshStandardMaterial color={skin.hex} roughness={0.44} />
                </mesh>
              </group>
            )}
            <ChibiHandAccessory3D
              accessoryId={config.handAccessoryId as HandAccessoryId}
            />
          </group>
        </group>

        {/* ================= BIG CUTE CHIBI HEAD ================= */}
        <group
          ref={headGroupRef}
          position={[0, 1.04, 0]}
          scale={[headCounterScaleXZ, headCounterScaleY, headCounterScaleXZ]}
        >
          <group position={[0, 0.44, 0]}>
            <mesh
              rotation={[0, -Math.PI / 2, 0]}
              scale={[1.05, 0.96, 1.0]}
              castShadow
              receiveShadow
            >
              <sphereGeometry args={[0.47, 36, 32]} />
              <meshStandardMaterial
                map={faceTexture}
                roughness={0.42}
                metalness={0.02}
              />
            </mesh>

            {/* Cute rounded ears */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.48, -0.02, -0.02]}
                scale={[0.68, 0.95, 0.65]}
                castShadow
              >
                <sphereGeometry args={[0.095, 16, 16]} />
                <meshStandardMaterial color={skin.hex} roughness={0.45} />
              </mesh>
            ))}

            {/* 3D Sculpted Hairstyle */}
            <ChibiHair3D
              styleId={config.hairStyleId}
              color={config.hairColor}
            />

            {/* Simultaneous 3D Headwear + Face Glasses */}
            <ChibiHeadAccessory3D
              accessoryId={config.headAccessoryId as HeadAccessoryId}
            />
            <ChibiFaceAccessory3D
              accessoryId={config.faceAccessoryId as FaceAccessoryId}
            />
          </group>
        </group>

        {/* Cute Floating 3D Pink Heart Accent during 'heart' (Bắn tim) pose */}
        {config.poseId === 'heart' && (
          <group ref={heartPoseAccentRef} position={[0, 2.08, 0.08]}>
            <mesh position={[-0.06, 0.04, 0]} castShadow>
              <sphereGeometry args={[0.078, 16, 16]} />
              <meshStandardMaterial
                color="#F43F5E"
                emissive="#FB7185"
                emissiveIntensity={0.45}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0.06, 0.04, 0]} castShadow>
              <sphereGeometry args={[0.078, 16, 16]} />
              <meshStandardMaterial
                color="#F43F5E"
                emissive="#FB7185"
                emissiveIntensity={0.45}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI]} castShadow>
              <coneGeometry args={[0.125, 0.17, 16]} />
              <meshStandardMaterial
                color="#F43F5E"
                emissive="#FB7185"
                emissiveIntensity={0.45}
                roughness={0.28}
              />
            </mesh>
          </group>
        )}

        {/* Mini Bouncing 3D Football during 'juggle-ball' (Tâng bóng) pose */}
        {config.poseId === 'juggle-ball' && (
          <group ref={juggleBallRef} position={[0.18, 0.32, 0.36]}>
            <mesh castShadow>
              <icosahedronGeometry args={[0.135, 1]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.42} />
            </mesh>
            <mesh scale={1.03}>
              <dodecahedronGeometry args={[0.135, 0]} />
              <meshStandardMaterial color="#18181B" wireframe />
            </mesh>
          </group>
        )}

        {/* ================= FLOATING 3D NICKNAME & 5-SEC CHAT BUBBLE ================= */}
        <ChibiOverheadLabel3D
          nickname={nickname}
          chatBubbleText={chatBubbleText}
          isLocalPlayer={isLocalPlayer}
        />
      </group>

      {/* Soft Glowing Zen Aura Ring underneath during 'levitate' (Thiền bay) pose */}
      {config.poseId === 'levitate' && (
        <mesh
          ref={levitateAuraRef}
          position={[0, 0.04, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.38, 0.56, 32]} />
          <meshBasicMaterial
            color="#FDE047"
            transparent
            opacity={0.62}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
