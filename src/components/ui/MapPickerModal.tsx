import { useMemo, useState } from 'react';
import { Check, MapPin, X } from 'lucide-react';
import {
  MAPS_3D,
  MAP_REGIONS,
  Map3DId,
  MapRegionId,
} from '../../data/maps3d';

interface MapPickerModalProps {
  isOpen: boolean;
  activeMapId: Map3DId;
  mapOnlineCounts?: Partial<Record<Map3DId, number>>;
  onSelectMap: (mapId: Map3DId) => void;
  onClose: () => void;
}

export function MapPickerModal({
  isOpen,
  activeMapId,
  mapOnlineCounts,
  onSelectMap,
  onClose,
}: MapPickerModalProps) {
  const [selectedRegion, setSelectedRegion] = useState<'all' | MapRegionId>('all');

  const filteredMaps = useMemo(() => {
    if (selectedRegion === 'all') return MAPS_3D;
    return MAPS_3D.filter((m) => m.regionCategory === selectedRegion);
  }, [selectedRegion]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chọn bản đồ 3D theo vùng miền"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/80 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[86dvh] bg-stone-950 border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-white leading-tight">
                Khám Phá Bản Đồ 3D Việt Nam
              </h2>
              <p className="text-[11px] text-stone-400">
                {MAPS_3D.length} tọa độ Diorama sống động · Chọn vùng miền bên dưới
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chọn bản đồ"
            className="w-9 h-9 rounded-xl bg-stone-900 border border-white/10 text-stone-300 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Regional Filter Tabs */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedRegion('all')}
            className={`min-h-[34px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
              selectedRegion === 'all'
                ? 'bg-amber-400 text-stone-950 border-amber-300'
                : 'bg-stone-900 text-stone-300 border-white/10 hover:text-white'
            }`}
          >
            Tất cả ({MAPS_3D.length})
          </button>
          {MAP_REGIONS.map((reg) => {
            const count = MAPS_3D.filter((m) => m.regionCategory === reg.id).length;
            const active = selectedRegion === reg.id;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => setSelectedRegion(reg.id)}
                className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-stone-100 text-stone-950 border-white'
                    : 'bg-stone-900 text-stone-300 border-white/10 hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: reg.accentHex }}
                />
                <span>
                  {reg.label} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Map Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredMaps.map((m) => {
            const selected = m.id === activeMapId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onSelectMap(m.id);
                  onClose();
                }}
                className={`text-left p-3 rounded-2xl border transition-colors flex items-start gap-3 ${
                  selected
                    ? 'bg-stone-800 border-amber-400 shadow-lg'
                    : 'bg-stone-900/90 border-white/10 hover:border-white/25 hover:bg-stone-800/80'
                }`}
              >
                {/* Gradient Thumbnail Emblem */}
                <div
                  className="w-12 h-12 rounded-xl shrink-0 border border-white/20 flex items-center justify-center relative"
                  style={{
                    background: `linear-gradient(135deg, ${m.swatchGradient[0]}, ${m.swatchGradient[1]})`,
                  }}
                >
                  {selected ? (
                    <span className="w-6 h-6 rounded-full bg-stone-950/85 text-amber-300 flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <MapPin className="w-5 h-5 text-white drop-shadow" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-white truncate">
                      {m.name}
                    </span>
                    {m.isHot && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[9px] font-extrabold text-rose-300 uppercase tracking-wider shrink-0">
                        Hot
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-[11px] font-semibold text-amber-300/90 truncate">
                      {m.region}
                    </p>
                    {mapOnlineCounts?.[m.id] !== undefined && (
                      <span className="text-[10px] font-bold text-emerald-300 whitespace-nowrap shrink-0">
                        • {mapOnlineCounts[m.id]} người
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-400 line-clamp-2 mt-0.5 leading-snug">
                    {m.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
