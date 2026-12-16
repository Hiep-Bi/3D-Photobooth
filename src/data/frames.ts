import { CaptureLayoutId } from '../types/photobooth';
import {
  PlacedSticker,
  STICKER_CATALOG,
  drawStickerOnCanvas,
} from './stickers';

export type PhotoFilterId =
  | 'original'
  | 'film-saigon'
  | 'pastel-korea'
  | 'retro-bw'
  | 'y2k-cool'
  | 'noel-sparkle';

export interface PhotoFilterConfig {
  id: PhotoFilterId;
  name: string;
  shortDesc: string;
  cssFilter: string;
  swatchGradient: [string, string];
}

export const PHOTO_FILTERS: PhotoFilterConfig[] = [
  {
    id: 'original',
    name: 'Gốc',
    shortDesc: 'Màu 3D chuẩn nét',
    cssFilter: 'none',
    swatchGradient: ['#64748B', '#E2E8F0'],
  },
  {
    id: 'film-saigon',
    name: 'Film Sài Gòn',
    shortDesc: 'Ấm nhẹ hoài niệm',
    cssFilter: 'contrast(1.06) saturate(1.14) sepia(0.24) brightness(1.03)',
    swatchGradient: ['#B45309', '#FDE68A'],
  },
  {
    id: 'pastel-korea',
    name: 'Pastel Hàn Quốc',
    shortDesc: 'Sáng mịn dịu mắt',
    cssFilter: 'brightness(1.11) contrast(0.92) saturate(0.94)',
    swatchGradient: ['#FBCFE8', '#E0F2FE'],
  },
  {
    id: 'retro-bw',
    name: 'Đen Trắng Retro',
    shortDesc: 'Tương phản cổ điển',
    cssFilter: 'grayscale(1) contrast(1.22) brightness(1.04)',
    swatchGradient: ['#18181B', '#D4D4D8'],
  },
  {
    id: 'y2k-cool',
    name: 'Y2K Lạnh',
    shortDesc: 'Tông xanh băng mát',
    cssFilter: 'contrast(1.12) saturate(1.16) hue-rotate(-10deg) brightness(1.02)',
    swatchGradient: ['#1D4ED8', '#67E8F9'],
  },
  {
    id: 'noel-sparkle',
    name: 'Noel Lung Linh',
    shortDesc: 'Ấm áp & bokeh sáng',
    cssFilter: 'brightness(1.06) contrast(1.08) saturate(1.22)',
    swatchGradient: ['#B91C1C', '#FDE047'],
  },
];

export type CaptionFontId =
  | 'be-vietnam'
  | 'dancing-script'
  | 'patrick-hand'
  | 'playfair-display';

export interface CaptionFontConfig {
  id: CaptionFontId;
  name: string;
  cssFamily: string;
  weight: string;
  scaleBoost: number;
}

export const CAPTION_FONTS: CaptionFontConfig[] = [
  {
    id: 'be-vietnam',
    name: 'Be Vietnam Pro',
    cssFamily: '"Be Vietnam Pro", sans-serif',
    weight: '700',
    scaleBoost: 1,
  },
  {
    id: 'dancing-script',
    name: 'Dancing Script',
    cssFamily: '"Dancing Script", cursive',
    weight: '700',
    scaleBoost: 1.32,
  },
  {
    id: 'patrick-hand',
    name: 'Patrick Hand',
    cssFamily: '"Patrick Hand", cursive',
    weight: '400',
    scaleBoost: 1.18,
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    cssFamily: '"Playfair Display", serif',
    weight: '700',
    scaleBoost: 1.04,
  },
];

export interface CaptionColorOption {
  id: string;
  name: string;
  hex: string; // 'auto' uses frame.textColor
  previewHex: string;
}

export const CAPTION_COLORS: CaptionColorOption[] = [
  { id: 'auto', name: 'Theo khung', hex: 'auto', previewHex: '#F59E0B' },
  { id: 'white', name: 'Trắng', hex: '#FFFFFF', previewHex: '#FFFFFF' },
  { id: 'cream', name: 'Vàng kem', hex: '#FEF08A', previewHex: '#FEF08A' },
  { id: 'pink', name: 'Hồng phấn', hex: '#F9A8D4', previewHex: '#F9A8D4' },
  { id: 'sky', name: 'Xanh băng', hex: '#BAE6FD', previewHex: '#BAE6FD' },
  { id: 'red', name: 'Đỏ son', hex: '#DC2626', previewHex: '#DC2626' },
  { id: 'ink', name: 'Đen mực', hex: '#1C1917', previewHex: '#1C1917' },
];

export type FrameCategoryId =
  | 'basic-pastel'
  | 'noel2026'
  | 'tet2027'
  | 'vietnam'
  | 'korea';

export const FRAME_CATEGORIES: { id: FrameCategoryId; name: string }[] = [
  { id: 'basic-pastel', name: 'Basic & Pastel' },
  { id: 'noel2026', name: 'Noel 2026' },
  { id: 'tet2027', name: 'Tết 2027 & Recap' },
  { id: 'vietnam', name: 'Bản sắc Việt' },
  { id: 'korea', name: 'Photobooth Hàn' },
];

export type FrameId =
  | 'basic-white'
  | 'basic-matte-black'
  | 'pastel-pink'
  | 'pastel-baby-blue'
  | 'pastel-butter'
  | 'pastel-lavender'
  | 'gingham-pink'
  | 'gingham-blue'
  | 'noel-classic'
  | 'noel-tropical'
  | 'candy-pastel'
  | 'year-review-2026'
  | 'tet-sac-son-2027'
  | 'lich-bloc-xua'
  | 'tem-sai-gon'
  | 'tranh-thuy-mac'
  | 'aquarium-ocean'
  | 'film-y2k';

