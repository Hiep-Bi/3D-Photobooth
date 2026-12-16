import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Crown,
  Eye,
  EyeOff,
  Globe,
  Link2,
  MapPin,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  Timer,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CaptureLayoutId,
  CharacterConfig,
  EXPRESSIONS,
  FACE_DETAILS,
  FaceDetailId,
  HAIR_COLORS,
  HAIR_STYLES,
  JoystickVector,
  POSES,
  SKIN_TONES,
} from './types/photobooth';
import {
  CheckInSpot,
  MAPS_3D,
  Map3DId,
  STUDIO_BACKDROPS,
  StudioBackdropId,
  TimeOfDayId,
} from './data/maps3d';
import { OUTFITS_3D } from './data/outfits3d';
import {
  FACE_ACCESSORIES_3D,
  HAND_ACCESSORIES_3D,
  HEAD_ACCESSORIES_3D,
} from './data/accessories3d';
import {
  CAPTURE_LAYOUTS,
  CaptionFontId,
  FrameId,
  PHOTO_FRAMES,
  PhotoFilterId,
  composePhotoboothImage,
} from './data/frames';
import {
  buildInviteUrl,
  decodeInvitePayload,
} from './utils/inviteCodec';
import {
  fetchSupabaseProfile,
  resolveUserRole,
  supabase,
} from './lib/supabaseClient';
import {
  GroupCountdownSignal,
  MAX_ROOM_PLAYERS,
  sanitizeRoomCode,
  useMultiplayerRoom,
} from './hooks/useMultiplayerRoom';
import {
  PhotoboothScene3D,
  PhotoboothSceneHandle,
} from './components/three/PhotoboothScene3D';
import { VirtualJoystick } from './components/ui/VirtualJoystick';
import { BottomDock, DockTabId } from './components/ui/BottomDock';
import { PhotoPreviewModal } from './components/ui/PhotoPreviewModal';
import { AuthProfileModal, AuthSessionInfo } from './components/ui/AuthProfileModal';
import { OnlineRoomModal } from './components/ui/OnlineRoomModal';
import { QuickChatBar } from './components/ui/QuickChatBar';
import { LiveStripPreview } from './components/ui/LiveStripPreview';
import { MapPickerModal } from './components/ui/MapPickerModal';

const STORAGE_KEY = 'vietbooth3d_state_v2';

function playCountdownBeep(isFinal = false) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isFinal ? 1046 : 660, ctx.currentTime);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    osc.onended = () => ctx.close();
  } catch {
    // ignore muted audio
  }
}

const DEFAULT_CHARACTER_1: CharacterConfig = {
  skinToneId: 'fair',
  bodyHeight: 1.0,
  bodyChubbiness: 1.0,
  hairStyleId: 'bob',
  hairColor: '#232026',
  expressionId: 'happy',
  faceDetails: ['round-blush'],
  outfitId: 'ao-dai-tet',
  headAccessoryId: 'non-la',
  faceAccessoryId: 'none',
  handAccessoryId: 'ca-phe-sua',
  poseId: 'bounce',
};

const DEFAULT_CHARACTER_2: CharacterConfig = {
  skinToneId: 'natural',
  bodyHeight: 1.04,
  bodyChubbiness: 0.98,
  hairStyleId: 'mullet',
  hairColor: 'ombre:#2E1F47:#F472B6',
  expressionId: 'wink',
  faceDetails: ['round-blush', 'nose-bandage'],
  outfitId: 'santa',
  headAccessoryId: 'santa-hat',
  faceAccessoryId: 'round-glasses',
  handAccessoryId: 'boba-tea',
  poseId: 'peace',
};

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sanitizeCharacter(
  raw: Partial<CharacterConfig> | undefined,
  fallback: CharacterConfig
): CharacterConfig {
  const merged = { ...fallback, ...(raw ?? {}) };
  if (!SKIN_TONES.some((s) => s.id === merged.skinToneId)) {
    merged.skinToneId = fallback.skinToneId;
  }
  merged.bodyHeight =
    typeof merged.bodyHeight === 'number' && Number.isFinite(merged.bodyHeight)
      ? Math.max(0.82, Math.min(1.18, merged.bodyHeight))
      : fallback.bodyHeight;
  merged.bodyChubbiness =
    typeof merged.bodyChubbiness === 'number' && Number.isFinite(merged.bodyChubbiness)
      ? Math.max(0.82, Math.min(1.22, merged.bodyChubbiness))
      : fallback.bodyChubbiness;
  if (!HAIR_STYLES.some((h) => h.id === merged.hairStyleId)) {
    merged.hairStyleId = fallback.hairStyleId;
  }
  if (!EXPRESSIONS.some((e) => e.id === merged.expressionId)) {
    merged.expressionId = fallback.expressionId;
  }
  if (!POSES.some((p) => p.id === merged.poseId)) {
    merged.poseId = fallback.poseId;
  }
  const validDetailSet = new Set(FACE_DETAILS.map((d) => d.id));
  merged.faceDetails = Array.isArray(merged.faceDetails)
    ? merged.faceDetails.filter((d): d is FaceDetailId => validDetailSet.has(d))
    : [...fallback.faceDetails];
  if (!OUTFITS_3D.some((o) => o.id === merged.outfitId)) {
    merged.outfitId = fallback.outfitId;
  }
  if (!HEAD_ACCESSORIES_3D.some((h) => h.id === merged.headAccessoryId)) {
    merged.headAccessoryId = fallback.headAccessoryId;
  }
  if (!FACE_ACCESSORIES_3D.some((f) => f.id === merged.faceAccessoryId)) {
    merged.faceAccessoryId = fallback.faceAccessoryId;
  }
  if (!HAND_ACCESSORIES_3D.some((h) => h.id === merged.handAccessoryId)) {
    merged.handAccessoryId = fallback.handAccessoryId;
  }
  return merged;
}

