import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Scissors,
  Trash2,
} from 'lucide-react';
import { CaptureLayoutId } from '../../types/photobooth';
import {
  CAPTURE_LAYOUTS,
  FrameId,
  PHOTO_FRAMES,
  resolveCustomFrameColors,
} from '../../data/frames';

interface LiveStripPreviewProps {
  layoutId: CaptureLayoutId;
  frameId: FrameId;
  customFrameColor: string | null;
  slotShots: (string | null)[];
  activeSlotIdx: number;
  caption: string;
  isComposing: boolean;
  onSelectSlot: (idx: number) => void;
  onClearSlots: () => void;
  onExportStrip: () => void;
  onOpenBoothTab: () => void;
}

function getFrameSurfaceStyle(
  frame: (typeof PHOTO_FRAMES)[number],
  customFrameColor: string | null
): React.CSSProperties {
  if (customFrameColor) {
    return { backgroundColor: customFrameColor };
  }
  if (frame.pattern === 'gingham-pink') {
    return {
      backgroundColor: '#FFF5F8',
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(244,114,182,0.22) 0 8px, transparent 8px 16px), repeating-linear-gradient(0deg, rgba(244,114,182,0.22) 0 8px, transparent 8px 16px)',
    };
  }
  if (frame.pattern === 'gingham-blue') {
    return {
      backgroundColor: '#F0F9FF',
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(56,189,248,0.22) 0 8px, transparent 8px 16px), repeating-linear-gradient(0deg, rgba(56,189,248,0.22) 0 8px 16px)',
    };
  }
  return { backgroundColor: frame.bgColor };
}

