import { useState } from 'react';
import { useAuth } from '../lib/AuthContext.jsx';
import { Loader2, Lock, Mail, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('📧 أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch (err) {
      if (err.message?.includes('Invalid login credentials')) {
        setError('❌ البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('📧 البريد الإلكتروني غير مؤكد — تفقّد بريدك الوارد');
      } else {
        setError(`❌ ${err.message || 'حدث خطأ أثناء تسجيل الدخول'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0d1f14] via-[#1a5632] to-[#0d1f14] p-4">
      {/* خلفية بنقوش */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-5">
        <div className="absolute -left-20 -top-20 h-96 w-96 rounded-full bg-[#C9A84C] blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-[#C9A84C] blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* الشعار */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4a24c] to-[#c3943c] shadow-2xl shadow-[#d4a24c]/30">
            <span className="font-['Cairo'] text-3xl font-black text-[#0d0d14]">BN</span>
          </div>
          <h1 className="font-['Cairo'] text-3xl font-black text-white">
            بزنس <span className="text-[#C9A84C]">ناو</span>
          </h1>
          <p className="mt-2 font-['Tajawal'] text-sm text-white/60">
            Business Now — منصة الذكاء الاصطناعي لريادة الأعمال
          </p>
        </div>

        {/* بطاقة تسجيل الدخول */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C9A84C]/20">
              <Lock size={20} className="text-[#C9A84C]" />
            </div>
            <div>
              <h2 className="font-['Cairo'] text-lg font-bold text-white">دخول آمن</h2>
              <p className="text-xs text-white/50">الوصول مخصص لك فقط — بياناتك مشفرة</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* البريد الإلكتروني */}
            <div>
              <label className="mb-1.5 block text-right text-xs font-bold text-white/70">
                <Mail size={13} className="ml-1 inline" />
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-right text-white placeholder-white/30 outline-none transition-all focus:border-[#C9A84C]/50 focus:bg-white/10 focus:ring-1 focus:ring-[#C9A84C]/30"
                placeholder="your@email.com"
                dir="ltr"
                autoFocus
              />
            </div>

            {/* كلمة المرور */}
            <div>
              <label className="mb-1.5 block text-right text-xs font-bold text-white/70">
                <Lock size={13} className="ml-1 inline" />
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-right text-white placeholder-white/30 outline-none transition-all focus:border-[#C9A84C]/50 focus:bg-white/10 focus:ring-1 focus:ring-[#C9A84C]/30"
                  placeholder="••••••••"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* خطأ */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-300">
                {error}
              </div>
            )}

            {/* زر الدخول */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#C9A84C] to-[#d4a24c] px-6 py-3.5 font-['Cairo'] text-base font-black text-[#0d1f14] shadow-lg shadow-[#C9A84C]/20 transition-all hover:shadow-xl hover:shadow-[#C9A84C]/30 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Lock size={18} />
              )}
              {loading ? 'جاري التحقق...' : 'دخول آمن'}
            </button>
          </form>

          {/* تذييل */}
          <p className="mt-6 text-center text-[11px] text-white/30">
            🔒 جميع البيانات مشفرة ومحمية — لا يمكن لأحد غيرك الوصول إليها
          </p>
        </div>
      </div>
    </div>
  );
}
