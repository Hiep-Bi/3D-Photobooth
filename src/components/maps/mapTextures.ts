import * as THREE from 'three';

export function createBrickPavingTexture(
  baseHex: string,
  groutHex: string,
  tileW = 64,
  tileH = 40,
  repeat = 8
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = groutHex;
  ctx.fillRect(0, 0, 512, 512);

  let row = 0;
  for (let y = 0; y < 512; y += tileH) {
    const offset = row % 2 === 0 ? 0 : tileW / 2;
    for (let x = -tileW; x < 512 + tileW; x += tileW) {
      ctx.fillStyle = baseHex;
      ctx.fillRect(x + offset + 3, y + 3, tileW - 6, tileH - 6);
      const shade = ((x * 7 + y * 13) % 3) * 0.03;
      ctx.fillStyle =
        (x + y) % 2 === 0
          ? `rgba(255,255,255,${0.03 + shade})`
          : `rgba(0,0,0,${0.04 + shade})`;
      ctx.fillRect(x + offset + 3, y + 3, tileW - 6, tileH - 6);
    }
    row += 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  return tex;
}

export function createSignBoardTexture(
  text: string,
  bgHex: string,
  fgHex: string,
  borderHex?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = borderHex ?? fgHex;
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = fgHex;
  ctx.font = '800 40px "Plus Jakarta Sans", "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createNeonCafeSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  neonHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  // Subtle neon outer frame glow
  ctx.save();
  ctx.shadowColor = neonHex;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = neonHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 168);
  ctx.restore();

  // Inner corner accent dots
  ctx.fillStyle = accentHex;
  [
    [26, 26],
    [486, 26],
    [26, 166],
    [486, 166],
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Main neon title
  ctx.save();
  ctx.shadowColor = neonHex;
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 54px "Be Vietnam Pro", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 82);
  ctx.restore();

  // Subtitle
  ctx.fillStyle = accentHex;
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subtitle, 256, 142);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createPhuocHaiMuralTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Colorful sunset-coastal sky backdrop
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 175);
  skyGrad.addColorStop(0, '#38BDF8');
  skyGrad.addColorStop(0.55, '#FDE68A');
  skyGrad.addColorStop(1, '#FB923C');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 256);

  // Stylized setting sun
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(210, 96, 46, 0, Math.PI * 2);
  ctx.fill();

  // Layered rolling ocean waves
  const drawWave = (yBase: number, amp: number, freq: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    for (let x = 0; x <= 1024; x += 16) {
      const y = yBase + Math.sin((x / 1024) * Math.PI * freq) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1024, 256);
    ctx.closePath();
    ctx.fill();
  };
  drawWave(152, 14, 6, '#0284C7');
  drawWave(184, 12, 8, '#0EA5E9');
  drawWave(214, 10, 10, '#38BDF8');

  // Painted coracle boats (thuyền thúng)
  [120, 310, 770].forEach((bx, idx) => {
    const by = idx === 1 ? 174 : 186;
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(bx, by, 26, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx - 27, by);
    ctx.lineTo(bx + 27, by);
    ctx.stroke();
  });

  // Playful painted jumping dolphins / ocean fish & starfish
  [460, 620, 890].forEach((fx, i) => {
    const fy = i === 1 ? 128 : 148;
    ctx.fillStyle = i % 2 === 0 ? '#F43F5E' : '#FACC15';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 26, 13, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - 22, fy + 4);
    ctx.lineTo(fx - 38, fy - 6);
    ctx.lineTo(fx - 35, fy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx + 12, fy - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Painted Lighthouse on far right
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(944, 62, 26, 94);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(944, 82, 26, 18);
  ctx.fillRect(944, 118, 26, 18);
  ctx.beginPath();
  ctx.moveTo(938, 62);
  ctx.lineTo(957, 38);
  ctx.lineTo(976, 62);
  ctx.closePath();
  ctx.fill();

  // Seagulls in the mural sky
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  [
    [130, 56],
    [290, 44],
    [720, 58],
    [830, 42],
  ].forEach(([gx, gy]) => {
    ctx.beginPath();
    ctx.arc(gx - 8, gy, 8, Math.PI, 0);
    ctx.arc(gx + 8, gy, 8, Math.PI, 0);
    ctx.stroke();
  });

  // Vibrant Village Banner Text
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.55)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LÀNG CHÀI PHƯỚC HẢI · CHECK-IN BIỂN XANH', 525, 76);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E8C58E';
  ctx.fillRect(0, 0, 512, 512);

  // Gentle wind ripples in the sand
  for (let y = 0; y < 512; y += 18) {
    ctx.strokeStyle = 'rgba(201, 154, 91, 0.24)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const yy = y + Math.sin((x / 512) * Math.PI * 4 + y * 0.05) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Deterministic warm & shell speckles
  for (let i = 0; i < 1600; i++) {
    const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const sy = ((Math.sin(i * 78.233) * 28471.132) % 1 + 1) % 1;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,250,235,0.45)' : 'rgba(155,112,62,0.28)';
    ctx.fillRect(sx * 512, sy * 512, 2.5, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 8;
  return tex;
}

export function createStoneMossTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9C968B';
  ctx.fillRect(0, 0, 512, 512);

  // Weathered stone tonal patches
  for (let i = 0; i < 140; i++) {
    const x = (((Math.sin(i * 17.3) * 43758.5) % 1) + 1) % 1 * 512;
    const y = (((Math.sin(i * 41.7) * 23421.1) % 1) + 1) % 1 * 512;
    const r = 16 + (i % 5) * 12;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(72, 99, 60, 0.36)' // moss green patch
        : i % 2 === 0
        ? 'rgba(116, 110, 99, 0.35)'
        : 'rgba(176, 170, 158, 0.3)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ancient carved cracks
  ctx.strokeStyle = 'rgba(55, 51, 45, 0.48)';
  ctx.lineWidth = 2.5;
  for (let c = 0; c < 26; c++) {
    let cx = (((Math.sin(c * 29.1) * 19381.4) % 1) + 1) % 1 * 512;
    let cy = (((Math.sin(c * 67.3) * 11411.7) % 1) + 1) % 1 * 512;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += Math.sin(c + s * 2.1) * 24;
      cy += Math.cos(c * 1.4 + s) * 24;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 8;
  return tex;
}

export function createWoodPlankTexture(
  baseHex = '#8B5A3C',
  grainHex = '#5A3722',
  repeatX = 3,
  repeatY = 3
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let y = 0; y < 512; y += plankH) {
    ctx.fillStyle = (y / plankH) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 512, plankH);

    // Subtle grain streaks
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 2;
    for (let g = 1; g <= 4; g++) {
      ctx.beginPath();
      ctx.moveTo(0, y + g * 12);
      ctx.bezierCurveTo(170, y + g * 12 + 4, 340, y + g * 12 - 4, 512, y + g * 12);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank seam
    ctx.fillStyle = grainHex;
    ctx.fillRect(0, y, 512, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  return tex;
}

export function createRailwaySignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 16;
  ctx.strokeRect(10, 10, 236, 236);

  // Stylized train icon
  ctx.fillStyle = '#18181B';
  ctx.fillRect(88, 42, 80, 72);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(100, 54, 56, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(104, 98, 7, 0, Math.PI * 2);
  ctx.arc(152, 98, 7, 0, Math.PI * 2);
  ctx.fill();

  // Tracks below icon
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(96, 118);
  ctx.lineTo(74, 150);
  ctx.moveTo(160, 118);
  ctx.lineTo(182, 150);
  ctx.stroke();

  ctx.fillStyle = '#B91C1C';
  ctx.font = '900 28px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHÚ Ý', 128, 192);
  ctx.fillStyle = '#18181B';
  ctx.font = '900 30px "Be Vietnam Pro", sans-serif';
  ctx.fillText('TÀU HỎA', 128, 226);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSkyGradientTexture(
  topHex: string,
  midHex: string,
  horizonHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.42, midHex);
  grad.addColorStop(0.56, horizonHex);
  grad.addColorStop(1.0, horizonHex);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.75)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
