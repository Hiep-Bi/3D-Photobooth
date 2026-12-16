import {
  MutableRefObject,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CheckInSpot,
  MAPS_3D,
  Map3DConfig,
  Map3DId,
  STUDIO_BACKDROPS,
  StudioBackdropId,
  TIME_OF_DAY_PRESETS,
  TimeOfDayId,
} from '../../data/maps3d';
import { CharacterConfig, JoystickVector } from '../../types/photobooth';
import { RemotePlayerState } from '../../hooks/useMultiplayerRoom';
import { ChibiCharacter3D } from './ChibiCharacter3D';
import { CheckInSpots3D } from './CheckInSpots3D';
import { DioramaMapRegistry } from '../maps/DioramaMapRegistry';
import { ScenicAtmosphere3D } from '../maps/ScenicAtmosphere3D';

export interface PhotoboothSceneHandle {
  captureSnapshot: () => string | null;
  resetCamera: () => void;
  moveToSpot: (spot: CheckInSpot, instant?: boolean) => void;
  getCharacter1Transform: () => { x: number; z: number; yaw: number };
}

interface PhotoboothScene3DProps {
  characterConfig: CharacterConfig;
  character2Config: CharacterConfig;
  duoMode: boolean;
  activeFriend: 1 | 2;
  initialChar1Pos: [number, number];
  initialChar1Yaw: number;
  localNickname?: string;
  localChatBubble?: string;
  remotePlayers?: RemotePlayerState[];
  hideStrangers?: boolean;
  mapOnlineCounts: Partial<Record<Map3DId, number>>;
  onEnterPortal: (targetMapId: Map3DId) => void;
  onLocalTransform?: (x: number, z: number, yaw: number) => void;
  mapId: Map3DConfig['id'];
  activeSpotId: string | null;
  onSelectSpot: (spot: CheckInSpot) => void;
  onProximitySpotChange?: (spotId: string | null) => void;
  studioBackdropId: StudioBackdropId;
  timeOfDay: TimeOfDayId;
  joystickRef: MutableRefObject<JoystickVector>;
  keysRef: MutableRefObject<Record<string, boolean>>;
  isJoystickActive: boolean;
  isPoseFrozen: boolean;
  resetSignal: number;
}

