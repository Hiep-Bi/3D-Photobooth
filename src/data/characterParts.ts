export type SkinToneId =
  | 'porcelain'
  | 'fair'
  | 'natural'
  | 'warm'
  | 'honey'
  | 'caramel';

export type HairStyleId =
  | 'bob'
  | 'buns'
  | 'curly'
  | 'sidepart'
  | 'ponytail'
  | 'long-layer'
  | 'twin-braids'
  | 'messy-bun'
  | 'mullet'
  | 'undercut'
  | 'afro-curly'
  | 'bald';

export type ExpressionId =
  | 'happy'
  | 'wink'
  | 'cool'
  | 'derp'
  | 'starry'
  | 'pout'
  | 'cry'
  | 'sleepy'
  | 'smug'
  | 'heart-eyes';

export type FaceDetailId =
  | 'round-blush'
  | 'freckles'
  | 'nose-bandage'
  | 'mustache-beard';

export type PoseCategoryId = 'cute' | 'funny' | 'party-sport' | 'chill-ancient';

export type PoseId =
  // Nhóm Cute / Photobooth Hàn (6)
  | 'bounce'
  | 'wave'
  | 'heart'
  | 'peace'
  | 'chin-rest'
  | 'shy'
  // Nhóm Hài hước / Vô tri Trend VN (6)
  | 'pray'
  | 'siuuu'
  | 'dab'
  | 'lazy-lie'
  | 'kneel-pray'
  | 'run-deadline'
  // Nhóm Quẩy & Thể thao (3)
  | 'disco'
  | 'knee-slide'
  | 'juggle-ball'
  // Nhóm Chill & Cổ trang (3)
  | 'chill'
  | 'levitate'
  | 'martial-salute';

export interface SkinToneOption {
  id: SkinToneId;
  name: string;
  hex: string;
  blushHex: string;
  earShadowHex: string;
}

export const SKIN_TONES: SkinToneOption[] = [
  {
    id: 'porcelain',
    name: 'Trắng sứ',
    hex: '#FFF1E6',
    blushHex: '#FFA1AC',
    earShadowHex: '#F3D2C1',
  },
  {
    id: 'fair',
    name: 'Sáng hồng',
    hex: '#FFE2CE',
    blushHex: '#FF9494',
    earShadowHex: '#F2C1A7',
  },
  {
    id: 'natural',
    name: 'Tự nhiên',
    hex: '#F2C5A0',
    blushHex: '#F4847C',
    earShadowHex: '#D8A27A',
  },
  {
    id: 'warm',
    name: 'Vàng ấm',
    hex: '#E5B27E',
    blushHex: '#E5796E',
    earShadowHex: '#C78F5B',
  },
  {
    id: 'honey',
    name: 'Nâu mật',
    hex: '#C98E66',
    blushHex: '#D96D68',
    earShadowHex: '#AA704A',
  },
  {
    id: 'caramel',
    name: 'Nâu bánh mật',
    hex: '#9C6441',
    blushHex: '#C25954',
    earShadowHex: '#7B492C',
  },
];

export interface HairStyleOption {
  id: HairStyleId;
  name: string;
  desc: string;
}

export const HAIR_STYLES: HairStyleOption[] = [
  { id: 'bob', name: 'Bob Ngố', desc: 'Mái bằng ôm má' },
  { id: 'buns', name: 'Búi Na Tra', desc: 'Hai búi nơ đỏ' },
  { id: 'curly', name: 'Xoăn Mây', desc: 'Xoăn gợn mềm mại' },
  { id: 'sidepart', name: 'Side-Part', desc: 'Lãng tử rẽ ngôi' },
  { id: 'ponytail', name: 'Đuôi Ngựa', desc: 'Cột cao năng động' },
  { id: 'long-layer', name: 'Layer Dài', desc: 'Thẳng mượt nữ tính' },
  { id: 'twin-braids', name: 'Tết Hai Bên', desc: 'Bím tóc dễ thương' },
  { id: 'messy-bun', name: 'Búi Củ Tỏi', desc: 'Búi cao Messy Bun' },
  { id: 'mullet', name: 'Mullet Cá Tính', desc: 'Đuôi dài sau gáy' },
  { id: 'undercut', name: 'Undercut', desc: 'Vuốt ngược nam tính' },
  { id: 'afro-curly', name: 'Xoăn Mì Tôm', desc: 'Xù bông cực nổi' },
  { id: 'bald', name: 'Trọc / Đầu Đinh', desc: 'Vô tri · Đi chùa' },
];

