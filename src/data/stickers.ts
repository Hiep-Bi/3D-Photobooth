export type StickerKindId =
  | 'heart'
  | 'snowflake'
  | 'pine-tree'
  | 'banh-chung'
  | 'het-pin'
  | 'chot-don'
  | 'vo-tri';

export interface StickerCatalogItem {
  id: StickerKindId;
  name: string;
  aspectRatio: number; // width / height
  defaultScale: number; // fraction of canvas width (0.14 - 0.28)
}

export interface PlacedSticker {
  uid: string;
  kind: StickerKindId;
  /** Normalized center X (0..1) relative to exported image width */
  x: number;
  /** Normalized center Y (0..1) relative to exported image height */
  y: number;
  /** Size scale multiplier (1 = defaultScale) */
  scale: number;
  /** Slight playful tilt in radians */
  rotation: number;
}

export const STICKER_CATALOG: StickerCatalogItem[] = [
  { id: 'heart', name: 'Trái tim', aspectRatio: 1, defaultScale: 0.16 },
  { id: 'snowflake', name: 'Bông tuyết', aspectRatio: 1, defaultScale: 0.16 },
  { id: 'pine-tree', name: 'Cây thông', aspectRatio: 0.9, defaultScale: 0.17 },
  { id: 'banh-chung', name: 'Bánh chưng', aspectRatio: 1, defaultScale: 0.17 },
  { id: 'het-pin', name: 'Hết Pin', aspectRatio: 2.15, defaultScale: 0.27 },
  { id: 'chot-don', name: 'Chốt Đơn', aspectRatio: 2.25, defaultScale: 0.28 },
  { id: 'vo-tri', name: 'Vô Tri', aspectRatio: 2.0, defaultScale: 0.25 },
];

/**
 * Draws a crisp high-resolution 2D sticker onto any CanvasRenderingContext2D.
 * Used both for preview badge generation and final PNG compositing.
 */
