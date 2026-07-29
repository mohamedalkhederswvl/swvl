// Auto-generated - IdeasPage.jsx
import { useState, useEffect, useRef } from 'react';
import { Archive, FileText, Info, Lightbulb, Loader2, Search, Sparkles, Star } from 'lucide-react';
import { storage } from '../lib/businessNowStorage.js';
import { generateBusinessIdeas, getApiErrorMessage, SECTORS } from '../lib/businessNowAi.js';
import PageTitle from '../components/PageTitle.jsx';
import InfoLine from '../components/InfoLine.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import toast from 'react-hot-toast';

const TASK_KEY = 'ideas-generate';

function IdeasPage({ setView, setProjectDraft }) {
  const [ideas, setIdeas] = useState([]);
  const [favorites, setFavorites] = useState(storage.getFavorites());
  const [query, setQuery] = useState('');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [sector, setSector] = useState('');
  const mountedRef = useRef(true);

  const usedNames = storage.getUsedIdeaNames();
  const archivedIdeas = storage.getArchivedIdeas();

  // ── On mount: restore completed result or detect running task ──
  useEffect(() => {
    mountedRef.current = true;

    // 1) Check for completed background result
    const saved = storage.getBgResult(TASK_KEY);
    if (saved && Array.isArray(saved)) {
      if (saved.length > 0) {
        setIdeas(saved);
      } else {
        setError('🎯 تم استنفاذ جميع الأفكار المتاحة! اذهب إلى الأرشيف لمراجعة أفكارك المحفوظة.');
      }
      setLoading(false);
      storage.clearBgResult(TASK_KEY);
    }

    // 2) Check if a task is still running (user navigated away mid-generation)
    if (storage.isBgPending(TASK_KEY) && !saved) {
      setPending(true);
    }

    // 3) Listen for background completion events
    const handler = (e) => {
      if (!mountedRef.current || e.detail.key !== TASK_KEY) return;
      const result = e.detail.result;
      if (Array.isArray(result)) {
        setIdeas(result);
        setLoading(false);
        setPending(false);
        if (result.length === 0) {
          setError('🎯 تم استنفاذ جميع الأفكار المتاحة! اذهب إلى الأرشيف لمراجعة أفكارك المحفوظة.');
        }
      }
    };
    window.addEventListener('bg-complete', handler);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('bg-complete', handler);
    };
  }, []);

  const filtered = ideas.filter((idea) => {
    const matches = Object.values(idea).join(' ').toLowerCase().includes(query.toLowerCase());
    const fav = favorites.some((item) => item.idea_name_ar === idea.idea_name_ar);
    return matches && (!onlyFavs || fav);
  });

  const markAndArchive = (idea) => {
    storage.markIdeasUsed([idea.idea_name_ar]);
    storage.archiveIdea(idea);
    const exists = favorites.some((item) => item.idea_name_ar === idea.idea_name_ar);
    const nextFavs = exists ? favorites : [idea, ...favorites];
    setFavorites(nextFavs);
    storage.setFavorites(nextFavs);
  };

  const toggleFavorite = (idea) => {
    const exists = favorites.some((item) => item.idea_name_ar === idea.idea_name_ar);
    const next = exists
      ? favorites.filter((item) => item.idea_name_ar !== idea.idea_name_ar)
      : [idea, ...favorites];
    setFavorites(next);
    storage.setFavorites(next);
  };

  const loadIdeas = async () => {
    // Don't start if already running
    if (storage.isBgPending(TASK_KEY)) {
      toast('⏳ التوليد قيد التشغيل بالفعل');
      return;
    }

    setLoading(true);
    setPending(true);
    setError('');
    storage.setBgPending(TASK_KEY);

    const currentUsed = storage.getUsedIdeaNames();

    try {
      const result = await generateBusinessIdeas(currentUsed, sector);

      // Save to localStorage so it survives navigation
      storage.setBgResult(TASK_KEY, result);
      storage.clearBgPending(TASK_KEY);

      // Notify the app (catches the component if mounted on another page)
      window.dispatchEvent(
        new CustomEvent('bg-complete', { detail: { key: TASK_KEY, result } }),
      );

      if (mountedRef.current) {
        setIdeas(result);
        setLoading(false);
        setPending(false);
        if (result.length === 0) {
          setError('🎯 تم استنفاذ جميع الأفكار المتاحة! اذهب إلى الأرشيف لمراجعة أفكارك المحفوظة.');
        }
      }
    } catch (err) {
      storage.clearBgPending(TASK_KEY);
      if (mountedRef.current) {
        setLoading(false);
        setPending(false);
        setError(getApiErrorMessage(err));
      }
    }
  };

  return (
    <section className="space-y-6">
      <PageTitle
        icon={Lightbulb}
        title="المشاريع الابتكارية"
        body="توليد 4 أفكار جديدة في كل مرة — الأفكار المحفوظة لا تتكرر أبداً. التنقل بين الصفحات لا يوقف التوليد."
      />

      {/* ── Background indicator ── */}
      {pending && !loading && (
        <div className="surface-card border-r-4 border-r-accent bg-amber-50/60 p-3 text-sm font-bold text-amber-800">
          ⏳ جاري التوليد في الخلفية... ارجع بعد قليل لترى النتائج.
        </div>
      )}

      {/* ── Toolbar ── */}
      <div className="surface-card grid gap-3 p-4 md:grid-cols-[1fr_auto_auto_auto_auto]">
        <label className="relative">
          <Search className="absolute right-3 top-3.5 text-slate-400" size={18} />
          <input
            className="input pr-10"
            placeholder="ابحث في الأفكار..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        {/* Sector selector */}
        <select
          className="input cursor-pointer appearance-none bg-white"
          value={sector}
          onChange={(e) => setSector(e.target.value)}
          aria-label="اختر القطاع"
        >
          {SECTORS.map((s) => (
            <option key={s.id || 'all'} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <button className="btn-secondary" onClick={() => setOnlyFavs((value) => !value)}>
          <Star size={17} fill={onlyFavs ? '#d4a24c' : 'none'} /> المفضلات ({favorites.length})
        </button>
        <button className="btn-secondary" onClick={() => setView('archive')}>
          <Archive size={17} /> الأرشيف ({archivedIdeas.length})
        </button>
        <button className="btn-primary" onClick={loadIdeas} disabled={loading || pending}>
          {loading ? <Loader2 className="animate-spin" size={17} /> : <Sparkles size={17} />} توليد الأفكار الآن
        </button>
      </div>

      {/* ── Remaining count ── */}
      {ideas.length > 0 && (
        <p className="text-xs font-medium text-slate-400">
          متبقي {Math.max(0, 42 - usedNames.size)} فكرة غير مستخدمة في المصدر
          {sector ? ` — القطاع: ${SECTORS.find((s) => s.id === sector)?.name || sector}` : ''}
        </p>
      )}

      {/* ── Error ── */}
      {error && (
        <div className="surface-card border-r-4 border-r-amber-500 bg-amber-50/50 p-4">
          <p className="text-sm font-semibold text-amber-800">{error}</p>
        </div>
      )}

      {/* ── Empty ── */}
      {!ideas.length && !loading && !error && !pending && (
        <EmptyState
          title="لا توجد أفكار بعد"
          body="اضغط زر التوليد لتبدأ بأربع فرص قابلة للتحويل إلى دراسة جدوى. يمكنك التنقل بين الصفحات أثناء التوليد."
        />
      )}

      {/* ── Loading ── */}
      {loading && <SkeletonGrid />}

      {/* ── Ideas Grid ── */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((idea) => {
          const fav = favorites.some((item) => item.idea_name_ar === idea.idea_name_ar);
          const isUsed = usedNames.has(idea.idea_name_ar);
          return (
            <article className="surface-card relative p-5" key={idea.idea_name_ar}>
              {isUsed && (
                <span className="absolute left-4 top-4 badge bg-emerald-100 text-emerald-700 text-[10px]">
                  ✓ محفوظ في الأرشيف
                </span>
              )}

              <div className="flex items-start justify-between gap-3">
                <h3 className="text-xl font-black">{idea.idea_name_ar}</h3>
                <div className="flex gap-1 shrink-0">
                  <button
                    className="icon-btn"
                    onClick={() => toggleFavorite(idea)}
                    aria-label="تبديل المفضلة"
                  >
                    <Star size={18} fill={fav ? '#d4a24c' : 'none'} className={fav ? 'text-accent' : ''} />
                  </button>
                  <button
                    className={`icon-btn ${isUsed ? 'bg-emerald-50 text-emerald-600' : ''}`}
                    onClick={() => markAndArchive(idea)}
                    aria-label="حفظ في الأرشيف"
                    disabled={isUsed}
                  >
                    <Archive size={18} />
                  </button>
                </div>
              </div>

              <p className="mt-3 leading-8 text-slate-600">{idea.base_automation_concept}</p>
              <InfoLine label="التركيز في السوق السعودي" value={idea.saudi_market_focus} />
              <InfoLine label="عنصر الابتكار" value={idea.innovation_factor} />
              <blockquote className="mt-4 rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-800">
                "{idea.potential_roi_statement}"
              </blockquote>

              <button
                className="btn-primary mt-4 w-full"
                onClick={() => {
                  setProjectDraft({
                    title: idea.idea_name_ar,
                    summary: idea.base_automation_concept,
                    roi: idea.potential_roi_statement,
                  });
                  setView('feasibility');
                }}
              >
                <FileText size={17} /> دراسة الجدوى
              </button>
            </article>
          );
        })}
      </div>

      {ideas.length > 0 && filtered.length === 0 && (
        <EmptyState title="لا توجد نتائج مطابقة" body="جرّب تغيير البحث أو إلغاء فلتر المفضلات." />
      )}
    </section>
  );
}

export default IdeasPage;
