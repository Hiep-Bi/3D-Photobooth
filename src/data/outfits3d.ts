import * as THREE from 'three';

export type OutfitCategoryId = 'football' | 'historical' | 'festive' | 'casual';

export interface OutfitCategoryTab {
  id: OutfitCategoryId;
  name: string;
}

export const OUTFIT_CATEGORIES: OutfitCategoryTab[] = [
  { id: 'football', name: 'Bóng đá' },
  { id: 'historical', name: 'Cổ trang' },
  { id: 'festive', name: 'Noel & Tết' },
  { id: 'casual', name: 'Đời thường & Vô tri' },
];

export type OutfitPatternType =
  | 'arg-10'
  | 'miami-10'
  | 'por-7'
  | 'nassr-7'
  | 'real-7'
  | 'vn-team'
  | 'nhat-binh'
  | 'ao-tac'
  | 'dai-hiep'
  | 'santa'
  | 'ugly-sweater'
  | 'ao-dai-tet'
  | 'than-tai'
  | 'student-vn'
  | 'office'
  | 'dino-onesie'
  | 'capybara-onesie'
  | 'vo-tri-tank';

export interface Outfit3DConfig {
  id: string;
  category: OutfitCategoryId;
  name: string;
  subtitle: string;
  swatchPrimary: string;
  swatchSecondary: string;
  shirtBaseColor: string;
  shirtAccentColor: string;
  sleeveColor: string;
  pantsColor: string;
  shoeColor: string;
  shoeSoleColor: string;
  patternType: OutfitPatternType;
  /** Flowing traditional front/back flaps (Áo dài, Nhật Bình, Áo Tấc, Đại hiệp, Thần Tài) */
  hasAoDaiFlaps?: boolean;
  aoDaiFlapColor?: string;
  /** Wide drooping 3D traditional sleeves (Cổ trang) */
  hasWideSleeves?: boolean;
  hasRainbowCuffs?: boolean;
  /** Optional 3D neck scarf / collar fur / tail / spikes */
  hasScarf?: boolean;
  scarfPattern?: 'red-scarf' | 'khan-ran';
  hasSantaTrim?: boolean;
  hasDinoSpikes?: boolean;
  hasCapybaraTail?: boolean;
  isTankTop?: boolean;
  pantsPattern?: 'solid' | 'floral' | 'shorts-stripe';
}