export interface HairColorOption {
  id: string;
  name: string;
  /** Solid hex string or 'ombre:#rootHex:#tipHex' for 2-tone gradient */
  hex: string;
  secondaryHex?: string;
}

export const HAIR_COLORS: HairColorOption[] = [
  { id: 'ink', name: 'Đen tuyền', hex: '#232026' },
  { id: 'chestnut', name: 'Nâu hạt dẻ', hex: '#5D3A29' },
  { id: 'milktea', name: 'Vàng trà sữa', hex: '#C49A6C' },
  { id: 'burgundy', name: 'Đỏ rượu', hex: '#7A2535' },
  { id: 'smoky-blue', name: 'Xanh khói', hex: '#4A627A' },
  { id: 'pastel-pink', name: 'Hồng pastel', hex: '#F5A3C7' },
  { id: 'taro-purple', name: 'Tím khoai môn', hex: '#9B7EDE' },
  { id: 'platinum', name: 'Bạch kim', hex: '#EAECEF' },
  { id: 'moss-green', name: 'Xanh rêu', hex: '#4A6B53' },
  {
    id: 'ombre-sunset',
    name: 'Ombre 2 màu',
    hex: 'ombre:#2E1F47:#F472B6',
    secondaryHex: '#F472B6',
  },
];

export function parseHairColor(raw: string): {
  isOmbre: boolean;
  primary: string;
  secondary: string;
} {
  if (raw.startsWith('ombre:')) {
    const parts = raw.split(':');
    const primary = parts[1] || '#2E1F47';
    const secondary = parts[2] || '#F472B6';
    return { isOmbre: true, primary, secondary };
  }
  return { isOmbre: false, primary: raw || '#232026', secondary: raw || '#232026' };
}

export interface ExpressionOption {
  id: ExpressionId;
  name: string;
  tag: string;
}

export const EXPRESSIONS: ExpressionOption[] = [
  { id: 'happy', name: 'Cười tươi', tag: 'Rạng rỡ' },
  { id: 'wink', name: 'Nháy mắt', tag: 'Tinh nghịch' },
  { id: 'cool', name: 'Ngầu lòi', tag: 'Chất chơi' },
  { id: 'derp', name: 'Vô tri', tag: 'Hài hước' },
  { id: 'starry', name: 'Mắt sao UwU', tag: 'Lấp lánh' },
  { id: 'pout', name: 'Giận dỗi', tag: 'Phồng má' },
  { id: 'cry', name: 'Khóc nhè', tag: 'Tấu hài' },
  { id: 'sleepy', name: 'Ngủ gật', tag: 'Chảy dãi' },
  { id: 'smug', name: 'Nham hiểm', tag: 'Meme' },
  { id: 'heart-eyes', name: 'Mắt tim', tag: 'Si tình' },
];

export interface FaceDetailOption {
  id: FaceDetailId;
  name: string;
  shortDesc: string;
}

export const FACE_DETAILS: FaceDetailOption[] = [
  { id: 'round-blush', name: 'Má hồng tròn', shortDesc: 'Hồng phấn búp bê' },
  { id: 'freckles', name: 'Tàn nhang', shortDesc: 'Chấm nhỏ dễ thương' },
  { id: 'nose-bandage', name: 'Băng cá nhân', shortDesc: 'Dán mũi anime' },
  { id: 'mustache-beard', name: 'Râu ria hài', shortDesc: 'Râu quai nón & mép' },
];

