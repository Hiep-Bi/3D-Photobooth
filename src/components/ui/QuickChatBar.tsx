import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MessageCircle, Navigation, Send } from 'lucide-react';
import { MapChatMessage } from '../../hooks/useMultiplayerRoom';
import { Map3DId } from '../../data/maps3d';

interface QuickChatBarProps {
  messages: MapChatMessage[];
  currentMapId: Map3DId;
  onlineCount: number;
  onSend: (message: string, inviteMapId?: Map3DId) => void;
  onFollowMap: (targetMapId: Map3DId) => void;
}

interface BanterOption {
  label: string;
  text: string;
  inviteMapId?: Map3DId;
}

const BANTER_QUICK_CHAT: BanterOption[] = [
  { label: 'Tránh ra cho chụp coi! 😤', text: 'Tránh ra cho chụp coi! 😤' },
  { label: 'Ê dính mặt tui rồi!! 😂', text: 'Ê dính mặt tui rồi!! 😂' },
  { label: 'Cho ké 1 tấm với mấy ní ✌️', text: 'Cho ké 1 tấm với mấy ní ✌️' },
  { label: 'Đứng dịch qua trái xíu đi!', text: 'Đứng dịch qua trái xíu đi!' },
  { label: 'Đông quá trời đất ơi 😭', text: 'Đông quá trời đất ơi 😭' },
  {
    label: 'Đi Nhà Thờ Đức Bà đi cả nhà! 🚀',
    text: 'Đi Nhà Thờ Đức Bà đi cả nhà! 🚀',
    inviteMapId: 'notre-dame-noel',
  },
];

export function QuickChatBar({
  messages,
  currentMapId,
  onlineCount,
  onSend,
  onFollowMap,
}: QuickChatBarProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length, open]);

  const latestMsg = messages.length > 0 ? messages[messages.length - 1] : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    onSend(clean);
    setText('');
  };

  if (!open) {
    return (
      <div className="flex flex-col items-start gap-1.5 max-w-[235px] sm:max-w-[265px]">
        {/* Compact Latest Message Preview Banner with direct [Đi theo ngay] action if it's a map invite! */}
        {latestMsg && (
          <div className="bg-stone-950/88 border border-white/15 rounded-xl px-2.5 py-1.5 text-[11px] text-stone-100 shadow-lg flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-amber-300 shrink-0">
              {latestMsg.nickname}:
            </span>
            <span className="line-clamp-1 break-words flex-1 min-w-[90px]">
              {latestMsg.text}
            </span>
            {latestMsg.inviteMapId && latestMsg.inviteMapId !== currentMapId && (
              <button
                type="button"
                onClick={() => onFollowMap(latestMsg.inviteMapId!)}
                className="px-2 py-0.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[10px] font-extrabold whitespace-nowrap flex items-center gap-1"
              >
                <Navigation className="w-2.5 h-2.5" />
                <span>Đi theo ngay</span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở khung Chat Map"
          className="min-h-[38px] px-3 rounded-xl bg-stone-950/90 hover:bg-stone-900 border border-amber-400/35 text-stone-100 text-xs font-bold flex items-center gap-1.5 shadow-xl"
        >
          <MessageCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Chat Map</span>
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold tabular-nums">
            {onlineCount}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-[min(86vw,310px)] bg-stone-950/94 border border-white/15 rounded-2xl p-2.5 shadow-2xl space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1.5">
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Chat Map ({onlineCount} đang ở đây)</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Thu gọn khung chat map"
          className="w-7 h-7 rounded-lg bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Live Map Chat Messages Log */}
      <div
        ref={listRef}
        className="max-h-[120px] sm:max-h-[140px] overflow-y-auto space-y-1.5 pr-1 text-[11px]"
      >
        {messages.length === 0 ? (
          <p className="text-stone-500 italic py-2 text-center">
            Chưa có tin nhắn nào — bấm câu cà khịa bên dưới để khuấy động map!
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl px-2.5 py-1.5 border ${
                msg.isSelf
                  ? 'bg-amber-400/12 border-amber-400/30 text-stone-100'
                  : 'bg-stone-900/90 border-white/8 text-stone-200'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span
                  className={`font-bold shrink-0 ${
                    msg.role === 'super_admin'
                      ? 'text-amber-300'
                      : msg.isSelf
                        ? 'text-amber-200'
                        : 'text-emerald-300'
                  }`}
                >
                  {msg.role === 'super_admin' ? '👑 ' : ''}
                  {msg.nickname}:
                </span>
                <span className="break-words">{msg.text}</span>
              </div>

              {msg.inviteMapId && msg.inviteMapId !== currentMapId && (
                <button
                  type="button"
                  onClick={() => onFollowMap(msg.inviteMapId!)}
                  className="mt-1.5 px-2.5 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-stone-950 text-[10px] font-extrabold inline-flex items-center gap-1 transition-colors"
                >
                  <Navigation className="w-3 h-3 shrink-0" />
                  <span>
                    Đi theo ngay {msg.inviteMapName ? `(${msg.inviteMapName})` : ''}
                  </span>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* 1-Tap Vietnamese Quick Banter & Invite Strip */}
      <div
        aria-label="Câu nói nhanh cà khịa & rủ đi map"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5"
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.currentTarget.scrollLeft += e.deltaY;
          }
        }}
      >
        {BANTER_QUICK_CHAT.map((item) => {
          const isNotreDameInvite = item.inviteMapId === 'notre-dame-noel';
          const effectiveInviteId =
            isNotreDameInvite && currentMapId === 'notre-dame-noel'
              ? ('phuoc-hai-beach' as Map3DId)
              : item.inviteMapId;
          const effectiveText =
            isNotreDameInvite && currentMapId === 'notre-dame-noel'
              ? 'Đi Làng Chài Phước Hải đi cả nhà! 🚀'
              : item.text;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSend(effectiveText, effectiveInviteId)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                effectiveInviteId
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/40'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-100 border-white/10'
              }`}
            >
              {effectiveText}
            </button>
          );
        })}
      </div>

      {/* Custom Message Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <input
          type="text"
          maxLength={80}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhắn gì đó lên đầu nhân vật..."
          className="flex-1 min-w-0 h-9 px-2.5 rounded-xl bg-stone-900 border border-white/15 text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          aria-label="Gửi tin nhắn"
          className="min-w-[36px] min-h-[36px] rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 flex items-center justify-center shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
