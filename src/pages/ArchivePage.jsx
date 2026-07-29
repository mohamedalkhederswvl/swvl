// Auto-generated - ArchivePage.jsx
import { useState, useCallback, useMemo } from 'react';
import { Archive, BriefcaseBusiness, Lightbulb, Share2, Star, Trash2, X } from 'lucide-react';
import { storage } from '../lib/businessNowStorage.js';
import toast from 'react-hot-toast';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';

function ArchivePage({ studies, refreshStudies, setProjectDraft, setView }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [tab, setTab] = useState('studies'); // 'studies' | 'ideas'
  const [archIdeas, setArchIdeas] = useState(storage.getArchivedIdeas());

  const refreshArchived = () => setArchIdeas(storage.getArchivedIdeas());

  const filtered = useMemo(() => studies
    .filter((study) => `${study.title} ${study.summary}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) =>
      sort === 'oldest'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : sort === 'name'
          ? a.title.localeCompare(b.title, 'ar')
          : new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt),
    ), [studies, query, sort]);
  const pageSize = 12;
  const pageItems = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const compared = useMemo(() => selected.map((id) => studies.find((study) => study.id === id)).filter(Boolean), [selected, studies]);

  return (
    <section className="space-y-6">
      <PageTitle icon={BriefcaseBusiness} title="الأرشيف" body="دراسات الجدوى + أفكار المشاريع المحفوظة — لا شيء يُحذف صامتاً." />

      {/* ── Tab Switcher ── */}
      <div className="surface-card flex gap-2 p-2">
        <button
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold transition-colors ${tab === 'studies' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
          onClick={() => setTab('studies')}
        >
          <BriefcaseBusiness size={17} className="inline-block ml-2" />
          دراسات الجدوى ({studies.length})
        </button>
        <button
          className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold transition-colors ${tab === 'ideas' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
          onClick={() => setTab('ideas')}
        >
          <Lightbulb size={17} className="inline-block ml-2" />
          الأفكار المحفوظة ({archIdeas.length})
        </button>
      </div>

      {/* ── Studies Tab ── */}
      {tab === 'studies' && (
        <>
          <div className="surface-card grid gap-3 p-4 md:grid-cols-[1fr_auto]">
            <input className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم الدراسة أو ملخصها" />
            <select className="input" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">الأحدث</option>
              <option value="oldest">الأقدم</option>
              <option value="name">الاسم</option>
            </select>
          </div>
          {!studies.length && <EmptyState title="لا توجد دراسات محفوظة" body="ابدأ من شاشة دراسة الجدوى، وسيتم الحفظ التلقائي عند توليد أول قسم." />}
          <div className="grid gap-4 md:grid-cols-3">
            {pageItems.map((study) => (
              <article className="surface-card p-5" key={study.id}>
                <label className="mb-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(study.id)}
                    onChange={(event) =>
                      setSelected((current) =>
                        event.target.checked
                          ? [...current, study.id].slice(-2)
                          : current.filter((id) => id !== study.id),
                      )
                    }
                  />
                  اختر للمقارنة
                </label>
                <h3 className="line-clamp-2 text-lg font-black">{study.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-7 text-slate-600">{study.summary}</p>
                <div className="mt-3 text-xs text-slate-500">
                  {new Date(study.createdAt).toLocaleDateString('ar-SA')}
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    className="btn-secondary flex-1 py-2"
                    onClick={() => {
                      setProjectDraft({ id: study.id, title: study.title, summary: study.summary, roi: study.roi, sections: study.sections || {} });
                      setView('feasibility');
                    }}
                  >
                    فتح
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => {
                      storage.deleteStudy(study.id);
                      refreshStudies();
                    }}
                    aria-label="حذف الدراسة"
                  >
                    <Trash2 size={17} />
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => toast.success('رابط القراءة المحلي: انسخ ملف الحقيبة أو اربط Backend للمشاركة العامة')}
                    aria-label="مشاركة"
                  >
                    <Share2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {pages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => (
                <button
                  className={`rounded-lg px-3 py-2 ${page === i + 1 ? 'bg-slate-900 text-white' : 'bg-white'}`}
                  onClick={() => setPage(i + 1)}
                  key={i}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
          {compared.length === 2 && <CompareStudies studies={compared} />}
        </>
      )}

      {/* ── Archived Ideas Tab ── */}
      {tab === 'ideas' && (
        <>
          {!archIdeas.length && (
            <EmptyState title="لا توجد أفكار محفوظة" body="عند توليد أفكار جديدة، استخدم زر الحفظ لإضافتها إلى الأرشيف ولن تظهر مرة أخرى في التوليد." />
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {archIdeas.map((idea) => (
              <article className="surface-card relative p-5" key={idea.idea_name_ar}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-black">{idea.idea_name_ar}</h3>
                  <button
                    className="icon-btn shrink-0 hover:bg-red-50 hover:text-red-600"
                    onClick={() => {
                      storage.unarchiveIdea(idea.idea_name_ar);
                      refreshArchived();
                    }}
                    aria-label="إزالة من الأرشيف"
                  >
                    <X size={17} />
                  </button>
                </div>
                <p className="mt-3 leading-8 text-slate-600">{idea.base_automation_concept}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 font-bold text-blue-700">
                    {idea.saudi_market_focus}
                  </span>
                  <span className="rounded-full bg-purple-50 px-3 py-1.5 font-bold text-purple-700">
                    {idea.innovation_factor}
                  </span>
                </div>
                {idea.archivedAt && (
                  <div className="mt-2 text-[10px] text-slate-400">
                    أُرشفت في {new Date(idea.archivedAt).toLocaleDateString('ar-SA')}
                  </div>
                )}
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
                  <BriefcaseBusiness size={17} /> دراسة الجدوى
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function CompareStudies({ studies }) {
  return (
    <div className="surface-card overflow-x-auto p-5">
      <h3 className="mb-4 text-xl font-black">مقارنة دراستين جنبًا إلى جنب</h3>
      <table className="w-full min-w-[720px] text-sm">
        <tbody>
          {['title', 'summary'].map((field) => (
            <tr className="border-b" key={field}>
              <th className="p-3 text-right">{field === 'title' ? 'الاسم' : 'الملخص'}</th>
              <td className="p-3">{studies[0][field]}</td>
              <td className="p-3">{studies[1][field]}</td>
            </tr>
          ))}
          <tr>
            <th className="p-3 text-right">الأقسام المكتملة</th>
            <td className="p-3">{Object.keys(studies[0].sections || {}).length}</td>
            <td className="p-3">{Object.keys(studies[1].sections || {}).length}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default ArchivePage;