export interface PoseOption {
  id: PoseId;
  category: PoseCategoryId;
  emoji: string;
  name: string;
  shortName: string;
}

export const POSE_CATEGORIES: { id: PoseCategoryId; label: string }[] = [
  { id: 'cute', label: 'Cute / Photobooth Hàn' },
  { id: 'funny', label: 'Hài hước / Vô tri' },
  { id: 'party-sport', label: 'Quẩy & Thể thao' },
  { id: 'chill-ancient', label: 'Chill & Cổ trang' },
];

export const POSES: PoseOption[] = [
  // 1. Nhóm Cute / Photobooth Hàn (6)
  { id: 'bounce', category: 'cute', emoji: '💃', name: 'Đứng nhún nhảy', shortName: 'Nhún nhảy' },
  { id: 'wave', category: 'cute', emoji: '👋', name: 'Vẫy tay chào', shortName: 'Vẫy tay' },
  { id: 'heart', category: 'cute', emoji: '🫶', name: 'Bắn tim trên đầu', shortName: 'Bắn tim' },
  { id: 'peace', category: 'cute', emoji: '✌️', name: 'Chữ V Peace', shortName: 'Chữ V' },
  { id: 'chin-rest', category: 'cute', emoji: '🤔', name: 'Chống cằm suy tư', shortName: 'Chống cằm' },
  { id: 'shy', category: 'cute', emoji: '😳', name: 'Ngại ngùng áp má', shortName: 'Ngại ngùng' },

  // 2. Nhóm Hài hước / Vô tri (Trend VN) (6)
  { id: 'pray', category: 'funny', emoji: '🙏', name: 'Đi chùa chắp tay', shortName: 'Đi chùa' },
  { id: 'siuuu', category: 'funny', emoji: '⚽', name: 'Ăn mừng Siuuu!', shortName: 'Siuuu!' },
  { id: 'dab', category: 'funny', emoji: '😎', name: 'Dab chất chơi', shortName: 'Dab chất' },
  { id: 'lazy-lie', category: 'funny', emoji: '🔋', name: 'Nằm dài "Hết Pin"', shortName: 'Hết pin' },
  { id: 'kneel-pray', category: 'funny', emoji: '🙇', name: 'Quỳ lạy / Xin vía', shortName: 'Xin vía' },
  { id: 'run-deadline', category: 'funny', emoji: '🏃', name: 'Chạy trốn deadline', shortName: 'Deadline' },

  // 3. Nhóm Quẩy & Thể thao (3)
  { id: 'disco', category: 'party-sport', emoji: '🕺', name: 'Nhảy Disco / Quẩy', shortName: 'Nhảy Disco' },
  { id: 'knee-slide', category: 'party-sport', emoji: '🔥', name: 'Ăn mừng trượt cỏ', shortName: 'Trượt cỏ' },
  { id: 'juggle-ball', category: 'party-sport', emoji: '🦵', name: 'Đá bóng / Tâng bóng', shortName: 'Tâng bóng' },

  // 4. Nhóm Chill & Cổ trang (3)
  { id: 'chill', category: 'chill-ancient', emoji: '🪑', name: 'Ngồi chill', shortName: 'Ngồi chill' },
  { id: 'levitate', category: 'chill-ancient', emoji: '🧘', name: 'Thiền bay lơ lửng', shortName: 'Thiền bay' },
  { id: 'martial-salute', category: 'chill-ancient', emoji: '🥋', name: 'Thế võ Cổ trang / Hành lễ', shortName: 'Hành lễ' },
];

export const BODY_HEIGHT_PRESETS = [
  { label: 'Lùn cute', value: 0.85 },
  { label: 'Chuẩn', value: 1.0 },
  { label: 'Cao ráo', value: 1.16 },
] as const;

export const BODY_CHUBBINESS_PRESETS = [
  { label: 'Gầy', value: 0.86 },
  { label: 'Chuẩn', value: 1.0 },
  { label: 'Tròn chibi', value: 1.18 },
] as const;