function playShutterClick() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.065);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.075);
    osc.onended = () => ctx.close();
  } catch {
    // Ignore audio errors on muted browsers
  }
}

function readInitialInvite() {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('invite');
    if (!token) return null;
    return decodeInvitePayload(token);
  } catch {
    return null;
  }
}

export default function App() {
  const initialInvite = useMemo(() => readInitialInvite(), []);

  const sceneRef = useRef<PhotoboothSceneHandle>(null);
  const joystickRef = useRef<JoystickVector>({ x: 0, y: 0, active: false });
  const keysRef = useRef<Record<string, boolean>>({});

  // Character 1 & Character 2 (Duo Mode)
  const [character1, setCharacter1] = useState<CharacterConfig>(() => {
    if (initialInvite) {
      return sanitizeCharacter(initialInvite.c1, DEFAULT_CHARACTER_1);
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.character1) {
          return sanitizeCharacter(parsed.character1, DEFAULT_CHARACTER_1);
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_CHARACTER_1;
  });

  const [character2, setCharacter2] = useState<CharacterConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.character2) {
          return sanitizeCharacter(parsed.character2, DEFAULT_CHARACTER_2);
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_CHARACTER_2;
  });

  const [duoMode, setDuoMode] = useState<boolean>(() => Boolean(initialInvite));
  const [activeFriend, setActiveFriend] = useState<1 | 2>(() =>
    initialInvite ? 2 : 1
  );
  const [mapId, setMapId] = useState<Map3DId>(() => {
    try {
      const urlMap = new URLSearchParams(window.location.search).get('map');
      if (urlMap && MAPS_3D.some((m) => m.id === urlMap)) {
        return urlMap as Map3DId;
      }
    } catch {
      // ignore
    }
    if (initialInvite) return initialInvite.mapId;
    return 'lobby';
  });

  const [initialChar1Pos, setInitialChar1Pos] = useState<[number, number]>(() => {
    if (initialInvite) return [initialInvite.p1.x, initialInvite.p1.z];
    const m = MAPS_3D.find((item) => item.id === mapId) ?? MAPS_3D[0];
    const first = m.spots[0];
    return first ? [first.playerPos[0], first.playerPos[2]] : [0, 0];
  });
  const [initialChar1Yaw, setInitialChar1Yaw] = useState<number>(() => {
    if (initialInvite) return initialInvite.p1.yaw;
    const m = MAPS_3D.find((item) => item.id === mapId) ?? MAPS_3D[0];
    const first = m.spots[0];
    if (!first) return 0;
    return Math.atan2(
      first.cameraPos[0] - first.playerPos[0],
      first.cameraPos[2] - first.playerPos[2]
    );
  });
  const [activeSpotId, setActiveSpotId] = useState<string | null>(() => {
    const m = MAPS_3D.find((item) => item.id === mapId) ?? MAPS_3D[0];
    return m.spots[0]?.id ?? null;
  });
  const [inviteBannerVisible, setInviteBannerVisible] = useState<boolean>(() =>
    Boolean(initialInvite)
  );
  const [linkCopied, setLinkCopied] = useState(false);

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayId>(() => {
    const found = MAPS_3D.find((m) => m.id === mapId);
    return found?.defaultTimeOfDay ?? 'sunset';
  });
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);

  // Account, Nickname & Online Multiplayer UI State
  const localPeerId = useMemo(() => {
    try {
      const existing = sessionStorage.getItem('vietbooth3d_peer_id');
      if (existing) return existing;
      const created = `p_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem('vietbooth3d_peer_id', created);
      return created;
    } catch {
      return `p_${Math.random().toString(36).slice(2, 10)}`;
    }
  }, []);

  const [nickname, setNickname] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.nickname === 'string' && parsed.nickname.trim()) {
          return parsed.nickname.trim().slice(0, 20);
        }
      }
    } catch {
      // ignore
    }
    return 'Khách Sài Gòn';
  });

  const [authSession, setAuthSession] = useState<AuthSessionInfo>({
    userId: null,
    email: null,
    isGuest: true,
    role: 'player',
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOnlineModalOpen, setIsOnlineModalOpen] = useState(false);

  // Synchronized 3-2-1 Group Photo Countdown State
  const [groupCountdown, setGroupCountdown] = useState<{
    value: number;
    senderName: string;
  } | null>(null);
  const countdownTimerRef = useRef<number[]>([]);
  const capturePressRef = useRef<() => void>(() => {});

  const [studioBackdropId, setStudioBackdropId] = useState<StudioBackdropId>(
    () => initialInvite?.studioBg ?? 'pastel-pink'
  );
  const [layoutId, setLayoutId] = useState<CaptureLayoutId>(
    () => initialInvite?.layoutId ?? '1x4'
  );
  const [frameId, setFrameId] = useState<FrameId>(() => {
    if (initialInvite && PHOTO_FRAMES.some((f) => f.id === initialInvite.frameId)) {
      return initialInvite.frameId;
    }
    return 'pastel-pink';
  });
  const [customFrameColor, setCustomFrameColor] = useState<string | null>(null);

  const [filterId, setFilterId] = useState<PhotoFilterId>('original');
  const [caption, setCaption] = useState('PhotoXinhh · Việt Nam 2026');
  const [captionFontId, setCaptionFontId] = useState<CaptionFontId>('be-vietnam');
  const [captionColor, setCaptionColor] = useState<string>('auto');
  const [showFilmDateStamp, setShowFilmDateStamp] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DockTabId>('outfit');
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const [isPoseFrozen, setIsPoseFrozen] = useState(false);
  const [hideStrangers, setHideStrangers] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  // Multi-shot slot array (null = empty slot, string = captured PNG data URL)
  const [slotShots, setSlotShots] = useState<(string | null)[]>([]);
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const [lastCapturedShots, setLastCapturedShots] = useState<string[]>([]);
  const [flashVisible, setFlashVisible] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const activeMap = useMemo(
    () => MAPS_3D.find((m) => m.id === mapId) ?? MAPS_3D[0],
    [mapId]
  );

  const activeLayout = useMemo(
    () => CAPTURE_LAYOUTS.find((l) => l.id === layoutId) ?? CAPTURE_LAYOUTS[0],
    [layoutId]
  );

  const isMultiShot = activeLayout.shotCount > 1;

  // Run synchronized 3 -> 2 -> 1 -> Capture sequence across the room
  const startGroupCountdownSequence = useCallback((signal: GroupCountdownSignal) => {
    countdownTimerRef.current.forEach((id) => window.clearTimeout(id));
    countdownTimerRef.current = [];

    setGroupCountdown({ value: 3, senderName: signal.senderName });
    playCountdownBeep(false);

    const t2 = window.setTimeout(() => {
      setGroupCountdown({ value: 2, senderName: signal.senderName });
      playCountdownBeep(false);
    }, 950);

    const t1 = window.setTimeout(() => {
      setGroupCountdown({ value: 1, senderName: signal.senderName });
      playCountdownBeep(true);
    }, 1900);

    const tSnap = window.setTimeout(() => {
      setGroupCountdown(null);
      capturePressRef.current();
    }, 2850);

    countdownTimerRef.current = [t2, t1, tSnap];
  }, []);

  useEffect(() => {
    return () => {
      countdownTimerRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleRemoteMapChange = useCallback(
    (nextMapId: Map3DId, nextStudioBg?: StudioBackdropId) => {
      setMapId(nextMapId);
      const found = MAPS_3D.find((m) => m.id === nextMapId);
      if (found) setTimeOfDay(found.defaultTimeOfDay);
      if (nextStudioBg) setStudioBackdropId(nextStudioBg);
      const firstSpot = found?.spots[0];
      if (firstSpot) {
        setInitialChar1Pos([firstSpot.playerPos[0], firstSpot.playerPos[2]]);
        setInitialChar1Yaw(
          Math.atan2(
            firstSpot.cameraPos[0] - firstSpot.playerPos[0],
            firstSpot.cameraPos[2] - firstSpot.playerPos[2]
          )
        );
        setActiveSpotId(firstSpot.id);
      } else {
        setInitialChar1Pos([0, 0]);
        setInitialChar1Yaw(0);
        setActiveSpotId(null);
      }
      setResetSignal((n) => n + 1);
    },
    []
  );

  const multiplayer = useMultiplayerRoom({
    localPeerId,
    nickname,
    localRole: authSession.role,
    localAvatar: character1,
    mapId,
    studioBackdropId,
    duoMode,
    onRemoteMapChange: handleRemoteMapChange,
    onGroupCountdownReceived: startGroupCountdownSequence,
  });

  // Restore Supabase Auth session & cloud profile on mount if configured
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!active || !user) return;
      setAuthSession({
        userId: user.id,
        email: user.email ?? null,
        isGuest: false,
        role: resolveUserRole(user.email),
      });
      const profile = await fetchSupabaseProfile(user.id);
      if (!active || !profile) return;
      if (profile.nickname) setNickname(profile.nickname);
      if (profile.avatar_config) {
        setCharacter1(sanitizeCharacter(profile.avatar_config, DEFAULT_CHARACTER_1));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Auto-join online room if URL contains ?room=XXXXXX
  const initialRoomJoinDone = useRef(false);
  useEffect(() => {
    if (initialRoomJoinDone.current) return;
    initialRoomJoinDone.current = true;
    try {
      const urlRoom = new URLSearchParams(window.location.search).get('room');
      if (urlRoom) {
        const clean = sanitizeRoomCode(urlRoom);
        if (clean.length >= 4) {
          setDuoMode(false);
          multiplayer.joinRoom(clean, { isHost: false });
        }
      }
    } catch {
      // ignore
    }
  }, [multiplayer]);

  // Keep slot array synchronized with chosen layout (4 slots or 6 slots)
  useEffect(() => {
    if (activeLayout.shotCount > 1) {
      setSlotShots(Array.from({ length: activeLayout.shotCount }, () => null));
      setActiveSlotIdx(0);
    } else {
      setSlotShots([]);
      setActiveSlotIdx(0);
    }
  }, [activeLayout.shotCount]);

  // Persist user avatars & nickname locally
  const persistLocalState = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ character1, character2, mapId, nickname })
      );
    } catch {
      // ignore quota errors
    }
  }, [character1, character2, mapId, nickname]);

  useEffect(() => {
    persistLocalState();
  }, [persistLocalState]);

  // WASD / Arrow keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(e.code)
      ) {
        keysRef.current[e.code] = true;
      }
      if (e.code === 'KeyH') {
        setZenMode((prev) => !prev);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const handleBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  const currentCharacter = duoMode && activeFriend === 2 ? character2 : character1;

  const updateCurrentCharacter = useCallback(
    (patch: Partial<CharacterConfig>) => {
      if (duoMode && activeFriend === 2) {
        setCharacter2((prev) => ({ ...prev, ...patch }));
      } else {
        setCharacter1((prev) => ({ ...prev, ...patch }));
      }
    },
    [duoMode, activeFriend]
  );

  const handleRandomizeMix = useCallback(() => {
    const heads = HEAD_ACCESSORIES_3D.filter((h) => h.id !== 'none');
    const faces = FACE_ACCESSORIES_3D.filter((f) => f.id !== 'none');
    const hands = HAND_ACCESSORIES_3D.filter((h) => h.id !== 'none');

    const randomDetails: FaceDetailId[] = [];
    if (Math.random() < 0.75) randomDetails.push('round-blush');
    if (Math.random() < 0.35) randomDetails.push('freckles');
    if (Math.random() < 0.25) randomDetails.push('nose-bandage');
    if (Math.random() < 0.15) randomDetails.push('mustache-beard');

    setIsPoseFrozen(false);
    updateCurrentCharacter({
      hairStyleId: pickRandom(HAIR_STYLES).id,
      hairColor: pickRandom(HAIR_COLORS).hex,
      expressionId: pickRandom(EXPRESSIONS).id,
      faceDetails: randomDetails,
      outfitId: pickRandom(OUTFITS_3D).id,
      headAccessoryId: Math.random() < 0.85 ? pickRandom(heads).id : 'none',
      faceAccessoryId: Math.random() < 0.65 ? pickRandom(faces).id : 'none',
      handAccessoryId: Math.random() < 0.85 ? pickRandom(hands).id : 'none',
      poseId: pickRandom(POSES).id,
    });
  }, [updateCurrentCharacter]);

  const exportFinalImage = useCallback(
    async (shots: string[], overrideFilterId?: PhotoFilterId) => {
      setLastCapturedShots(shots);
      setIsComposing(true);
      try {
        const resultUrl = await composePhotoboothImage({
          shots,
          layoutId,
          frameId,
          customFrameColor,
          filterId: overrideFilterId ?? filterId,
          caption,
          captionFontId,
          captionColor,
          showFilmDateStamp,
          locationName: activeMap.name,
          coordinates: activeMap.coordinates,
        });
        setPreviewUrl(resultUrl);
      } finally {
        setIsComposing(false);
      }
    },
    [
      layoutId,
      frameId,
      customFrameColor,
      filterId,
      caption,
      captionFontId,
      captionColor,
      showFilmDateStamp,
      activeMap,
    ]
  );

  const handlePreviewFilterChange = useCallback(
    (nextFilter: PhotoFilterId) => {
      setFilterId(nextFilter);
      if (lastCapturedShots.length > 0) {
        void exportFinalImage(lastCapturedShots, nextFilter);
      }
    },
    [lastCapturedShots, exportFinalImage]
  );

  const filledCount = slotShots.filter(Boolean).length;
  const allSlotsFilled =
    isMultiShot &&
    slotShots.length === activeLayout.shotCount &&
    filledCount === activeLayout.shotCount;
  const isRetakingFilledSlot =
    isMultiShot && slotShots[activeSlotIdx] !== null && slotShots[activeSlotIdx] !== undefined;

  const triggerFlash = useCallback(() => {
    playShutterClick();
    setFlashVisible(true);
    window.setTimeout(() => setFlashVisible(false), 160);
  }, []);

  const handleCapturePress = useCallback(() => {
    if (isComposing) return;

    // Single-shot Story 9:16
    if (!isMultiShot) {
      const dataUrl = sceneRef.current?.captureSnapshot();
      if (!dataUrl) return;
      triggerFlash();
      setSlotShots([dataUrl]);
      void exportFinalImage([dataUrl]);
      return;
    }

    // Multi-shot: if all slots filled AND user didn't select a specific slot to retake -> Export!
    if (allSlotsFilled && activeSlotIdx >= activeLayout.shotCount) {
      const validShots = slotShots.filter((s): s is string => Boolean(s));
      void exportFinalImage(validShots);
      return;
    }

    // Snap current active slot (either next empty slot or specifically selected slot to retake)
    const targetIdx =
      activeSlotIdx < activeLayout.shotCount
        ? activeSlotIdx
        : slotShots.findIndex((s) => s === null);

    if (targetIdx < 0) return;

    const dataUrl = sceneRef.current?.captureSnapshot();
    if (!dataUrl) return;
    triggerFlash();

    setSlotShots((prev) => {
      const next = [...prev];
      next[targetIdx] = dataUrl;

      // Advance pointer to the next empty slot, or past end when all slots are filled (ready to export or click any slot to retake!)
      const nextEmpty = next.findIndex((s) => s === null);
      if (nextEmpty !== -1) {
        setActiveSlotIdx(nextEmpty);
      } else {
        setActiveSlotIdx(activeLayout.shotCount);
      }
      return next;
    });
  }, [
    isComposing,
    isMultiShot,
    allSlotsFilled,
    activeSlotIdx,
    activeLayout.shotCount,
    slotShots,
    triggerFlash,
    exportFinalImage,
  ]);

  useEffect(() => {
    capturePressRef.current = handleCapturePress;
  }, [handleCapturePress]);

  const handleExportMultiShot = useCallback(() => {
    if (!allSlotsFilled || isComposing) return;
    const validShots = slotShots.filter((s): s is string => Boolean(s));
    void exportFinalImage(validShots);
  }, [allSlotsFilled, isComposing, slotShots, exportFinalImage]);

  const handleClearSlots = useCallback(() => {
    setSlotShots(Array.from({ length: activeLayout.shotCount }, () => null));
    setActiveSlotIdx(0);
  }, [activeLayout.shotCount]);

  const handleSelectSpot = useCallback((spot: CheckInSpot) => {
    setActiveSpotId(spot.id);
    sceneRef.current?.moveToSpot(spot);
  }, []);

  const handleMapChange = useCallback(
    (nextMapId: Map3DId) => {
      setMapId(nextMapId);
      const found = MAPS_3D.find((m) => m.id === nextMapId);
      if (found) setTimeOfDay(found.defaultTimeOfDay);
      const firstSpot = found?.spots[0];
      if (firstSpot) {
        setInitialChar1Pos([firstSpot.playerPos[0], firstSpot.playerPos[2]]);
        setInitialChar1Yaw(
          Math.atan2(
            firstSpot.cameraPos[0] - firstSpot.playerPos[0],
            firstSpot.cameraPos[2] - firstSpot.playerPos[2]
          )
        );
        setActiveSpotId(firstSpot.id);
      } else {
        setInitialChar1Pos([0, 0]);
        setInitialChar1Yaw(0);
        setActiveSpotId(null);
      }
      setResetSignal((n) => n + 1);
      multiplayer.broadcastMapChange(nextMapId, studioBackdropId);
    },
    [multiplayer, studioBackdropId]
  );

  const handleResetView = useCallback(() => {
    const firstSpot = activeMap.spots[0];
    if (firstSpot) {
      setActiveSpotId(firstSpot.id);
      sceneRef.current?.moveToSpot(firstSpot);
    } else {
      setInitialChar1Pos([0, 0]);
      setInitialChar1Yaw(0);
      setResetSignal((n) => n + 1);
      sceneRef.current?.resetCamera();
    }
  }, [activeMap.spots]);

  const handleToggleDuo = useCallback(() => {
    if (multiplayer.roomCode) {
      multiplayer.leaveRoom();
    }
    setDuoMode((prev) => {
      const next = !prev;
      if (!next) setActiveFriend(1);
      return next;
    });
  }, [multiplayer]);

  const handleCopyInviteLink = useCallback(async () => {
    const transform = sceneRef.current?.getCharacter1Transform() ?? {
      x: 0,
      z: 0,
      yaw: 0,
    };
    const inviteUrl = buildInviteUrl({
      v: 1,
      c1: character1,
      p1: transform,
      mapId,
      studioBg: studioBackdropId,
      frameId,
      layoutId,
    });

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
      } else {
        const temp = document.createElement('textarea');
        temp.value = inviteUrl;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    } catch {
      // fallback silent
    }
  }, [character1, mapId, studioBackdropId, frameId, layoutId]);

  const shutterLabel = useMemo(() => {
    if (!isMultiShot) return 'Chụp ảnh';
    if (allSlotsFilled && activeSlotIdx >= activeLayout.shotCount) {
      return 'Xuất ảnh';
    }
    if (isRetakingFilledSlot) {
      return `Lại ô ${activeSlotIdx + 1}`;
    }
    return `Ô ${Math.min(activeSlotIdx + 1, activeLayout.shotCount)}/${activeLayout.shotCount}`;
  }, [
    isMultiShot,
    allSlotsFilled,
    activeSlotIdx,
    activeLayout.shotCount,
    isRetakingFilledSlot,
  ]);

  return (
    <main className="relative w-full h-dvh overflow-hidden bg-stone-950 select-none">
      {/* Full-Viewport 3D Photobooth Canvas */}
      <div className="absolute inset-0 z-0">
        <PhotoboothScene3D
          ref={sceneRef}
          characterConfig={character1}
          character2Config={character2}
          duoMode={duoMode}
          activeFriend={activeFriend}
          initialChar1Pos={initialChar1Pos}
          initialChar1Yaw={initialChar1Yaw}
          localNickname={
            authSession.role === 'super_admin' ? `👑 ${nickname}` : nickname
          }
          localChatBubble={multiplayer.localChatBubble?.text}
          remotePlayers={multiplayer.remotePlayers}
          hideStrangers={hideStrangers}
          mapOnlineCounts={multiplayer.mapOnlineCounts}
          onEnterPortal={handleMapChange}
          onLocalTransform={multiplayer.reportLocalTransform}
          mapId={mapId}
          activeSpotId={activeSpotId}
          onSelectSpot={handleSelectSpot}
          onProximitySpotChange={setActiveSpotId}
          studioBackdropId={studioBackdropId}
          timeOfDay={timeOfDay}
          joystickRef={joystickRef}
          keysRef={keysRef}
          isJoystickActive={isJoystickActive}
          isPoseFrozen={isPoseFrozen}
          resetSignal={resetSignal}
        />
      </div>

      {/* Camera Shutter White Flash Overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-40 bg-white transition-opacity duration-150 ${
          flashVisible ? 'opacity-85' : 'opacity-0'
        }`}
      />

      {/* Synchronized Group Photo 3-2-1 Countdown Overlay */}
      {groupCountdown && (
        <div
          aria-live="assertive"
          className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center bg-stone-950/35"
        >
          <div className="px-4 py-1.5 rounded-full bg-stone-950/85 border border-amber-400/50 text-xs sm:text-sm font-bold text-amber-300 mb-3 shadow-xl">
            {groupCountdown.senderName} đang đếm ngược chụp chung!
          </div>
          <div className="font-display text-8xl sm:text-9xl font-black text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
            {groupCountdown.value}
          </div>
        </div>
      )}

      {/* Top Minimal Floating Header + Quick Map Switcher + Online Multiplayer & Account Controls */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 p-2.5 sm:px-5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          {!zenMode ? (
            <div className="pointer-events-auto flex items-center gap-2 bg-stone-950/82 border border-white/12 rounded-xl px-2.5 sm:px-3 py-1.5 min-w-0">
              <h1 className="font-display text-xs sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                Việt Booth 3D
              </h1>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                title="Đổi Nickname & Tài khoản"
                className={`min-h-[28px] px-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1 max-w-[140px] sm:max-w-[180px] ${
                  authSession.role === 'super_admin'
                    ? 'bg-amber-400/18 hover:bg-amber-400/28 border-amber-400/50 text-amber-300'
                    : 'bg-stone-800/90 hover:bg-stone-700 border-white/10 text-amber-300'
                }`}
              >
                {authSession.role === 'super_admin' ? (
                  <Crown className="w-3 h-3 shrink-0" />
                ) : (
                  <User className="w-3 h-3 shrink-0" />
                )}
                <span className="truncate">{nickname}</span>
              </button>
            </div>
          ) : (
            <div />
          )}

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            {!zenMode && (
              <>
                {/* Online MMO Public / Private Room Toolbar Button */}
                <button
                  type="button"
                  onClick={() => setIsOnlineModalOpen(true)}
                  className={`min-h-[38px] px-2.5 sm:px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                    multiplayer.roomCode
                      ? 'bg-amber-400 text-stone-950 border-amber-200 shadow-md'
                      : 'bg-emerald-500/90 hover:bg-emerald-400 text-stone-950 border-emerald-300 shadow-md'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {multiplayer.roomCode
                      ? `Phòng ${multiplayer.roomCode} (${1 + multiplayer.remotePlayers.length}/${MAX_ROOM_PLAYERS})`
                      : `Công khai · ${1 + multiplayer.remotePlayers.length} người`}
                  </span>
                </button>

                {/* Toggle Offline Duo Mode 3D */}
                <button
                  type="button"
                  onClick={handleToggleDuo}
                  className={`min-h-[38px] px-2 sm:px-3 rounded-xl text-xs font-semibold hidden sm:flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                    duoMode
                      ? 'bg-amber-400 text-stone-950 border-amber-300'
                      : 'bg-stone-950/82 text-stone-100 border-white/15 hover:bg-stone-900'
                  }`}
                >
                  {duoMode ? (
                    <Users className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{duoMode ? 'Duo 3D' : 'Thêm bạn'}</span>
                </button>

                {/* Copy Link Rủ Bạn */}
                <button
                  type="button"
                  onClick={() => void handleCopyInviteLink()}
                  title="Copy link mời bạn vào chụp chung tại đúng vị trí này"
                  className={`min-h-[38px] px-2 sm:px-2.5 rounded-xl text-xs font-semibold hidden md:flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                    linkCopied
                      ? 'bg-emerald-500 text-stone-950 border-emerald-400'
                      : 'bg-stone-950/82 text-stone-100 border-white/15 hover:bg-stone-900'
                  }`}
                >
                  {linkCopied ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{linkCopied ? 'Đã copy!' : 'Link Duo'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  title="Đưa nhân vật & góc máy về giữa"
                  aria-label="Đưa nhân vật và góc máy về giữa"
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-stone-950/82 border border-white/12 text-stone-200 hover:text-white hover:bg-stone-900 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Collapse UI Toggle — Always reachable to frame full-screen 3D effortlessly */}
            <button
              type="button"
              onClick={() => setZenMode((z) => !z)}
              title={zenMode ? 'Hiện bảng điều khiển (H)' : 'Ẩn bảng điều khiển để ngắm toàn màn hình 3D (H)'}
              aria-label={zenMode ? 'Hiện bảng điều khiển' : 'Ẩn bảng điều khiển'}
              className={`min-h-[38px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                zenMode
                  ? 'bg-amber-400 text-stone-950 border-amber-300 shadow-lg'
                  : 'bg-stone-950/82 border-white/15 text-stone-200 hover:text-white hover:bg-stone-900'
              }`}
            >
              {zenMode ? (
                <>
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>Hiện UI</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Ẩn UI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Direct 1-Tap Regional Map Picker + Scrollable Map Strip + Day/Sunset/Night Lighting Switcher */}
        {!zenMode && (
          <div className="flex flex-col items-start sm:items-center gap-1.5">
            <div className="pointer-events-auto flex items-center gap-1.5 max-w-full">
              {/* Regional Map Picker Popup Trigger */}
              <button
                type="button"
                onClick={() => setIsMapPickerOpen(true)}
                className="min-h-[34px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 bg-amber-400 text-stone-950 border border-amber-300 hover:bg-amber-300 shadow-md transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Bản đồ ({MAPS_3D.length})</span>
              </button>

              {/* Smooth Horizontally Scrollable Quick Map Bar */}
              <nav
                aria-label="Chọn nhanh địa điểm 3D"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pr-1"
              >
                {MAPS_3D.map((m) => {
                  const selected = mapId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleMapChange(m.id)}
                      className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 border transition-colors ${
                        selected
                          ? 'bg-stone-100 text-stone-950 border-white shadow-md'
                          : 'bg-stone-950/82 text-stone-200 border-white/15 hover:bg-stone-900'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${m.swatchGradient[0]}, ${m.swatchGradient[1]})`,
                        }}
                      />
                      <span>{m.shortName}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Quick Check-in Spots Bar (3-4 curated camera angles per diorama map) */}
            {activeMap.spots.length > 0 && (
              <div
                role="group"
                aria-label="Chọn nhanh góc Check-in"
                className="pointer-events-auto flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full bg-stone-950/88 border border-amber-400/25 rounded-xl px-1.5 py-1 shadow-md"
              >
                {activeMap.spots.map((spot, idx) => {
                  const selected = activeSpotId === spot.id;
                  return (
                    <div key={spot.id} className="flex items-center shrink-0">
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="w-px h-3.5 bg-white/15 mx-0.5 shrink-0"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleSelectSpot(spot)}
                        className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold whitespace-nowrap flex items-center gap-1 transition-colors ${
                          selected
                            ? 'bg-amber-400 text-stone-950 shadow-sm'
                            : 'text-stone-200 hover:bg-stone-800/90 hover:text-white'
                        }`}
                      >
                        <span aria-hidden="true">📍</span>
                        <span>{spot.name}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Row of contextual chips: Lighting Switcher (Sáng / Hoàng hôn / Đêm) + Online 3-2-1 + Duo + Studio */}
            <div className="flex flex-wrap items-center justify-start sm:justify-center gap-1.5">
              {mapId !== 'studio' && (
                <div
                  role="group"
                  aria-label="Chuyển đổi ánh sáng Sáng, Hoàng hôn, Đêm"
                  className="pointer-events-auto flex items-center gap-0.5 bg-stone-950/86 border border-white/15 rounded-xl p-1"
                >
                  {(
                    [
                      { id: 'day', label: 'Sáng', Icon: Sun, activeCls: 'bg-sky-400 text-stone-950' },
                      {
                        id: 'sunset',
                        label: 'Hoàng hôn',
                        Icon: Sunset,
                        activeCls: 'bg-orange-400 text-stone-950',
                      },
                      {
                        id: 'night',
                        label: 'Đêm',
                        Icon: Moon,
                        activeCls: 'bg-indigo-400 text-stone-950',
                      },
                    ] as const
                  ).map(({ id, label, Icon, activeCls }) => {
                    const selected = timeOfDay === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setTimeOfDay(id)}
                        className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 whitespace-nowrap transition-colors ${
                          selected
                            ? activeCls
                            : 'text-stone-300 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {multiplayer.roomCode && (
                <button
                  type="button"
                  disabled={Boolean(groupCountdown) || isComposing}
                  onClick={multiplayer.triggerGroupCountdown}
                  className="pointer-events-auto min-h-[34px] px-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white border border-red-400/60 text-xs font-bold flex items-center gap-1.5 shadow-lg whitespace-nowrap"
                >
                  <Timer className="w-3.5 h-3.5 shrink-0" />
                  <span>Đếm ngược chụp chung (3-2-1)</span>
                </button>
              )}

              {duoMode && (
                <div
                  role="group"
                  aria-label="Chọn nhân vật đang điều khiển"
                  className="pointer-events-auto flex items-center gap-1 bg-stone-950/88 border border-amber-400/45 rounded-xl p-1"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFriend(1)}
                    className={`min-h-[30px] px-3 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      activeFriend === 1
                        ? 'bg-amber-400 text-stone-950'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    Điều khiển Bạn 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFriend(2)}
                    className={`min-h-[30px] px-3 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      activeFriend === 2
                        ? 'bg-amber-400 text-stone-950'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    Điều khiển Bạn 2
                  </button>
                </div>
              )}

              {mapId === 'studio' && (
                <div
                  aria-label="Chọn màu phông nền Studio"
                  className="pointer-events-auto flex items-center gap-1 bg-stone-950/85 border border-white/15 rounded-xl p-1"
                >
                  {STUDIO_BACKDROPS.map((bg) => {
                    const selected = studioBackdropId === bg.id;
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setStudioBackdropId(bg.id)}
                        className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          selected
                            ? 'bg-stone-800 text-amber-300'
                            : 'text-stone-300 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: bg.swatchHex }}
                        />
                        <span>{bg.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Invite Loaded Friendly Banner */}
            {inviteBannerVisible && (
              <div className="pointer-events-auto flex items-center gap-2 bg-stone-950/90 border border-emerald-400/45 rounded-xl px-3 py-1.5 text-xs text-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Đã tải Bạn 1 từ link mời — hãy tạo Bạn 2 đứng cạnh để chụp chung!</span>
                <button
                  type="button"
                  onClick={() => setInviteBannerVisible(false)}
                  aria-label="Đóng thông báo"
                  className="text-stone-400 hover:text-white ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Live Korean Photobooth Strip Preview Column (Right Edge) */}
      {!zenMode && (
        <div className="pointer-events-none fixed right-2 sm:right-4 top-[116px] sm:top-[126px] z-20">
          <LiveStripPreview
            layoutId={layoutId}
            frameId={frameId}
            customFrameColor={customFrameColor}
            slotShots={slotShots}
            activeSlotIdx={activeSlotIdx}
            caption={caption}
            isComposing={isComposing}
            onSelectSlot={setActiveSlotIdx}
            onClearSlots={handleClearSlots}
            onExportStrip={handleExportMultiShot}
            onOpenBoothTab={() => {
              setActiveTab('booth');
              setIsDockOpen(true);
            }}
          />
        </div>
      )}

      {/* Bottom Interactive Controls Layer */}
      {!zenMode && (
        <>
          <div
            className={`fixed left-3 sm:left-5 z-20 transition-all duration-200 ${
              isDockOpen
                ? 'bottom-[calc(36dvh+144px)] sm:bottom-[414px]'
                : 'bottom-[152px] sm:bottom-[158px]'
            }`}
          >
            <VirtualJoystick
              onVectorChange={(vec) => {
                joystickRef.current = vec;
              }}
              onActiveChange={setIsJoystickActive}
            />
          </div>

          {/* Collapsible Bottom-Left Map Chat & Quick Vietnamese Banter + [Đi theo ngay] */}
          <div
            className={`fixed left-3 sm:left-[126px] z-20 transition-all duration-200 ${
              isDockOpen
                ? 'bottom-[calc(36dvh+252px)] sm:bottom-[414px]'
                : 'bottom-[260px] sm:bottom-[158px]'
            }`}
          >
            <QuickChatBar
              messages={multiplayer.chatMessages}
              currentMapId={mapId}
              onlineCount={1 + multiplayer.remotePlayers.length}
              onSend={multiplayer.sendQuickChat}
              onFollowMap={handleMapChange}
            />
          </div>

          <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20">
            <BottomDock
              isOpen={isDockOpen}
              onToggleOpen={() => setIsDockOpen((o) => !o)}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              character={currentCharacter}
              activeFriendLabel={
                duoMode
                  ? activeFriend === 1
                    ? 'Bạn 1 (Chủ phòng)'
                    : 'Bạn 2 (Khách mời)'
                  : undefined
              }
              onUpdateCharacter={updateCurrentCharacter}
              onRandomizeMix={handleRandomizeMix}
              isPoseFrozen={isPoseFrozen}
              onToggleFreezePose={() => setIsPoseFrozen((f) => !f)}
              hideStrangers={hideStrangers}
              onToggleHideStrangers={() => setHideStrangers((v) => !v)}
              layoutId={layoutId}
              onLayoutChange={setLayoutId}
              frameId={frameId}
              onFrameChange={setFrameId}
              customFrameColor={customFrameColor}
              onCustomFrameColorChange={setCustomFrameColor}
              filterId={filterId}
              onFilterChange={setFilterId}
              caption={caption}
              onCaptionChange={setCaption}
              captionFontId={captionFontId}
              onCaptionFontChange={setCaptionFontId}
              captionColor={captionColor}
              onCaptionColorChange={setCaptionColor}
              showFilmDateStamp={showFilmDateStamp}
              onToggleFilmDateStamp={() => setShowFilmDateStamp((v) => !v)}
              onCapturePress={handleCapturePress}
              shutterLabel={shutterLabel}
              shutterHighlightReady={
                allSlotsFilled && activeSlotIdx >= activeLayout.shotCount
              }
              isBusy={isComposing}
            />
          </div>
        </>
      )}

      {/* Minimal Floating Centered Pink/White Shutter Button + Hide Strangers Pill when UI is Collapsed */}
      {zenMode && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 pb-safe flex items-center gap-3">
          <button
            type="button"
            onClick={() => setHideStrangers((v) => !v)}
            className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-lg transition-colors ${
              hideStrangers
                ? 'bg-rose-500 text-white border-rose-300'
                : 'bg-stone-950/88 text-stone-100 border-white/15 hover:bg-stone-900'
            }`}
          >
            {hideStrangers ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            )}
            <span>{hideStrangers ? 'Đang ẩn' : 'Ẩn người lạ'}</span>
          </button>

          <div className="flex flex-col items-center">
            <button
              type="button"
              disabled={isComposing}
              onClick={handleCapturePress}
              aria-label={shutterLabel}
              className={`w-16 h-16 rounded-full p-1.5 bg-white active:scale-95 disabled:opacity-60 transition-transform flex items-center justify-center ${
                allSlotsFilled && activeSlotIdx >= activeLayout.shotCount
                  ? 'shadow-[0_6px_24px_rgba(16,185,129,0.55)] ring-2 ring-emerald-300'
                  : 'shadow-[0_6px_24px_rgba(244,114,182,0.55)] ring-2 ring-pink-300'
              }`}
            >
              <span
                className={`w-full h-full rounded-full flex items-center justify-center ${
                  allSlotsFilled && activeSlotIdx >= activeLayout.shotCount
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-stone-950'
                    : 'bg-gradient-to-br from-pink-400 via-rose-400 to-pink-500 text-white'
                }`}
              >
                {allSlotsFilled && activeSlotIdx >= activeLayout.shotCount ? (
                  <Check className="w-7 h-7 stroke-[2.75]" />
                ) : (
                  <Camera className="w-7 h-7 stroke-[2.25]" />
                )}
              </span>
            </button>
            <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-stone-950/80 border border-white/15 text-[11px] font-bold text-pink-200 tabular-nums">
              {shutterLabel}
            </span>
          </div>
        </div>
      )}

      {/* Photobooth Result Preview Modal (with Live Filters & Draggable 2D Stickers) */}
      <PhotoPreviewModal
        baseImageUrl={previewUrl}
        layoutId={layoutId}
        locationName={activeMap.name}
        filterId={filterId}
        onFilterChange={handlePreviewFilterChange}
        isRecomposing={isComposing}
        onClose={() => setPreviewUrl(null)}
        onRetake={() => {
          setPreviewUrl(null);
          if (isMultiShot) {
            handleClearSlots();
          }
        }}
      />

      {/* Account, Nickname & Cloud Avatar Modal */}
      <AuthProfileModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        session={authSession}
        onSessionChange={setAuthSession}
        nickname={nickname}
        onNicknameChange={setNickname}
        currentAvatar={character1}
        onApplyLoadedAvatar={(av) =>
          setCharacter1(sanitizeCharacter(av, DEFAULT_CHARACTER_1))
        }
        onSaveLocalAvatar={persistLocalState}
      />

      {/* Public MMO Lobby & Private Room Settings Modal */}
      <OnlineRoomModal
        isOpen={isOnlineModalOpen}
        onClose={() => setIsOnlineModalOpen(false)}
        roomCode={multiplayer.roomCode}
        channelName={multiplayer.channelName}
        roomStatusText={multiplayer.roomStatusText}
        localNickname={nickname}
        localRole={authSession.role}
        remotePlayers={multiplayer.remotePlayers}
        mapId={mapId}
        isSupabaseConfigured={multiplayer.isSupabaseConfigured}
        hideStrangers={hideStrangers}
        onToggleHideStrangers={() => setHideStrangers((v) => !v)}
        onJoinRoom={(code, opts) => {
          setDuoMode(false);
          return multiplayer.joinRoom(code, opts);
        }}
        onLeaveRoom={multiplayer.leaveRoom}
        onTriggerGroupCountdown={multiplayer.triggerGroupCountdown}
      />

      {/* Regional Vietnam 3D Map Picker Popup */}
      <MapPickerModal
        isOpen={isMapPickerOpen}
        activeMapId={mapId}
        mapOnlineCounts={multiplayer.mapOnlineCounts}
        onSelectMap={handleMapChange}
        onClose={() => setIsMapPickerOpen(false)}
      />
    </main>
  );
}
