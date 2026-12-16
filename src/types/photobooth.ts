export {
  BODY_CHUBBINESS_PRESETS,
  BODY_HEIGHT_PRESETS,
  EXPRESSIONS,
  FACE_DETAILS,
  HAIR_COLORS,
  HAIR_STYLES,
  POSES,
  POSE_CATEGORIES,
  SKIN_TONES,
  parseHairColor,
} from '../data/characterParts';

export type {
  ExpressionId,
  ExpressionOption,
  FaceDetailId,
  FaceDetailOption,
  HairColorOption,
  HairStyleId,
  HairStyleOption,
  PoseCategoryId,
  PoseId,
  PoseOption,
  SkinToneId,
  SkinToneOption,
} from '../data/characterParts';

import type {
  ExpressionId,
  FaceDetailId,
  HairStyleId,
  PoseId,
  SkinToneId,
} from '../data/characterParts';

export type CaptureLayoutId =
  | '1x3'
  | '1x4'
  | '2x2'
  | '2x3'
  | 'double-1x4'
  | 'story-9x16';

export interface CharacterConfig {
  skinToneId: SkinToneId;
  /** Vertical stature multiplier: 0.82 (Lùn cute) -> 1.18 (Cao ráo) */
  bodyHeight: number;
  /** Horizontal chubbiness multiplier: 0.82 (Gầy) -> 1.22 (Tròn trịa chibi) */
  bodyChubbiness: number;
  hairStyleId: HairStyleId;
  hairColor: string;
  expressionId: ExpressionId;
  /** Independently toggleable face makeup & detail overlays */
  faceDetails: FaceDetailId[];
  outfitId: string;
  headAccessoryId: string;
  faceAccessoryId: string;
  handAccessoryId: string;
  poseId: PoseId;
}

export interface JoystickVector {
  x: number; // -1..1 (right positive)
  y: number; // -1..1 (up/forward positive)
  active: boolean;
}
