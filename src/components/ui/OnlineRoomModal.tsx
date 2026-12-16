import { useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Globe,
  Link2,
  Lock,
  LogOut,
  Plus,
  Users,
  X,
} from 'lucide-react';
import {
  MAX_PUBLIC_PLAYERS,
  MAX_ROOM_PLAYERS,
  RemotePlayerState,
  buildRoomInviteUrl,
  generateRoomCode,
  sanitizeRoomCode,
} from '../../hooks/useMultiplayerRoom';
import { UserRole } from '../../lib/supabaseClient';
import { Map3DId } from '../../data/maps3d';

interface OnlineRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string | null;
  channelName: string;
  roomStatusText: string;
  localNickname: string;
  localRole: UserRole;
  remotePlayers: RemotePlayerState[];
  mapId: Map3DId;
  isSupabaseConfigured: boolean;
  hideStrangers: boolean;
  onToggleHideStrangers: () => void;
  onJoinRoom: (code: string, options?: { isHost?: boolean }) => boolean;
  onLeaveRoom: () => void;
  onTriggerGroupCountdown: () => void;
}

export function OnlineRoomModal({
  isOpen,
  onClose,
  roomCode,
  channelName,
  roomStatusText,
  localNickname,
  localRole,
  remotePlayers,
  mapId,
  isSupabaseConfigured,
  hideStrangers,
  onToggleHideStrangers,
  onJoinRoom,
  onLeaveRoom,
  onTriggerGroupCountdown,
}: OnlineRoomModalProps) {
  const [joinInput, setJoinInput] = useState('');
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const isPrivate = Boolean(roomCode);
  const maxCap = isPrivate ? MAX_ROOM_PLAYERS : MAX_PUBLIC_PLAYERS;
  const totalMembers = 1 + remotePlayers.length;

  const copyText = async (text: string, kind: 'code' | 'link') => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedType(kind);
      window.setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // ignore
    }
  };

  const handleCreateRoom = () => {
    setErrorMsg('');
    const nextCode = generateRoomCode();
    onJoinRoom(nextCode, { isHost: true });
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeRoomCode(joinInput);
    if (clean.length < 4) {
      setErrorMsg('Hãy nhập mã phòng gồm 6 ký tự (ví dụ: SG2026).');
      return;
    }
    setErrorMsg('');
    onJoinRoom(clean, { isHost: false });
    setJoinInput('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sảnh Công Khai & Phòng Riêng Online 3D"
      className="fixed inset-0 z-50 bg-stone-950/90 flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92dvh] bg-stone-900 border border-white/15 rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            {isPrivate ? (
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <h2 className="font-display text-base font-bold text-white truncate">
              {isPrivate ? `Phòng Riêng ${roomCode}` : 'Sảnh Công Khai Online'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-stone-800 text-stone-300 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {/* Active Channel Summary Card */}
          <div className="p-3.5 rounded-2xl bg-stone-950 border border-emerald-400/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-emerald-300 truncate">
                  {isPrivate
                    ? 'Chế độ Phòng Riêng tư (chỉ người có mã)'
                    : 'Chế độ Công Khai (vào chung map là thấy nhau)'}
                </p>
                <div className="font-mono text-sm sm:text-base font-extrabold text-white truncate mt-0.5">
                  {isPrivate ? roomCode : channelName}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-stone-800 text-xs font-bold text-amber-300 tabular-nums shrink-0">
                {totalMembers}/{maxCap} người
              </span>
            </div>

            <p className="text-[11px] text-stone-400">
              {roomStatusText}
              {!isSupabaseConfigured && ' · Chỉ hiển thị người chơi thật khi đã kết nối máy chủ'}
            </p>

            {/* Hide Strangers Toggle */}
            <div className="pt-1">
              <button
                type="button"
                onClick={onToggleHideStrangers}
                aria-pressed={hideStrangers}
                className={`w-full min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                  hideStrangers
                    ? 'bg-rose-500/25 text-rose-200 border-rose-400/50'
                    : 'bg-stone-900 text-stone-200 border-white/10 hover:bg-stone-800'
                }`}
              >
                {hideStrangers ? (
                  <EyeOff className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Eye className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                )}
                <span>{hideStrangers ? 'Đang ẩn người chơi khác' : 'Ẩn người chơi khác khi chụp'}</span>
              </button>
            </div>

            {isPrivate && roomCode && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void copyText(roomCode, 'code')}
                  className="min-h-[38px] px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  {copiedType === 'code' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedType === 'code' ? 'Đã copy mã' : 'Copy Mã'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void copyText(buildRoomInviteUrl(roomCode, mapId), 'link')}
                  className="min-h-[38px] px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  {copiedType === 'link' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedType === 'link' ? 'Đã copy link' : 'Copy Link'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Synchronized 3-2-1 Group Photo Trigger */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onTriggerGroupCountdown();
              }}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-900/40"
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>Đếm ngược chụp chung (3-2-1)</span>
            </button>

            {isPrivate && (
              <button
                type="button"
                onClick={onLeaveRoom}
                className="min-h-[44px] px-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Về Công Khai</span>
              </button>
            )}
          </div>

          {/* Honest Real-Player Roster */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Đang ở cùng map ({totalMembers} người)</span>
              </span>
            </div>

            <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-0.5">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-stone-800/80 border border-amber-400/40">
                <span className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                  {localRole === 'super_admin' && (
                    <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  )}
                  <span className="truncate">{localNickname} (Bạn)</span>
                </span>
                <span className="text-[11px] text-amber-300 font-semibold shrink-0">
                  {localRole === 'super_admin' ? 'Super Admin' : 'Bạn'}
                </span>
              </div>

              {remotePlayers.length === 0 ? (
                <div className="px-3 py-2.5 rounded-xl bg-stone-950/70 border border-white/8 text-[11px] text-stone-400 text-center">
                  Chưa có người chơi khác trong map này. Khi có người tạo tài khoản và vào cùng map sẽ xuất hiện tại đây.
                </div>
              ) : (
                remotePlayers.map((rp) => (
                  <div
                    key={rp.peerId}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-stone-950/90 border border-white/10"
                  >
                    <span className="text-xs font-semibold text-stone-100 flex items-center gap-1.5 truncate">
                      {rp.role === 'super_admin' && (
                        <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      )}
                      <span className="truncate">{rp.nickname}</span>
                    </span>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        rp.role === 'super_admin' ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {rp.role === 'super_admin' ? 'Super Admin' : 'Online'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Optional Private Room Section when currently in Public Mode */}
          {!isPrivate && (
            <div className="pt-2 border-t border-white/10 space-y-3">
              <p className="text-xs font-bold text-stone-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Muốn chụp riêng tư với hội bạn thân?</span>
              </p>

              <button
                type="button"
                onClick={handleCreateRoom}
                className="w-full min-h-[42px] px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-400/35 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Tạo Phòng Riêng (Tối đa 4 người)</span>
              </button>

              <form onSubmit={handleJoinSubmit} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <input
                    id="room-code-input"
                    type="text"
                    maxLength={6}
                    value={joinInput}
                    onChange={(e) => setJoinInput(sanitizeRoomCode(e.target.value))}
                    placeholder="Nhập mã phòng riêng (VD: SG2026)"
                    className="flex-1 h-10 px-3 rounded-xl bg-stone-950 border border-white/15 text-sm font-mono font-bold tracking-wider uppercase text-white placeholder:text-stone-600 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-display font-bold text-xs whitespace-nowrap transition-colors"
                  >
                    Vào Phòng
                  </button>
                </div>
                {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