export function drawStickerOnCanvas(
  ctx: CanvasRenderingContext2D,
  kind: StickerKindId,
  cx: number,
  cy: number,
  widthPx: number,
  rotation = 0
) {
  const item = STICKER_CATALOG.find((s) => s.id === kind) ?? STICKER_CATALOG[0];
  const w = widthPx;
  const h = widthPx / item.aspectRatio;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = Math.max(6, w * 0.08);
  ctx.shadowOffsetY = Math.max(2, w * 0.03);

  if (kind === 'heart') {
    const s = w * 0.44;
    // White sticker outline
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.18, s * 0.12, -s * 1.15, -s * 0.92, -s * 0.45, -s * 0.92);
    ctx.bezierCurveTo(-s * 0.12, -s * 0.92, 0, -s * 0.62, 0, -s * 0.45);
    ctx.bezierCurveTo(0, -s * 0.62, s * 0.12, -s * 0.92, s * 0.45, -s * 0.92);
    ctx.bezierCurveTo(s * 1.15, -s * 0.92, s * 1.18, s * 0.12, 0, s * 0.85);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = w * 0.12;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    const grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, '#FB7185');
    grad.addColorStop(1, '#E11D48');
    ctx.fillStyle = grad;
    ctx.fill();

    // Glossy specular dot
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.42, -s * 0.42, s * 0.18, s * 0.1, -0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'snowflake') {
    const r = w * 0.42;
    // Soft icy badge circle
    ctx.fillStyle = '#0EA5E9';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = w * 0.08;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, w * 0.065);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.78);
      ctx.moveTo(0, -r * 0.46);
      ctx.lineTo(-r * 0.2, -r * 0.64);
      ctx.moveTo(0, -r * 0.46);
      ctx.lineTo(r * 0.2, -r * 0.64);
      ctx.stroke();
    }
  } else if (kind === 'pine-tree') {
    // White die-cut backing
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = w * 0.13;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.42);
    ctx.lineTo(-w * 0.36, -h * 0.05);
    ctx.lineTo(-w * 0.22, -h * 0.05);
    ctx.lineTo(-w * 0.44, h * 0.3);
    ctx.lineTo(w * 0.44, h * 0.3);
    ctx.lineTo(w * 0.22, -h * 0.05);
    ctx.lineTo(w * 0.36, -h * 0.05);
    ctx.closePath();
    ctx.stroke();

    // Trunk
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-w * 0.1, h * 0.28, w * 0.2, h * 0.16);

    // Foliage
    ctx.fillStyle = '#15803D';
    ctx.fill();

    // Star on top
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -h * 0.42, w * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Cute ornaments
    const bulbs: [number, number, string][] = [
      [-w * 0.12, -h * 0.14, '#EF4444'],
      [w * 0.14, -h * 0.06, '#FDE047'],
      [-w * 0.18, h * 0.15, '#38BDF8'],
      [w * 0.18, h * 0.16, '#F472B6'],
      [0, h * 0.06, '#EF4444'],
    ];
    bulbs.forEach(([bx, by, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, w * 0.065, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'banh-chung') {
    const s = w * 0.78;
    // White sticker outline
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-s / 2 - w * 0.06, -s / 2 - w * 0.06, s + w * 0.12, s + w * 0.12, w * 0.14);
    ctx.fill();

    // Dong leaf green square
    ctx.shadowColor = 'transparent';
    const grad = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    grad.addColorStop(0, '#22C55E');
    grad.addColorStop(1, '#15803D');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-s / 2, -s / 2, s, s, w * 0.1);
    ctx.fill();

    // Bamboo tie ribbons (lạt tre)
    ctx.fillStyle = '#FDE68A';
    const band = s * 0.09;
    ctx.fillRect(-s / 2, -s * 0.22, s, band);
    ctx.fillRect(-s / 2, s * 0.14, s, band);
    ctx.fillRect(-s * 0.22, -s / 2, band, s);
    ctx.fillRect(s * 0.14, -s / 2, band, s);

    // Red Tet tag in center
    ctx.save();
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = Math.max(1.5, w * 0.025);
    const d = s * 0.34;
    ctx.fillRect(-d / 2, -d / 2, d, d);
    ctx.strokeRect(-d / 2, -d / 2, d, d);
    ctx.restore();

    ctx.fillStyle = '#FEF08A';
    ctx.font = `800 ${Math.round(w * 0.16)}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TẾT', 0, 1);
  } else if (kind === 'het-pin') {
    // Low battery funny sticker badge
    const bw = w * 0.92;
    const bh = h * 0.84;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-bw / 2 - 5, -bh / 2 - 5, bw + 10, bh + 10, bh * 0.28);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw * 0.93, bh, bh * 0.22);
    ctx.fill();
    // Battery terminal nub
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.roundRect(bw * 0.42, -bh * 0.22, bw * 0.08, bh * 0.44, 4);
    ctx.fill();

    // Red critical bar on left
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + bh * 0.12, -bh / 2 + bh * 0.14, bw * 0.18, bh * 0.72, bh * 0.1);
    ctx.fill();

    ctx.fillStyle = '#FEF2F2';
    ctx.font = `800 ${Math.round(bh * 0.44)}px "Plus Jakarta Sans", "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HẾT PIN', bw * 0.08, 1);
  } else if (kind === 'chot-don') {
    // Punchy Vietnamese stamp sticker "CHỐT ĐƠN!"
    const bw = w * 0.94;
    const bh = h * 0.84;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-bw / 2 - 5, -bh / 2 - 5, bw + 10, bh + 10, bh * 0.34);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    const grad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    grad.addColorStop(0, '#EA580C');
    grad.addColorStop(1, '#DC2626');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh * 0.26);
    ctx.fill();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = Math.max(2, bh * 0.06);
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10, bh * 0.2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#FEF9C3';
    ctx.font = `800 ${Math.round(bh * 0.42)}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHỐT ĐƠN!', 0, 1);
  } else if (kind === 'vo-tri') {
    // Cute derpy speech badge "VÔ TRI"
    const bw = w * 0.94;
    const bh = h * 0.84;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-bw / 2 - 5, -bh / 2 - 5, bw + 10, bh + 10, bh * 0.5);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = Math.max(2, bh * 0.075);
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh * 0.45);
    ctx.fill();
    ctx.stroke();

    // Little derpy dots eyes on left
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.arc(-bw * 0.34, -bh * 0.05, bh * 0.075, 0, Math.PI * 2);
    ctx.arc(-bw * 0.22, -bh * 0.05, bh * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-bw * 0.32, bh * 0.14);
    ctx.lineTo(-bw * 0.24, bh * 0.14);
    ctx.lineWidth = Math.max(1.5, bh * 0.055);
    ctx.stroke();

    ctx.fillStyle = '#18181B';
    ctx.font = `800 ${Math.round(bh * 0.42)}px "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VÔ TRI', bw * 0.12, 1);
  }

  ctx.restore();
}

/**
 * Generates a crisp transparent PNG data URL for a sticker so DOM preview thumbnails
 * and interactive drag previews look 100% identical to the final exported PNG.
 */
const previewCache = new Map<StickerKindId, string>();

export function getStickerPreviewDataUrl(kind: StickerKindId): string {
  const cached = previewCache.get(kind);
  if (cached) return cached;

  const item = STICKER_CATALOG.find((s) => s.id === kind) ?? STICKER_CATALOG[0];
  const cw = 260;
  const ch = Math.round(cw / item.aspectRatio);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawStickerOnCanvas(ctx, kind, cw / 2, ch / 2, cw * 0.84, 0);
  }
  const url = canvas.toDataURL('image/png');
  previewCache.set(kind, url);
  return url;
}
