import { useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Glasses,
  LayoutGrid,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Shirt,
  Shuffle,
  SlidersHorizontal,
  Smile,
  X,
} from 'lucide-react';
import {
  BODY_CHUBBINESS_PRESETS,
  BODY_HEIGHT_PRESETS,
  CaptureLayoutId,
  CharacterConfig,
  EXPRESSIONS,
  FACE_DETAILS,
  FaceDetailId,
  HAIR_COLORS,
  HAIR_STYLES,
  POSE_CATEGORIES,
  POSES,
  PoseId,
  SKIN_TONES,
  parseHairColor,
} from '../../types/photobooth';
import {
  OUTFIT_CATEGORIES,
  OUTFITS_3D,
  OutfitCategoryId,
} from '../../data/outfits3d';
import {
  ACCESSORY_SLOT_TABS,
  AccessorySlot,
  FACE_ACCESSORIES_3D,
  HAND_ACCESSORIES_3D,
  HEAD_ACCESSORIES_3D,
} from '../../data/accessories3d';
import {
  CAPTION_COLORS,
  CAPTION_FONTS,
  CAPTURE_LAYOUTS,
  CaptionFontId,
  FRAME_CATEGORIES,
  FrameCategoryId,
  FrameId,
  PHOTO_FILTERS,
  PHOTO_FRAMES,
  PhotoFilterId,
} from '../../data/frames';

export type DockTabId = 'avatar' | 'outfit' | 'accessories' | 'booth';

interface BottomDockProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  activeTab: DockTabId;
  onTabChange: (tab: DockTabId) => void;
  character: CharacterConfig;
  activeFriendLabel?: string;
  onUpdateCharacter: (patch: Partial<CharacterConfig>) => void;
  onRandomizeMix: () => void;
  isPoseFrozen: boolean;
  onToggleFreezePose: () => void;
  hideStrangers: boolean;
  onToggleHideStrangers: () => void;
  layoutId: CaptureLayoutId;
  onLayoutChange: (id: CaptureLayoutId) => void;
  frameId: FrameId;
  onFrameChange: (id: FrameId) => void;
  customFrameColor: string | null;
  onCustomFrameColorChange: (hex: string | null) => void;
  filterId: PhotoFilterId;
  onFilterChange: (id: PhotoFilterId) => void;
  caption: string;
  onCaptionChange: (val: string) => void;
  captionFontId: CaptionFontId;
  onCaptionFontChange: (id: CaptionFontId) => void;
  captionColor: string;
  onCaptionColorChange: (hex: string) => void;
  showFilmDateStamp: boolean;
  onToggleFilmDateStamp: () => void;
  onCapturePress: () => void;
  shutterLabel: string;
  shutterHighlightReady?: boolean;
  isBusy: boolean;
}

const CUSTOM_BORDER_QUICK_SWATCHES = [
  { name: 'Trắng kem', hex: '#FFFDF7' },
  { name: 'Hồng phấn', hex: '#FFD6E7' },
  { name: 'Xanh bạc hà', hex: '#D1FAE5' },
  { name: 'Tím sữa', hex: '#DDD6FE' },
  { name: 'Đỏ rượu', hex: '#7F1D1D' },
];

const QUICK_CAPTIONS = [
  'Check-in Việt Nam 2026',
  'Đi chùa cầu bình an',
  'Siuuu! Đỉnh nóc kịch trần',
  'Noel 2026 ấm áp',
];

