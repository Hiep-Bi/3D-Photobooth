import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CAPTURE_LAYOUTS,
  PHOTO_FILTERS,
  PhotoFilterId,
  bakeStickersOntoPhoto,
} from '../../data/frames';
import {
  PlacedSticker,
  STICKER_CATALOG,
  StickerKindId,
  getStickerPreviewDataUrl,
} from '../../data/stickers';
import { CaptureLayoutId } from '../../types/photobooth';

interface PhotoPreviewModalProps {
  baseImageUrl: string | null;
  layoutId: CaptureLayoutId;
  locationName: string;
  filterId: PhotoFilterId;
  onFilterChange: (id: PhotoFilterId) => void;
  isRecomposing?: boolean;
  onClose: () => void;
  onRetake: () => void;
}

export function PhotoPreviewModal({
  baseImageUrl,
  layoutId,
  locationName,
  filterId,
  onFilterChange,
  isRecomposing = false,
  onClose,
  onRetake,
}: PhotoPreviewModalProps) {
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [bakedUrl, setBakedUrl] = useState<string | null>(baseImageUrl);
  const [isExporting, setIsExporting] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const stickerThumbs = useMemo(() => {
    const map = {} as Record<StickerKindId, string>;
    STICKER_CATALOG.forEach((item) => {
      map[item.id] = getStickerPreviewDataUrl(item.id);
    });
    return map;
  }, []);

  // Reset stickers when modal closes
  useEffect(() => {
    if (!baseImageUrl) {
      setStickers([]);
      setSelectedUid(null);
      setDraggingUid(null);
      setBakedUrl(null);
    }
  }, [baseImageUrl]);

  // Auto-bake stickers into real PNG whenever base image or final sticker positions settle
  useEffect(() => {
    if (!baseImageUrl) return;
    if (draggingUid) return; // Wait until pointerUp so drag stays 60fps

    let cancelled = false;
    if (stickers.length === 0) {
      setBakedUrl(baseImageUrl);
      return;
    }

    bakeStickersOntoPhoto(baseImageUrl, stickers)
      .then((url) => {
        if (!cancelled) setBakedUrl(url);
      })
      .catch(() => {
        if (!cancelled) setBakedUrl(baseImageUrl);
      });

    return () => {
      cancelled = true;
    };
  }, [baseImageUrl, stickers, draggingUid]);

  if (!baseImageUrl) return null;

  const layout = CAPTURE_LAYOUTS.find((l) => l.id === layoutId) ?? CAPTURE_LAYOUTS[0];

  const handleAddSticker = (kind: StickerKindId) => {
    const uid = `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    // Slightly stagger new sticker spawn positions around center so multiple don't stack invisibly
    const offset = ((stickers.length % 5) - 2) * 0.055;
    const tilt = ((stickers.length % 3) - 1) * 0.09;
    const nextSticker: PlacedSticker = {
      uid,
      kind,
      x: Math.min(0.84, Math.max(0.16, 0.5 + offset)),
      y: Math.min(0.82, Math.max(0.18, 0.45 + offset * 0.8)),
      scale: 1,
      rotation: tilt,
    };
    setStickers((prev) => [...prev, nextSticker]);
    setSelectedUid(uid);
  };

  const handleRemoveSticker = (uid: string) => {
    setStickers((prev) => prev.filter((s) => s.uid !== uid));
    if (selectedUid === uid) setSelectedUid(null);
  };

  const handlePointerDownSticker = (
    e: React.PointerEvent<HTMLDivElement>,
    st: PlacedSticker
  ) => {
    e.stopPropagation();
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pointerNx = (e.clientX - rect.left) / rect.width;
    const pointerNy = (e.clientY - rect.top) / rect.height;

    dragOffsetRef.current = {
      dx: st.x - pointerNx,
      dy: st.y - pointerNy,
    };
    setSelectedUid(st.uid);
    setDraggingUid(st.uid);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMoveSticker = (
    e: React.PointerEvent<HTMLDivElement>,
    uid: string
  ) => {
    if (draggingUid !== uid) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width + dragOffsetRef.current.dx;
    const ny = (e.clientY - rect.top) / rect.height + dragOffsetRef.current.dy;

    const clampedX = Math.min(0.95, Math.max(0.05, nx));
    const clampedY = Math.min(0.95, Math.max(0.05, ny));

    setStickers((prev) =>
      prev.map((item) =>
        item.uid === uid ? { ...item, x: clampedX, y: clampedY } : item
      )
    );
  };

  const handlePointerUpSticker = (
    e: React.PointerEvent<HTMLDivElement>,
    uid: string
  ) => {
    if (draggingUid !== uid) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingUid(null);
  };

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const exportDataUrl =
        stickers.length > 0
          ? await bakeStickersOntoPhoto(baseImageUrl, stickers)
          : baseImageUrl;

      const link = document.createElement('a');
      const safeLoc = locationName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      link.href = exportDataUrl;
      link.download = `vietbooth3d-${safeLoc}-${layoutId}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExporting(false);
    }
  };

  // While dragging a sticker, show clean baseImageUrl + live DOM stickers;
  // when idle, display bakedUrl directly so Zalo/Facebook long-press saves all stickers!
  const displayedImgSrc = draggingUid ? baseImageUrl : bakedUrl ?? baseImageUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem trước ảnh Photobooth và dán Sticker"
      className="fixed inset-0 z-50 bg-stone-950/92 flex items-center justify-center p-2.5 sm:p-5"
    >
      <div className="w-full max-w-lg max-h-[96dvh] bg-stone-900 border border-white/15 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
              Trang trí &amp; Lưu ảnh kỷ niệm
            </h2>
            <p className="text-[11px] text-stone-400 truncate">
              {layout.name} · {locationName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng xem trước"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Workspace: Interactive Photo Frame + Filter Strip + 2D Stickers Tray */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-stone-950/60">
          {/* Interactive Photo Stage */}
          <div className="flex flex-col items-center">
            <div
              ref={stageRef}
              onClick={() => setSelectedUid(null)}
              className="relative inline-block rounded-xl overflow-hidden shadow-2xl border border-white/15 select-none"
            >
              <img
                src={displayedImgSrc}
                alt={`Ảnh Photobooth ${locationName}`}
                draggable={false}
                className={`block max-h-[44dvh] sm:max-h-[48dvh] w-auto max-w-full select-auto transition-opacity ${
                  isRecomposing ? 'opacity-65' : 'opacity-100'
                }`}
              />

              {/* Interactive Draggable Sticker Handles */}
              {stickers.map((st) => {
                const cat =
                  STICKER_CATALOG.find((c) => c.id === st.kind) ?? STICKER_CATALOG[0];
                const widthPct = cat.defaultScale * st.scale * 100;
                const isSelected = selectedUid === st.uid;
                const isDraggingThis = draggingUid === st.uid;

                return (
                  <div
                    key={st.uid}
                    role="button"
                    tabIndex={0}
                    aria-label={`Kéo thả sticker ${cat.name}`}
                    onPointerDown={(e) => handlePointerDownSticker(e, st)}
                    onPointerMove={(e) => handlePointerMoveSticker(e, st.uid)}
                    onPointerUp={(e) => handlePointerUpSticker(e, st.uid)}
                    onPointerCancel={(e) => handlePointerUpSticker(e, st.uid)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedUid(st.uid);
                    }}
                    style={{
                      left: `${st.x * 100}%`,
                      top: `${st.y * 100}%`,
                      width: `${widthPct}%`,
                      aspectRatio: `${cat.aspectRatio}`,
                      transform: `translate(-50%, -50%) rotate(${st.rotation}rad)`,
                    }}
                    className={`absolute touch-none cursor-grab active:cursor-grabbing rounded-lg ${
                      isSelected || isDraggingThis
                        ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-black/40'
                        : ''
                    }`}
                  >
                    {/* Show live DOM visual while actively dragging (otherwise baked into <img> underneath) */}
                    <img
                      src={stickerThumbs[st.kind]}
                      alt=""
                      draggable={false}
                      className={`w-full h-full object-contain pointer-events-none ${
                        draggingUid ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {/* Delete Button on Selected Sticker */}
                    {isSelected && !isDraggingThis && (
                      <button
                        type="button"
                        aria-label={`Xóa sticker ${cat.name}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSticker(st.uid);
                        }}
                        className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-red-600 hover:bg-red-500 text-white border border-white flex items-center justify-center shadow-md"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {stickers.length > 0 && (
              <p className="mt-1.5 text-[11px] text-stone-400 text-center">
                Kéo thả để di chuyển sticker · Chạm vào sticker rồi bấm dấu × để xóa
              </p>
            )}
          </div>

          {/* 1-Tap Color Filter Bar right in Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-stone-400">
                Bộ lọc màu &amp; Ánh sáng
              </span>
              <span className="text-[11px] text-amber-300 font-medium">
                {PHOTO_FILTERS.find((f) => f.id === filterId)?.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {PHOTO_FILTERS.map((f) => {
                const active = filterId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onFilterChange(f.id)}
                    className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                      active
                        ? 'bg-stone-800 border-amber-400 text-white'
                        : 'bg-stone-900 border-white/10 text-stone-300 hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-white/30"
                      style={{
                        background: `linear-gradient(135deg, ${f.swatchGradient[0]}, ${f.swatchGradient[1]})`,
                      }}
                    />
                    <span>{f.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2D Sticker Picker Tray */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-stone-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Dán Sticker 2D lên khung ảnh</span>
              </span>
              {stickers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStickers([]);
                    setSelectedUid(null);
                  }}
                  className="text-[11px] text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Xóa hết ({stickers.length})</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {STICKER_CATALOG.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddSticker(item.id)}
                  className="min-h-[44px] px-2.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-white/12 hover:border-amber-400/70 flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <img
                    src={stickerThumbs[item.id]}
                    alt={item.name}
                    className="h-6 w-auto object-contain pointer-events-none"
                  />
                  <span className="text-[11px] font-semibold text-stone-200 whitespace-nowrap">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-[11px] font-medium text-amber-300 bg-amber-500/12 border border-amber-400/25 rounded-xl px-3 py-2 leading-relaxed">
            Nếu mở bằng Zalo/Facebook, hãy nhấn giữ vào ảnh để lưu
          </p>
        </div>

        {/* Action Buttons */}
        <div className="p-3.5 border-t border-white/10 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRetake}
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Chụp lại</span>
          </button>

          <button
            type="button"
            disabled={isExporting || isRecomposing}
            onClick={() => void handleDownload()}
            className="flex-[1.4] min-h-[46px] px-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] disabled:opacity-60 text-white text-sm font-display font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-900/35 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Đang xuất PNG...' : 'Tải về PNG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
