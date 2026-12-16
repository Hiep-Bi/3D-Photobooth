import { useState } from 'react';
import {
  Check,
  Crown,
  LogIn,
  LogOut,
  Save,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  SUPER_ADMIN_EMAIL,
  UserRole,
  fetchSupabaseProfile,
  isSupabaseConfigured,
  resolveUserRole,
  supabase,
  upsertSupabaseProfile,
} from '../../lib/supabaseClient';
import { CharacterConfig } from '../../types/photobooth';

export interface AuthSessionInfo {
  userId: string | null;
  email: string | null;
  isGuest: boolean;
  role: UserRole;
}

interface AuthProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: AuthSessionInfo;
  onSessionChange: (next: AuthSessionInfo) => void;
  nickname: string;
  onNicknameChange: (name: string) => void;
  currentAvatar: CharacterConfig;
  onApplyLoadedAvatar: (avatar: CharacterConfig) => void;
  onSaveLocalAvatar: () => void;
}

export function AuthProfileModal({
  isOpen,
  onClose,
  session,
  onSessionChange,
  nickname,
  onNicknameChange,
  currentAvatar,
  onApplyLoadedAvatar,
  onSaveLocalAvatar,
}: AuthProfileModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'guest'>('login');
  const [draftNickname, setDraftNickname] = useState(nickname);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  if (!isOpen) return null;

  const handleSaveGuestAndNickname = () => {
    const clean = draftNickname.trim().slice(0, 20) || 'Khách Sài Gòn';
    onNicknameChange(clean);
    onSaveLocalAvatar();
    setFeedback({
      type: 'ok',
      text: 'Đã cập nhật Nickname & lưu Avatar vào máy!',
    });
  };

  const handleSaveCloudProfile = async () => {
    const clean = draftNickname.trim().slice(0, 20) || 'Khách Sài Gòn';
    onNicknameChange(clean);
    onSaveLocalAvatar();

    if (session.userId && supabase) {
      setBusy(true);
      const res = await upsertSupabaseProfile(session.userId, clean, currentAvatar);
      setBusy(false);
      if (res.ok) {
        setFeedback({
          type: 'ok',
          text: 'Đã đồng bộ Nickname & Avatar lên tài khoản Supabase!',
        });
      } else {
        setFeedback({
          type: 'ok',
          text: 'Đã lưu vào máy (bảng profiles trên Supabase chưa sẵn sàng).',
        });
      }
    } else {
      setFeedback({
        type: 'ok',
        text: 'Đã lưu Nickname & Avatar ở chế độ Guest (localStorage)!',
      });
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!isSupabaseConfigured || !supabase) {
      setFeedback({
        type: 'err',
        text: 'Chưa cấu hình khóa Supabase (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY). Hãy thêm trong phần Secrets để đăng nhập/đăng ký.',
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || password.length < 6) {
      setFeedback({
        type: 'err',
        text: 'Vui lòng nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.',
      });
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data.user) {
          setFeedback({ type: 'err', text: error?.message ?? 'Đăng nhập thất bại.' });
          return;
        }
        const resolvedEmail = data.user.email ?? cleanEmail;
        const resolvedRole = resolveUserRole(resolvedEmail);
        onSessionChange({
          userId: data.user.id,
          email: resolvedEmail,
          isGuest: false,
          role: resolvedRole,
        });
        const profile = await fetchSupabaseProfile(data.user.id);
        if (profile?.nickname) {
          setDraftNickname(profile.nickname);
          onNicknameChange(profile.nickname);
        }
        if (profile?.avatar_config) {
          onApplyLoadedAvatar(profile.avatar_config);
        }
        setFeedback({
          type: 'ok',
          text:
            resolvedRole === 'super_admin'
              ? 'Đăng nhập Super Admin thành công & đã tải hồ sơ!'
              : 'Đăng nhập thành công & đã tải hồ sơ!',
        });
      } else {
        const cleanName =
          draftNickname.trim().slice(0, 20) || cleanEmail.split('@')[0].slice(0, 16);
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { nickname: cleanName } },
        });
        if (error) {
          setFeedback({ type: 'err', text: error.message });
          return;
        }
        if (data.user) {
          const resolvedEmail = data.user.email ?? cleanEmail;
          const resolvedRole = resolveUserRole(resolvedEmail);
          onNicknameChange(cleanName);
          onSessionChange({
            userId: data.user.id,
            email: resolvedEmail,
            isGuest: false,
            role: resolvedRole,
          });
          await upsertSupabaseProfile(data.user.id, cleanName, currentAvatar);
          setFeedback({
            type: 'ok',
            text:
              resolvedRole === 'super_admin'
                ? 'Đã kích hoạt tài khoản Super Admin & lưu Avatar!'
                : 'Đăng ký thành công & đã lưu Avatar vào tài khoản!',
          });
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    onSessionChange({ userId: null, email: null, isGuest: true, role: 'player' });
    setFeedback({ type: 'ok', text: 'Đã đăng xuất về chế độ Khách.' });
  };

  const isSuperAdmin = session.role === 'super_admin';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tài khoản và Hồ sơ Avatar"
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
            {isSuperAdmin ? (
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <User className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <h2 className="font-display text-base font-bold text-white truncate">
              Tài khoản &amp; Nickname 3D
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
          {/* Nickname input (Always shown on top for fast editing) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="player-nickname" className="text-xs font-medium text-stone-300">
                Tên hiển thị trên đầu nhân vật 3D
              </label>
              <span className="text-[11px] text-stone-500 tabular-nums">
                {draftNickname.length}/20
              </span>
            </div>
            <input
              id="player-nickname"
              type="text"
              maxLength={20}
              value={draftNickname}
              onChange={(e) => setDraftNickname(e.target.value)}
              placeholder="Ví dụ: Bé Na Sài Gòn"
              className="w-full h-11 px-3 rounded-xl bg-stone-950 border border-white/15 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Logged-in Account View OR Mode Switcher */}
          {session.userId ? (
            <div
              className={`p-3.5 rounded-xl bg-stone-950 border space-y-3 ${
                isSuperAdmin ? 'border-amber-400/50' : 'border-emerald-400/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs text-emerald-300 font-semibold">
                      Đã đăng nhập
                    </p>
                    {isSuperAdmin ? (
                      <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-400/50 text-[10px] font-extrabold text-amber-300 inline-flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        <span>Super Admin</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-stone-800 border border-white/10 text-[10px] font-semibold text-stone-300">
                        Người chơi
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white font-medium truncate mt-0.5">
                    {session.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="min-h-[36px] px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </button>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSaveCloudProfile()}
                className="w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{busy ? 'Đang đồng bộ...' : 'Lưu Avatar & Nickname lên tài khoản'}</span>
              </button>
            </div>
          ) : (
            <>
              {/* Super Admin Designation Info */}
              <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/30 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span>Super Admin mặc định</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(SUPER_ADMIN_EMAIL);
                      if (mode === 'guest') setMode('login');
                    }}
                    className="px-2 py-0.5 rounded-md bg-amber-400/20 hover:bg-amber-400/30 text-[11px] font-bold text-amber-200 transition-colors"
                  >
                    Điền email
                  </button>
                </div>
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  Email <code className="font-mono text-amber-200">{SUPER_ADMIN_EMAIL}</code> được gán sẵn quyền <strong>Super Admin</strong>. Người khác tạo tài khoản sẽ tự động là <strong>Người chơi</strong>.
                </p>
              </div>

              {/* Segmented Auth Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-stone-950 rounded-xl border border-white/10">
                {(
                  [
                    { id: 'login', label: 'Đăng nhập' },
                    { id: 'signup', label: 'Đăng ký' },
                    { id: 'guest', label: 'Chơi nhanh' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setMode(t.id);
                      setFeedback(null);
                    }}
                    className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                      mode === t.id
                        ? 'bg-amber-400 text-stone-950'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {mode === 'guest' ? (
                <div className="space-y-3">
                  <p className="text-xs text-stone-400 leading-relaxed">
                    Chơi ngay ở chế độ Khách không cần mật khẩu. Tên hiển thị và cấu hình nhân vật 3D sẽ được lưu trên trình duyệt này.
                  </p>
                  <button
                    type="button"
                    onClick={handleSaveGuestAndNickname}
                    className="w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Chơi nhanh &amp; Lưu Avatar</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-2.5">
                  {!isSupabaseConfigured && (
                    <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-400/25 text-[11px] text-amber-200 leading-relaxed">
                      Chưa cấu hình <code className="font-mono">VITE_SUPABASE_URL</code> &amp; <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> trong Secrets. Thêm 2 khóa này để bật đăng nhập thật và đồng bộ nhiều người chơi.
                    </div>
                  )}
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email của bạn"
                    className="w-full h-11 px-3 rounded-xl bg-stone-950 border border-white/15 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                    className="w-full h-11 px-3 rounded-xl bg-stone-950 border border-white/15 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[44px] rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    {mode === 'login' ? (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>{busy ? 'Đang đăng nhập...' : 'Đăng nhập Email'}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>{busy ? 'Đang tạo tài khoản...' : 'Tạo tài khoản & Lưu Avatar'}</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </>
          )}

          {feedback && (
            <div
              className={`p-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                  : 'bg-red-500/12 border-red-400/35 text-red-200'
              }`}
            >
              {feedback.type === 'ok' && <Check className="w-4 h-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