function RemotePlayerAvatar({
  player,
  bounds,
  joystickRef,
  keysRef,
  hideRingRef,
  resetSignal,
}: {
  player: RemotePlayerState;
  bounds: Map3DConfig['bounds'];
  joystickRef: MutableRefObject<JoystickVector>;
  keysRef: MutableRefObject<Record<string, boolean>>;
  hideRingRef: MutableRefObject<boolean>;
  resetSignal: number;
}) {
  const posRef = useRef(new THREE.Vector3(player.x, 0, player.z));
  return (
    <ChibiCharacter3D
      config={player.avatar}
      bounds={bounds}
      joystickRef={joystickRef}
      keysRef={keysRef}
      characterPosRef={posRef}
      initialPosition={[player.x, player.z]}
      initialYaw={player.yaw}
      isControllable={false}
      showSelectionRing={false}
      hideRingRef={hideRingRef}
      nickname={
        player.role === 'super_admin' ? `👑 ${player.nickname}` : player.nickname
      }
      chatBubbleText={player.chatText}
      remoteTarget={{ x: player.x, z: player.z, yaw: player.yaw }}
      resetSignal={resetSignal}
    />
  );
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

const _targetVec = new THREE.Vector3();
const _deltaVec = new THREE.Vector3();

function SceneRig({
  mapConfig,
  studioBackdropId,
  timeOfDay,
  activePosRef,
  activeFriend,
  duoMode,
  hideRingRef,
  isJoystickActive,
  isSoftwareGl,
  onRegisterBridge,
}: {
  mapConfig: Map3DConfig;
  studioBackdropId: StudioBackdropId;
  timeOfDay: TimeOfDayId;
  activePosRef: MutableRefObject<THREE.Vector3>;
  activeFriend: 1 | 2;
  duoMode: boolean;
  hideRingRef: MutableRefObject<boolean>;
  isJoystickActive: boolean;
  isSoftwareGl: boolean;
  onRegisterBridge: (bridge: {
    capture: () => string | null;
    resetCamera: () => void;
    glideToSpot: (spot: CheckInSpot, instant?: boolean) => void;
  }) => void;
}) {
  const { gl, scene, camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lastTrackedPos = useRef(new THREE.Vector3(0, 0, 0));
  const customFramedRef = useRef(false);
  const camTransitionRef = useRef({
    active: false,
    camPos: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
  });

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      envTarget.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);

  // Cancel any scripted camera transition the instant the user drags or zooms OrbitControls
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const handleStart = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', handleStart);
    return () => {
      controls.removeEventListener('start', handleStart);
    };
  }, []);

  // Sync tracking reference immediately when switching between Friend 1 and Friend 2
  useEffect(() => {
    lastTrackedPos.current.copy(activePosRef.current);
  }, [activeFriend, duoMode, activePosRef]);

  useEffect(() => {
    onRegisterBridge({
      capture: () => {
        // Hide selection indicator ring, floor check-in markers & overhead sprites cleanly before capture
        hideRingRef.current = true;
        const hiddenForShot: THREE.Object3D[] = [];
        scene.traverse((obj) => {
          if (obj.userData?.hideOnCapture && obj.visible) {
            obj.visible = false;
            hiddenForShot.push(obj);
          } else if (
            obj.type === 'Mesh' &&
            (obj as THREE.Mesh).geometry.type === 'RingGeometry'
          ) {
            const mat = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial;
            if (mat && mat.color && mat.color.getHex() === 0xfbbf24 && obj.visible) {
              obj.visible = false;
              hiddenForShot.push(obj);
            }
          }
        });
        gl.render(scene, camera);
        const dataUrl = gl.domElement.toDataURL('image/png', 1.0);
        hiddenForShot.forEach((obj) => {
          obj.visible = true;
        });
        hideRingRef.current = false;
        return dataUrl;
      },
      resetCamera: () => {
        camTransitionRef.current.active = false;
        customFramedRef.current = false;
        const cx = activePosRef.current.x;
        const cz = activePosRef.current.z;
        const dist = duoMode ? 5.1 : 4.35;
        camera.position.set(cx, 2.1, cz + dist);
        if (controlsRef.current) {
          controlsRef.current.target.set(cx, 1.08, cz);
          controlsRef.current.update();
        }
        lastTrackedPos.current.set(cx, 0, cz);
      },
      glideToSpot: (spot: CheckInSpot, instant = false) => {
        const px = THREE.MathUtils.clamp(
          spot.playerPos[0],
          mapConfig.bounds.minX,
          mapConfig.bounds.maxX
        );
        const pz = THREE.MathUtils.clamp(
          spot.playerPos[2],
          mapConfig.bounds.minZ,
          mapConfig.bounds.maxZ
        );
        lastTrackedPos.current.set(px, 0, pz);
        customFramedRef.current = true;

        if (instant || isSoftwareGl) {
          camTransitionRef.current.active = false;
          camera.position.set(spot.cameraPos[0], spot.cameraPos[1], spot.cameraPos[2]);
          if (controlsRef.current) {
            controlsRef.current.target.set(spot.lookAt[0], spot.lookAt[1], spot.lookAt[2]);
            controlsRef.current.update();
          }
          return;
        }

        camTransitionRef.current.camPos.set(
          spot.cameraPos[0],
          spot.cameraPos[1],
          spot.cameraPos[2]
        );
        camTransitionRef.current.lookAt.set(
          spot.lookAt[0],
          spot.lookAt[1],
          spot.lookAt[2]
        );
        camTransitionRef.current.active = true;
      },
    });
  }, [
    gl,
    scene,
    camera,
    activePosRef,
    duoMode,
    hideRingRef,
    mapConfig.bounds,
    isSoftwareGl,
    onRegisterBridge,
  ]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const dt = Math.min(rawDelta, 0.05);
    const charPos = activePosRef.current;

    if (camTransitionRef.current.active) {
      lastTrackedPos.current.copy(charPos);
      const camAlpha = 1 - Math.exp(-5.8 * dt);
      const lookAlpha = 1 - Math.exp(-6.2 * dt);

      camera.position.lerp(camTransitionRef.current.camPos, camAlpha);
      controls.target.lerp(camTransitionRef.current.lookAt, lookAlpha);
      controls.update();

      const camDistSq = camera.position.distanceToSquared(
        camTransitionRef.current.camPos
      );
      const lookDistSq = controls.target.distanceToSquared(
        camTransitionRef.current.lookAt
      );
      if (camDistSq < 0.0005 && lookDistSq < 0.0005) {
        camera.position.copy(camTransitionRef.current.camPos);
        controls.target.copy(camTransitionRef.current.lookAt);
        controls.update();
        camTransitionRef.current.active = false;
      }
      return;
    }

    _deltaVec.subVectors(charPos, lastTrackedPos.current);
    if (_deltaVec.lengthSq() > 0.000001) {
      // User walked: exit custom spot framing so camera follows naturally again
      customFramedRef.current = false;
      camera.position.add(_deltaVec);
      controls.target.add(_deltaVec);
      lastTrackedPos.current.copy(charPos);
    }

    if (!customFramedRef.current) {
      _targetVec.set(charPos.x, 1.08, charPos.z);
      controls.target.lerp(_targetVec, 1 - Math.exp(-8 * dt));
    }
    controls.update();
  });

  const activeStudioBackdrop = useMemo(
    () =>
      STUDIO_BACKDROPS.find((b) => b.id === studioBackdropId) ??
      STUDIO_BACKDROPS[0],
    [studioBackdropId]
  );

  const isStudio = mapConfig.id === 'studio';
  const todPreset = TIME_OF_DAY_PRESETS[timeOfDay];

  const skyHex = isStudio ? activeStudioBackdrop.skyColor : todPreset.skyHorizon;
  const fogHex = isStudio ? activeStudioBackdrop.fogColor : todPreset.fogColor;
  const hemiSky = isStudio ? mapConfig.hemiSkyColor : todPreset.hemiSkyColor;
  const hemiGround = isStudio ? mapConfig.hemiGroundColor : todPreset.hemiGroundColor;
  const hemiIntensity = isStudio ? 0.95 : todPreset.hemiIntensity;
  const keyColor = isStudio ? mapConfig.sunColor : todPreset.sunColor;
  const keyPosition = isStudio ? mapConfig.sunPosition : todPreset.sunPosition;
  const keyIntensity = isStudio
    ? activeStudioBackdrop.keyIntensity
    : todPreset.sunIntensity;
  const rimColor = isStudio ? activeStudioBackdrop.rimLightColor : todPreset.rimColor;
  const rimIntensity = isStudio ? 0.68 : todPreset.rimIntensity;

  return (
    <>
      <color attach="background" args={[skyHex]} />
      <fog attach="fog" args={[fogHex, mapConfig.fogNear, mapConfig.fogFar]} />

      <ScenicAtmosphere3D timeOfDay={timeOfDay} enabled={!isStudio} />

      <hemisphereLight args={[hemiSky, hemiGround, hemiIntensity]} />
      <directionalLight
        position={keyPosition}
        intensity={keyIntensity}
        color={keyColor}
        castShadow={!isSoftwareGl}
        shadow-mapSize={
          typeof window !== 'undefined' && window.innerWidth < 768
            ? [512, 512]
            : [1024, 1024]
        }
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight
        position={[-6, 6, -7]}
        intensity={rimIntensity}
        color={rimColor}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enabled={!isJoystickActive}
        enablePan={false}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.08}
        minDistance={1.8}
        maxDistance={11.5}
        minPolarAngle={Math.PI * 0.14}
        maxPolarAngle={Math.PI * 0.62}
        target={[0, 1.08, 0]}
      />
    </>
  );
}