export interface Frame2DConfig {
  id: FrameId;
  category: FrameCategoryId;
  name: string;
  subtitle: string;
  bgColor: string;
  accentColor: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  swatchColors: [string, string];
  isMinimalist?: boolean;
  pattern?: 'gingham-pink' | 'gingham-blue';
}

export interface CaptureLayoutSpec {
  id: CaptureLayoutId;
  name: string;
  shortName: string;
  badge: string;
  shotCount: number;
  width: number;
  height: number;
  description: string;
}

export const CAPTURE_LAYOUTS: CaptureLayoutSpec[] = [
  {
    id: '1x3',
    name: 'Dải 3 ô dọc (1×3)',
    shortName: '1×3 Dọc',
    badge: '3 ô dọc',
    shotCount: 3,
    width: 760,
    height: 1860,
    description: 'Dải 3 khoảnh khắc nhỏ gọn',
  },
  {
    id: '1x4',
    name: 'Dải 4 ô kinh điển (1×4)',
    shortName: '1×4 Dải',
    badge: '4 ô kinh điển',
    shotCount: 4,
    width: 760,
    height: 2280,
    description: 'Dải 4 ô dọc chuẩn Life4Cuts',
  },
  {
    id: '2x2',
    name: 'Lưới 4 ô vuông (2×2)',
    shortName: '2×2 Vuông',
    badge: '4 ô vuông',
    shotCount: 4,
    width: 1200,
    height: 1480,
    description: 'Lưới 4 ô vuông cân đối',
  },
  {
    id: '2x3',
    name: 'Lưới 6 ô (2×3)',
    shortName: '2×3 Lưới',
    badge: '6 ô',
    shotCount: 6,
    width: 1200,
    height: 1800,
    description: '6 tấm kỷ niệm 2×3',
  },
  {
    id: 'double-1x4',
    name: '2 Dải 4 ô song song',
    shortName: '2 Dải 1×4',
    badge: 'Nhân đôi cắt',
    shotCount: 4,
    width: 1520,
    height: 2280,
    description: 'Tự động nhân đôi 2 dải để in & cắt đôi',
  },
  {
    id: 'story-9x16',
    name: 'Story 9:16',
    shortName: 'Story 9:16',
    badge: '1 tấm lớn',
    shotCount: 1,
    width: 1080,
    height: 1920,
    description: '1 tấm toàn màn hình đăng Story',
  },
];