export function BottomDock({
  isOpen,
  onToggleOpen,
  activeTab,
  onTabChange,
  character,
  activeFriendLabel,
  onUpdateCharacter,
  onRandomizeMix,
  isPoseFrozen,
  onToggleFreezePose,
  hideStrangers,
  onToggleHideStrangers,
  layoutId,
  onLayoutChange,
  frameId,
  onFrameChange,
  customFrameColor,
  onCustomFrameColorChange,
  filterId,
  onFilterChange,
  caption,
  onCaptionChange,
  captionFontId,
  onCaptionFontChange,
  captionColor,
  onCaptionColorChange,
  showFilmDateStamp,
  onToggleFilmDateStamp,
  onCapturePress,
  shutterLabel,
  shutterHighlightReady = false,
  isBusy,
}: BottomDockProps) {
  const [avatarSubTab, setAvatarSubTab] = useState<'body' | 'hair' | 'face'>('body');
  const [outfitCategory, setOutfitCategory] = useState<OutfitCategoryId>('football');
  const [accessorySlot, setAccessorySlot] = useState<AccessorySlot>('head');
  const [frameCategory, setFrameCategory] = useState<FrameCategoryId>('basic-pastel');
  const [isPoseGridOpen, setIsPoseGridOpen] = useState(false);
  const poseScrollRef = useRef<HTMLDivElement | null>(null);

  const toggleFaceDetail = (detailId: FaceDetailId) => {
    const current = character.faceDetails ?? ['round-blush'];
    const exists = current.includes(detailId);
    const next = exists
      ? current.filter((d) => d !== detailId)
      : [...current, detailId];
    onUpdateCharacter({ faceDetails: next });
  };

  const filteredOutfits = OUTFITS_3D.filter((o) => o.category === outfitCategory);
  const filteredFrames = PHOTO_FRAMES.filter((f) => f.category === frameCategory);

  const equippedCount =
    (character.headAccessoryId !== 'none' ? 1 : 0) +
    (character.faceAccessoryId !== 'none' ? 1 : 0) +
    (character.handAccessoryId !== 'none' ? 1 : 0);

  const handlePoseSelect = (poseId: PoseId) => {
    onUpdateCharacter({ poseId });
    if (isPoseFrozen) {
      onToggleFreezePose();
    }
  };

  const scrollPosesBy = (delta: number) => {
    poseScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-2 sm:px-4 pb-safe pointer-events-auto relative">
      {/* 18-Pose 3-Column Popup Grid (Desktop & Mobile Quick Picker) */}
      {isPoseGridOpen && (
        <div
          role="dialog"
          aria-label="Chọn nhanh tất cả 18 động tác 3D"
          className="mb-2 bg-stone-950/96 border border-amber-400/35 rounded-2xl p-3 shadow-2xl max-h-[46dvh] overflow-y-auto space-y-2.5 relative z-30"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Tất cả 18 động tác tạo dáng 3D</span>
            </span>
            <button
              type="button"
              onClick={() => setIsPoseGridOpen(false)}
              aria-label="Đóng bảng chọn 18 động tác"
              className="w-7 h-7 rounded-lg bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {POSE_CATEGORIES.map((cat) => {
            const items = POSES.filter((p) => p.category === cat.id);
            return (
              <div key={cat.id} className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {cat.label}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {items.map((pose) => {
                    const active = character.poseId === pose.id;
                    return (
                      <button
                        key={pose.id}
                        type="button"
                        onClick={() => {
                          handlePoseSelect(pose.id);
                          setIsPoseGridOpen(false);
                        }}
                        className={`min-h-[36px] px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors flex items-center gap-1.5 text-left ${
                          active
                            ? 'bg-amber-400 text-stone-950 border-amber-300'
                            : 'bg-stone-900 text-stone-100 border-white/10 hover:bg-stone-800'
                        }`}
                      >
                        <span className="text-sm leading-none shrink-0" aria-hidden="true">
                          {pose.emoji}
                        </span>
                        <span className="truncate">{pose.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Row 1: Two-section Flex Pose Bar with generous clearance above the protruding pink Shutter Button */}
      <div
        className={`flex items-center gap-2 w-full relative z-20 ${
          isOpen ? 'mb-2' : 'mb-7 sm:mb-8'
        }`}
      >
        {/* LEFT SECTION: Freeze + < Arrow + Smooth Scrollable 18-Pose List + > Arrow + 18-Grid Button */}
        <div className="flex-1 min-w-0 flex items-center gap-1.5 bg-stone-950/84 border border-white/12 rounded-2xl p-1 shadow-lg">
          {/* Freeze Pose Toggle */}
          <button
            type="button"
            onClick={onToggleFreezePose}
            aria-pressed={isPoseFrozen}
            title={
              isPoseFrozen
                ? 'Tiếp tục chuyển động nhân vật'
                : 'Dừng chuyển động (Freeze Pose) để xoay camera căn góc chụp'
            }
            className={`min-h-[34px] px-2 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1 border transition-colors ${
              isPoseFrozen
                ? 'bg-cyan-400 text-stone-950 border-cyan-200 shadow-sm'
                : 'bg-stone-900 text-cyan-300 border-cyan-400/35 hover:bg-stone-800'
            }`}
          >
            {isPoseFrozen ? (
              <>
                <Play className="w-3 h-3 shrink-0 fill-current" />
                <span>Đã dừng</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3 shrink-0" />
                <span className="hidden sm:inline">Dừng</span>
              </>
            )}
          </button>

          {/* Left Scroll Arrow (<) for easy Desktop navigation */}
          <button
            type="button"
            onClick={() => scrollPosesBy(-200)}
            aria-label="Cuộn danh sách động tác sang trái"
            className="min-w-[28px] min-h-[34px] rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-white/10 flex items-center justify-center shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Scrollable 18-Pose List (supports touch swipe + mouse wheel horizontal scroll) */}
          <div
            ref={poseScrollRef}
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
            aria-label="Tạo dáng nhân vật 3D (18 động tác)"
            className="flex-1 min-w-0 overflow-x-auto flex items-center gap-2 whitespace-nowrap scroll-smooth no-scrollbar py-0.5"
          >
            {POSES.map((pose, idx) => {
              const active = character.poseId === pose.id;
              const prevCategory = idx > 0 ? POSES[idx - 1].category : pose.category;
              const showGroupDivider = idx > 0 && prevCategory !== pose.category;
              return (
                <div key={pose.id} className="flex items-center gap-2 shrink-0">
                  {showGroupDivider && (
                    <span
                      aria-hidden="true"
                      className="w-px h-4 bg-white/20 shrink-0"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => handlePoseSelect(pose.id)}
                    title={pose.name}
                    className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border flex items-center gap-1.5 ${
                      active
                        ? 'bg-amber-400 text-stone-950 border-amber-300 shadow-sm'
                        : 'bg-stone-900/95 text-stone-100 border-white/12 hover:bg-stone-800'
                    }`}
                  >
                    <span className="text-sm leading-none" aria-hidden="true">
                      {pose.emoji}
                    </span>
                    <span>{pose.shortName}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right Scroll Arrow (>) for easy Desktop navigation */}
          <button
            type="button"
            onClick={() => scrollPosesBy(200)}
            aria-label="Cuộn danh sách động tác sang phải"
            className="min-w-[28px] min-h-[34px] rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-white/10 flex items-center justify-center shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* All 18 Poses 3-Column Popup Toggle */}
          <button
            type="button"
            onClick={() => setIsPoseGridOpen((v) => !v)}
            aria-expanded={isPoseGridOpen}
            title="Mở bảng lưới tất cả 18 động tác"
            className={`min-h-[34px] px-2 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1 border transition-colors ${
              isPoseGridOpen
                ? 'bg-amber-400 text-stone-950 border-amber-300'
                : 'bg-stone-900 text-amber-300 border-amber-400/35 hover:bg-stone-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">18 dáng</span>
          </button>
        </div>

        {/* RIGHT SECTION: Fixed Action Buttons (never overlap the Pose List!) */}
        <div className="shrink-0 flex items-center gap-1.5">
          {/* Quick Hide Strangers Toggle right near Capture Controls */}
          <button
            type="button"
            onClick={onToggleHideStrangers}
            aria-pressed={hideStrangers}
            title={
              hideStrangers
                ? 'Đang ẩn người lạ — Bấm để hiện lại mọi người chụp chung'
                : 'Ẩn người lạ xung quanh để dễ chụp ảnh riêng'
            }
            className={`min-h-[40px] px-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 border transition-colors shadow-sm ${
              hideStrangers
                ? 'bg-rose-500 text-white border-rose-300'
                : 'bg-stone-950/88 text-stone-100 border-white/15 hover:bg-stone-900'
            }`}
          >
            {hideStrangers ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            )}
            <span className="hidden md:inline">
              {hideStrangers ? 'Đang ẩn' : 'Ẩn người lạ'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRandomizeMix}
            title="Phối đồ ngẫu nhiên (Trang phục + Phụ kiện + Tư thế)"
            className="min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-stone-100 hover:bg-white active:scale-[0.97] text-stone-950 border border-white flex items-center justify-center gap-1.5 text-xs font-bold whitespace-nowrap transition-transform shadow-sm"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Phối ngẫu nhiên</span>
            <span className="sm:hidden">Random</span>
          </button>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={isOpen ? 'Thu gọn bảng tùy chỉnh' : 'Mở bảng tùy chỉnh'}
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-stone-950/88 text-stone-200 border border-white/15 hover:bg-stone-900 flex items-center justify-center gap-1 text-xs font-medium shrink-0"
          >
            {isOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Unified Dock Card (Solid rgba surface — zero backdrop-blur over WebGL) */}
      <div className="bg-stone-950/92 border border-white/12 rounded-2xl overflow-visible shadow-2xl">
        {/* Expandable Panel Content */}
        {isOpen && (
          <div className="p-3.5 max-h-[36dvh] sm:max-h-[280px] overflow-y-auto border-b border-white/10 space-y-3 rounded-t-2xl">
            {activeFriendLabel && activeTab !== 'booth' && (
              <div className="text-[11px] font-semibold text-amber-300">
                Đang chỉnh sửa: {activeFriendLabel}
              </div>
            )}
            {/* ================= TAB 1: NHÂN VẬT (6 DA + DÁNG + 12 TÓC + 10 BIỂU CẢM + MAKEUP) ================= */}
            {activeTab === 'avatar' && (
              <>
                <div
                  role="tablist"
                  aria-label="Phân mục tùy chỉnh nhân vật"
                  className="flex items-center gap-1 p-1 bg-stone-900 rounded-xl overflow-x-auto no-scrollbar"
                >
                  {(
                    [
                      { id: 'body', name: 'Da & Vóc dáng' },
                      { id: 'hair', name: 'Tóc 3D (12)' },
                      { id: 'face', name: 'Biểu cảm & Makeup' },
                    ] as const
                  ).map((sub) => {
                    const active = avatarSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setAvatarSubTab(sub.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-pink-400 text-stone-950'
                            : 'text-stone-300 hover:text-white'
                        }`}
                      >
                        {sub.name}
                      </button>
                    );
                  })}
                </div>

                {/* SUB-TAB 1A: 6 SKIN TONES + HEIGHT & CHUBBINESS SLIDERS */}
                {avatarSubTab === 'body' && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-2">
                        Màu da (6 tông)
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {SKIN_TONES.map((tone) => {
                          const selected = character.skinToneId === tone.id;
                          return (
                            <button
                              key={tone.id}
                              type="button"
                              onClick={() => onUpdateCharacter({ skinToneId: tone.id })}
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors min-h-[40px] ${
                                selected
                                  ? 'bg-stone-800 border-pink-400 text-white'
                                  : 'bg-stone-900/90 border-white/10 text-stone-300 hover:border-white/25'
                              }`}
                            >
                              <span
                                className="w-4 h-4 rounded-full border border-black/25 shrink-0"
                                style={{ backgroundColor: tone.hex }}
                              />
                              <span className="truncate">{tone.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Body Proportions Sliders */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Chiều cao */}
                      <div className="p-2.5 rounded-xl bg-stone-900/90 border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor="slider-height" className="font-semibold text-stone-200">
                            Chiều cao
                          </label>
                          <span className="text-[11px] font-bold text-pink-300 tabular-nums">
                            {character.bodyHeight < 0.94
                              ? 'Lùn cute'
                              : character.bodyHeight > 1.07
                                ? 'Cao ráo'
                                : 'Chuẩn'}{' '}
                            ({Math.round((character.bodyHeight ?? 1) * 100)}%)
                          </span>
                        </div>
                        <input
                          id="slider-height"
                          type="range"
                          min={0.82}
                          max={1.18}
                          step={0.01}
                          value={character.bodyHeight ?? 1}
                          onChange={(e) =>
                            onUpdateCharacter({ bodyHeight: parseFloat(e.target.value) })
                          }
                          className="w-full accent-pink-400 cursor-pointer"
                        />
                        <div className="flex items-center justify-between gap-1">
                          {BODY_HEIGHT_PRESETS.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => onUpdateCharacter({ bodyHeight: p.value })}
                              className="px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-700 text-[10px] font-medium text-stone-300"
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Độ mũm mĩm */}
                      <div className="p-2.5 rounded-xl bg-stone-900/90 border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor="slider-chub" className="font-semibold text-stone-200">
                            Độ mũm mĩm
                          </label>
                          <span className="text-[11px] font-bold text-pink-300 tabular-nums">
                            {character.bodyChubbiness < 0.94
                              ? 'Gầy'
                              : character.bodyChubbiness > 1.08
                                ? 'Tròn chibi'
                                : 'Chuẩn'}{' '}
                            ({Math.round((character.bodyChubbiness ?? 1) * 100)}%)
                          </span>
                        </div>
                        <input
                          id="slider-chub"
                          type="range"
                          min={0.82}
                          max={1.22}
                          step={0.01}
                          value={character.bodyChubbiness ?? 1}
                          onChange={(e) =>
                            onUpdateCharacter({ bodyChubbiness: parseFloat(e.target.value) })
                          }
                          className="w-full accent-pink-400 cursor-pointer"
                        />
                        <div className="flex items-center justify-between gap-1">
                          {BODY_CHUBBINESS_PRESETS.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => onUpdateCharacter({ bodyChubbiness: p.value })}
                              className="px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-700 text-[10px] font-medium text-stone-300"
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 1B: 10 TRENDY HAIR DYE COLORS + 12 3D HAIRSTYLES */}
                {avatarSubTab === 'hair' && (
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-stone-400">
                          Màu tóc nhuộm (10 màu)
                        </p>
                        <span className="text-[11px] font-semibold text-pink-300">
                          {HAIR_COLORS.find((c) => c.hex === character.hairColor)?.name ??
                            'Tùy chọn'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {HAIR_COLORS.map((hc) => {
                          const selected = character.hairColor === hc.hex;
                          const parsed = parseHairColor(hc.hex);
                          return (
                            <button
                              key={hc.id}
                              type="button"
                              title={hc.name}
                              aria-label={`Màu tóc ${hc.name}`}
                              onClick={() => onUpdateCharacter({ hairColor: hc.hex })}
                              className={`w-8 h-8 rounded-full border-2 transition-transform ${
                                selected
                                  ? 'border-pink-400 scale-110 ring-2 ring-pink-400/40'
                                  : 'border-white/25 hover:scale-105'
                              }`}
                              style={
                                parsed.isOmbre
                                  ? {
                                      background: `linear-gradient(135deg, ${parsed.primary} 48%, ${parsed.secondary} 52%)`,
                                    }
                                  : { backgroundColor: parsed.primary }
                              }
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-2">
                        Kiểu tóc 3D (12 kiểu)
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                        {HAIR_STYLES.map((style) => {
                          const selected = character.hairStyleId === style.id;
                          return (
                            <button
                              key={style.id}
                              type="button"
                              onClick={() => onUpdateCharacter({ hairStyleId: style.id })}
                              className={`px-2.5 py-2 rounded-xl text-left border transition-colors min-h-[44px] ${
                                selected
                                  ? 'bg-stone-800 border-pink-400 text-white'
                                  : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                              }`}
                            >
                              <div className="text-xs font-semibold truncate">{style.name}</div>
                              <div className="text-[10px] text-stone-400 truncate">
                                {style.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 1C: 10 EXPRESSIONS + 4 INDEPENDENT FACE MAKEUP & DETAIL TOGGLES */}
                {avatarSubTab === 'face' && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-2">
                        Má hồng &amp; Chi tiết mặt (bật/tắt độc lập)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {FACE_DETAILS.map((detail) => {
                          const enabled = (character.faceDetails ?? ['round-blush']).includes(
                            detail.id
                          );
                          return (
                            <button
                              key={detail.id}
                              type="button"
                              aria-pressed={enabled}
                              onClick={() => toggleFaceDetail(detail.id)}
                              className={`px-2.5 py-2 rounded-xl text-left border transition-colors min-h-[44px] flex items-center justify-between gap-1.5 ${
                                enabled
                                  ? 'bg-pink-500/20 border-pink-400 text-white'
                                  : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate">
                                  {detail.name}
                                </div>
                                <div className="text-[10px] text-stone-400 truncate">
                                  {detail.shortDesc}
                                </div>
                              </div>
                              {enabled && (
                                <Check className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-2">
                        Biểu cảm gương mặt (10 biểu cảm)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                        {EXPRESSIONS.map((exp) => {
                          const selected = character.expressionId === exp.id;
                          return (
                            <button
                              key={exp.id}
                              type="button"
                              onClick={() => onUpdateCharacter({ expressionId: exp.id })}
                              className={`px-2.5 py-2 rounded-xl text-left border transition-colors min-h-[44px] ${
                                selected
                                  ? 'bg-stone-800 border-pink-400 text-white'
                                  : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                              }`}
                            >
                              <div className="text-xs font-semibold truncate">{exp.name}</div>
                              <div className="text-[10px] text-stone-400 truncate">
                                {exp.tag}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ================= TAB 2: KHO TRANG PHỤC 3D (4 CATEGORIES) ================= */}
            {activeTab === 'outfit' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div
                    role="tablist"
                    aria-label="Phân loại trang phục"
                    className="flex items-center gap-1 p-1 bg-stone-900 rounded-xl overflow-x-auto no-scrollbar"
                  >
                    {OUTFIT_CATEGORIES.map((cat) => {
                      const active = outfitCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setOutfitCategory(cat.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-amber-400 text-stone-950'
                              : 'text-stone-300 hover:text-white'
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredOutfits.map((item) => {
                    const selected = character.outfitId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onUpdateCharacter({ outfitId: item.id })}
                        className={`flex items-center gap-2.5 p-2 rounded-xl text-left border transition-colors min-h-[50px] ${
                          selected
                            ? 'bg-stone-800 border-amber-400 text-white'
                            : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg shrink-0 border border-white/20"
                          style={{
                            background: `linear-gradient(135deg, ${item.swatchPrimary} 55%, ${item.swatchSecondary} 55%)`,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{item.name}</div>
                          <div className="text-[11px] text-stone-400 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* ================= TAB 3: PHỤ KIỆN 3D (ĐEO ĐƯỢC 3 MÓN CÙNG LÚC) ================= */}
            {activeTab === 'accessories' && (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div
                    role="tablist"
                    aria-label="Phân loại phụ kiện 3D"
                    className="flex items-center gap-1 p-1 bg-stone-900 rounded-xl"
                  >
                    {ACCESSORY_SLOT_TABS.map((slot) => {
                      const active = accessorySlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setAccessorySlot(slot.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-amber-400 text-stone-950'
                              : 'text-stone-300 hover:text-white'
                          }`}
                        >
                          {slot.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-400">
                    <span>Đang đeo {equippedCount}/3 món</span>
                    {equippedCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCharacter({
                              headAccessoryId: 'none',
                              faceAccessoryId: 'none',
                              handAccessoryId: 'none',
                            })
                          }
                          className="text-amber-300 hover:text-amber-200 font-medium"
                        >
                          Gỡ hết
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {accessorySlot === 'head' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {HEAD_ACCESSORIES_3D.map((acc) => {
                      const selected = character.headAccessoryId === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => onUpdateCharacter({ headAccessoryId: acc.id })}
                          className={`flex items-center gap-2.5 p-2 rounded-xl text-left border transition-colors min-h-[48px] ${
                            selected
                              ? 'bg-stone-800 border-amber-400 text-white'
                              : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 border border-white/25"
                            style={{ backgroundColor: acc.swatchColor }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{acc.name}</div>
                            <div className="text-[11px] text-stone-400 truncate">
                              {acc.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {accessorySlot === 'face' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FACE_ACCESSORIES_3D.map((acc) => {
                      const selected = character.faceAccessoryId === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => onUpdateCharacter({ faceAccessoryId: acc.id })}
                          className={`flex items-center gap-2.5 p-2 rounded-xl text-left border transition-colors min-h-[48px] ${
                            selected
                              ? 'bg-stone-800 border-amber-400 text-white'
                              : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 border border-white/25"
                            style={{ backgroundColor: acc.swatchColor }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{acc.name}</div>
                            <div className="text-[11px] text-stone-400 truncate">
                              {acc.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {accessorySlot === 'hand' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {HAND_ACCESSORIES_3D.map((acc) => {
                      const selected = character.handAccessoryId === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => onUpdateCharacter({ handAccessoryId: acc.id })}
                          className={`flex items-center gap-2.5 p-2 rounded-xl text-left border transition-colors min-h-[48px] ${
                            selected
                              ? 'bg-stone-800 border-amber-400 text-white'
                              : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 border border-white/25"
                            style={{ backgroundColor: acc.swatchColor }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{acc.name}</div>
                            <div className="text-[11px] text-stone-400 truncate">
                              {acc.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* ================= TAB 4: PHOTOBOOTH KHUNG ẢNH & CAPTION ================= */}
            {activeTab === 'booth' && (
              <>
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-2">
                    6 Kiểu bố cục chuẩn tiệm Hàn Quốc
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {CAPTURE_LAYOUTS.map((l) => {
                      const selected = layoutId === l.id;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => onLayoutChange(l.id)}
                          className={`p-2 rounded-xl text-left border transition-colors min-h-[50px] ${
                            selected
                              ? 'bg-stone-800 border-pink-400 text-white'
                              : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">
                            {l.shortName}
                          </div>
                          <div className="text-[10px] text-stone-400 truncate">
                            {l.badge}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-400 mb-2">
                    Khung ảnh Basic, Pastel &amp; Theo mùa
                  </p>
                  <div
                    role="tablist"
                    aria-label="Danh mục khung ảnh"
                    className="flex items-center gap-1 p-1 bg-stone-900 rounded-xl overflow-x-auto no-scrollbar mb-2"
                  >
                    {FRAME_CATEGORIES.map((cat) => {
                      const active = frameCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setFrameCategory(cat.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-pink-400 text-stone-950'
                              : 'text-stone-300 hover:text-white'
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {filteredFrames.map((frame) => {
                      const selected = !customFrameColor && frameId === frame.id;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onClick={() => {
                            onCustomFrameColorChange(null);
                            onFrameChange(frame.id);
                          }}
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-left min-h-[46px] transition-colors ${
                            selected
                              ? 'bg-stone-800 border-pink-400 text-white'
                              : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-md border border-white/25 shrink-0"
                            style={
                              frame.pattern === 'gingham-pink'
                                ? {
                                    backgroundColor: '#FFF5F8',
                                    backgroundImage:
                                      'repeating-linear-gradient(90deg, rgba(244,114,182,0.35) 0 4px, transparent 4px 8px), repeating-linear-gradient(0deg, rgba(244,114,182,0.35) 0 4px, transparent 4px 8px)',
                                  }
                                : frame.pattern === 'gingham-blue'
                                  ? {
                                      backgroundColor: '#F0F9FF',
                                      backgroundImage:
                                        'repeating-linear-gradient(90deg, rgba(56,189,248,0.35) 0 4px, transparent 4px 8px), repeating-linear-gradient(0deg, rgba(56,189,248,0.35) 0 4px 8px)',
                                    }
                                  : {
                                      background: `linear-gradient(135deg, ${frame.swatchColors[0]} 50%, ${frame.swatchColors[1]} 50%)`,
                                    }
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {frame.name}
                            </div>
                            <div className="text-[10px] text-stone-400 truncate">
                              {frame.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Border Color Picker */}
                  <div className="mt-2.5 p-2.5 rounded-xl bg-stone-900/90 border border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="custom-frame-color-picker"
                        className={`min-h-[36px] px-2.5 rounded-lg border flex items-center gap-2 cursor-pointer text-xs font-semibold transition-colors ${
                          customFrameColor
                            ? 'bg-stone-800 border-pink-400 text-pink-200'
                            : 'bg-stone-950 border-white/15 text-stone-200 hover:border-white/30'
                        }`}
                      >
                        <Palette className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span>Tự chọn màu viền</span>
                        <input
                          id="custom-frame-color-picker"
                          type="color"
                          value={customFrameColor ?? '#FCE7F3'}
                          onChange={(e) => onCustomFrameColorChange(e.target.value)}
                          className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer p-0"
                        />
                      </label>

                      {customFrameColor && (
                        <button
                          type="button"
                          onClick={() => onCustomFrameColorChange(null)}
                          className="min-h-[32px] px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-[11px] font-medium text-stone-300 flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Bỏ màu</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {CUSTOM_BORDER_QUICK_SWATCHES.map((sw) => {
                        const isPicked =
                          customFrameColor?.toLowerCase() === sw.hex.toLowerCase();
                        return (
                          <button
                            key={sw.hex}
                            type="button"
                            title={sw.name}
                            aria-label={`Chọn viền ${sw.name}`}
                            onClick={() => onCustomFrameColorChange(sw.hex)}
                            className={`w-6 h-6 rounded-full border-2 transition-transform ${
                              isPicked
                                ? 'border-pink-400 scale-110'
                                : 'border-white/25 hover:scale-105'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 6 Color & Lighting Filter Presets */}
                <div>
                  <p className="text-xs font-medium text-stone-400 mb-2">
                    Bộ lọc màu &amp; Ánh sáng (áp dụng khi xuất ảnh)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PHOTO_FILTERS.map((f) => {
                      const selected = filterId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onFilterChange(f.id)}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left min-h-[44px] transition-colors ${
                            selected
                              ? 'bg-stone-800 border-amber-400 text-white'
                              : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-white/25 shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${f.swatchGradient[0]}, ${f.swatchGradient[1]})`,
                            }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{f.name}</div>
                            <div className="text-[10px] text-stone-400 truncate">
                              {f.shortDesc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Caption, 4 Vietnamese Google Fonts, Color & Film Camera Date Stamp */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="photobooth-caption"
                      className="text-xs font-medium text-stone-400"
                    >
                      Dòng chữ Caption tiếng Việt
                    </label>
                    <span className="text-[11px] text-stone-500 tabular-nums">
                      {caption.length}/48
                    </span>
                  </div>
                  <input
                    id="photobooth-caption"
                    type="text"
                    maxLength={48}
                    value={caption}
                    onChange={(e) => onCaptionChange(e.target.value)}
                    placeholder="Ví dụ: Check-in Việt Nam 2026!"
                    className="w-full h-10 px-3 rounded-xl bg-stone-900 border border-white/15 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
                  />
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {QUICK_CAPTIONS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onCaptionChange(preset)}
                        className="px-2.5 py-1 rounded-lg bg-stone-900 text-[11px] text-stone-300 border border-white/10 hover:border-white/25 whitespace-nowrap shrink-0"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  {/* 4 Vietnamese Google Fonts */}
                  <div>
                    <p className="text-xs font-medium text-stone-400 mb-1.5">
                      Phông chữ Caption (Tiếng Việt)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {CAPTION_FONTS.map((font) => {
                        const selected = captionFontId === font.id;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            onClick={() => onCaptionFontChange(font.id)}
                            style={{ fontFamily: font.cssFamily }}
                            className={`px-2.5 py-2 rounded-xl border text-center min-h-[40px] text-xs sm:text-sm transition-colors truncate ${
                              selected
                                ? 'bg-stone-800 border-amber-400 text-white'
                                : 'bg-stone-900/80 border-white/10 text-stone-300 hover:border-white/25'
                            }`}
                          >
                            {font.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Caption Text Color + Film Camera Date Stamp Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
                    <div>
                      <p className="text-xs font-medium text-stone-400 mb-1.5">
                        Màu chữ Caption
                      </p>
                      <div className="flex items-center gap-1.5">
                        {CAPTION_COLORS.map((col) => {
                          const selected = captionColor === col.hex;
                          return (
                            <button
                              key={col.id}
                              type="button"
                              title={col.name}
                              aria-label={`Màu chữ ${col.name}`}
                              onClick={() => onCaptionColorChange(col.hex)}
                              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[9px] font-bold transition-transform ${
                                selected
                                  ? 'border-amber-400 scale-110'
                                  : 'border-white/25 hover:scale-105'
                              }`}
                              style={{
                                backgroundColor:
                                  col.hex === 'auto' ? '#292524' : col.previewHex,
                                color: col.hex === 'auto' ? '#FCD34D' : 'transparent',
                              }}
                            >
                              {col.hex === 'auto' ? 'Auto' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={showFilmDateStamp}
                      onClick={onToggleFilmDateStamp}
                      className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors ${
                        showFilmDateStamp
                          ? 'bg-amber-500/15 border-amber-400/70 text-amber-200'
                          : 'bg-stone-900 border-white/12 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <span className="font-mono text-orange-400 text-[11px]">
                        15.12.2026
                      </span>
                      <span>
                        {showFilmDateStamp ? 'Dấu ngày film: Bật' : 'Dấu ngày film: Tắt'}
                      </span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Symmetrical 5-Slot Korean Photobooth Bar with Centered Circular Pink/White Shutter Button */}
        <div className="relative grid grid-cols-5 items-end gap-1 px-1.5 py-1.5 sm:px-3 sm:py-2 overflow-visible">
          {(
            [
              { id: 'avatar', label: 'Nhân vật', icon: Smile },
              { id: 'outfit', label: 'Trang phục', icon: Shirt },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = isOpen && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (!isOpen) onToggleOpen();
                  onTabChange(id);
                }}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors px-1 ${
                  active
                    ? 'bg-stone-800 text-pink-300'
                    : 'text-stone-400 hover:text-stone-100 hover:bg-stone-900/70'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}

          {/* Center Prominent Circular Pink/White Shutter Button */}
          <div className="flex flex-col items-center justify-end -mt-6 sm:-mt-7 z-10">
            <button
              type="button"
              disabled={isBusy}
              onClick={onCapturePress}
              aria-label={shutterLabel}
              className={`group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1.5 bg-white active:scale-95 disabled:opacity-60 transition-transform flex items-center justify-center ${
                shutterHighlightReady
                  ? 'shadow-[0_6px_24px_rgba(16,185,129,0.55)] ring-2 ring-emerald-300'
                  : 'shadow-[0_6px_24px_rgba(244,114,182,0.55)] ring-2 ring-pink-300'
              }`}
            >
              <span
                className={`w-full h-full rounded-full flex items-center justify-center transition-colors ${
                  shutterHighlightReady
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-stone-950'
                    : 'bg-gradient-to-br from-pink-400 via-rose-400 to-pink-500 group-hover:from-pink-300 group-hover:to-rose-500 text-white'
                }`}
              >
                {shutterHighlightReady ? (
                  <Check className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.75]" />
                ) : (
                  <Camera className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.25]" />
                )}
              </span>
            </button>
            <span
              className={`mt-1 text-[10px] font-bold whitespace-nowrap tabular-nums ${
                shutterHighlightReady ? 'text-emerald-300' : 'text-pink-200'
              }`}
            >
              {shutterLabel}
            </span>
          </div>

          {(
            [
              { id: 'accessories', label: 'Phụ kiện', icon: Glasses },
              { id: 'booth', label: 'Khung ảnh', icon: SlidersHorizontal },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = isOpen && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (!isOpen) onToggleOpen();
                  onTabChange(id);
                }}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors px-1 ${
                  active
                    ? 'bg-stone-800 text-pink-300'
                    : 'text-stone-400 hover:text-stone-100 hover:bg-stone-900/70'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
