import { PointerEvent, useRef, useState } from 'react';
import { JoystickVector } from '../../types/photobooth';

interface VirtualJoystickProps {
  onVectorChange: (vec: JoystickVector) => void;
  onActiveChange: (active: boolean) => void;
}

const BASE_SIZE = 92;
const KNOB_SIZE = 38;
const MAX_DIST = (BASE_SIZE - KNOB_SIZE) / 2;

export function VirtualJoystick({
  onVectorChange,
  onActiveChange,
}: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isPressed, setIsPressed] = useState(false);

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_DIST);
    const angle = Math.atan2(dy, dx);

    const nx = dist > 0.001 ? Math.cos(angle) * clamped : 0;
    const ny = dist > 0.001 ? Math.sin(angle) * clamped : 0;

    setKnobPos({ x: nx, y: ny });

    // Normalize: +x right, +y forward (screen up is negative dy)
    onVectorChange({
      x: nx / MAX_DIST,
      y: -ny / MAX_DIST,
      active: true,
    });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerId.current = e.pointerId;
    setIsPressed(true);
    onActiveChange(true);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const release = (e: PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    activePointerId.current = null;
    setIsPressed(false);
    setKnobPos({ x: 0, y: 0 });
    onActiveChange(false);
    onVectorChange({ x: 0, y: 0, active: false });
  };

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div
        ref={baseRef}
        role="application"
        aria-label="Cần điều khiển di chuyển nhân vật"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        style={{ width: BASE_SIZE, height: BASE_SIZE }}
        className={`relative rounded-full touch-none flex items-center justify-center transition-colors border ${
          isPressed
            ? 'bg-stone-950/85 border-amber-400/70'
            : 'bg-stone-950/65 border-white/20'
        }`}
      >
        {/* Subtle cardinal direction markers */}
        <span className="absolute top-1.5 text-[9px] font-semibold text-white/45 pointer-events-none">
          ▲
        </span>
        <span className="absolute bottom-1.5 text-[9px] font-semibold text-white/45 pointer-events-none">
          ▼
        </span>
        <span className="absolute left-2 text-[9px] font-semibold text-white/45 pointer-events-none">
          ◀
        </span>
        <span className="absolute right-2 text-[9px] font-semibold text-white/45 pointer-events-none">
          ▶
        </span>

        {/* Draggable tactile thumbstick knob */}
        <div
          style={{
            width: KNOB_SIZE,
            height: KNOB_SIZE,
            transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
          }}
          className={`rounded-full pointer-events-none transition-shadow border ${
            isPressed
              ? 'bg-amber-400 border-amber-200 shadow-lg shadow-amber-500/30'
              : 'bg-stone-100/90 border-white shadow-md'
          }`}
        />
      </div>
      <span className="text-[11px] font-medium text-white/80 bg-stone-950/70 px-2 py-0.5 rounded-md hidden sm:inline">
        WASD / Kéo
      </span>
    </div>
  );
}
