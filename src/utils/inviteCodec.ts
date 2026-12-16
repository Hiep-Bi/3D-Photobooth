import { CaptureLayoutId, CharacterConfig } from '../types/photobooth';
import { MAPS_3D, Map3DId, STUDIO_BACKDROPS, StudioBackdropId } from '../data/maps3d';
import { CAPTURE_LAYOUTS, FrameId, PHOTO_FRAMES } from '../data/frames';

export interface DuoInvitePayload {
  v: 1;
  c1: CharacterConfig;
  p1: { x: number; z: number; yaw: number };
  mapId: Map3DId;
  studioBg?: StudioBackdropId;
  frameId: FrameId;
  layoutId?: CaptureLayoutId;
}

/**
 * Encodes Character 1 config, position, 3D map, and photo frame into URL-safe Base64.
 */
export function encodeInvitePayload(payload: DuoInvitePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes and validates a `?invite=...` Base64 query parameter cleanly.
 */
export function decodeInvitePayload(encoded: string): DuoInvitePayload | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<DuoInvitePayload>;

    if (!parsed || !parsed.c1 || !parsed.mapId) return null;
    const validMap = MAPS_3D.find((m) => m.id === parsed.mapId);
    if (!validMap) return null;

    const validFrame = PHOTO_FRAMES.some((f) => f.id === parsed.frameId)
      ? (parsed.frameId as FrameId)
      : PHOTO_FRAMES[0].id;

    const validStudio = STUDIO_BACKDROPS.some((b) => b.id === parsed.studioBg)
      ? (parsed.studioBg as StudioBackdropId)
      : 'pastel-pink';

    const legacyLayoutMap: Record<string, CaptureLayoutId> = {
      story: 'story-9x16',
      strip4: '1x4',
      grid6: '2x3',
    };
    const rawLayout = typeof parsed.layoutId === 'string' ? parsed.layoutId : '';
    const mappedLayout = (legacyLayoutMap[rawLayout] ?? rawLayout) as CaptureLayoutId;
    const validLayout: CaptureLayoutId = CAPTURE_LAYOUTS.some((l) => l.id === mappedLayout)
      ? mappedLayout
      : '1x4';

    const rawX = typeof parsed.p1?.x === 'number' && Number.isFinite(parsed.p1.x) ? parsed.p1.x : 0;
    const rawZ = typeof parsed.p1?.z === 'number' && Number.isFinite(parsed.p1.z) ? parsed.p1.z : 0;
    const rawYaw =
      typeof parsed.p1?.yaw === 'number' && Number.isFinite(parsed.p1.yaw) ? parsed.p1.yaw : 0;

    return {
      v: 1,
      c1: parsed.c1,
      p1: {
        x: Math.max(validMap.bounds.minX, Math.min(validMap.bounds.maxX, rawX)),
        z: Math.max(validMap.bounds.minZ, Math.min(validMap.bounds.maxZ, rawZ)),
        yaw: rawYaw,
      },
      mapId: validMap.id,
      studioBg: validStudio,
      frameId: validFrame,
      layoutId: validLayout,
    };
  } catch {
    return null;
  }
}

export function buildInviteUrl(payload: DuoInvitePayload): string {
  const token = encodeInvitePayload(payload);
  const url = new URL(window.location.href);
  url.searchParams.set('invite', token);
  return url.toString();
}