export const PHOTO_FRAMES: Frame2DConfig[] = [
  // ================= BASIC & PASTEL (LIFE4CUTS / PHOTOXINHH) =================
  {
    id: 'basic-white',
    category: 'basic-pastel',
    name: 'Trắng Tinh',
    subtitle: 'Tối giản · Chuẩn tiệm Hàn',
    bgColor: '#FFFFFF',
    accentColor: '#F472B6',
    textColor: '#18181B',
    mutedTextColor: '#71717A',
    borderColor: '#E4E4E7',
    swatchColors: ['#FFFFFF', '#F4F4F5'],
    isMinimalist: true,
  },
  {
    id: 'basic-matte-black',
    category: 'basic-pastel',
    name: 'Đen Nhám',
    subtitle: 'Chic · Sang mịn tối giản',
    bgColor: '#18181B',
    accentColor: '#F472B6',
    textColor: '#FAFAFA',
    mutedTextColor: '#A1A1AA',
    borderColor: '#27272A',
    swatchColors: ['#18181B', '#3F3F46'],
    isMinimalist: true,
  },
  {
    id: 'pastel-pink',
    category: 'basic-pastel',
    name: 'Hồng Pastel',
    subtitle: 'Ngọt ngào · PhotoXinhh',
    bgColor: '#FCE7F3',
    accentColor: '#EC4899',
    textColor: '#831843',
    mutedTextColor: '#BE185D',
    borderColor: '#F9A8D4',
    swatchColors: ['#FCE7F3', '#F9A8D4'],
    isMinimalist: true,
  },
  {
    id: 'pastel-baby-blue',
    category: 'basic-pastel',
    name: 'Xanh Baby',
    subtitle: 'Trong trẻo · Tươi mát',
    bgColor: '#DBEAFE',
    accentColor: '#3B82F6',
    textColor: '#1E3A8A',
    mutedTextColor: '#2563EB',
    borderColor: '#93C5FD',
    swatchColors: ['#DBEAFE', '#93C5FD'],
    isMinimalist: true,
  },
  {
    id: 'pastel-butter',
    category: 'basic-pastel',
    name: 'Vàng Bơ',
    subtitle: 'Kem bơ ấm áp dễ thương',
    bgColor: '#FEF9C3',
    accentColor: '#EAB308',
    textColor: '#713F12',
    mutedTextColor: '#A16207',
    borderColor: '#FDE047',
    swatchColors: ['#FEF9C3', '#FDE047'],
    isMinimalist: true,
  },
  {
    id: 'pastel-lavender',
    category: 'basic-pastel',
    name: 'Tím Lavender',
    subtitle: 'Mộng mơ · Nhẹ nhàng',
    bgColor: '#EDE9FE',
    accentColor: '#8B5CF6',
    textColor: '#4C1D95',
    mutedTextColor: '#6D28D9',
    borderColor: '#C4B5FD',
    swatchColors: ['#EDE9FE', '#C4B5FD'],
    isMinimalist: true,
  },
  {
    id: 'gingham-pink',
    category: 'basic-pastel',
    name: 'Caro Gingham Hồng',
    subtitle: 'Kẻ caro picnic Hàn Quốc',
    bgColor: '#FFF5F8',
    accentColor: '#EC4899',
    textColor: '#831843',
    mutedTextColor: '#BE185D',
    borderColor: '#F9A8D4',
    swatchColors: ['#FFF5F8', '#F472B6'],
    isMinimalist: true,
    pattern: 'gingham-pink',
  },
  {
    id: 'gingham-blue',
    category: 'basic-pastel',
    name: 'Caro Gingham Xanh',
    subtitle: 'Kẻ caro xanh baby dịu mắt',
    bgColor: '#F0F9FF',
    accentColor: '#0284C7',
    textColor: '#0C4A6E',
    mutedTextColor: '#0369A1',
    borderColor: '#7DD3FC',
    swatchColors: ['#F0F9FF', '#38BDF8'],
    isMinimalist: true,
    pattern: 'gingham-blue',
  },

  // ================= NOEL 2026 =================
  {
    id: 'noel-classic',
    category: 'noel2026',
    name: 'Noel Đỏ Xanh Classic',
    subtitle: 'Vòng thông, đèn nháy · 2026',
    bgColor: '#143D2B',
    accentColor: '#DC2626',
    textColor: '#FFFBEB',
    mutedTextColor: '#FDE68A',
    borderColor: '#F59E0B',
    swatchColors: ['#143D2B', '#DC2626'],
  },
  {
    id: 'noel-tropical',
    category: 'noel2026',
    name: 'Noel Nhiệt Đới Sài Gòn',
    subtitle: 'Lá cọ xanh & bông tuyết',
    bgColor: '#FFF7ED',
    accentColor: '#15803D',
    textColor: '#1E293B',
    mutedTextColor: '#0F766E',
    borderColor: '#38BDF8',
    swatchColors: ['#15803D', '#38BDF8'],
  },
  {
    id: 'candy-pastel',
    category: 'noel2026',
    name: 'Kẹo Gậy Pastel',
    subtitle: 'Sọc hồng bạc hà ngọt ngào',
    bgColor: '#FFF1F5',
    accentColor: '#F43F5E',
    textColor: '#881337',
    mutedTextColor: '#0F766E',
    borderColor: '#FDA4AF',
    swatchColors: ['#FDA4AF', '#99F6E4'],
  },

  // ================= TẾT 2027 & TỔNG KẾT =================
  {
    id: 'year-review-2026',
    category: 'tet2027',
    name: 'Year in Review 2026',
    subtitle: 'Bìa tạp chí đen vàng Gold',
    bgColor: '#111114',
    accentColor: '#EAB308',
    textColor: '#FEF9C3',
    mutedTextColor: '#D4AF37',
    borderColor: '#CA8A04',
    swatchColors: ['#111114', '#EAB308'],
  },
  {
    id: 'tet-sac-son-2027',
    category: 'tet2027',
    name: 'Sắc Son Tết 2027',
    subtitle: 'Hoa mai, hoa đào & câu đối',
    bgColor: '#991B1B',
    accentColor: '#FACC15',
    textColor: '#FEF3C7',
    mutedTextColor: '#FDBA74',
    borderColor: '#F59E0B',
    swatchColors: ['#991B1B', '#FACC15'],
  },
  {
    id: 'lich-bloc-xua',
    category: 'tet2027',
    name: 'Tờ Lịch Bloc Xưa',
    subtitle: 'Giấy ngà cổ điển · Đỏ son',
    bgColor: '#FBF5E6',
    accentColor: '#C8232C',
    textColor: '#1C1917',
    mutedTextColor: '#991B1B',
    borderColor: '#DC2626',
    swatchColors: ['#FBF5E6', '#C8232C'],
  },

  // ================= BẢN SẮC VIỆT & CỔ TRANG =================
  {
    id: 'tem-sai-gon',
    category: 'vietnam',
    name: 'Tem Bưu Điện Sài Gòn',
    subtitle: 'Vàng cổ điển, răng cưa, dấu mộc',
    bgColor: '#F6E7C1',
    accentColor: '#9A3412',
    textColor: '#431407',
    mutedTextColor: '#92400E',
    borderColor: '#B45309',
    swatchColors: ['#F6E7C1', '#9A3412'],
  },
  {
    id: 'tranh-thuy-mac',
    category: 'vietnam',
    name: 'Cuộn Tranh Thủy Mặc',
    subtitle: 'Giấy xuyến chỉ & ấn triện đỏ',
    bgColor: '#F2EDE2',
    accentColor: '#B91C1C',
    textColor: '#1C1917',
    mutedTextColor: '#57534E',
    borderColor: '#44403C',
    swatchColors: ['#E7E0D0', '#B91C1C'],
  },

  // ================= PHOTOBOOTH HÀN =================
  {
    id: 'aquarium-ocean',
    category: 'korea',
    name: 'Aquarium Xanh Đại Dương',
    subtitle: 'Bong bóng biển xanh mộng mơ',
    bgColor: '#0E4A6F',
    accentColor: '#7DD3FC',
    textColor: '#F0F9FF',
    mutedTextColor: '#BAE6FD',
    borderColor: '#38BDF8',
    swatchColors: ['#0E4A6F', '#7DD3FC'],
  },
  {
    id: 'film-y2k',
    category: 'korea',
    name: 'Cuộn Phim Nhựa Y2K',
    subtitle: 'Đục lỗ 35mm · Timecode cam',
    bgColor: '#16161A',
    accentColor: '#FB923C',
    textColor: '#F8FAFC',
    mutedTextColor: '#FDBA74',
    borderColor: '#3F3F46',
    swatchColors: ['#16161A', '#FB923C'],
  },
];

