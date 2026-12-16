import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import {
  GLOBAL_PRESENCE_CHANNEL,
  MAX_PRIVATE_ROOM_PLAYERS,
  MAX_PUBLIC_PLAYERS,
  UserRole,
  getPublicMapChannelName,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabaseClient';
import {
  CharacterConfig,
  EXPRESSIONS,
  FACE_DETAILS,
  FaceDetailId,
  HAIR_STYLES,
  POSES,
  SKIN_TONES,
} from '../types/photobooth';
import { MAPS_3D, Map3DId, StudioBackdropId, WalkBounds } from '../data/maps3d';
import { OUTFITS_3D } from '../data/outfits3d';
import {
  FACE_ACCESSORIES_3D,
  HAND_ACCESSORIES_3D,
  HEAD_ACCESSORIES_3D,
} from '../data/accessories3d';

export const MAX_ROOM_PLAYERS = MAX_PRIVATE_ROOM_PLAYERS;
export { MAX_PUBLIC_PLAYERS };

export interface RemotePlayerState {
  peerId: string;
  nickname: string;
  role: UserRole;
  avatar: CharacterConfig;
  x: number;
  z: number;
  yaw: number;
  chatText?: string;
  chatExpiresAt?: number;
}

export interface MapChatMessage {
  id: string;
  peerId: string;
  nickname: string;
  role?: UserRole;
  text: string;
  sentAt: number;
  isSelf?: boolean;
  inviteMapId?: Map3DId;
  inviteMapName?: string;
}

export interface GroupCountdownSignal {
  id: string;
  senderName: string;
  triggeredAt: number;
}

interface UseMultiplayerRoomParams {
  localPeerId: string;
  nickname: string;
  localRole: UserRole;
  localAvatar: CharacterConfig;
  mapId: Map3DId;
  studioBackdropId: StudioBackdropId;
  duoMode: boolean;
  onRemoteMapChange: (mapId: Map3DId, studioBg?: StudioBackdropId) => void;
  onGroupCountdownReceived: (signal: GroupCountdownSignal) => void;
}

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(): string {
  const prefixes = ['SG', 'VN', 'HN', 'NO'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
  }
  return `${prefix}${suffix}`;
}

export function sanitizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export function buildRoomInviteUrl(roomCode: string, mapId: Map3DId): string {
  const url = new URL(window.location.href);
  url.searchParams.delete('invite');
  url.searchParams.set('room', sanitizeRoomCode(roomCode));
  url.searchParams.set('map', mapId);
  return url.toString();
}

function clampToBounds(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(min, Math.min(max, val));
}

function sanitizePeerRole(raw: unknown): UserRole {
  return raw === 'super_admin' ? 'super_admin' : 'player';
}

function sanitizePeerAvatar(raw: Partial<CharacterConfig> | undefined): CharacterConfig {
  const fallback: CharacterConfig = {
    skinToneId: 'natural',
    bodyHeight: 1.0,
    bodyChubbiness: 1.0,
    hairStyleId: 'bob',
    hairColor: '#232026',
    expressionId: 'happy',
    faceDetails: ['round-blush'],
    outfitId: 'ao-dai-tet',
    headAccessoryId: 'none',
    faceAccessoryId: 'none',
    handAccessoryId: 'none',
    poseId: 'bounce',
  };
  const merged = { ...fallback, ...(raw ?? {}) };
  if (!SKIN_TONES.some((s) => s.id === merged.skinToneId)) merged.skinToneId = fallback.skinToneId;
  merged.bodyHeight =
    typeof merged.bodyHeight === 'number' && Number.isFinite(merged.bodyHeight)
      ? Math.max(0.82, Math.min(1.18, merged.bodyHeight))
      : 1.0;
  merged.bodyChubbiness =
    typeof merged.bodyChubbiness === 'number' && Number.isFinite(merged.bodyChubbiness)
      ? Math.max(0.82, Math.min(1.22, merged.bodyChubbiness))
      : 1.0;
  if (!HAIR_STYLES.some((h) => h.id === merged.hairStyleId)) merged.hairStyleId = 'bob';
  if (!EXPRESSIONS.some((e) => e.id === merged.expressionId)) merged.expressionId = 'happy';
  const validDetails = new Set(FACE_DETAILS.map((d) => d.id));
  merged.faceDetails = Array.isArray(merged.faceDetails)
    ? merged.faceDetails.filter((d): d is FaceDetailId => validDetails.has(d))
    : ['round-blush'];
  if (!OUTFITS_3D.some((o) => o.id === merged.outfitId)) merged.outfitId = fallback.outfitId;
  if (!HEAD_ACCESSORIES_3D.some((h) => h.id === merged.headAccessoryId))
    merged.headAccessoryId = 'none';
  if (!FACE_ACCESSORIES_3D.some((f) => f.id === merged.faceAccessoryId))
    merged.faceAccessoryId = 'none';
  if (!HAND_ACCESSORIES_3D.some((h) => h.id === merged.handAccessoryId))
    merged.handAccessoryId = 'none';
  if (!POSES.some((p) => p.id === merged.poseId)) merged.poseId = 'bounce';
  return merged;
}

export function useMultiplayerRoom({
  localPeerId,
  nickname,
  localRole,
  localAvatar,
  mapId,
  studioBackdropId,
  duoMode,
  onRemoteMapChange,
  onGroupCountdownReceived,
}: UseMultiplayerRoomParams) {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [connectionMode, setConnectionMode] = useState<'public' | 'private' | 'local'>('public');
  const [roomStatusText, setRoomStatusText] = useState<string>('Đang kết nối Kênh Công Khai...');
  const [realPlayers, setRealPlayers] = useState<RemotePlayerState[]>([]);
  const [realGlobalCounts, setRealGlobalCounts] = useState<Partial<Record<Map3DId, number>>>({});
  const [chatMessages, setChatMessages] = useState<MapChatMessage[]>([]);
  const [localChatBubble, setLocalChatBubble] = useState<{
    text: string;
    expiresAt: number;
  } | null>(null);

  const mapChannelRef = useRef<RealtimeChannel | null>(null);
  const globalChannelRef = useRef<RealtimeChannel | null>(null);
  const lastMoveSentRef = useRef<number>(0);
  const localTransformRef = useRef<{ x: number; z: number; yaw: number }>({
    x: 0,
    z: 0,
    yaw: 0,
  });
  const mapBoundsRef = useRef<WalkBounds>(MAPS_3D[0].bounds);
  const localAvatarRef = useRef(localAvatar);
  const nicknameRef = useRef(nickname);
  const localRoleRef = useRef(localRole);
  const mapIdRef = useRef(mapId);
  const studioBgRef = useRef(studioBackdropId);
  const onRemoteMapChangeRef = useRef(onRemoteMapChange);
  const onGroupCountdownRef = useRef(onGroupCountdownReceived);
  const roomCodeRef = useRef(roomCode);

  useEffect(() => {
    localAvatarRef.current = localAvatar;
  }, [localAvatar]);
  useEffect(() => {
    nicknameRef.current = nickname;
  }, [nickname]);
  useEffect(() => {
    localRoleRef.current = localRole;
  }, [localRole]);
  useEffect(() => {
    mapIdRef.current = mapId;
    const found = MAPS_3D.find((m) => m.id === mapId);
    if (found) mapBoundsRef.current = found.bounds;
  }, [mapId]);
  useEffect(() => {
    studioBgRef.current = studioBackdropId;
  }, [studioBackdropId]);
  useEffect(() => {
    onRemoteMapChangeRef.current = onRemoteMapChange;
  }, [onRemoteMapChange]);
  useEffect(() => {
    onGroupCountdownRef.current = onGroupCountdownReceived;
  }, [onGroupCountdownReceived]);
  useEffect(() => {
    roomCodeRef.current = roomCode;
  }, [roomCode]);

  const appendChatMessage = useCallback((msg: MapChatMessage) => {
    setChatMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      const next = [...prev, msg];
      return next.length > 30 ? next.slice(next.length - 30) : next;
    });
  }, []);

  // Periodically clear expired 5-second overhead speech bubbles
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setLocalChatBubble((prev) => (prev && prev.expiresAt <= now ? null : prev));
      setRealPlayers((prev) => {
        let changed = false;
        const next = prev.map((p) => {
          if (p.chatText && p.chatExpiresAt && p.chatExpiresAt <= now) {
            changed = true;
            return { ...p, chatText: undefined, chatExpiresAt: undefined };
          }
          return p;
        });
        return changed ? next : prev;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, []);

  // Global Presence Channel -> tracks real live player counts across all 16 maps
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const globalCh = supabase.channel(GLOBAL_PRESENCE_CHANNEL, {
      config: { presence: { key: localPeerId } },
    });
    globalChannelRef.current = globalCh;

    globalCh
      .on('presence', { event: 'sync' }, () => {
        const state = globalCh.presenceState<Record<string, unknown>>();
        const counts: Partial<Record<Map3DId, number>> = {};
        Object.values(state).forEach((metas) => {
          const meta = metas?.[0] as Record<string, unknown> | undefined;
          const mId = meta?.mapId;
          if (typeof mId === 'string' && MAPS_3D.some((m) => m.id === mId)) {
            counts[mId as Map3DId] = (counts[mId as Map3DId] ?? 0) + 1;
          }
        });
        setRealGlobalCounts(counts);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await globalCh.track({
            peerId: localPeerId,
            mapId: mapIdRef.current,
          });
        }
      });

    return () => {
      globalChannelRef.current = null;
      void globalCh.unsubscribe();
    };
  }, [localPeerId]);

  // Update Global Presence whenever the player switches maps
  useEffect(() => {
    if (!globalChannelRef.current) return;
    void globalChannelRef.current.track({
      peerId: localPeerId,
      mapId,
    });
  }, [localPeerId, mapId]);

  const cleanupMapChannel = useCallback(() => {
    if (mapChannelRef.current) {
      const ch = mapChannelRef.current;
      mapChannelRef.current = null;
      void ch.unsubscribe();
    }
  }, []);

  // Main channel lifecycle: auto-connect to Public Map Channel (`public-map:<slug>`) OR Private Room (`vietbooth-room-<CODE>`)
  const isPrivateMode = Boolean(roomCode);
  const channelName = roomCode
    ? `vietbooth-room-${roomCode}`
    : getPublicMapChannelName(mapId);

  useEffect(() => {
    cleanupMapChannel();
    setRealPlayers([]);

    if (duoMode && !roomCode) {
      setConnectionMode('local');
      setRoomStatusText('Chế độ Duo 2 nhân vật cục bộ');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setConnectionMode('local');
      setRoomStatusText(
        roomCode
          ? `Phòng riêng ${roomCode} · Chưa kết nối máy chủ Supabase`
          : `Chế độ cục bộ · Cần cấu hình Supabase để chơi Online nhiều người`
      );
      return;
    }

    setConnectionMode(roomCode ? 'private' : 'public');
    setRoomStatusText(
      roomCode ? `Đang kết nối Phòng Riêng ${roomCode}...` : `Đang vào kênh ${channelName}...`
    );

    const maxRemote = (roomCode ? MAX_PRIVATE_ROOM_PLAYERS : MAX_PUBLIC_PLAYERS) - 1;
    let syncedHostMap = !roomCode;

    const ch = supabase.channel(channelName, {
      config: {
        presence: { key: localPeerId },
        broadcast: { self: false },
      },
    });
    mapChannelRef.current = ch;

    ch.on('presence', { event: 'sync' }, () => {
      const state = ch.presenceState<Record<string, unknown>>();
      const b = mapBoundsRef.current;

      setRealPlayers((prev) => {
        const prevById = new Map(prev.map((p) => [p.peerId, p]));
        const nextList: RemotePlayerState[] = [];

        Object.entries(state).forEach(([key, metas]) => {
          if (key === localPeerId || !metas || metas.length === 0) return;
          if (nextList.length >= maxRemote) return;

          const meta = metas[0] as Record<string, unknown>;
          const existing = prevById.get(key);

          if (roomCode && !syncedHostMap && typeof meta.mapId === 'string') {
            const validMap = MAPS_3D.find((m) => m.id === meta.mapId);
            if (validMap) {
              syncedHostMap = true;
              const sBg =
                typeof meta.studioBackdropId === 'string'
                  ? (meta.studioBackdropId as StudioBackdropId)
                  : undefined;
              onRemoteMapChangeRef.current(validMap.id, sBg);
            }
          }

          nextList.push({
            peerId: key,
            nickname:
              typeof meta.nickname === 'string' ? meta.nickname.slice(0, 20) : 'Người chơi',
            role: sanitizePeerRole(meta.role),
            avatar: sanitizePeerAvatar(meta.avatar as Partial<CharacterConfig>),
            x: existing
              ? existing.x
              : clampToBounds(Number(meta.x ?? 1.2), b.minX, b.maxX),
            z: existing
              ? existing.z
              : clampToBounds(Number(meta.z ?? 0.2), b.minZ, b.maxZ),
            yaw: existing ? existing.yaw : Number(meta.yaw ?? 0) || 0,
            chatText: existing?.chatText,
            chatExpiresAt: existing?.chatExpiresAt,
          });
        });

        return nextList;
      });
    })
      .on('broadcast', { event: 'player:move' }, ({ payload }) => {
        if (!payload || typeof payload.peerId !== 'string') return;
        if (payload.peerId === localPeerId) return;
        const b = mapBoundsRef.current;
        const nx = clampToBounds(Number(payload.x), b.minX, b.maxX);
        const nz = clampToBounds(Number(payload.z), b.minZ, b.maxZ);
        const nyaw = Number.isFinite(Number(payload.yaw)) ? Number(payload.yaw) : 0;

        setRealPlayers((prev) =>
          prev.map((p) =>
            p.peerId === payload.peerId ? { ...p, x: nx, z: nz, yaw: nyaw } : p
          )
        );
      })
      .on('broadcast', { event: 'player:avatar' }, ({ payload }) => {
        if (!payload || typeof payload.peerId !== 'string') return;
        if (payload.peerId === localPeerId) return;
        const cleanAvatar = sanitizePeerAvatar(payload.avatar);
        const cleanName =
          typeof payload.nickname === 'string' ? payload.nickname.slice(0, 20) : undefined;
        const cleanRole =
          payload.role !== undefined ? sanitizePeerRole(payload.role) : undefined;
        setRealPlayers((prev) =>
          prev.map((p) =>
            p.peerId === payload.peerId
              ? {
                  ...p,
                  avatar: cleanAvatar,
                  nickname: cleanName ?? p.nickname,
                  role: cleanRole ?? p.role,
                }
              : p
          )
        );
      })
      .on('broadcast', { event: 'player:chat' }, ({ payload }) => {
        if (!payload || typeof payload.peerId !== 'string') return;
        const text = typeof payload.text === 'string' ? payload.text.trim().slice(0, 80) : '';
        if (!text) return;
        const expiresAt = Date.now() + 5000;
        const senderNick =
          typeof payload.nickname === 'string' ? payload.nickname.slice(0, 20) : 'Người chơi';
        const senderRole = sanitizePeerRole(payload.role);
        const inviteMapId =
          typeof payload.inviteMapId === 'string' &&
          MAPS_3D.some((m) => m.id === payload.inviteMapId)
            ? (payload.inviteMapId as Map3DId)
            : undefined;
        const inviteMapName = inviteMapId
          ? MAPS_3D.find((m) => m.id === inviteMapId)?.shortName
          : undefined;

        setRealPlayers((prev) =>
          prev.map((p) =>
            p.peerId === payload.peerId
              ? { ...p, chatText: text, chatExpiresAt: expiresAt }
              : p
          )
        );

        appendChatMessage({
          id: `msg_${payload.peerId}_${payload.sentAt ?? Date.now()}`,
          peerId: payload.peerId,
          nickname: senderNick,
          role: senderRole,
          text,
          sentAt: Number(payload.sentAt ?? Date.now()),
          isSelf: false,
          inviteMapId,
          inviteMapName,
        });
      })
      .on('broadcast', { event: 'room:map' }, ({ payload }) => {
        if (!roomCode) return;
        if (!payload || typeof payload.mapId !== 'string') return;
        const validMap = MAPS_3D.find((m) => m.id === payload.mapId);
        if (validMap) {
          onRemoteMapChangeRef.current(
            validMap.id,
            payload.studioBackdropId as StudioBackdropId | undefined
          );
        }
      })
      .on('broadcast', { event: 'room:countdown' }, ({ payload }) => {
        if (!payload) return;
        onGroupCountdownRef.current({
          id: String(payload.id ?? Date.now()),
          senderName:
            typeof payload.senderName === 'string'
              ? payload.senderName.slice(0, 20)
              : 'Đồng đội',
          triggeredAt: Date.now(),
        });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setRoomStatusText(
            roomCode
              ? `Phòng Riêng ${roomCode} • Realtime`
              : `Đang online • ${channelName}`
          );
          await ch.track({
            peerId: localPeerId,
            nickname: nicknameRef.current,
            role: localRoleRef.current,
            avatar: localAvatarRef.current,
            mapId: mapIdRef.current,
            studioBackdropId: studioBgRef.current,
            x: localTransformRef.current.x,
            z: localTransformRef.current.z,
            yaw: localTransformRef.current.yaw,
            joinedAt: Date.now(),
          });
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRoomStatusText('Mất kết nối kênh Online — đang thử lại...');
        }
      });

    return () => {
      cleanupMapChannel();
    };
  }, [channelName, roomCode, duoMode, localPeerId, cleanupMapChannel, appendChatMessage]);

  // Sync local avatar / nickname / role changes immediately to current Supabase channel
  useEffect(() => {
    if (!isSupabaseConfigured || !mapChannelRef.current) return;
    void mapChannelRef.current.send({
      type: 'broadcast',
      event: 'player:avatar',
      payload: {
        peerId: localPeerId,
        nickname,
        role: localRole,
        avatar: localAvatar,
      },
    });
    void mapChannelRef.current.track({
      peerId: localPeerId,
      nickname,
      role: localRole,
      avatar: localAvatar,
      mapId: mapIdRef.current,
      studioBackdropId: studioBgRef.current,
      x: localTransformRef.current.x,
      z: localTransformRef.current.z,
      yaw: localTransformRef.current.yaw,
    });
  }, [localPeerId, nickname, localRole, localAvatar]);

  // Join or Create a Private 6-char room
  const joinRoom = useCallback((rawCode: string, _options?: { isHost?: boolean }) => {
    const code = sanitizeRoomCode(rawCode);
    if (code.length < 4) return false;
    setRoomCode(code);
    return true;
  }, []);

  // Leave Private Room and return automatically to Public Map Channel
  const leaveRoom = useCallback(() => {
    setRoomCode(null);
  }, []);

  // Sync map change across Private Room
  const broadcastMapChange = useCallback(
    (nextMapId: Map3DId, nextStudioBg?: StudioBackdropId) => {
      if (!roomCodeRef.current) return;
      if (isSupabaseConfigured && mapChannelRef.current) {
        void mapChannelRef.current.send({
          type: 'broadcast',
          event: 'room:map',
          payload: { mapId: nextMapId, studioBackdropId: nextStudioBg },
        });
      }
    },
    []
  );

  // Throttled local movement broadcast every 100ms for smooth remote Vector3.lerp
  const reportLocalTransform = useCallback(
    (x: number, z: number, yaw: number) => {
      localTransformRef.current = { x, z, yaw };
      if (!isSupabaseConfigured || !mapChannelRef.current) return;
      const now = performance.now();
      if (now - lastMoveSentRef.current < 100) return;
      lastMoveSentRef.current = now;
      void mapChannelRef.current.send({
        type: 'broadcast',
        event: 'player:move',
        payload: {
          peerId: localPeerId,
          x: Number(x.toFixed(3)),
          z: Number(z.toFixed(3)),
          yaw: Number(yaw.toFixed(3)),
        },
      });
    },
    [localPeerId]
  );

  // Send Map Chat + 5-second 3D overhead speech bubble + optional Follow-Map Invite button
  const sendQuickChat = useCallback(
    (rawText: string, inviteMapId?: Map3DId) => {
      const clean = rawText.trim().slice(0, 80);
      if (!clean) return;
      const now = Date.now();
      const expiresAt = now + 5000;
      const inviteMapName = inviteMapId
        ? MAPS_3D.find((m) => m.id === inviteMapId)?.shortName
        : undefined;

      setLocalChatBubble({ text: clean, expiresAt });
      appendChatMessage({
        id: `self_${now}_${Math.random().toString(36).slice(2, 6)}`,
        peerId: localPeerId,
        nickname: nicknameRef.current,
        role: localRoleRef.current,
        text: clean,
        sentAt: now,
        isSelf: true,
        inviteMapId,
        inviteMapName,
      });

      if (isSupabaseConfigured && mapChannelRef.current) {
        void mapChannelRef.current.send({
          type: 'broadcast',
          event: 'player:chat',
          payload: {
            peerId: localPeerId,
            nickname: nicknameRef.current,
            role: localRoleRef.current,
            text: clean,
            inviteMapId,
            sentAt: now,
          },
        });
      }
    },
    [localPeerId, appendChatMessage]
  );

  // Trigger synchronized 3-2-1 Group Photo Countdown
  const triggerGroupCountdown = useCallback(() => {
    const signal: GroupCountdownSignal = {
      id: `cd_${Date.now()}`,
      senderName: nicknameRef.current,
      triggeredAt: Date.now(),
    };

    if (isSupabaseConfigured && mapChannelRef.current) {
      void mapChannelRef.current.send({
        type: 'broadcast',
        event: 'room:countdown',
        payload: signal,
      });
    }

    onGroupCountdownRef.current(signal);
  }, []);

  // Strictly real live counts per map (no fake/seeded crowd numbers!)
  const mapOnlineCounts = useMemo<Partial<Record<Map3DId, number>>>(() => {
    const out: Partial<Record<Map3DId, number>> = {};
    MAPS_3D.forEach((m) => {
      const realCount = realGlobalCounts[m.id] ?? 0;
      out[m.id] = m.id === mapId ? Math.max(1, realCount, 1 + realPlayers.length) : realCount;
    });
    return out;
  }, [realGlobalCounts, mapId, realPlayers.length]);

  useEffect(() => cleanupMapChannel, [cleanupMapChannel]);

  return {
    roomCode,
    isPrivateMode,
    channelName,
    connectionMode,
    roomStatusText,
    remotePlayers: realPlayers,
    realPlayerCount: realPlayers.length,
    mapOnlineCounts,
    chatMessages,
    localChatBubble,
    isSupabaseConfigured,
    joinRoom,
    leaveRoom,
    broadcastMapChange,
    reportLocalTransform,
    sendQuickChat,
    triggerGroupCountdown,
  };
}
