import * as THREE from 'three';
import {
  ExpressionId,
  FaceDetailId,
  SkinToneOption,
} from '../data/characterParts';

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.72);
  ctx.bezierCurveTo(-size * 1.15, size * 0.08, -size * 0.92, -size * 0.85, 0, -size * 0.26);
  ctx.bezierCurveTo(size * 0.92, -size * 0.85, size * 1.15, size * 0.08, 0, size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a crisp 1024x512 toy-vinyl Chibi face CanvasTexture mapped onto a sphere.
 * Because the head SphereGeometry is rotated by -Math.PI / 2 on Y,
 * u = 0.5, v = 0.5 lands directly on the front (+Z) center of the face.
 */
export function createFaceCanvasTexture(
  skin: SkinToneOption,
  expression: ExpressionId,
  faceDetails: FaceDetailId[] = ['round-blush']
): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const hasDetail = (id: FaceDetailId) => faceDetails.includes(id);

  // Fill entire head sphere with exact skin tone
  ctx.fillStyle = skin.hex;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm gradient toward lower cheeks for soft toy depth
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, 'rgba(130, 60, 40, 0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Center of face on equirectangular sphere map (u=0.5, v=0.52)
  const cx = W * 0.5;
  const cy = H * 0.52;
  const eyeOffsetX = 68;
  const eyeY = cy - 8;

  // Soft ambient cheek tint + Optional pronounced Round Blush detail
  const drawSoftBlush = (x: number, y: number, rx: number, ry: number, alpha: number) => {
    ctx.save();
    const rg = ctx.createRadialGradient(x, y, 2, x, y, rx);
    rg.addColorStop(0, skin.blushHex);
    rg.addColorStop(1, 'rgba(255, 148, 148, 0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (hasDetail('round-blush')) {
    // Pronounced cute doll-like round rosy cheeks
    const rAlpha = expression === 'pout' || expression === 'heart-eyes' ? 0.72 : 0.6;
    drawSoftBlush(cx - 102, cy + 28, 42, 34, rAlpha);
    drawSoftBlush(cx + 102, cy + 28, 42, 34, rAlpha);
    ctx.save();
    ctx.fillStyle = skin.blushHex;
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.arc(cx - 102, cy + 28, 22, 0, Math.PI * 2);
    ctx.arc(cx + 102, cy + 28, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Very subtle natural warmth so face still looks vinyl-soft
    drawSoftBlush(cx - 102, cy + 28, 30, 18, 0.24);
    drawSoftBlush(cx + 102, cy + 28, 30, 18, 0.24);
  }

  // Optional Cute Freckles across cheeks & nose bridge
  if (hasDetail('freckles')) {
    ctx.save();
    ctx.fillStyle = '#8B5A3C';
    ctx.globalAlpha = 0.62;
    const dots: [number, number, number][] = [
      [-114, 24, 2.8],
      [-98, 20, 2.4],
      [-106, 33, 2.6],
      [-86, 29, 2.2],
      [-120, 34, 2.1],
      [114, 24, 2.8],
      [98, 20, 2.4],
      [106, 33, 2.6],
      [86, 29, 2.2],
      [120, 34, 2.1],
      [-16, 15, 2.0],
      [0, 13, 2.2],
      [16, 16, 2.0],
    ];
    dots.forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Tiny cute nose dot
  ctx.fillStyle = skin.earShadowHex;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawSparkleEye = (x: number, y: number, scaleY = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, scaleY);

    ctx.fillStyle = '#1E1A24';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 31, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4B364C';
    ctx.beginPath();
    ctx.ellipse(0, 10, 17, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-8, -11, 9, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(9, 8, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1E1A24';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 2, 29, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  };

  // ==================== 10 FACIAL EXPRESSIONS ====================
  if (expression === 'happy') {
    drawSparkleEye(cx - eyeOffsetX, eyeY);
    drawSparkleEye(cx + eyeOffsetX, eyeY);

    ctx.strokeStyle = '#3B2C28';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY - 24, 24, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX, eyeY - 24, 24, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    ctx.fillStyle = '#C9444B';
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 32);
    ctx.quadraticCurveTo(cx, cy + 36, cx + 26, cy + 32);
    ctx.quadraticCurveTo(cx + 22, cy + 64, cx, cy + 64);
    ctx.quadraticCurveTo(cx - 22, cy + 64, cx - 26, cy + 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FF8A93';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 54, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 27, cy + 32);
    ctx.quadraticCurveTo(cx, cy + 37, cx + 27, cy + 32);
    ctx.stroke();
  } else if (expression === 'wink') {
    drawSparkleEye(cx - eyeOffsetX, eyeY);

    ctx.strokeStyle = '#1E1A24';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + eyeOffsetX - 24, eyeY + 8);
    ctx.quadraticCurveTo(cx + eyeOffsetX, eyeY - 18, cx + eyeOffsetX + 24, eyeY + 8);
    ctx.stroke();

    ctx.strokeStyle = '#3B2C28';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY - 26, 22, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX, eyeY - 22, 22, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 38);
    ctx.quadraticCurveTo(cx - 13, cy + 54, cx, cy + 40);
    ctx.quadraticCurveTo(cx + 13, cy + 54, cx + 26, cy + 38);
    ctx.stroke();
  } else if (expression === 'cool') {
    drawSparkleEye(cx - eyeOffsetX, eyeY + 4, 0.72);
    drawSparkleEye(cx + eyeOffsetX, eyeY + 4, 0.72);

    ctx.fillStyle = skin.hex;
    ctx.fillRect(cx - eyeOffsetX - 32, eyeY - 34, 64, 24);
    ctx.fillRect(cx + eyeOffsetX - 32, eyeY - 34, 64, 24);

    ctx.strokeStyle = '#1E1A24';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 28, eyeY - 10);
    ctx.lineTo(cx - eyeOffsetX + 28, eyeY - 6);
    ctx.moveTo(cx + eyeOffsetX - 28, eyeY - 6);
    ctx.lineTo(cx + eyeOffsetX + 28, eyeY - 10);
    ctx.stroke();

    ctx.strokeStyle = '#2A1E1B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 24, eyeY - 34);
    ctx.lineTo(cx - eyeOffsetX + 24, eyeY - 26);
    ctx.moveTo(cx + eyeOffsetX - 24, eyeY - 26);
    ctx.lineTo(cx + eyeOffsetX + 24, eyeY - 36);
    ctx.stroke();

    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + 44);
    ctx.quadraticCurveTo(cx + 8, cy + 48, cx + 26, cy + 34);
    ctx.stroke();
  } else if (expression === 'derp') {
    const drawDotEye = (x: number, y: number) => {
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x - 4, y - 4, 3.6, 0, Math.PI * 2);
      ctx.fill();
    };
    drawDotEye(cx - eyeOffsetX - 4, eyeY + 6);
    drawDotEye(cx + eyeOffsetX + 4, eyeY + 6);

    ctx.strokeStyle = '#443530';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 18, eyeY - 26);
    ctx.lineTo(cx - eyeOffsetX + 10, eyeY - 28);
    ctx.moveTo(cx + eyeOffsetX - 10, eyeY - 28);
    ctx.lineTo(cx + eyeOffsetX + 18, eyeY - 26);
    ctx.stroke();

    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 42);
    ctx.lineTo(cx + 18, cy + 42);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 70, 79, 0.55)';
    ctx.lineWidth = 3.5;
    [-106, -94, 94, 106].forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(cx + ox, cy + 22);
      ctx.lineTo(cx + ox - 5, cy + 33);
      ctx.stroke();
    });
  } else if (expression === 'starry') {
    // Mắt lấp lánh sao (UwU)
    [-eyeOffsetX, eyeOffsetX].forEach((ox) => {
      const ex = cx + ox;
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 29, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing starry iris gradient
      const ig = ctx.createRadialGradient(ex, eyeY + 6, 4, ex, eyeY, 26);
      ig.addColorStop(0, '#6366F1');
      ig.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 4, 23, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      // Big bright golden 4-point star sparkle
      ctx.fillStyle = '#FEF08A';
      drawStarShape(ctx, ex, eyeY - 1, 4, 19, 7);

      // Tiny white micro sparkle stars
      ctx.fillStyle = '#FFFFFF';
      drawStarShape(ctx, ex - 12, eyeY - 14, 4, 8, 3);
      ctx.beginPath();
      ctx.arc(ex + 11, eyeY + 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // High delighted brows
    ctx.strokeStyle = '#3B2C28';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY - 30, 22, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX, eyeY - 30, 22, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    // Cute UwU cat mouth (:3)
    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 38);
    ctx.quadraticCurveTo(cx - 12, cy + 54, cx, cy + 40);
    ctx.quadraticCurveTo(cx + 12, cy + 54, cx + 24, cy + 38);
    ctx.stroke();
  } else if (expression === 'pout') {
    // Giận dỗi phồng má
    drawSparkleEye(cx - eyeOffsetX, eyeY + 2, 0.88);
    drawSparkleEye(cx + eyeOffsetX, eyeY + 2, 0.88);

    // Cute furrowed V-angled brows
    ctx.strokeStyle = '#2E1E1B';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 24, eyeY - 34);
    ctx.lineTo(cx - eyeOffsetX + 22, eyeY - 18);
    ctx.moveTo(cx + eyeOffsetX + 24, eyeY - 34);
    ctx.lineTo(cx + eyeOffsetX - 22, eyeY - 18);
    ctx.stroke();

    // Puffed cheek contour arcs
    ctx.strokeStyle = 'rgba(180, 72, 68, 0.65)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - 88, cy + 36, 22, Math.PI * 0.55, Math.PI * 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 88, cy + 36, 22, Math.PI * -0.3, Math.PI * 0.45);
    ctx.stroke();

    // Small stubborn pouty mouth
    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 48);
    ctx.quadraticCurveTo(cx, cy + 34, cx + 18, cy + 48);
    ctx.stroke();
  } else if (expression === 'cry') {
    // Khóc nhè hài hước (Waterfall comic tears)
    // Comic translucent blue waterfall streams down cheeks
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
    [-eyeOffsetX, eyeOffsetX].forEach((ox) => {
      const ex = cx + ox;
      ctx.beginPath();
      ctx.roundRect(ex - 15, eyeY + 6, 30, 92, 14);
      ctx.fill();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.beginPath();
      ctx.roundRect(ex - 6, eyeY + 14, 7, 74, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
    });
    ctx.restore();

    // Squeezed > < crying eyes
    ctx.strokeStyle = '#1E1A24';
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 24, eyeY - 14);
    ctx.lineTo(cx - eyeOffsetX + 20, eyeY + 2);
    ctx.lineTo(cx - eyeOffsetX - 24, eyeY + 18);
    ctx.moveTo(cx + eyeOffsetX + 24, eyeY - 14);
    ctx.lineTo(cx + eyeOffsetX - 20, eyeY + 2);
    ctx.lineTo(cx + eyeOffsetX + 24, eyeY + 18);
    ctx.stroke();

    // Worried tilted eyebrows
    ctx.strokeStyle = '#3B2C28';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 22, eyeY - 22);
    ctx.lineTo(cx - eyeOffsetX + 20, eyeY - 34);
    ctx.moveTo(cx + eyeOffsetX + 22, eyeY - 22);
    ctx.lineTo(cx + eyeOffsetX - 20, eyeY - 34);
    ctx.stroke();

    // Wavy comical wailing open mouth
    ctx.fillStyle = '#B93842';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 48, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF9AA2';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 56, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 48, 26, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expression === 'sleepy') {
    // Ngủ gật chảy nước miếng
    ctx.strokeStyle = '#1E1A24';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    // Drooping peaceful shut U-eyes
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 24, eyeY + 2);
    ctx.quadraticCurveTo(cx - eyeOffsetX, eyeY + 18, cx - eyeOffsetX + 24, eyeY + 2);
    ctx.moveTo(cx + eyeOffsetX - 24, eyeY + 2);
    ctx.quadraticCurveTo(cx + eyeOffsetX, eyeY + 18, cx + eyeOffsetX + 24, eyeY + 2);
    ctx.stroke();

    // Relaxed soft brows
    ctx.strokeStyle = '#443530';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 20, eyeY - 20);
    ctx.quadraticCurveTo(cx - eyeOffsetX, eyeY - 26, cx - eyeOffsetX + 18, eyeY - 18);
    ctx.moveTo(cx + eyeOffsetX - 18, eyeY - 18);
    ctx.quadraticCurveTo(cx + eyeOffsetX, eyeY - 26, cx + eyeOffsetX + 20, eyeY - 20);
    ctx.stroke();

    // Open sleepy O-mouth
    ctx.fillStyle = '#C95A63';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 44, 15, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Glossy comic drool stream from corner of mouth
    ctx.fillStyle = 'rgba(125, 211, 252, 0.88)';
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy + 48);
    ctx.quadraticCurveTo(cx + 18, cy + 68, cx + 15, cy + 88);
    ctx.arc(cx + 12, cy + 88, 7.5, 0, Math.PI * 2);
    ctx.quadraticCurveTo(cx + 4, cy + 68, cx + 5, cy + 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx + 10, cy + 85, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'smug') {
    // Cười nham hiểm (Anya Meme Heh!)
    [-eyeOffsetX, eyeOffsetX].forEach((ox) => {
      const ex = cx + ox;
      // Narrow half-closed sclera
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 6, 26, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny sideways-glancing smug pupil
      ctx.fillStyle = '#1E1A24';
      ctx.beginPath();
      ctx.arc(ex + 6, eyeY + 7, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + 3, eyeY + 4, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Heavy flat smug upper lid
      ctx.fillStyle = skin.hex;
      ctx.fillRect(ex - 30, eyeY - 18, 60, 18);
      ctx.strokeStyle = '#1E1A24';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 27, eyeY);
      ctx.lineTo(ex + 27, eyeY);
      ctx.stroke();

      // Subtle lower lash line
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, eyeY + 4, 22, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    });

    // Asymmetric mischievous brows
    ctx.strokeStyle = '#2A1E1B';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX - 22, eyeY - 22);
    ctx.quadraticCurveTo(cx - eyeOffsetX, eyeY - 12, cx - eyeOffsetX + 20, eyeY - 24);
    ctx.moveTo(cx + eyeOffsetX - 20, eyeY - 26);
    ctx.quadraticCurveTo(cx + eyeOffsetX, eyeY - 34, cx + eyeOffsetX + 22, eyeY - 18);
    ctx.stroke();

    // Iconic wide sly meme grin
    ctx.strokeStyle = '#4A2528';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy + 40);
    ctx.quadraticCurveTo(cx + 2, cy + 56, cx + 34, cy + 34);
    ctx.stroke();
  } else if (expression === 'heart-eyes') {
    // Mắt trái tim (Si tình)
    [-eyeOffsetX, eyeOffsetX].forEach((ox) => {
      const ex = cx + ox;
      ctx.fillStyle = '#E11D48';
      drawHeartShape(ctx, ex, eyeY + 2, 32);

      // Bright pink inner heart glow
      ctx.fillStyle = '#FB7185';
      drawHeartShape(ctx, ex, eyeY + 4, 20);

      // Glossy specular shine on heart
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(ex - 11, eyeY - 8, 6.5, 4.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Dreamy high eyebrows
    ctx.strokeStyle = '#3B2C28';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY - 28, 22, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX, eyeY - 28, 22, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    // Sweet dreamy smile
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + 36);
    ctx.quadraticCurveTo(cx, cy + 38, cx + 22, cy + 36);
    ctx.quadraticCurveTo(cx + 18, cy + 62, cx, cy + 62);
    ctx.quadraticCurveTo(cx - 18, cy + 62, cx - 22, cy + 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 54, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ==================== OPTIONAL INDEPENDENT FACE DETAILS ====================

  // 1. Anime Nose Bandage (Băng cá nhân dán mũi)
  if (hasDetail('nose-bandage')) {
    ctx.save();
    ctx.translate(cx, cy + 12);
    ctx.rotate(-0.08);
    // Bandage outer beige body
    ctx.fillStyle = '#F5D3B3';
    ctx.strokeStyle = '#C99A72';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-42, -11, 84, 22, 10);
    ctx.fill();
    ctx.stroke();
    // Central gauze pad
    ctx.fillStyle = '#FFF5EB';
    ctx.beginPath();
    ctx.roundRect(-16, -8, 32, 16, 4);
    ctx.fill();
    // Ventilation micro-dots on ends
    ctx.fillStyle = '#BA8B64';
    [-31, -24, 24, 31].forEach((dx) => {
      [-4, 4].forEach((dy) => {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();
  }

  // 2. Funny Handlebar Mustache & Chin Beard (Râu quai nón / Ria mép hài hước)
  if (hasDetail('mustache-beard')) {
    ctx.save();
    // Cozy chin beard / jaw stubble shadow
    ctx.fillStyle = 'rgba(42, 30, 26, 0.72)';
    ctx.beginPath();
    ctx.arc(cx, cy + 44, 62, Math.PI * 0.16, Math.PI * 0.84);
    ctx.quadraticCurveTo(cx, cy + 88, cx - 54, cy + 72);
    ctx.closePath();
    ctx.fill();

    // Sculpted curled handlebar mustache right above mouth
    ctx.fillStyle = '#241916';
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 28);
      ctx.bezierCurveTo(
        cx + side * 14,
        cy + 16,
        cx + side * 42,
        cy + 20,
        cx + side * 52,
        cy + 34
      );
      ctx.quadraticCurveTo(
        cx + side * 62,
        cy + 38,
        cx + side * 58,
        cy + 24
      );
      ctx.bezierCurveTo(
        cx + side * 46,
        cy + 46,
        cx + side * 16,
        cy + 42,
        cx,
        cy + 34
      );
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
