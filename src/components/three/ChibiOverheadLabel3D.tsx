import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface ChibiOverheadLabel3DProps {
  nickname?: string;
  chatBubbleText?: string;
  isLocalPlayer?: boolean;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Pure Three.js high-DPI billboard sprite rendering the floating Nickname pill
 * and 5-second Quick Chat speech bubble above a 3D Chibi head without spawning
 * nested ReactDOM roots (safe with React 19 concurrent rendering).
 */
export function ChibiOverheadLabel3D({
  nickname,
  chatBubbleText,
  isLocalPlayer = false,
}: ChibiOverheadLabel3DProps) {
  const texture = useMemo(() => {
    const W = 512;
    const H = 256;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);

    // 1. Draw Nickname badge near bottom of sprite canvas
    if (nickname) {
      const cleanName = nickname.trim().slice(0, 20);
      ctx.font = '700 28px "Be Vietnam Pro", "Plus Jakarta Sans", sans-serif';
      const textW = ctx.measureText(cleanName).width;
      const pillW = Math.min(W - 40, Math.max(120, textW + 44));
      const pillH = 52;
      const pillX = (W - pillW) / 2;
      const pillY = H - pillH - 12;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = isLocalPlayer
        ? 'rgba(251, 191, 36, 0.96)'
        : 'rgba(18, 16, 15, 0.86)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 18);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isLocalPlayer
        ? 'rgba(254, 243, 199, 0.95)'
        : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 18);
      ctx.stroke();

      ctx.fillStyle = isLocalPlayer ? '#1C1917' : '#FFFFFF';
      ctx.font = '700 28px "Be Vietnam Pro", "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cleanName, W / 2, pillY + pillH / 2 + 1, pillW - 24);
    }

    // 2. Draw 5-Second Quick Chat Speech Bubble above Nickname
    if (chatBubbleText) {
      const cleanMsg = chatBubbleText.trim().slice(0, 60);
      ctx.font = '700 30px "Be Vietnam Pro", sans-serif';
      const lines = wrapTextLines(ctx, cleanMsg, W - 96, 2);
      const maxLineW = Math.max(
        ...lines.map((l) => ctx.measureText(l).width),
        90
      );
      const bubbleW = Math.min(W - 36, maxLineW + 56);
      const lineH = 38;
      const bubbleH = lines.length * lineH + 34;
      const bubbleX = (W - bubbleW) / 2;
      const bubbleBottomY = nickname ? H - 84 : H - 30;
      const bubbleY = Math.max(12, bubbleBottomY - bubbleH);

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 24);
      ctx.fill();

      // Little downward speech triangle pointer
      ctx.beginPath();
      ctx.moveTo(W / 2 - 14, bubbleY + bubbleH - 2);
      ctx.lineTo(W / 2 + 14, bubbleY + bubbleH - 2);
      ctx.lineTo(W / 2, bubbleY + bubbleH + 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#E7E5E4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 24);
      ctx.stroke();

      ctx.fillStyle = '#18181B';
      ctx.font = '700 30px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const firstLineY =
        bubbleY + bubbleH / 2 - ((lines.length - 1) * lineH) / 2 + 1;
      lines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, firstLineY + idx * lineH, bubbleW - 32);
      });
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [nickname, chatBubbleText, isLocalPlayer]);

  useEffect(() => () => texture.dispose(), [texture]);

  if (!nickname && !chatBubbleText) return null;

  return (
    <sprite
      name="ChibiOverheadLabel"
      position={[0, 2.52, 0]}
      scale={[2.2, 1.1, 1]}
      userData={{ hideOnCapture: true }}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}
