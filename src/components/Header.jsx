// Auto-generated - Header.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, BriefcaseBusiness, FileText, Home, Lightbulb, Loader2, Settings, BarChart3, Presentation } from 'lucide-react';
import { storage } from '../lib/businessNowStorage.js';

const navItems = [
  { key: 'home', label: 'الرئيسية', icon: Home },
  { key: 'reports', label: 'التقارير', icon: BarChart3 },
  { key: 'ideas', label: 'المشاريع الابتكارية', icon: Lightbulb },
  { key: 'feasibility', label: 'دراسات الجدوى', icon: FileText },
  { key: 'consultation', label: 'استشارة مباشرة', icon: BookOpen },
  { key: 'archive', label: 'الأرشيف', icon: BriefcaseBusiness },
  { key: 'businessplan', label: 'خطة المستثمر', icon: Presentation },
];

function Header({ view, setView, openSettings }) {
  const [hasRunning, setHasRunning] = useState(false);

  useEffect(() => {
    const check = () => {
      const ideasPending = storage.isBgPending('ideas-generate');
      const feasibilityPending = storage.isBgPending('feasibility:');
      setHasRunning(ideasPending);
    };

    check();
    window.addEventListener('bg-complete', check);
    return () => window.removeEventListener('bg-complete', check);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button className="flex items-center gap-3 text-right" onClick={() => setView('home')} aria-label="العودة للرئيسية">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4a24c] to-[#c3943c] shadow-lg shadow-[#d4a24c]/20">
            <span className="font-['Cairo'] text-base font-black text-[#0d0d14] leading-none">BN</span>
          </span>
          <span>
            <span className="block font-['Cairo'] text-base font-black text-ink-900">بزنس ناو</span>
            <span className="block font-['Tajawal'] text-xs text-ink-500">Business Now</span>
          </span>
        </button>

        {hasRunning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700 shadow-sm"
          >
            <Loader2 className="animate-spin" size={14} />
            جاري التوليد...
          </motion.div>
        )}

        <nav className="flex flex-1 flex-wrap justify-center gap-2">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold transition ${
                view === key ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-ink-100'
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>
        <button className="icon-btn" onClick={openSettings} aria-label="فتح الإعدادات">
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}

export default Header;