export const OUTFITS_3D: Outfit3DConfig[] = [
  // ================= 1. TAB BÓNG ĐÁ =================
  {
    id: 'arg-10',
    category: 'football',
    name: 'Áo Số 10 Xanh Trắng',
    subtitle: 'Vibe Argentina · Huyền thoại',
    swatchPrimary: '#63B8EE',
    swatchSecondary: '#FFFFFF',
    shirtBaseColor: '#FFFFFF',
    shirtAccentColor: '#63B8EE',
    sleeveColor: '#75C2F0',
    pantsColor: '#1E293B',
    shoeColor: '#F8FAFC',
    shoeSoleColor: '#63B8EE',
    patternType: 'arg-10',
    pantsPattern: 'shorts-stripe',
  },
  {
    id: 'miami-10',
    category: 'football',
    name: 'Áo Số 10 Hồng Đậm',
    subtitle: 'Vibe Inter Miami · Số 10',
    swatchPrimary: '#F472B6',
    swatchSecondary: '#18181B',
    shirtBaseColor: '#F472B6',
    shirtAccentColor: '#18181B',
    sleeveColor: '#F472B6',
    pantsColor: '#18181B',
    shoeColor: '#F472B6',
    shoeSoleColor: '#18181B',
    patternType: 'miami-10',
  },
  {
    id: 'por-7',
    category: 'football',
    name: 'Áo Số 7 Đỏ Xanh Lá',
    subtitle: 'Vibe Bồ Đào Nha · Siuuu!',
    swatchPrimary: '#991B1B',
    swatchSecondary: '#15803D',
    shirtBaseColor: '#A61C24',
    shirtAccentColor: '#15803D',
    sleeveColor: '#A61C24',
    pantsColor: '#14532D',
    shoeColor: '#DC2626',
    shoeSoleColor: '#FACC15',
    patternType: 'por-7',
  },
  {
    id: 'nassr-7',
    category: 'football',
    name: 'Áo Số 7 Vàng Tươi',
    subtitle: 'Vibe Al Nassr · Rực rỡ',
    swatchPrimary: '#FACC15',
    swatchSecondary: '#1D4ED8',
    shirtBaseColor: '#FACC15',
    shirtAccentColor: '#1D4ED8',
    sleeveColor: '#FACC15',
    pantsColor: '#1D4ED8',
    shoeColor: '#FACC15',
    shoeSoleColor: '#1E3A8A',
    patternType: 'nassr-7',
  },
  {
    id: 'real-7',
    category: 'football',
    name: 'Áo Số 7 Trắng Viền Vàng',
    subtitle: 'Vibe Hoàng gia · Kinh điển',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#D4AF37',
    shirtBaseColor: '#F9FAFB',
    shirtAccentColor: '#D4AF37',
    sleeveColor: '#F9FAFB',
    pantsColor: '#F3F4F6',
    shoeColor: '#FFFFFF',
    shoeSoleColor: '#D4AF37',
    patternType: 'real-7',
  },
  {
    id: 'vn-team',
    category: 'football',
    name: 'Đội Tuyển Việt Nam',
    subtitle: 'Áo đỏ sao vàng tự hào',
    swatchPrimary: '#DA251D',
    swatchSecondary: '#FFDE00',
    shirtBaseColor: '#DA251D',
    shirtAccentColor: '#FFDE00',
    sleeveColor: '#DA251D',
    pantsColor: '#B91C1C',
    shoeColor: '#FFFFFF',
    shoeSoleColor: '#DA251D',
    patternType: 'vn-team',
  },

  // ================= 2. TAB CỔ TRANG =================
  {
    id: 'nhat-binh',
    category: 'historical',
    name: 'Áo Nhật Bình Việt Phục',
    subtitle: 'Đỏ son · Dải tay ngũ sắc',
    swatchPrimary: '#B91C22',
    swatchSecondary: '#0EA5E9',
    shirtBaseColor: '#B91C22',
    shirtAccentColor: '#F5C953',
    sleeveColor: '#B91C22',
    pantsColor: '#FFF7E8',
    shoeColor: '#8C1D18',
    shoeSoleColor: '#F5E7CE',
    patternType: 'nhat-binh',
    hasAoDaiFlaps: true,
    aoDaiFlapColor: '#B91C22',
    hasWideSleeves: true,
    hasRainbowCuffs: true,
  },
  {
    id: 'ao-tac',
    category: 'historical',
    name: 'Áo Tấc Truyền Thống',
    subtitle: 'Xanh ngọc · Tay thụng thướt tha',
    swatchPrimary: '#1E8A7A',
    swatchSecondary: '#F5E6CA',
    shirtBaseColor: '#1E8A7A',
    shirtAccentColor: '#F5E6CA',
    sleeveColor: '#1E8A7A',
    pantsColor: '#FAF5E8',
    shoeColor: '#243B3A',
    shoeSoleColor: '#E5DCCB',
    patternType: 'ao-tac',
    hasAoDaiFlaps: true,
    aoDaiFlapColor: '#1E8A7A',
    hasWideSleeves: true,
  },
  {
    id: 'dai-hiep',
    category: 'historical',
    name: 'Đồ Đại Hiệp Kiếm Hiệp',
    subtitle: 'Trắng xanh bay bổng giang hồ',
    swatchPrimary: '#F8FAFC',
    swatchSecondary: '#2563EB',
    shirtBaseColor: '#F4F7FB',
    shirtAccentColor: '#1E40AF',
    sleeveColor: '#E8F0FA',
    pantsColor: '#1E293B',
    shoeColor: '#1E293B',
    shoeSoleColor: '#F8FAFC',
    patternType: 'dai-hiep',
    hasAoDaiFlaps: true,
    aoDaiFlapColor: '#EAF2FC',
    hasWideSleeves: true,
  },

  // ================= 3. TAB NOEL & TẾT =================
  {
    id: 'santa',
    category: 'festive',
    name: 'Đồ Ông Già Noel',
    subtitle: 'Viền lông trắng · Thắt lưng đen',
    swatchPrimary: '#DC2626',
    swatchSecondary: '#FFFFFF',
    shirtBaseColor: '#D62424',
    shirtAccentColor: '#FFFFFF',
    sleeveColor: '#D62424',
    pantsColor: '#B91C1C',
    shoeColor: '#18181B',
    shoeSoleColor: '#404040',
    patternType: 'santa',
    hasSantaTrim: true,
  },
  {
    id: 'ugly-sweater',
    category: 'festive',
    name: 'Áo Len Noel Tuần Lộc',
    subtitle: 'Ugly Sweater mùa đông ấm áp',
    swatchPrimary: '#15803D',
    swatchSecondary: '#DC2626',
    shirtBaseColor: '#166534',
    shirtAccentColor: '#DC2626',
    sleeveColor: '#166534',
    pantsColor: '#3B2F2F',
    shoeColor: '#8B5A2B',
    shoeSoleColor: '#F5EFE6',
    patternType: 'ugly-sweater',
  },
  {
    id: 'ao-dai-tet',
    category: 'festive',
    name: 'Áo Dài Tết Hoa Mai',
    subtitle: 'Đỏ rực rỡ họa tiết mai vàng',
    swatchPrimary: '#C8232C',
    swatchSecondary: '#FACC15',
    shirtBaseColor: '#C8232C',
    shirtAccentColor: '#FACC15',
    sleeveColor: '#C8232C',
    pantsColor: '#FFF7E8',
    shoeColor: '#B3262E',
    shoeSoleColor: '#F5E7CE',
    patternType: 'ao-dai-tet',
    hasAoDaiFlaps: true,
    aoDaiFlapColor: '#C8232C',
  },
  {
    id: 'than-tai',
    category: 'festive',
    name: 'Đồ Thần Tài Đỏ Vàng',
    subtitle: 'Rước lộc phát tài 2026',
    swatchPrimary: '#B91C1C',
    swatchSecondary: '#F5C953',
    shirtBaseColor: '#B91C1C',
    shirtAccentColor: '#F5C953',
    sleeveColor: '#B91C1C',
    pantsColor: '#991B1B',
    shoeColor: '#18181B',
    shoeSoleColor: '#F5C953',
    patternType: 'than-tai',
    hasAoDaiFlaps: true,
    aoDaiFlapColor: '#C41E22',
    hasWideSleeves: true,
  },

  // ================= 4. TAB ĐỜI THƯỜNG & VÔ TRI =================
  {
    id: 'student-vn',
    category: 'casual',
    name: 'Đồng Phục Học Sinh VN',
    subtitle: 'Sơ mi trắng & khăn quàng đỏ',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#DC2626',
    shirtBaseColor: '#F9FAFB',
    shirtAccentColor: '#DC2626',
    sleeveColor: '#F9FAFB',
    pantsColor: '#1E2E4A',
    shoeColor: '#27272A',
    shoeSoleColor: '#FFFFFF',
    patternType: 'student-vn',
    hasScarf: true,
    scarfPattern: 'red-scarf',
  },
  {
    id: 'office',
    category: 'casual',
    name: 'Đồ Dân Văn Phòng',
    subtitle: 'Sơ mi thanh lịch đeo thẻ nhân viên',
    swatchPrimary: '#DCEBFF',
    swatchSecondary: '#1E3A8A',
    shirtBaseColor: '#E8F1FC',
    shirtAccentColor: '#1E3A8A',
    sleeveColor: '#E8F1FC',
    pantsColor: '#27272A',
    shoeColor: '#18181B',
    shoeSoleColor: '#52525B',
    patternType: 'office',
  },
  {
    id: 'dino-onesie',
    category: 'casual',
    name: 'Thú Bông Khủng Long',
    subtitle: 'Liền thân xanh có gai lưng 3D',
    swatchPrimary: '#4ADE80',
    swatchSecondary: '#FEF08A',
    shirtBaseColor: '#3BB273',
    shirtAccentColor: '#FEF3C7',
    sleeveColor: '#3BB273',
    pantsColor: '#3BB273',
    shoeColor: '#2E935E',
    shoeSoleColor: '#FEF3C7',
    patternType: 'dino-onesie',
    hasDinoSpikes: true,
  },
  {
    id: 'capybara-onesie',
    category: 'casual',
    name: 'Thú Bông Capybara',
    subtitle: 'Bộ nâu mềm mịn cực chill',
    swatchPrimary: '#A47148',
    swatchSecondary: '#E6CCB2',
    shirtBaseColor: '#A47148',
    shirtAccentColor: '#E6CCB2',
    sleeveColor: '#A47148',
    pantsColor: '#8B5E3C',
    shoeColor: '#6F4518',
    shoeSoleColor: '#D4A373',
    patternType: 'capybara-onesie',
    hasCapybaraTail: true,
  },
  {
    id: 'vo-tri-tank',
    category: 'casual',
    name: 'Ba Lỗ + Quần Đùi Hoa',
    subtitle: 'Combo mùa hè vibe vô tri',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#FB7185',
    shirtBaseColor: '#F8FAFC',
    shirtAccentColor: '#FB7185',
    sleeveColor: '#FFE2CE',
    pantsColor: '#FB7185',
    shoeColor: '#38BDF8',
    shoeSoleColor: '#FFFFFF',
    patternType: 'vo-tri-tank',
    isTankTop: true,
    pantsPattern: 'floral',
  },
];

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawApricotBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#FDE047';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72, radius * 0.54, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Helper to draw jersey numbers crisply on BOTH Front (x = W/2) and Back (wrapped seamlessly across x = 0 & x = W).
 */