export function resolveCustomFrameColors(hex: string): {
  bgColor: string;
  textColor: string;
  mutedTextColor: string;
  accentColor: string;
  borderColor: string;
} {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const isLight = luminance > 155;

  return {
    bgColor: `#${full}`,
    textColor: isLight ? '#18181B' : '#FAFAFA',
    mutedTextColor: isLight ? '#52525B' : '#D4D4D8',
    accentColor: isLight ? '#EC4899' : '#F9A8D4',
    borderColor: isLight ? 'rgba(24, 24, 27, 0.14)' : 'rgba(255, 255, 255, 0.22)',
  };
}

function drawGinghamPattern(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  baseColor: string,
  stripeColor: string
) {
  ctx.save();
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, W, H);
  const cell = 38;
  ctx.fillStyle = stripeColor;
  for (let x = 0; x < W; x += cell * 2) {
    ctx.fillRect(x, 0, cell, H);
  }
  for (let y = 0; y < H; y += cell * 2) {
    ctx.fillRect(0, y, W, cell);
  }
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius: number,
  filterId: PhotoFilterId = 'original',
  slotIndex = 0
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, dh, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }

  const filterSpec = PHOTO_FILTERS.find((f) => f.id === filterId) ?? PHOTO_FILTERS[0];
  if (filterSpec.cssFilter !== 'none') {
    ctx.filter = filterSpec.cssFilter;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.filter = 'none';

  // Rich cross-browser Canvas 2D color grading & lighting overlays
  if (filterId === 'film-saigon') {
    const warmGrad = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    warmGrad.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
    warmGrad.addColorStop(1, 'rgba(180, 83, 9, 0.12)');
    ctx.fillStyle = warmGrad;
    ctx.fillRect(dx, dy, dw, dh);
    const vig = ctx.createRadialGradient(
      dx + dw / 2,
      dy + dh / 2,
      Math.min(dw, dh) * 0.32,
      dx + dw / 2,
      dy + dh / 2,
      Math.max(dw, dh) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(42, 22, 8, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(dx, dy, dw, dh);
  } else if (filterId === 'pastel-korea') {
    const pastelGrad = ctx.createLinearGradient(dx, dy, dx, dy + dh);
    pastelGrad.addColorStop(0, 'rgba(255, 228, 242, 0.16)');
    pastelGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
    pastelGrad.addColorStop(1, 'rgba(224, 242, 254, 0.16)');
    ctx.fillStyle = pastelGrad;
    ctx.fillRect(dx, dy, dw, dh);
  } else if (filterId === 'retro-bw') {
    const vig = ctx.createRadialGradient(
      dx + dw / 2,
      dy + dh / 2,
      Math.min(dw, dh) * 0.3,
      dx + dw / 2,
      dy + dh / 2,
      Math.max(dw, dh) * 0.74
    );
    vig.addColorStop(0, 'rgba(255,255,255,0.03)');
    vig.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(dx, dy, dw, dh);
  } else if (filterId === 'y2k-cool') {
    const y2kGrad = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    y2kGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    y2kGrad.addColorStop(0.6, 'rgba(99, 102, 241, 0.08)');
    y2kGrad.addColorStop(1, 'rgba(236, 72, 153, 0.12)');
    ctx.fillStyle = y2kGrad;
    ctx.fillRect(dx, dy, dw, dh);
  } else if (filterId === 'noel-sparkle') {
    const glow = ctx.createRadialGradient(
      dx + dw * 0.5,
      dy + dh * 0.35,
      10,
      dx + dw * 0.5,
      dy + dh * 0.5,
      Math.max(dw, dh) * 0.75
    );
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.12)');
    glow.addColorStop(1, 'rgba(185, 28, 28, 0.12)');
    ctx.fillStyle = glow;
    ctx.fillRect(dx, dy, dw, dh);

    const bokehSeed = slotIndex * 3;
    const bokehSpots: [number, number, number, string][] = [
      [0.12, 0.14, 0.045, 'rgba(254, 240, 138, 0.48)'],
      [0.86, 0.16, 0.055, 'rgba(253, 224, 71, 0.42)'],
      [0.2, 0.28, 0.025, 'rgba(255, 255, 255, 0.52)'],
      [0.82, 0.78, 0.042, 'rgba(251, 146, 60, 0.38)'],
      [0.14, 0.82, 0.036, 'rgba(254, 249, 195, 0.44)'],
      [0.9, 0.38, 0.022, 'rgba(255, 255, 255, 0.46)'],
    ];
    bokehSpots.forEach(([nx, ny, nr, col], idx) => {
      const shiftX = ((idx + bokehSeed) % 2 === 0 ? 1 : -1) * 0.02;
      const cx = dx + dw * (nx + shiftX);
      const cy = dy + dh * ny;
      const r = Math.min(dw, dh) * nr;
      const orb = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      orb.addColorStop(0, col);
      orb.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

function drawFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.54, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.62);
    ctx.lineTo(-r * 0.22, -r * 0.8);
    ctx.moveTo(0, -r * 0.62);
    ctx.lineTo(r * 0.22, -r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPalmFrond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#15803D';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(55, -22, 110, 8);
  ctx.stroke();
  ctx.fillStyle = '#16A34A';
  for (let i = 1; i <= 7; i++) {
    const px = i * 14;
    const py = -Math.sin((i / 7) * Math.PI) * 14;
    ctx.beginPath();
    ctx.ellipse(px, py - 14, 5, 18, -0.35, 0, Math.PI * 2);
    ctx.ellipse(px, py + 14, 5, 16, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRedSeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  text: string
) {
  ctx.save();
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.roundRect(x - size / 2, y - size / 2, size, size, 6);
  ctx.fill();
  ctx.strokeStyle = '#FEE2E2';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x - size / 2 + 5, y - size / 2 + 5, size - 10, size - 10);
  ctx.fillStyle = '#FFF5F5';
  ctx.font = `800 ${Math.round(size * 0.36)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawSprockets(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.fillStyle = '#2A2A32';
  const holeW = 20;
  const holeH = 28;
  for (let y = 34; y < H - 34; y += 54) {
    ctx.beginPath();
    ctx.roundRect(14, y, holeW, holeH, 5);
    ctx.roundRect(W - 14 - holeW, y, holeW, holeH, 5);
    ctx.fill();
  }
  ctx.restore();
}

function drawStampPerforations(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.fillStyle = '#3B2314';
  const r = 11;
  const step = 32;
  for (let x = 16; x < W; x += step) {
    ctx.beginPath();
    ctx.arc(x, 0, r, 0, Math.PI * 2);
    ctx.arc(x, H, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 16; y < H; y += step) {
    ctx.beginPath();
    ctx.arc(0, y, r, 0, Math.PI * 2);
    ctx.arc(W, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export interface ComposePhotoParams {
  shots: string[];
  layoutId: CaptureLayoutId;
  frameId: FrameId;
  customFrameColor?: string | null;
  filterId?: PhotoFilterId;
  caption: string;
  captionFontId?: CaptionFontId;
  captionColor?: string;
  showFilmDateStamp?: boolean;
  stickers?: PlacedSticker[];
  locationName: string;
  coordinates: string;
}

type SinglePanelLayoutId = '1x3' | '1x4' | '2x2' | '2x3' | 'story-9x16';

function renderSinglePanel(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  W: number,
  H: number,
  panelLayout: SinglePanelLayoutId,
  loadedImages: HTMLImageElement[],
  frame: Frame2DConfig,
  customFrameColor: string | null | undefined,
  filterId: PhotoFilterId,
  cleanCaption: string,
  fontSpec: CaptionFontConfig,
  captionColor: string,
  showFilmDateStamp: boolean,
  locationName: string,
  coordinates: string,
  dateLabel: string,
  year: number
) {
  ctx.save();
  ctx.translate(offsetX, 0);
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();

  const useCustomColor = Boolean(customFrameColor);
  const customPalette = useCustomColor
    ? resolveCustomFrameColors(customFrameColor!)
    : null;

  const isMinimalist = useCustomColor || Boolean(frame.isMinimalist);
  const bgColor = customPalette ? customPalette.bgColor : frame.bgColor;
  const textColor = customPalette ? customPalette.textColor : frame.textColor;
  const mutedTextColor = customPalette
    ? customPalette.mutedTextColor
    : frame.mutedTextColor;
  const accentColor = customPalette ? customPalette.accentColor : frame.accentColor;
  const borderColor = customPalette ? customPalette.borderColor : frame.borderColor;
  const isFilm = !useCustomColor && frame.id === 'film-y2k';

  // 1. Base background + thematic or minimalist pattern artwork
  if (!useCustomColor && frame.pattern === 'gingham-pink') {
    drawGinghamPattern(ctx, W, H, '#FFF5F8', 'rgba(244, 114, 182, 0.22)');
  } else if (!useCustomColor && frame.pattern === 'gingham-blue') {
    drawGinghamPattern(ctx, W, H, '#F0F9FF', 'rgba(56, 189, 248, 0.22)');
  } else {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);
  }

  if (!isMinimalist) {
    if (frame.id === 'noel-classic') {
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 14;
      ctx.strokeRect(18, 18, W - 36, H - 36);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 38);
      ctx.quadraticCurveTo(W / 2, 72, W - 40, 38);
      ctx.stroke();
      const bulbCols = ['#FDE047', '#EF4444', '#38BDF8', '#4ADE80', '#F472B6'];
      for (let i = 0; i < 11; i++) {
        const t = (i + 0.5) / 11;
        const bx = 54 + t * (W - 108);
        const by = 40 + Math.sin(t * Math.PI) * 18;
        ctx.fillStyle = bulbCols[i % bulbCols.length];
        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSnowflake(ctx, 84, H - 92, 26, 'rgba(253, 224, 71, 0.72)');
      drawSnowflake(ctx, W - 84, H - 92, 26, 'rgba(253, 224, 71, 0.72)');
    } else if (frame.id === 'noel-tropical') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#E0F2FE');
      grad.addColorStop(1, '#FFF7ED');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      drawPalmFrond(ctx, 22, 118, -0.35, 1.05);
      drawPalmFrond(ctx, W - 22, 118, Math.PI + 0.35, 1.05);
      drawSnowflake(ctx, 110, 74, 22, '#0284C7');
      drawSnowflake(ctx, W - 110, 74, 22, '#0284C7');
      drawSnowflake(ctx, 90, H - 95, 24, '#38BDF8');
      drawSnowflake(ctx, W - 90, H - 95, 24, '#38BDF8');
    } else if (frame.id === 'candy-pastel') {
      ctx.save();
      for (let x = -H; x < W + H; x += 48) {
        ctx.fillStyle = x % 96 === 0 ? '#FDA4AF' : '#99F6E4';
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 24, 0);
        ctx.lineTo(x - H + 24, H);
        ctx.lineTo(x - H, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#FFF7F9';
      ctx.beginPath();
      ctx.roundRect(28, 28, W - 56, H - 56, 22);
      ctx.fill();
      ctx.restore();
    } else if (frame.id === 'year-review-2026') {
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 4;
      ctx.strokeRect(26, 26, W - 52, H - 52);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(38, 38, W - 76, H - 76);
    } else if (frame.id === 'tet-sac-son-2027') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#A61B1B');
      grad.addColorStop(1, '#751010');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      drawFlower(ctx, 84, 84, 26, '#FDE047', '#D97706');
      drawFlower(ctx, 134, 62, 16, '#FDE047', '#D97706');
      drawFlower(ctx, W - 84, 84, 26, '#F9A8D4', '#BE185D');
      drawFlower(ctx, W - 134, 62, 16, '#F9A8D4', '#BE185D');

      [56, W - 56].forEach((cx, i) => {
        ctx.fillStyle = '#DC2626';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.5;
        ctx.fillRect(cx - 18, H - 184, 36, 132);
        ctx.strokeRect(cx - 18, H - 184, 36, 132);
        ctx.fillStyle = '#FEF08A';
        ctx.font = '800 18px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        const chars = i === 0 ? ['AN', 'KHANG', '2027'] : ['VẠN', 'SỰ', 'LỘC'];
        chars.forEach((ch, ci) => ctx.fillText(ch, cx, H - 150 + ci * 36));
      });
    } else if (frame.id === 'lich-bloc-xua') {
      ctx.fillStyle = '#C8232C';
      ctx.fillRect(0, 0, W, 146);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(0, 142, W, 6);
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(W * 0.34, 14, 48, 10);
      ctx.fillRect(W * 0.66 - 48, 14, 48, 10);
      ctx.strokeStyle = '#C8232C';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 160, W - 48, H - 184);
    } else if (frame.id === 'tem-sai-gon') {
      drawStampPerforations(ctx, W, H);
      ctx.strokeStyle = '#9A3412';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(30, 30, W - 60, H - 60);
      ctx.setLineDash([]);

      ctx.save();
      ctx.translate(W - 115, H - 108);
      ctx.rotate(-0.18);
      ctx.strokeStyle = 'rgba(154, 52, 18, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(154, 52, 18, 0.85)';
      ctx.font = '800 15px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BƯU ĐIỆN', 0, -10);
      ctx.fillText('SÀI GÒN', 0, 10);
      ctx.font = '600 12px monospace';
      ctx.fillText('2026', 0, 26);
      ctx.restore();
    } else if (frame.id === 'tranh-thuy-mac') {
      ctx.fillStyle = '#3F2E21';
      ctx.fillRect(0, 0, W, 24);
      ctx.fillRect(0, H - 24, W, 24);
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(0, 24, W, 5);
      ctx.fillRect(0, H - 29, W, 5);
      ctx.fillStyle = 'rgba(28, 25, 23, 0.06)';
      ctx.beginPath();
      ctx.moveTo(0, H - 29);
      ctx.quadraticCurveTo(W * 0.25, H - 190, W * 0.55, H - 95);
      ctx.quadraticCurveTo(W * 0.8, H - 180, W, H - 80);
      ctx.lineTo(W, H - 29);
      ctx.closePath();
      ctx.fill();
      drawRedSeal(ctx, W - 92, H - 104, 62, 'VIỆT');
    } else if (frame.id === 'aquarium-ocean') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0C4A6E');
      grad.addColorStop(0.5, '#0369A1');
      grad.addColorStop(1, '#082F49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 3;
      [
        [78, 86, 22],
        [114, 122, 11],
        [W - 86, 94, 26],
        [W - 120, 62, 12],
        [94, H - 112, 24],
        [W - 92, H - 96, 20],
      ].forEach(([bx, by, br]) => {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (frame.id === 'film-y2k') {
      drawSprockets(ctx, W, H);
    }
  }

  // 2. Compute photo slot boxes for all Korean photobooth layouts
  const slots: { x: number; y: number; w: number; h: number }[] = [];
  const isNarrowStrip = panelLayout === '1x3' || panelLayout === '1x4';

  if (panelLayout === 'story-9x16') {
    const padX = isFilm ? 62 : isMinimalist ? 52 : 58;
    const topH = isMinimalist ? 56 : 166;
    const bottomH = isMinimalist ? 290 : 266;
    slots.push({ x: padX, y: topH, w: W - padX * 2, h: H - topH - bottomH });
  } else if (panelLayout === '1x3') {
    const padX = isFilm ? 60 : isMinimalist ? 46 : 54;
    const topH = isMinimalist ? 48 : 162;
    const bottomH = isMinimalist ? 276 : 236;
    const gap = 22;
    const slotH = (H - topH - bottomH - gap * 2) / 3;
    const slotW = W - padX * 2;
    for (let i = 0; i < 3; i++) {
      slots.push({ x: padX, y: topH + i * (slotH + gap), w: slotW, h: slotH });
    }
  } else if (panelLayout === '1x4') {
    const padX = isFilm ? 60 : isMinimalist ? 44 : 54;
    const topH = isMinimalist ? 44 : 164;
    const bottomH = isMinimalist ? 286 : 240;
    const gap = 20;
    const slotH = (H - topH - bottomH - gap * 3) / 4;
    const slotW = W - padX * 2;
    for (let i = 0; i < 4; i++) {
      slots.push({ x: padX, y: topH + i * (slotH + gap), w: slotW, h: slotH });
    }
  } else if (panelLayout === '2x2') {
    const padX = isFilm ? 64 : isMinimalist ? 52 : 58;
    const topH = isMinimalist ? 54 : 182;
    const bottomH = isMinimalist ? 256 : 224;
    const gap = 24;
    const slotW = (W - padX * 2 - gap) / 2;
    const slotH = (H - topH - bottomH - gap) / 2;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        slots.push({
          x: padX + c * (slotW + gap),
          y: topH + r * (slotH + gap),
          w: slotW,
          h: slotH,
        });
      }
    }
  } else {
    // 2x3 grid
    const padX = isFilm ? 64 : isMinimalist ? 52 : 58;
    const topH = isMinimalist ? 52 : 192;
    const bottomH = isMinimalist ? 250 : 220;
    const gapX = 24;
    const gapY = 22;
    const slotW = (W - padX * 2 - gapX) / 2;
    const slotH = (H - topH - bottomH - gapY * 2) / 3;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        slots.push({
          x: padX + c * (slotW + gapX),
          y: topH + r * (slotH + gapY),
          w: slotW,
          h: slotH,
        });
      }
    }
  }

  // 3. Render photos cleanly into slots with color filter + optional film date stamp
  const cornerRadius = isMinimalist ? 6 : isFilm ? 8 : 16;
  slots.forEach((slot, idx) => {
    const img = loadedImages[idx % loadedImages.length];
    drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h, cornerRadius, filterId, idx);

    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = isMinimalist ? 2 : 2.5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, cornerRadius);
    ctx.stroke();
    ctx.restore();

    if (showFilmDateStamp) {
      ctx.save();
      const stampFontPx =
        panelLayout === 'story-9x16' ? 30 : isNarrowStrip ? 21 : 20;
      ctx.font = `700 ${stampFontPx}px "Courier New", Courier, monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.shadowColor = 'rgba(234, 88, 12, 0.9)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#FF922B';
      const padRight = panelLayout === 'story-9x16' ? 22 : 14;
      const padBottom = panelLayout === 'story-9x16' ? 18 : 12;
      ctx.fillText(
        dateLabel,
        slot.x + slot.w - padRight,
        slot.y + slot.h - padBottom
      );
      ctx.restore();
    } else if (isFilm) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 146, 60, 0.9)';
      ctx.font = '700 18px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`'26  0${idx + 1}A`, slot.x + slot.w - 14, slot.y + slot.h - 14);
      ctx.restore();
    }
  });

  // 4. Typography — Minimalist Korean Chin vs Thematic Header + Footer
  if (isMinimalist) {
    // Clean Korean Life4Cuts / PhotoXinhh generous bottom chin
    const chinTop =
      panelLayout === 'story-9x16'
        ? H - 290
        : panelLayout === '1x4'
          ? H - 286
          : panelLayout === '1x3'
            ? H - 276
            : panelLayout === '2x2'
              ? H - 256
              : H - 250;
    const chinCenterY = chinTop + (H - chinTop) / 2;

    // Optional crisp backdrop pill behind bottom text for gingham patterns so text stays ultra legible
    if (!useCustomColor && frame.pattern) {
      ctx.save();
      ctx.fillStyle =
        frame.pattern === 'gingham-pink'
          ? 'rgba(255, 250, 252, 0.86)'
          : 'rgba(248, 252, 255, 0.86)';
      ctx.beginPath();
      ctx.roundRect(44, chinTop + 26, W - 88, H - chinTop - 52, 16);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Brand stamp (clean geometric sans-serif, tracked wide)
    ctx.fillStyle = textColor;
    const brandSize = isNarrowStrip ? 30 : 38;
    ctx.font = `800 ${brandSize}px "Plus Jakarta Sans", "Be Vietnam Pro", sans-serif`;
    ctx.fillText('VIỆT BOOTH 3D', W / 2, chinCenterY - 46);

    // Subtle accent divider dot/bar
    ctx.fillStyle = accentColor;
    ctx.fillRect(W / 2 - 28, chinCenterY - 18, 56, 3);

    // User custom caption
    ctx.fillStyle = captionColor === 'auto' ? textColor : captionColor;
    const baseCaptionPx = isNarrowStrip ? 25 : 32;
    const captionFontSize = Math.round(baseCaptionPx * fontSpec.scaleBoost);
    ctx.font = `${fontSpec.weight} ${captionFontSize}px ${fontSpec.cssFamily}`;

    const maxLineWidth = W - 120;
    const words = cleanCaption.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxLineWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    const displayLine = lines[0] ?? cleanCaption;
    ctx.fillText(displayLine, W / 2, chinCenterY + 18);

    // Date & location metadata in crisp sans-serif
    ctx.fillStyle = mutedTextColor;
    ctx.font = `600 ${isNarrowStrip ? 18 : 22}px "Be Vietnam Pro", sans-serif`;
    ctx.fillText(`${locationName}  ·  ${dateLabel}`, W / 2, chinCenterY + 62);
    ctx.restore();
  } else {
    // Seasonal / Thematic Header Typography
    ctx.save();
    const headerMap: Partial<Record<FrameId, string>> = {
      'noel-classic': 'GIÁNG SINH AN LÀNH 2026',
      'noel-tropical': 'NOEL SÀI GÒN · 2026',
      'candy-pastel': 'SWEET NOEL 2026',
      'year-review-2026': 'YEAR IN REVIEW · 2026',
      'tet-sac-son-2027': 'CHÚC MỪNG NĂM MỚI 2027',
      'lich-bloc-xua': `LỊCH VIỆT NAM · ${year}`,
      'tem-sai-gon': 'BƯU CHÍNH VIỆT NAM',
      'tranh-thuy-mac': 'DU XUÂN THỦY MẶC',
      'aquarium-ocean': 'BLUE AQUARIUM BOOTH',
      'film-y2k': 'Y2K 35MM · VIỆT BOOTH',
    };

    const titleColor = frame.id === 'lich-bloc-xua' ? '#FEF08A' : textColor;
    const subColor = frame.id === 'lich-bloc-xua' ? '#FFE4E6' : mutedTextColor;

    ctx.fillStyle = titleColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${isNarrowStrip ? 30 : 38}px "Plus Jakarta Sans", "Be Vietnam Pro", sans-serif`;
    ctx.fillText(
      headerMap[frame.id] ?? 'VIỆT BOOTH 3D',
      W / 2,
      panelLayout === '2x3' || panelLayout === '2x2' ? 86 : 80
    );

    ctx.fillStyle = subColor;
    ctx.font = `600 ${isNarrowStrip ? 19 : 22}px "Be Vietnam Pro", sans-serif`;
    ctx.fillText(
      `${locationName}  ·  ${dateLabel}`,
      W / 2,
      panelLayout === '2x3' || panelLayout === '2x2' ? 132 : 122
    );
    ctx.restore();

    // Footer Caption & Coordinates
    ctx.save();
    const footerCenterY =
      panelLayout === 'story-9x16'
        ? H - 134
        : isNarrowStrip
          ? H - 122
          : H - 112;

    ctx.fillStyle = accentColor;
    ctx.fillRect(W / 2 - 44, footerCenterY - 58, 88, 4);

    ctx.fillStyle = captionColor === 'auto' ? textColor : captionColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const baseCaptionPx = isNarrowStrip ? 27 : 35;
    const captionFontSize = Math.round(baseCaptionPx * fontSpec.scaleBoost);
    ctx.font = `${fontSpec.weight} ${captionFontSize}px ${fontSpec.cssFamily}`;

    const maxLineWidth = W - 180;
    const words = cleanCaption.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxLineWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    const displayLines = lines.slice(0, 2);

    if (displayLines.length === 1) {
      ctx.fillText(displayLines[0], W / 2, footerCenterY - 6);
    } else {
      ctx.fillText(displayLines[0], W / 2, footerCenterY - 22);
      ctx.fillText(displayLines[1], W / 2, footerCenterY + 20);
    }

    ctx.fillStyle = mutedTextColor;
    ctx.font = `500 ${isNarrowStrip ? 17 : 20}px "Be Vietnam Pro", sans-serif`;
    ctx.fillText(`${coordinates}  ·  Việt Booth 3D`, W / 2, footerCenterY + 60);
    ctx.restore();
  }

  ctx.restore();
}

export async function composePhotoboothImage({
  shots,
  layoutId,
  frameId,
  customFrameColor = null,
  filterId = 'original',
  caption,
  captionFontId = 'be-vietnam',
  captionColor = 'auto',
  showFilmDateStamp = true,
  stickers = [],
  locationName,
  coordinates,
}: ComposePhotoParams): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // fallback gracefully
    }
  }

  const layout = CAPTURE_LAYOUTS.find((l) => l.id === layoutId) ?? CAPTURE_LAYOUTS[1];
  const frame = PHOTO_FRAMES.find((f) => f.id === frameId) ?? PHOTO_FRAMES[0];
  const fontSpec =
    CAPTION_FONTS.find((f) => f.id === captionFontId) ?? CAPTION_FONTS[0];

  const canvas = document.createElement('canvas');
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext('2d')!;

  const loadedImages = await Promise.all(shots.map(loadImage));
  const now = new Date();
  const dateLabel = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
  const cleanCaption = caption.trim() || `Check-in ${locationName}`;

  const W = layout.width;
  const H = layout.height;

  if (layoutId === 'double-1x4') {
    const halfW = W / 2;
    renderSinglePanel(
      ctx,
      0,
      halfW,
      H,
      '1x4',
      loadedImages,
      frame,
      customFrameColor,
      filterId,
      cleanCaption,
      fontSpec,
      captionColor,
      showFilmDateStamp,
      locationName,
      coordinates,
      dateLabel,
      now.getFullYear()
    );
    renderSinglePanel(
      ctx,
      halfW,
      halfW,
      H,
      '1x4',
      loadedImages,
      frame,
      customFrameColor,
      filterId,
      cleanCaption,
      fontSpec,
      captionColor,
      showFilmDateStamp,
      locationName,
      coordinates,
      dateLabel,
      now.getFullYear()
    );

    // Subtle dashed vertical cut guide down the center so users can print & cut into 2 identical strips
    ctx.save();
    ctx.strokeStyle = 'rgba(113, 113, 122, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(halfW, 18);
    ctx.lineTo(halfW, H - 18);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else {
    renderSinglePanel(
      ctx,
      0,
      W,
      H,
      layoutId,
      loadedImages,
      frame,
      customFrameColor,
      filterId,
      cleanCaption,
      fontSpec,
      captionColor,
      showFilmDateStamp,
      locationName,
      coordinates,
      dateLabel,
      now.getFullYear()
    );
  }

  // Optional 2D Stickers Overlay
  if (stickers.length > 0) {
    stickers.forEach((st) => {
      const cat = STICKER_CATALOG.find((c) => c.id === st.kind) ?? STICKER_CATALOG[0];
      drawStickerOnCanvas(
        ctx,
        st.kind,
        st.x * W,
        st.y * H,
        cat.defaultScale * st.scale * W,
        st.rotation
      );
    });
  }

  return canvas.toDataURL('image/png', 1.0);
}

/**
 * Fast helper to burn placed 2D stickers onto an already composed base Photobooth PNG.
 */
export async function bakeStickersOntoPhoto(
  baseImageUrl: string,
  stickers: PlacedSticker[]
): Promise<string> {
  if (stickers.length === 0) return baseImageUrl;
  const baseImg = await loadImage(baseImageUrl);
  const canvas = document.createElement('canvas');
  canvas.width = baseImg.width;
  canvas.height = baseImg.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(baseImg, 0, 0);

  const W = baseImg.width;
  const H = baseImg.height;
  stickers.forEach((st) => {
    const cat = STICKER_CATALOG.find((c) => c.id === st.kind) ?? STICKER_CATALOG[0];
    drawStickerOnCanvas(
      ctx,
      st.kind,
      st.x * W,
      st.y * H,
      cat.defaultScale * st.scale * W,
      st.rotation
    );
  });

  return canvas.toDataURL('image/png', 1.0);
}