export function LiveStripPreview({
  layoutId,
  frameId,
  customFrameColor,
  slotShots,
  activeSlotIdx,
  caption,
  isComposing,
  onSelectSlot,
  onClearSlots,
  onExportStrip,
  onOpenBoothTab,
}: LiveStripPreviewProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const layout = useMemo(
    () => CAPTURE_LAYOUTS.find((l) => l.id === layoutId) ?? CAPTURE_LAYOUTS[1],
    [layoutId]
  );
  const frame = useMemo(
    () => PHOTO_FRAMES.find((f) => f.id === frameId) ?? PHOTO_FRAMES[0],
    [frameId]
  );

  const palette = useMemo(() => {
    if (customFrameColor) {
      return resolveCustomFrameColors(customFrameColor);
    }
    return {
      bgColor: frame.bgColor,
      textColor: frame.textColor,
      mutedTextColor: frame.mutedTextColor,
      accentColor: frame.accentColor,
      borderColor: frame.borderColor,
    };
  }, [frame, customFrameColor]);

  const surfaceStyle = useMemo(
    () => getFrameSurfaceStyle(frame, customFrameColor),
    [frame, customFrameColor]
  );

  const isMultiShot = layout.shotCount > 1;
  const filledCount = isMultiShot
    ? slotShots.filter(Boolean).length
    : slotShots[0]
      ? 1
      : 0;
  const allSlotsFilled =
    isMultiShot &&
    slotShots.length === layout.shotCount &&
    filledCount === layout.shotCount;

  const dateShort = useMemo(() => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getFullYear()).slice(-2)}`;
  }, []);

  const normalizedSlots: (string | null)[] = useMemo(() => {
    if (!isMultiShot) return [slotShots[0] ?? null];
    return Array.from({ length: layout.shotCount }, (_, i) => slotShots[i] ?? null);
  }, [isMultiShot, layout.shotCount, slotShots]);

  const renderSlotCell = (
    shot: string | null,
    idx: number,
    aspectClass: string,
    compact = false
  ) => {
    const isTargeted = isMultiShot && activeSlotIdx === idx;
    return (
      <button
        key={idx}
        type="button"
        onClick={() => {
          if (isMultiShot) onSelectSlot(idx);
        }}
        title={
          isMultiShot
            ? shot
              ? `Chạm để chụp lại ô ${idx + 1}`
              : `Đang chọn ô ${idx + 1}`
            : 'Ảnh Story 9:16'
        }
        style={{ borderColor: isTargeted ? '#F472B6' : palette.borderColor }}
        className={`relative w-full ${aspectClass} rounded-[3px] overflow-hidden border flex items-center justify-center transition-transform ${
          isTargeted
            ? 'ring-2 ring-pink-400 ring-offset-1 ring-offset-transparent scale-[1.02] z-10'
            : ''
        } ${shot ? 'bg-stone-900' : 'bg-black/15'}`}
      >
        {shot ? (
          <img
            src={shot}
            alt={`Ô ${idx + 1}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <span
            style={{ color: palette.mutedTextColor }}
            className={`${compact ? 'text-[8px]' : 'text-[10px]'} font-bold tabular-nums opacity-80`}
          >
            {idx + 1}
          </span>
        )}
        {isTargeted && !shot && (
          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
        )}
      </button>
    );
  };

  // Collapsed compact vertical tab on the right edge
  if (!isExpanded) {
    return (
      <aside
        aria-label="Mở xem trước dải ảnh Photobooth"
        className="pointer-events-auto flex flex-col items-end gap-1.5"
      >
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="min-h-[44px] px-2.5 py-2 rounded-l-2xl rounded-r-lg bg-stone-950/90 border border-pink-400/45 text-white shadow-xl flex items-center gap-1.5 hover:bg-stone-900 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5 text-pink-300 shrink-0" />
          <div className="text-left leading-tight">
            <div className="text-[10px] font-bold text-pink-200 whitespace-nowrap">
              {layout.shortName}
            </div>
            <div className="text-[10px] text-stone-300 tabular-nums whitespace-nowrap">
              {isMultiShot ? `${filledCount}/${layout.shotCount} ô` : 'Live'}
            </div>
          </div>
        </button>
      </aside>
    );
  }

  const cardWidthClass =
    layoutId === 'double-1x4' || layoutId === '2x2' || layoutId === '2x3'
      ? 'w-[104px] sm:w-[132px]'
      : 'w-[76px] sm:w-[96px]';

  return (
    <aside
      aria-label="Xem trước dải ảnh Photobooth trực tiếp"
      className="pointer-events-auto flex flex-col items-end gap-1.5 select-none"
    >
      {/* Mini Top Header Bar for Strip Preview */}
      <div className="flex items-center gap-1 bg-stone-950/88 border border-white/15 rounded-xl px-1.5 py-1 shadow-lg">
        <button
          type="button"
          onClick={onOpenBoothTab}
          title="Đổi kiểu lưới & khung ảnh"
          className="flex items-center gap-1 px-1 py-0.5 rounded-md hover:bg-white/10 text-[10px] font-bold text-pink-200 whitespace-nowrap"
        >
          <Layers className="w-3 h-3 text-pink-400 shrink-0" />
          <span>{layout.shortName}</span>
          {isMultiShot && (
            <span className="text-stone-300 tabular-nums">
              {filledCount}/{layout.shotCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsExpanded(false)}
          aria-label="Thu gọn dải ảnh xem trước"
          title="Thu gọn dải ảnh"
          className="w-6 h-6 rounded-md bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center shrink-0"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Live Miniature Korean Photobooth Strip Card */}
      <div
        style={surfaceStyle}
        className={`${cardWidthClass} rounded-lg p-1.5 sm:p-2 shadow-2xl border border-white/30 transition-all`}
      >
        {layoutId === 'double-1x4' ? (
          <div className="relative grid grid-cols-2 gap-1.5">
            {[0, 1].map((stripCopy) => (
              <div
                key={stripCopy}
                className={`flex flex-col gap-1 ${
                  stripCopy === 0
                    ? 'pr-1 border-r border-dashed border-stone-500/50'
                    : 'pl-0.5'
                }`}
              >
                {normalizedSlots.map((shot, idx) =>
                  renderSlotCell(shot, idx, 'aspect-[4/3]', true)
                )}
                <div className="pt-1 pb-0.5 text-center leading-none">
                  <div
                    style={{ color: palette.textColor }}
                    className="text-[6px] font-extrabold tracking-tight truncate"
                  >
                    VIỆT BOOTH
                  </div>
                  <div
                    style={{ color: palette.mutedTextColor }}
                    className="text-[5px] font-medium tabular-nums mt-0.5"
                  >
                    {dateShort}
                  </div>
                </div>
              </div>
            ))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 bg-stone-900/75 text-white rounded-full p-0.5"
            >
              <Scissors className="w-2 h-2" />
            </span>
          </div>
        ) : (
          <>
            {layoutId === 'story-9x16' && (
              <div className="flex flex-col">
                {renderSlotCell(normalizedSlots[0], 0, 'aspect-[9/14]')}
              </div>
            )}

            {(layoutId === '1x3' || layoutId === '1x4') && (
              <div className="flex flex-col gap-1">
                {normalizedSlots.map((shot, idx) =>
                  renderSlotCell(shot, idx, 'aspect-[4/3]')
                )}
              </div>
            )}

            {layoutId === '2x2' && (
              <div className="grid grid-cols-2 gap-1">
                {normalizedSlots.map((shot, idx) =>
                  renderSlotCell(shot, idx, 'aspect-square', true)
                )}
              </div>
            )}

            {layoutId === '2x3' && (
              <div className="grid grid-cols-2 gap-1">
                {normalizedSlots.map((shot, idx) =>
                  renderSlotCell(shot, idx, 'aspect-[4/3]', true)
                )}
              </div>
            )}

            {/* Minimalist Korean Chin Preview */}
            <div className="pt-1.5 pb-0.5 text-center leading-tight">
              <div
                style={{ color: palette.textColor }}
                className="text-[7px] sm:text-[8px] font-extrabold tracking-wider uppercase truncate"
              >
                VIỆT BOOTH 3D
              </div>
              {caption.trim() && (
                <div
                  style={{ color: palette.textColor }}
                  className="text-[6px] sm:text-[7px] font-medium truncate opacity-90"
                >
                  {caption.trim()}
                </div>
              )}
              <div
                style={{ color: palette.mutedTextColor }}
                className="text-[6px] font-semibold tabular-nums mt-0.5"
              >
                {dateShort}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Quick Action Buttons below Live Strip */}
      {isMultiShot && (filledCount > 0 || allSlotsFilled) && (
        <div className="flex items-center gap-1">
          {allSlotsFilled && (
            <button
              type="button"
              disabled={isComposing}
              onClick={onExportStrip}
              className="min-h-[32px] px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-stone-950 text-[11px] font-extrabold flex items-center gap-1 shadow-lg whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Xuất ảnh</span>
            </button>
          )}
          {filledCount > 0 && (
            <button
              type="button"
              onClick={onClearSlots}
              title="Xóa các ô đã chụp để chụp lại"
              aria-label="Xóa các ô đã chụp"
              className="min-w-[32px] min-h-[32px] rounded-xl bg-stone-950/90 hover:bg-stone-800 border border-white/15 text-stone-300 hover:text-white flex items-center justify-center shadow-lg"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