function drawJerseyNumbers(
  ctx: CanvasRenderingContext2D,
  W: number,
  numberText: string,
  fill: string,
  stroke: string,
  labelBack?: string
) {
  const frontX = W * 0.5;

  // Front chest number
  ctx.save();
  ctx.font = '900 132px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = stroke;
  ctx.strokeText(numberText, frontX, 275);
  ctx.fillStyle = fill;
  ctx.fillText(numberText, frontX, 275);
  ctx.restore();

  // Back giant jersey number (drawn at x = 0 and x = W so UV seam wraps seamlessly!)
  const drawBackAt = (bx: number) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (labelBack) {
      ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = fill;
      ctx.fillText(labelBack, bx, 128);
    }
    ctx.font = '900 185px "Plus Jakarta Sans", sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = stroke;
    ctx.strokeText(numberText, bx, 285);
    ctx.fillStyle = fill;
    ctx.fillText(numberText, bx, 285);
    ctx.restore();
  };

  drawBackAt(0);
  drawBackAt(W);
}

/**
 * Generates high-resolution 1024x512 CanvasTexture wrapped seamlessly around the 3D Chibi torso.
 * u = 0.5 faces directly +Z (Front), u = 0 / 1 faces -Z (Back).
 */
export function createOutfitCanvasTexture(outfit: Outfit3DConfig): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const frontX = W * 0.5;

  // Base color fill
  ctx.fillStyle = outfit.shirtBaseColor;
  ctx.fillRect(0, 0, W, H);

  // Subtle fabric micro-weave
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 2);

  switch (outfit.patternType) {
    // =============== FOOTBALL JERSEYS ===============
    case 'arg-10': {
      // Crisp Sky Blue & White vertical stripes
      const stripeCount = 12;
      const sw = W / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#69BBE9' : '#FFFFFF';
        ctx.fillRect(i * sw, 0, sw, H);
      }
      // Classic navy collar & hem trim
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, W, 26);
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(0, 26, W, 8);
      // Stylized geometric golden badge (non-copyright)
      drawFivePointStar(ctx, frontX + 108, 130, 22, 9, '#EAB308');
      drawJerseyNumbers(ctx, W, '10', '#0F172A', '#FFFFFF', 'GOAT');
      break;
    }

    case 'miami-10': {
      // Vibrant flamingo pink jersey with bold black collar & side stripes
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, W, 30);
      ctx.fillRect(0, H - 22, W, 22);
      // Sleek vertical black side seams at u=0.25 & u=0.75
      ctx.fillRect(W * 0.25 - 14, 0, 28, H);
      ctx.fillRect(W * 0.75 - 14, 0, 28, H);
      // Minimalist geometric crest circle
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(frontX, 124, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.arc(frontX, 124, 12, 0, Math.PI * 2);
      ctx.fill();
      drawJerseyNumbers(ctx, W, '10', '#18181B', '#FBCFE8', 'MIAMI');
      break;
    }

    case 'por-7': {
      // Deep crimson red + iconic diagonal emerald green lower block
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.56);
      ctx.lineTo(W, H * 0.34);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
      // Gold accent slash separating red & green
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.56);
      ctx.lineTo(W, H * 0.34);
      ctx.stroke();
      // Collar trim
      ctx.fillStyle = '#14532D';
      ctx.fillRect(0, 0, W, 28);
      drawJerseyNumbers(ctx, W, '7', '#FACC15', '#7F1D1D', 'SIUUU');
      break;
    }

    case 'nassr-7': {
      // Bright yellow jersey with royal blue collar, sleeves & diagonal lightning accents
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(0, 0, W, 32);
      ctx.fillRect(0, H - 24, W, 24);
      ctx.fillStyle = 'rgba(29, 78, 216, 0.14)';
      for (let x = -200; x < W + 200; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 32, 0);
        ctx.lineTo(x - 60, H);
        ctx.lineTo(x - 92, H);
        ctx.closePath();
        ctx.fill();
      }
      drawJerseyNumbers(ctx, W, '7', '#1D4ED8', '#FEF08A', 'CR7');
      break;
    }

    case 'real-7': {
      // Pure white royal jersey with golden collar, navy trim & sleek vertical gold piping
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(0, 0, W, 22);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 22, W, 10);
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(W * 0.25 - 8, 0, 16, H);
      ctx.fillRect(W * 0.75 - 8, 0, 16, H);
      ctx.fillRect(0, H - 20, W, 20);
      drawFivePointStar(ctx, frontX + 106, 126, 20, 8, '#D4AF37');
      drawJerseyNumbers(ctx, W, '7', '#1E293B', '#D4AF37', 'ROYAL');
      break;
    }

    case 'vn-team': {
      // Vietnam National Team crimson red with bright golden star & subtle starlight rays
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(0, 0, W, 24);
      ctx.fillStyle = '#FFDE00';
      ctx.fillRect(0, 24, W, 8);
      // Subtle diagonal dynamic stripes
      ctx.fillStyle = 'rgba(255, 222, 0, 0.08)';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(frontX - 180 + i * 66, 0, 22, H);
      }
      // Crisp 5-point golden star centered on chest
      drawFivePointStar(ctx, frontX, 238, 92, 37, '#FFDE00');
      // Back golden "VN 10"
      const drawVnBack = (bx: number) => {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 38px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#FFDE00';
        ctx.fillText('VIỆT NAM', bx, 128);
        ctx.font = '900 164px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('19', bx, 285);
        ctx.restore();
      };
      drawVnBack(0);
      drawVnBack(W);
      break;
    }

    // =============== HISTORICAL (CỔ TRANG) ===============
    case 'nhat-binh': {
      // Imperial Vietnamese Nhật Bình squared embroidered collar & golden phoenix medallions
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(frontX - 135, 0, 270, 96);
      ctx.strokeStyle = '#F5C953';
      ctx.lineWidth = 8;
      ctx.strokeRect(frontX - 135, 4, 270, 92);
      // Center vertical gold brocade panel
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(frontX - 38, 96, 76, H - 96);
      ctx.strokeStyle = '#F5C953';
      ctx.lineWidth = 6;
      ctx.strokeRect(frontX - 38, 96, 76, H - 96);
      // Golden imperial circular medallions (Phượng / Mây)
      [frontX - 115, frontX + 115].forEach((mx) => {
        ctx.fillStyle = '#F5C953';
        ctx.beginPath();
        ctx.arc(mx, 260, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#B91C22';
        ctx.beginPath();
        ctx.arc(mx, 260, 26, 0, Math.PI * 2);
        ctx.fill();
        drawFivePointStar(ctx, mx, 260, 18, 8, '#FDE047');
      });
      // Five-color ceremonial hem band
      const fiveColors = ['#DC2626', '#FACC15', '#22C55E', '#3B82F6', '#FFFFFF'];
      fiveColors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, H - 56 + i * 11, W, 11);
      });
      break;
    }

    case 'ao-tac': {
      // Jade green Áo Tấc with crisp ivory standing collar & diagonal lapel clasp
      ctx.fillStyle = '#F5E6CA';
      ctx.fillRect(0, 0, W, 30);
      ctx.strokeStyle = '#F5E6CA';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(frontX - 12, 26);
      ctx.lineTo(frontX + 95, 130);
      ctx.lineTo(frontX + 95, H);
      ctx.stroke();
      // Gold traditional frog buttons
      ctx.fillStyle = '#F5C953';
      [135, 220, 305, 390].forEach((by) => {
        ctx.beginPath();
        ctx.arc(frontX + 95, by, 10, 0, Math.PI * 2);
        ctx.fill();
      });
      // Subtle cloud embroidery rings
      ctx.strokeStyle = 'rgba(245, 230, 202, 0.35)';
      ctx.lineWidth = 5;
      [frontX - 95, frontX + 10, frontX + 190].forEach((cx, i) => {
        ctx.beginPath();
        ctx.arc(cx, 250 + (i % 2) * 80, 38, 0, Math.PI * 2);
        ctx.stroke();
      });
      break;
    }

    case 'dai-hiep': {
      // Ivory white & ink-blue martial arts hero crossed lapel + waist sash
      ctx.strokeStyle = '#1E40AF';
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(frontX - 115, 0);
      ctx.lineTo(frontX + 65, 250);
      ctx.moveTo(frontX + 115, 0);
      ctx.lineTo(frontX - 35, 190);
      ctx.stroke();

      // Deep navy & silver waist belt
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(0, 315, W, 76);
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(0, 315, W, 10);
      ctx.fillRect(0, 381, W, 10);
      // Silver jade belt buckle
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(frontX - 36, 326, 72, 54, 12);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(frontX, 353, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // =============== NOEL & TẾT ===============
    case 'santa': {
      // Fluffy white vertical center fur strip + collar + hem + black belt with gold buckle
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, 42);
      ctx.fillRect(frontX - 38, 0, 76, H);
      ctx.fillRect(0, H - 56, W, 56);

      // Black leather Santa belt
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 318, W, 72);
      // Shiny golden belt buckle
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 14;
      ctx.strokeRect(frontX - 48, 324, 96, 60);
      break;
    }

    case 'ugly-sweater': {
      // Nordic red & white zigzag knit stripes + cute reindeer face in center!
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(0, 0, W, 58);
      ctx.fillRect(0, H - 64, W, 64);
      // White snowflake zig-zag band
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 48) {
        ctx.lineTo(x, x % 96 === 0 ? 78 : 112);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= W; x += 48) {
        ctx.lineTo(x, x % 96 === 0 ? H - 82 : H - 116);
      }
      ctx.stroke();

      // Cute Rudolph Reindeer head knitted on chest
      ctx.fillStyle = '#A47148';
      ctx.beginPath();
      ctx.ellipse(frontX, 276, 82, 74, 0, 0, Math.PI * 2);
      ctx.fill();
      // Antlers
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(frontX - 42, 212);
      ctx.lineTo(frontX - 88, 152);
      ctx.moveTo(frontX + 42, 212);
      ctx.lineTo(frontX + 88, 152);
      ctx.stroke();
      // Eyes & Bright Red Rudolph Nose
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(frontX - 30, 260, 10, 0, Math.PI * 2);
      ctx.arc(frontX + 30, 260, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(frontX, 294, 22, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ao-dai-tet': {
      // Gold mandarin collar + diagonal clasp + blooming yellow Hoa Mai branches
      ctx.fillStyle = '#F5C953';
      ctx.fillRect(0, 0, W, 28);
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(frontX, 24);
      ctx.quadraticCurveTo(frontX + 75, 62, frontX + 95, 138);
      ctx.stroke();

      // Artistic branch
      ctx.strokeStyle = '#6B3410';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(frontX - 140, 390);
      ctx.quadraticCurveTo(frontX - 20, 270, frontX + 120, 195);
      ctx.stroke();

      // Golden apricot blossoms (Hoa Mai)
      drawApricotBlossom(ctx, frontX - 75, 315, 32);
      drawApricotBlossom(ctx, frontX + 18, 255, 38);
      drawApricotBlossom(ctx, frontX + 102, 200, 28);
      drawApricotBlossom(ctx, frontX - 20, 360, 24);
      drawApricotBlossom(ctx, frontX + 75, 310, 22);
      break;
    }

    case 'than-tai': {
      // Lucky God of Wealth imperial gold borders, gold ingot & "LỘC" badge
      ctx.fillStyle = '#F5C953';
      ctx.fillRect(0, 0, W, 38);
      ctx.fillRect(0, 332, W, 62);
      ctx.fillRect(0, H - 36, W, 36);
      // Central lucky gold medallion
      ctx.fillStyle = '#F5C953';
      ctx.beginPath();
      ctx.arc(frontX, 205, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.arc(frontX, 205, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.font = '900 54px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LỘC', frontX, 208);
      break;
    }

    // =============== CASUAL & VÔ TRI ===============
    case 'student-vn': {
      // Crisp white school uniform shirt + button placket + school badge pocket
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(frontX - 18, 0, 36, H);
      ctx.fillStyle = '#94A3B8';
      for (let y = 100; y <= 410; y += 72) {
        ctx.beginPath();
        ctx.arc(frontX, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 5;
      ctx.strokeRect(frontX + 62, 165, 78, 84);
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(frontX + 62, 165, 78, 18);
      ctx.fillStyle = '#1E2E4A';
      ctx.fillRect(0, H - 42, W, 42);
      break;
    }

    case 'office': {
      // Crisp dress shirt + blue lanyard & ID employee card hanging on chest
      ctx.fillStyle = '#D5E4F7';
      ctx.fillRect(frontX - 16, 0, 32, H);
      // Necktie
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.moveTo(frontX - 16, 20);
      ctx.lineTo(frontX + 16, 20);
      ctx.lineTo(frontX + 24, 340);
      ctx.lineTo(frontX, 385);
      ctx.lineTo(frontX - 24, 340);
      ctx.closePath();
      ctx.fill();
      // Lanyard strap + Employee ID Badge ("STAFF")
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(frontX - 75, 0);
      ctx.lineTo(frontX + 64, 215);
      ctx.moveTo(frontX + 95, 0);
      ctx.lineTo(frontX + 64, 215);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(frontX + 24, 214, 86, 112, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(frontX + 28, 218, 78, 26);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(frontX + 42, 260, 50, 12);
      ctx.fillRect(frontX + 42, 282, 38, 10);
      break;
    }

    case 'dino-onesie': {
      // Plush green dinosaur onesie with ribbed cream belly oval & zipper
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(frontX, 290, 118, 175, 0, 0, Math.PI * 2);
      ctx.fill();
      // Belly horizontal plush ribs
      ctx.strokeStyle = '#E5D399';
      ctx.lineWidth = 6;
      for (let y = 180; y <= 400; y += 44) {
        ctx.beginPath();
        ctx.moveTo(frontX - 96, y);
        ctx.lineTo(frontX + 96, y);
        ctx.stroke();
      }
      // Cute dark dino spots on back/sides
      ctx.fillStyle = '#257A4D';
      [180, 290, 740, 860].forEach((sx, i) => {
        ctx.beginPath();
        ctx.arc(sx, 180 + (i % 2) * 140, 28, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'capybara-onesie': {
      // Cozy caramel brown capybara onesie with soft tan belly & cute snout pocket
      ctx.fillStyle = '#E6CCB2';
      ctx.beginPath();
      ctx.ellipse(frontX, 295, 122, 165, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute chill capybara pocket emblem on chest
      ctx.fillStyle = '#8B5E3C';
      ctx.beginPath();
      ctx.ellipse(frontX, 240, 52, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2A1B12';
      ctx.fillRect(frontX - 24, 232, 16, 5);
      ctx.fillRect(frontX + 8, 232, 16, 5);
      ctx.beginPath();
      ctx.ellipse(frontX, 252, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'vo-tri-tank': {
      // Ribbed white undershirt / ba lỗ with vertical rib lines & scoop neck
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#E2E8F0';
      for (let x = 0; x < W; x += 22) {
        ctx.fillRect(x, 0, 6, H);
      }
      // Skin scoop neckline on front
      ctx.fillStyle = '#F2C5A0';
      ctx.beginPath();
      ctx.arc(frontX, 12, 74, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 8;
      ctx.stroke();
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates fun floral shorts CanvasTexture for the "Ba lỗ + Quần đùi hoa" outfit!
 */
export function createFloralPantsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FB7185';
  ctx.fillRect(0, 0, 256, 256);

  const flowerPositions = [
    [42, 46, '#FEF08A'],
    [132, 52, '#FFFFFF'],
    [214, 38, '#67E8F9'],
    [76, 134, '#FFFFFF'],
    [176, 140, '#FEF08A'],
    [36, 214, '#67E8F9'],
    [128, 216, '#FDE047'],
    [218, 208, '#FFFFFF'],
  ] as const;

  for (const [fx, fy, col] of flowerPositions) {
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(fx + 14, fy + 10, 12, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = col;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createScarfTexture(type: 'red-scarf' | 'khan-ran'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (type === 'khan-ran') {
    ctx.fillStyle = '#F5F2EB';
    ctx.fillRect(0, 0, 256, 256);
    const cell = 32;
    for (let y = 0; y < 256; y += cell) {
      for (let x = 0; x < 256; x += cell) {
        ctx.fillStyle = ((x / cell) + (y / cell)) % 2 === 0 ? '#242220' : '#EAE4D8';
        ctx.fillRect(x, y, cell, cell);
      }
    }
  } else {
    ctx.fillStyle = '#DA251D';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 224, 256, 12);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 1);
  return texture;
}