export const PhotoboothScene3D = forwardRef<
  PhotoboothSceneHandle,
  PhotoboothScene3DProps
>(function PhotoboothScene3D(
  {
    characterConfig,
    character2Config,
    duoMode,
    activeFriend,
    initialChar1Pos,
    initialChar1Yaw,
    localNickname,
    localChatBubble,
    remotePlayers = [],
    hideStrangers = false,
    mapOnlineCounts,
    onEnterPortal,
    onLocalTransform,
    mapId,
    activeSpotId,
    onSelectSpot,
    onProximitySpotChange,
    studioBackdropId,
    timeOfDay,
    joystickRef,
    keysRef,
    isJoystickActive,
    isPoseFrozen,
    resetSignal,
  },
  ref
) {
  const [contextLost, setContextLost] = useState(false);
  const char1PosRef = useRef(new THREE.Vector3(initialChar1Pos[0], 0, initialChar1Pos[1]));
  const char1YawRef = useRef(initialChar1Yaw);
  const char2PosRef = useRef(new THREE.Vector3(initialChar1Pos[0] + 1.15, 0, initialChar1Pos[1]));
  const char1TeleportRef = useRef<{ x: number; z: number; yaw: number; seq: number } | null>(
    null
  );
  const char2TeleportRef = useRef<{ x: number; z: number; yaw: number; seq: number } | null>(
    null
  );
  const teleportSeqRef = useRef(0);
  const hideRingRef = useRef(false);

  const bridgeRef = useRef<{
    capture: () => string | null;
    resetCamera: () => void;
    glideToSpot: (spot: CheckInSpot, instant?: boolean) => void;
  } | null>(null);

  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const mapConfig = useMemo(
    () => MAPS_3D.find((m) => m.id === mapId) ?? MAPS_3D[0],
    [mapId]
  );

  // Place Character 2 naturally beside Character 1 whenever Duo Mode turns on
  const char2SpawnPos = useMemo<[number, number]>(() => {
    const baseX = char1PosRef.current.x;
    const baseZ = char1PosRef.current.z;
    const candidateRight = baseX + 1.15;
    const spawnX =
      candidateRight <= mapConfig.bounds.maxX
        ? candidateRight
        : Math.max(mapConfig.bounds.minX, baseX - 1.15);
    return [spawnX, THREE.MathUtils.clamp(baseZ, mapConfig.bounds.minZ, mapConfig.bounds.maxZ)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duoMode, mapId, resetSignal]);

  const activePosRef = duoMode && activeFriend === 2 ? char2PosRef : char1PosRef;

  useImperativeHandle(
    ref,
    () => ({
      captureSnapshot: () => bridgeRef.current?.capture() ?? null,
      resetCamera: () => bridgeRef.current?.resetCamera(),
      moveToSpot: (spot: CheckInSpot, instant = false) => {
        const px = THREE.MathUtils.clamp(
          spot.playerPos[0],
          mapConfig.bounds.minX,
          mapConfig.bounds.maxX
        );
        const pz = THREE.MathUtils.clamp(
          spot.playerPos[2],
          mapConfig.bounds.minZ,
          mapConfig.bounds.maxZ
        );
        const faceYaw = Math.atan2(spot.cameraPos[0] - px, spot.cameraPos[2] - pz);
        teleportSeqRef.current += 1;
        const payload = { x: px, z: pz, yaw: faceYaw, seq: teleportSeqRef.current };

        if (duoMode && activeFriend === 2) {
          char2TeleportRef.current = payload;
          char2PosRef.current.set(px, 0, pz);
        } else {
          char1TeleportRef.current = payload;
          char1PosRef.current.set(px, 0, pz);
          char1YawRef.current = faceYaw;
        }

        bridgeRef.current?.glideToSpot(spot, instant);
      },
      getCharacter1Transform: () => ({
        x: Number(char1PosRef.current.x.toFixed(2)),
        z: Number(char1PosRef.current.z.toFixed(2)),
        yaw: Number(char1YawRef.current.toFixed(2)),
      }),
    }),
    [duoMode, activeFriend, mapConfig.bounds]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const firstSpot = mapConfig.spots[0];
      if (firstSpot) {
        bridgeRef.current?.glideToSpot(firstSpot, true);
      } else {
        bridgeRef.current?.resetCamera();
      }
    }, 45);
    return () => window.clearTimeout(timer);
  }, [mapId, mapConfig.spots, resetSignal]);

  if (contextLost) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-stone-950 text-stone-200 p-6 text-center">
        <p className="font-display text-lg font-bold mb-2">
          Đang khôi phục khung hình 3D...
        </p>
        <p className="text-sm text-stone-400 mb-4 max-w-xs">
          Trình duyệt vừa tạm giải phóng WebGL. Nhấn nút bên dưới để tải lại không gian 3D.
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold"
        >
          Khôi phục 3D
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full touch-none select-none">
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0, 2.1, 4.5], fov: 42, near: 0.1, far: 120 }}
        gl={{
          preserveDrawingBuffer: true,
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const dom = gl.domElement;
          dom.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              setContextLost(true);
            },
            false
          );
          dom.addEventListener(
            'webglcontextrestored',
            () => {
              setContextLost(false);
            },
            false
          );
        }}
      >
        <SceneRig
          mapConfig={mapConfig}
          studioBackdropId={studioBackdropId}
          timeOfDay={timeOfDay}
          activePosRef={activePosRef}
          activeFriend={activeFriend}
          duoMode={duoMode}
          hideRingRef={hideRingRef}
          isJoystickActive={isJoystickActive}
          isSoftwareGl={isSoftwareGl}
          onRegisterBridge={(bridge) => {
            bridgeRef.current = bridge;
          }}
        />

        <DioramaMapRegistry
          mapId={mapConfig.id}
          studioBackdropId={studioBackdropId}
          timeOfDay={timeOfDay}
          characterPosRef={activePosRef}
          mapOnlineCounts={mapOnlineCounts}
          onEnterPortal={onEnterPortal}
        />

        {/* Glowing Floor Check-in Spot Rings (auto-hidden on photo capture) */}
        <CheckInSpots3D
          spots={mapConfig.spots}
          activeSpotId={activeSpotId}
          accentColor={mapConfig.accentColor}
          activePosRef={activePosRef}
          onSelectSpot={onSelectSpot}
          onProximitySpotChange={onProximitySpotChange}
        />

        {/* Character 1 (Host / Main Local Player Avatar) */}
        <ChibiCharacter3D
          config={characterConfig}
          bounds={mapConfig.bounds}
          joystickRef={joystickRef}
          keysRef={keysRef}
          characterPosRef={char1PosRef}
          yawRef={char1YawRef}
          initialPosition={initialChar1Pos}
          initialYaw={initialChar1Yaw}
          isControllable={!duoMode || activeFriend === 1}
          showSelectionRing={duoMode && activeFriend === 1}
          hideRingRef={hideRingRef}
          nickname={localNickname}
          chatBubbleText={localChatBubble}
          isLocalPlayer
          isPoseFrozen={isPoseFrozen}
          teleportRef={char1TeleportRef}
          onTransformReport={onLocalTransform}
          resetSignal={resetSignal}
        />

        {/* Character 2 (Offline Duo Mode Friend) */}
        {duoMode && (
          <ChibiCharacter3D
            config={character2Config}
            bounds={mapConfig.bounds}
            joystickRef={joystickRef}
            keysRef={keysRef}
            characterPosRef={char2PosRef}
            initialPosition={char2SpawnPos}
            initialYaw={0}
            isControllable={activeFriend === 2}
            showSelectionRing={activeFriend === 2}
            hideRingRef={hideRingRef}
            isPoseFrozen={isPoseFrozen}
            teleportRef={char2TeleportRef}
            nickname="Bạn 2"
            resetSignal={resetSignal}
          />
        )}

        {/* Public MMO Channel Players (up to 20 simultaneous) / Private Room Friends / Crowd Bots */}
        {!hideStrangers &&
          remotePlayers.map((rp) => (
            <RemotePlayerAvatar
              key={rp.peerId}
              player={rp}
              bounds={mapConfig.bounds}
              joystickRef={joystickRef}
              keysRef={keysRef}
              hideRingRef={hideRingRef}
              resetSignal={resetSignal}
            />
          ))}
      </Canvas>
    </div>
  );
});
