// Auto-generated - FeasibilityPage.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { Download, FileText, Loader2, RefreshCcw, Sparkles, Search, TrendingUp, Presentation } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Tooltip, XAxis, YAxis, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { storage } from '../lib/businessNowStorage.js';
import { generateFeasibilitySection, feasibilitySections, getApiErrorMessage } from '../lib/businessNowAi.js';
import { researchMarket, SECTOR_PROFILES } from '../lib/marketResearch.js';
import { marked } from 'marked';
import toast from 'react-hot-toast';
import PageTitle from '../components/PageTitle.jsx';
import Field from '../components/Field.jsx';
import SkeletonBlock from '../components/SkeletonBlock.jsx';
import ChartCard from '../components/ChartCard.jsx';
import { exportFeasibilityPdf } from '../lib/exportPdf.js';
import { saveFeasibilityHTML, generateFeasibilityHTML } from '../lib/feasibilityHtmlGenerator.js';

const formatSAR = (value = 0) => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} مليار ريال`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} مليون ريال`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)} ألف ريال`;
  return `${value.toLocaleString('ar-SA')} ريال`;
};

// Strip leading heading from AI content (title is already shown in the section header)
const stripLeadingHeading = (value) => {
  let text = String(value || '');
  // Strip markdown ##, bold **, or HTML <h1>/<h2> at the very start
  text = text.replace(/^\s*(?:#{1,6}\s+[^\n]*?#*|\*{2}[^\n]+?\*{2}|<h[12][^>]*>[^<]+<\/h[12]>)\s*\n(\s*\n)?/, '');
  return text;
};
const markdownHtml = (value) => ({ __html: marked.parse(stripLeadingHeading(value)) });

const downloadText = (filename, text, type = 'text/plain;charset=utf-8') => {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

// ── Sector detection (moved outside component to avoid recreation) ──
const detectSectorFromSummary = (title, summary) => {
  const text = `${title || ''} ${summary || ''}`.toLowerCase();
  const sectorMap = {
    tech: ['برمج', 'تقني', 'تطبيق', 'منصة', 'ai', 'ذكاء', 'رقمي', 'سحاب', 'بيانات'],
    health: ['صحي', 'طبي', 'مستشفى', 'علاج', 'دواء', 'رعاي', 'مرض'],
    education: ['تعليم', 'تدريب', 'مدرسة', 'جامعة', 'دورة', 'مهار', 'منهج'],
    retail: ['تجزئ', 'متجر', 'تجارة', 'تسوق', 'مول', 'علامة', 'ببيع'],
    realestate: ['عقار', 'سكن', 'بناء', 'تشييد', 'مقاول', 'عمار', 'أرض'],
    hospitality: ['سياح', 'فندق', 'مطعم', 'ضياف', 'سفر', 'ترفيه', 'سهر'],
    finance: ['مال', 'بنك', 'تمويل', 'استثمار', 'تأمين', 'محاسب', 'ضريبة'],
    sustainability: ['بيئ', 'مستدام', 'طاقة', 'خضراء', 'تدوير', 'مناخ', 'كربون'],
  };
  for (const [sector, keywords] of Object.entries(sectorMap)) {
    if (keywords.some((kw) => text.includes(kw))) return sector;
  }
  return '';
};

function FeasibilityPage({ draft, setView, refreshStudies }) {
  const [project, setProject] = useState({
    title: draft?.title || '',
    summary: draft?.summary || '',
    roi: draft?.roi || '',
    financialAssumptions: '',
  });
  const [sections, setSections] = useState(draft?.sections || {});
  const [loadingKey, setLoadingKey] = useState('');
  const [progress, setProgress] = useState(draft?.sections ? Object.keys(draft.sections).length : 0);
  const [backgroundMode, setBackgroundMode] = useState(false);
  const [marketData, setMarketData] = useState(null);
  const [researching, setResearching] = useState(false);
  const [researchDone, setResearchDone] = useState(false);
  const [showResearch, setShowResearch] = useState(false);
  const studyId = useRef(draft?.id || crypto.randomUUID());
  const mountedRef = useRef(true);
  const complete = feasibilitySections.every(([key]) => sections[key]);

  const taskKey = useCallback(() => `feasibility:${studyId.current}`, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ── On mount: restore saved sections ONLY if draft has an id (existing study) ──
  // If draft has no id (came from IdeasPage), start fresh with the new idea
  useEffect(() => {
    mountedRef.current = true;

    // If no id in draft → this is a NEW idea from IdeasPage → start fresh
    if (!draft?.id) {
      // Clear any old data
      storage.clearBgResult(`feasibility_sections:${studyId.current}`);
      return;
    }

    // Has an id → try to restore from storage
    let found = false;

    // 1) Try restoring from background-generated sections
    const savedSections = storage.getBgResult(`feasibility_sections:${studyId.current}`);
    if (savedSections && typeof savedSections === 'object' && Object.keys(savedSections).length > 0) {
      // Strip any leading headings from stored data (migration fix)
      const cleaned = {};
      for (const [k, v] of Object.entries(savedSections)) {
        cleaned[k] = typeof v === 'string' ? stripLeadingHeading(v) : v;
      }
      setSections(cleaned);
      setProgress(Object.keys(cleaned).length);
      found = true;
    }
    
    // 2) If no bg result, try loading from studies storage by same ID
    if (!found && draft?.id) {
      const allStudies = storage.getStudies();
      const existingStudy = allStudies.find(s => s.id === draft.id);
      if (existingStudy?.sections && Object.keys(existingStudy.sections).length > 0) {
        // Strip any leading headings from stored data (migration fix)
        const cleaned = {};
        for (const [k, v] of Object.entries(existingStudy.sections)) {
          cleaned[k] = typeof v === 'string' ? stripLeadingHeading(v) : v;
        }
        setSections(cleaned);
        setProgress(Object.keys(cleaned).length);
        found = true;
      }
    }

    // 4) Check if a background task is still running
    if (storage.isBgPending(taskKey())) {
      setBackgroundMode(true);
    }

    // 3) Listen for background completion
    const handler = (e) => {
      if (!mountedRef.current) return;
      const { key } = e.detail;

      // Feasibility completion
      if (key === taskKey()) {
        const result = e.detail.result;
        if (result?.sections) {
          // Strip any leading headings from background result
          const cleaned = {};
          for (const [k, v] of Object.entries(result.sections)) {
            cleaned[k] = typeof v === 'string' ? stripLeadingHeading(v) : v;
          }
          setSections(cleaned);
          setProgress(feasibilitySections.length);
        }
        setBackgroundMode(false);
        toast.success('✅ اكتملت دراسة الجدوى في الخلفية!');
        storage.clearBgPending(taskKey());
        storage.clearBgResult(`feasibility_sections:${studyId.current}`);
      }

      // Feasibility progress update (per-section)
      if (key === `${taskKey()}:progress`) {
        const data = e.detail.result;
        if (data?.sections) {
          setSections((prev) => ({ ...prev, ...data.sections }));
        }
        if (data?.progress !== undefined) {
          setProgress(data.progress);
        }
      }
    };

    window.addEventListener('bg-complete', handler);
    return () => {
      mountedRef.current = false;
      window.removeEventListener('bg-complete', handler);
    };
  }, []);

  // ── Auto-save sections + HTML ──
  useEffect(() => {
    if (!Object.keys(sections).length) return;
    const timer = setTimeout(() => {
      // Save to studies
      storage.saveStudy({
        id: studyId.current,
        title: project.title || 'دراسة بدون اسم',
        summary: project.summary,
        roi: project.roi,
        sections,
        createdAt: new Date().toISOString(),
      });
      
      // Auto-save HTML report
      const htmlResult = saveFeasibilityHTML(project, sections, studyId.current);
      if (htmlResult.success) {
        console.log(`📄 تم حفظ تقرير HTML تلقائياً (${(htmlResult.size / 1024).toFixed(1)} KB)`);
      }
      
      refreshStudies();
    }, 500);
    return () => clearTimeout(timer);
  }, [sections, project, refreshStudies]);

  const generateOne = useCallback(async (key) => {
    setLoadingKey(key);
    try {
      const raw = await generateFeasibilitySection(key, project, marketData);
      const content = stripLeadingHeading(raw);
      setSections((current) => ({ ...current, [key]: content }));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoadingKey('');
    }
  }, [project, marketData]);

  // ── Market research before generation ──
  const researchMarketForProject = useCallback(async () => {
    setResearching(true);
    setShowResearch(true);
    try {
      const detected = detectSectorFromSummary(project.title, project.summary);
      const data = await researchMarket(detected, project.title);
      setMarketData(data);
      setResearchDone(true);
      toast.success(`📊 تم جلب بيانات سوق "${data.sectorName}"`);
      return data;
    } catch (err) {
      toast.error('تعذر جلب أبحاث السوق، سيتم استخدام البيانات المحلية');
      return null;
    } finally {
      setResearching(false);
    }
  }, [project.title, project.summary]);

  const generateAll = useCallback(async () => {
    if (!project.title || !project.summary) {
      toast.error('أدخل اسم المشروع ووصفه أولا');
      return;
    }

    if (storage.isBgPending(taskKey())) {
      toast('⏳ التوليد قيد التشغيل بالفعل في الخلفية');
      return;
    }

    // Check if AI provider is configured
    const aiSettings = storage.getAiSettings();
    const activeProvider = aiSettings.activeProvider;
    const activeCfg = aiSettings.providers?.[activeProvider];
    if (!activeProvider || !activeCfg?.apiKey || !activeCfg?.selectedModel) {
      toast.error('⚠️ لم يتم تكوين مزود ذكاء اصطناعي. اذهب إلى الإعدادات وأضف مفتاح API صحيح واختر النموذج.');
      return;
    }

    // ── Step 1: Market Research ──
    let data = marketData;
    if (!data) {
      data = await researchMarketForProject();
    }

    setProgress(0);
    setBackgroundMode(true);
    storage.setBgPending(taskKey());

    try {
      const generated = {};
      const TOTAL_TIMEOUT = 20 * 60 * 1000; // 20 minutes total (24 sections × ~30s each)
      const startTime = Date.now();

      for (let i = 0; i < feasibilitySections.length; i += 1) {
        const [key] = feasibilitySections[i];
        const elapsed = Date.now() - startTime;
        
        // Check total timeout before each section
        if (elapsed >= TOTAL_TIMEOUT) {
          toast.error('نعتذر الخوادم مشغولة حالياً، الرجاء المحاولة لاحقاً');
          // Save whatever was generated so far
          if (Object.keys(generated).length > 0) {
            storage.setBgResult(`feasibility_sections:${studyId.current}`, generated);
            storage.saveStudy({
              id: studyId.current,
              title: project.title,
              summary: project.summary,
              roi: project.roi,
              sections: generated,
              createdAt: new Date().toISOString(),
            });
          }
          break;
        }

        try {
          // Generate section - wait as long as needed (no per-section timeout)
          if (!generated[key]) {
            const raw = await generateFeasibilitySection(key, project, data);
            generated[key] = stripLeadingHeading(raw);
          }

          // Save sections incrementally to localStorage (survives navigation)
          storage.setBgResult(`feasibility_sections:${studyId.current}`, generated);

          // Emit progress so the component can update if mounted
          window.dispatchEvent(
            new CustomEvent('bg-complete', {
              detail: {
                key: `${taskKey()}:progress`,
                result: { sections: { [key]: generated[key] }, progress: i + 1 },
              },
            }),
          );

          // Auto-save study incrementally
          storage.saveStudy({
            id: studyId.current,
            title: project.title,
            summary: project.summary,
            roi: project.roi,
            sections: generated,
            createdAt: new Date().toISOString(),
          });

          // Update UI if still on this page
          if (mountedRef.current) {
            setSections({ ...generated });
            setProgress(i + 1);
          }
        } catch (err) {
          console.warn(`⚠️ فشل القسم ${key}:`, err);
          // Show toast error once on first failure
          if (mountedRef.current && i === 0) {
            toast.error(`⚠️ فشل التوليد: ${err?.message || 'خطأ غير متوقع'}. تأكد من صحة المفتاح في الإعدادات.`);
          }
          generated[key] = generated[key] || `⚠️ فشل التوليد: ${err?.message || 'خطأ غير متوقع'}`;
          // Continue to next section
        }
      }

      // Mark complete
      storage.clearBgPending(taskKey());
      storage.setBgResult(`feasibility:${studyId.current}:done`, { sections: generated });
      
      // Save final HTML report after all sections are generated
      const finalHtmlResult = saveFeasibilityHTML(project, generated, studyId.current);
      if (finalHtmlResult.success) {
        console.log(`📄 تم حفظ التقرير النهائي HTML (${(finalHtmlResult.size / 1024).toFixed(1)} KB)`);
      }
      
      // Send HTML to server for permanent storage in saved-studies folder
      try {
        const htmlContent = generateFeasibilityHTML(project, generated);
        const saveResponse = await fetch('http://127.0.0.1:4000/api/save-feasibility-html', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studyId: studyId.current,
            title: project.title,
            html: htmlContent,
          }),
        });
        const saveData = await saveResponse.json();
        if (saveData.success) {
          console.log(`✅ تم الحفظ في الخادم: ${saveData.filename} (${saveData.sizeKB} KB)`);
        }
      } catch (saveErr) {
        console.warn('⚠️ فشل الحفظ في الخادم:', saveErr.message);
      }

      window.dispatchEvent(
        new CustomEvent('bg-complete', {
          detail: { key: taskKey(), result: { sections: generated, progress: feasibilitySections.length } },
        }),
      );

      if (mountedRef.current) {
        setBackgroundMode(false);
        if (Object.keys(generated).length >= feasibilitySections.length) {
          toast.success('✅ اكتملت دراسة الجدوى بنجاح!');
        } else {
          toast(`⚠️ تم توليد ${Object.keys(generated).length} من ${feasibilitySections.length} قسم`);
        }
      }
    } catch (err) {
      console.error('❌ خطأ جذري في التوليد:', err);
      storage.clearBgPending(taskKey());
      if (mountedRef.current) {
        setBackgroundMode(false);
        toast.error(getApiErrorMessage(err));
      }
    }
  }, [project, marketData, taskKey]);

  const exportMarkdown = useCallback(() => {
    const body = feasibilitySections
      .map(
        ([key, title]) =>
          `# ${title}\n\n${stripLeadingHeading(typeof sections[key] === 'string' ? sections[key] : JSON.stringify(sections[key], null, 2))}`,
      )
      .join('\n\n---\n\n');
    downloadText(`${project.title || 'business-now'}-feasibility.md`, body, 'text/markdown;charset=utf-8');
  }, [sections, project.title]);

  const startupKit = useCallback(() => {
    const kit = {
      project,
      feasibility: sections,
      marketing: storage.getMarketing().filter((item) => item.projectTitle === project.title),
      exportedAt: new Date().toISOString(),
    };
    downloadText(
      `${project.title || 'business-now'}-startup-kit.json`,
      JSON.stringify(kit, null, 2),
      'application/json;charset=utf-8',
    );
  }, [project, sections]);

  const exportPdf = useCallback(async () => {
    try {
      await exportFeasibilityPdf({
        project,
        sections,
        studyId: studyId.current,
        filename: `${project.title || 'feasibility'}-study`,
      });
    } catch (err) {
      toast.error('تعذر تصدير دراسة الجدوى ك PDF');
    }
  }, [project, sections, studyId]);

  return (
    <section className="space-y-6">
      <PageTitle
        icon={FileText}
        title="دراسات الجدوى"
          body={`${Object.keys(sections).length}/${feasibilitySections.length} قسم مولّد — منهجية الدراسة، إدارة التدفقات النقدية، والمزيد. التنقل بين الصفحات لا يوقف التوليد.`}
      />

      {/* ── Background mode indicator ── */}
      {backgroundMode && (
        <div className="surface-card border-r-4 border-r-amber-400 bg-amber-50/60 p-3">
          <div className="flex items-center gap-3">
            <Loader2 className="animate-spin text-amber-500" size={20} />
            <div>
              <p className="font-bold text-amber-800">⏳ جاري توليد دراسة الجدوى في الخلفية...</p>
              <p className="text-sm text-amber-600">
                تم توليد {progress || Object.keys(sections).length} من {feasibilitySections.length} قسم{' — '}
                يمكنك التنقل بين الصفحات ولن يتوقف التوليد.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Market Research Phase ── */}
      {(researching || showResearch) && !backgroundMode && (
        <div className="surface-card overflow-hidden">
          {/* Toggle header */}
          <button
            className="flex w-full items-center justify-between gap-3 bg-gradient-to-l from-emerald-50/50 to-white p-4 text-right"
            onClick={() => setShowResearch((v) => !v)}
          >
            <div className="flex items-center gap-3">
              {researching ? (
                <Loader2 className="animate-spin text-emerald-500" size={20} />
              ) : researchDone ? (
                <TrendingUp className="text-emerald-500" size={20} />
              ) : (
                <Search className="text-slate-400" size={20} />
              )}
              <div>
                <p className="font-bold text-slate-800">
                  {researching ? '🔍 جاري أبحاث السوق...' : researchDone ? '📊 أبحاث السوق مكتملة' : 'أبحاث السوق'}
                </p>
                <p className="text-xs text-slate-500">
                  {researching
                    ? 'جلب أحدث المؤشرات الاقتصادية والقطاعية من المصادر الموثوقة...'
                    : researchDone
                      ? `آخر تحديث: ${(() => { try { return new Date(marketData?.fetchedAt).toLocaleString('ar-SA'); } catch { return new Date().toLocaleString('ar-SA'); } })()}`
                      : 'اضغط لبدء البحث قبل التوليد'}
                </p>
              </div>
            </div>
            <span className="text-slate-400">{showResearch ? '▲' : '▼'}</span>
          </button>

          {/* Research results */}
          {showResearch && marketData && (
            <div className="divide-y divide-slate-100 p-4 text-sm">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-lg bg-emerald-50/60 p-3">
                  <p className="text-xs font-bold text-emerald-600">حجم السوق</p>
                  <p className="text-lg font-black text-slate-800">{marketData.marketSize || '—'}</p>
                  <p className="text-sm text-slate-500">{marketData.source || ''}</p>
                </div>
                <div className="rounded-lg bg-emerald-50/60 p-3">
                  <p className="text-xs font-bold text-emerald-500">معدل النمو</p>
                  <p className="text-lg font-black text-slate-800">{marketData.growthRate || '—'}</p>
                  <p className="text-sm text-slate-500">سنوي</p>
                </div>
                <div className="rounded-lg bg-emerald-50/60 p-3">
                  <p className="text-xs font-bold text-emerald-600">التوقعات</p>
                  <p className="text-lg font-black text-slate-800">{marketData.forecast || '—'}</p>
                  <p className="text-sm text-slate-500">بناء على المصادر الرسمية</p>
                </div>
              </div>

              {marketData.keyDrivers?.length > 0 && (
                <div className="pt-3">
                  <p className="mb-1 text-xs font-bold text-slate-500">المحركات الرئيسية:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {marketData.keyDrivers.map((driver, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-sm font-semibold text-emerald-700"
                      >
                        {driver}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {marketData.news?.length > 0 && (
                <div className="pt-3">
                  <p className="mb-1 text-xs font-bold text-slate-500">🆕 آخر الأخبار</p>
                  <ul className="space-y-1">
                    {marketData.news.slice(0, 3).map((item, i) => (
                      <li key={i} className="text-xs text-slate-600">
                        • {item.title}
                        {item.source && <span className="text-indigo-500"> — {item.source}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 text-sm text-slate-400">
                تم جلب الأرقام من مصادر رسمية (وزارة التجارة، هيئة الإحصاء، البنك المركزي). يرجى التحقق من المصادر الأصلية للتأكد.
              </div>
            </div>
          )}

          {/* Retry button */}
          {researchDone && !backgroundMode && (
            <div className="border-t border-slate-100 px-4 pb-3 pt-2">
              <button
                className="text-xs font-medium text-indigo-600 hover:underline"
                onClick={researchMarketForProject}
              >
                🔄 تحديث أبحاث السوق
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Project Info ── */}
      <div className="surface-card space-y-5 p-6">
        <div className="grid gap-5 md:grid-cols-2">
        <Field
          label="اسم المشروع"
          value={project.title}
          onChange={(value) => setProject({ ...project, title: value })}
        />
        <Field
          label="بيان العائد المتوقع"
          value={project.roi}
          onChange={(value) => setProject({ ...project, roi: value })}
        />
        <Field
          label="وصف موجز للمشروع"
          textarea
          value={project.summary}
          onChange={(value) => setProject({ ...project, summary: value })}
        />
        <Field
          label="افتراضات مالية مخصصة"
          textarea
          value={project.financialAssumptions}
          onChange={(value) => setProject({ ...project, financialAssumptions: value })}
          placeholder="اختياري: إن ترك فارغا سيولد تقدير معقول تلقائيا."
        />
        </div>
        {/* ── حقول إضافية — المعلومات العامة ── */}
        <details className="group rounded-lg border border-slate-200 bg-white/50">
          <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <span>📋 المعلومات العامة للمشروع</span>
            <span className="mr-auto text-xs text-slate-400 group-open:rotate-180">▼</span>
          </summary>
          <div className="grid gap-5 p-4 pt-2 md:grid-cols-2">
            <Field
              label="اسم المالك"
              value={project.ownerName || ''}
              onChange={(value) => setProject({ ...project, ownerName: value })}
              placeholder="الاسم الكامل لصاحب المشروع"
            />
            <Field
              label="الشكل القانوني"
              value={project.legalForm || ''}
              onChange={(value) => setProject({ ...project, legalForm: value })}
              placeholder="منشأة فردية / شركة ذات مسؤولية محدودة / شركة مساهمة"
            />
            <Field
              label="سبب اختيار الفكرة"
              textarea
              value={project.reasonForChoosing || ''}
              onChange={(value) => setProject({ ...project, reasonForChoosing: value })}
              placeholder="لماذا اخترت هذه الفكرة بالذات؟"
            />
            <Field
              label="الشركاء ونسب الملكية"
              textarea
              value={project.partners || ''}
              onChange={(value) => setProject({ ...project, partners: value })}
              placeholder="أسماء الشركاء وأدوارهم ونسب ملكيتهم"
            />
          </div>
        </details>
      </div>

      {/* ── Action Bar ── */}
      <div className="surface-card space-y-4 p-6">
        {/* Progress indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-sm font-medium text-slate-600">
              التقدم: <span className="font-bold text-slate-800">{progress || Object.keys(sections).length}</span> / {feasibilitySections.length} قسم
            </div>
            {marketData && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <TrendingUp size={12} /> {marketData.sectorName}
              </span>
            )}
          </div>
          <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${((progress || Object.keys(sections).length) / feasibilitySections.length) * 100}%` }}
            />
          </div>
        </div>
        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            className="btn-secondary text-sm"
            onClick={researchMarketForProject}
            disabled={researching || backgroundMode}
          >
            {researching ? <Loader2 className="animate-spin" size={16} /> : <Search size={16} />}{' '}
            بحث السوق
          </button>
          <button
            className="btn-primary"
            onClick={generateAll}
            disabled={!!loadingKey || backgroundMode}
          >
            {backgroundMode ? (
              <Loader2 className="animate-spin" size={17} />
            ) : (
              <Sparkles size={17} />
            )}{' '}
            {backgroundMode ? 'جاري التوليد...' : 'اضغط هنا لجلب دراسة الجدوى'}
            </button>
            <button className="btn-secondary" onClick={exportMarkdown} disabled={!complete}>
            <Download size={17} /> تصدير MD
          </button>
          <button className="btn-primary" onClick={exportPdf} disabled={Object.keys(sections).length === 0}>
            <FileText size={17} /> تصدير PDF
          </button>
          <button className="btn-primary flex items-center gap-2" onClick={() => {
            // حفظ بيانات الدراسة الكاملة في localStorage
            const currentSections = Object.keys(sections).length > 0 ? sections : (draft?.sections || {});
            const studyData = {
              id: studyId.current,
              title: project.title || draft?.title || '',
              summary: project.summary || draft?.summary || '',
              roi: project.roi || draft?.roi || '',
              sections: currentSections,
            };
            // حفظ في storage أيضاً
            storage.saveStudy({
              id: studyId.current,
              title: studyData.title,
              summary: studyData.summary,
              roi: studyData.roi,
              sections: currentSections,
              createdAt: new Date().toISOString(),
            });
            localStorage.setItem('businessPlanStudyId', studyId.current);
            localStorage.setItem('businessPlanStudyData', JSON.stringify(studyData));
            setView('businessplan');
          }}>
            <Presentation size={17} /> خطة العمل للمستثمرين
          </button>
          <button className="btn-secondary" onClick={startupKit} disabled={!complete}>
            <Download size={17} /> تنزيل الحقيبة
          </button>
        </div>
      </div>

      {/* ── Sections ── */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800">أقسام الدراسة</h2>
        {feasibilitySections.map(([key, title], index) => (
          <article className="surface-card overflow-hidden" key={key}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
              <h3 className="text-base font-bold text-slate-800">
                {index + 1}. {title}
              </h3>
              <button
                className="btn-secondary py-2"
                onClick={() => generateOne(key)}
                disabled={loadingKey === key || backgroundMode}
              >
                {loadingKey === key ? <Loader2 className="animate-spin" size={16} /> : <RefreshCcw size={16} />}{' '}
                توليد القسم
              </button>
            </div>
            <div className="p-4">
              {loadingKey === key && <SkeletonBlock />}
              {!sections[key] && loadingKey !== key && (
                <p className="text-sm text-slate-400 italic">لم يتم توليد هذا القسم بعد — اضغط "توليد القسم" للبدء.</p>
              )}
              {key === 'financials' && sections[key] && <FinancialsView data={sections[key]} />}
              {key === 'riskAnalysis' && sections[key] && <RiskView data={sections[key]} />}
              {sections[key] && !['financials', 'riskAnalysis'].includes(key) && (
                <>
                  <div
                    className="overflow-x-auto report-prose"
                    dangerouslySetInnerHTML={markdownHtml(sections[key])}
                  />
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FinancialsView({ data }) {
  const rows = data.chart_data.map((row) => ({ ...row, profit: row.revenue - row.expenses }));
  const totalRevenue = rows.reduce((sum, row) => sum + row.revenue, 0);
  const totalProfit = rows.reduce((sum, row) => sum + row.profit, 0);
  const totalCapex = rows.reduce((sum, row) => sum + row.capex, 0);
  const y5 = rows[rows.length - 1];
  return (
    <div className="space-y-5">
      <p className="leading-8 text-slate-700">{data.analysis_text}</p>
      <div className="grid gap-3 md:grid-cols-4">
        {[
          ['إجمالي الإيرادات', formatSAR(totalRevenue)],
          ['صافي الأرباح التراكمية', formatSAR(totalProfit)],
          ['الربح السنوي Y5', formatSAR(y5.profit)],
          ['رأس المال CAPEX', formatSAR(totalCapex)],
        ].map(([label, value]) => (
          <div className="rounded-lg bg-emerald-50/60 p-4" key={label}>
            <div className="text-xl font-black">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>
      <ChartCard title="الإيرادات والمصروفات والأرباح">
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip formatter={(v) => formatSAR(v)} />
          <Bar dataKey="revenue" fill="#1a5632" />
          <Bar dataKey="expenses" fill="#C9A84C" />
          <Bar dataKey="profit" fill="#059669" />
        </BarChart>
      </ChartCard>
      <ChartCard title="الربح التراكمي">
        <LineChart
          data={rows.map((row, i) => ({
            ...row,
            cumulative: rows.slice(0, i + 1).reduce((s, r) => s + r.profit, 0),
          }))}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip formatter={(v) => formatSAR(v)} />
          <Line dataKey="cumulative" stroke="#1a5632" strokeWidth={3} />
        </LineChart>
      </ChartCard>
    </div>
  );
}

function RiskView({ data }) {

  if (!data?.risk_data?.length) return <p className="text-slate-500">لا توجد بيانات مخاطر متاحة.</p>;

  const risks = data.risk_data;
  const critical = risks.filter((r) => r.level === 'حرج' || r.risk_score >= 15);
  const high = risks.filter((r) => r.level === 'عالي' || (r.risk_score >= 10 && r.risk_score < 15));
  const avg = risks.filter((r) => r.level === 'متوسط' || (r.risk_score >= 6 && r.risk_score < 10));
  const low = risks.filter((r) => r.level === 'منخفض' || r.risk_score < 6);

  // Financial impact totals
  const totalFinancialImpact = risks.reduce((s, r) => s + (r.financialImpact || 0), 0);
  const totalMitigationCost = risks.reduce((s, r) => s + (r.mitigationCost || 0), 0);

  // Category distribution for radar
  const categoryOrder = ['مالية', 'سوقية', 'تشغيلية', 'فنية', 'تنظيمية', 'سمعة'];
  const radarData = categoryOrder.map((cat) => {
    const catRisks = risks.filter((r) => r.category === cat);
    const avgScore = catRisks.length > 0 ? catRisks.reduce((s, r) => s + r.risk_score, 0) / catRisks.length : 0;
    return { category: cat, avgScore, count: catRisks.length, totalImpact: catRisks.reduce((s, r) => s + (r.financialImpact || 0), 0) };
  }).filter((d) => d.count > 0);

  // Timeframe distribution
  const timeframeLabels = { 'قصير المدى': 'قصير', 'متوسط المدى': 'متوسط', 'طويل المدى': 'طويل' };
  const timeframeData = Object.entries(timeframeLabels).map(([key, label]) => ({
    name: label,
    key,
    value: risks.filter((r) => r.timeframe === key).length,
    color: key === 'قصير المدى' ? '#ef4444' : key === 'متوسط المدى' ? '#f59e0b' : '#10b981',
  })).filter((t) => t.value > 0);

  // Trend icons
  const trendIcon = (t) => {
    if (t === 'متزايد') return '📈';
    if (t === 'متناقص') return '📉';
    return '📊';
  };

  const levelColors = {
    منخفض: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', border: 'border-emerald-500' },
    متوسط: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', border: 'border-amber-500' },
    عالي: { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500', border: 'border-orange-500' },
    حرج: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', border: 'border-red-500' },
  };

  const strategyLabels = {
    تجنب: { ar: 'تجنب', desc: 'إزالة المصدر بالكامل', color: 'bg-red-100 text-red-700' },
    تخفيف: { ar: 'تخفيف', desc: 'تقليل الاحتمالية أو الأثر', color: 'bg-amber-100 text-amber-700' },
    نقل: { ar: 'نقل', desc: 'تحويل المخاطرة لطرف ثالث', color: 'bg-blue-100 text-blue-700' },
    قبول: { ar: 'قبول', desc: 'استيعاب الأثر ضمن الميزانية', color: 'bg-emerald-100 text-emerald-700' },
  };

  const getRiskLevel = (score) => {
    if (score >= 15) return 'حرج';
    if (score >= 10) return 'عالي';
    if (score >= 6) return 'متوسط';
    return 'منخفض';
  };

  const getHeatColor = (p, i) => {
    const score = p * i;
    if (score >= 15) return 'bg-red-600 text-white';
    if (score >= 10) return 'bg-orange-500 text-white';
    if (score >= 6) return 'bg-amber-400';
    if (score >= 3) return 'bg-lime-400';
    return 'bg-emerald-400';
  };

  const totalRisk = risks.reduce((s, r) => s + r.risk_score, 0);
  const maxRisk = risks.length * 25;
  const riskHealth = totalRisk / maxRisk;

  // Gauge angle
  const gaugeAngle = -120 + (riskHealth * 240);
  const gaugeColor = riskHealth > 0.5 ? '#ef4444' : riskHealth > 0.3 ? '#f59e0b' : '#10b981';

  // Category pie
  const categoryPieData = risks.reduce((acc, r) => {
    const existing = acc.find((a) => a.name === r.category);
    if (existing) existing.value += r.risk_score;
    else acc.push({ name: r.category, value: r.risk_score });
    return acc;
  }, []);
  const pieColors = ['#1a5632', '#ef4444', '#f59e0b', '#059669', '#1B2A3D', '#C9A84C'];

  return (
    <div className="space-y-6 text-sm">
      {/* ===== 1. لوحة المعلومات التنفيذية ===== */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800">لوحة معلومات المخاطر</h3>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500">آخر تحديث: 2026</span>
        </div>
        <p className="mb-4 leading-7 text-slate-700">{data.analysis_text}</p>
        <div className="grid gap-3 md:grid-cols-6">
          <div className="rounded-lg border border-slate-100 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-black text-slate-800">{risks.length}</div>
            <div className="text-xs text-slate-500">إجمالي المخاطر</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-black text-red-600">{critical.length}</div>
            <div className="text-xs text-slate-500">حرجة</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-black text-orange-600">{high.length}</div>
            <div className="text-xs text-slate-500">عالية</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-black text-amber-600">{avg.length}</div>
            <div className="text-xs text-slate-500">متوسطة</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-black text-emerald-600">{low.length}</div>
            <div className="text-xs text-slate-500">منخفضة</div>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-3 text-center shadow-sm">
            <div className="text-2xl font-black" style={{ color: gaugeColor }}>{formatSAR(totalFinancialImpact)}</div>
            <div className="text-xs text-slate-500">التأثير المالي</div>
          </div>
        </div>
      </div>

      {/* ===== 2. مقياس المخاطر العام + Radar ===== */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Gauge */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="mb-3 text-base font-bold text-slate-800">مقياس المخاطر العام</h4>
          <div className="flex flex-col items-center">
            <svg width="200" height="140" viewBox="0 0 200 140">
              <defs>
                <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
              </defs>
              <path d="M 20 120 A 80 80 0 0 1 180 120" fill="none" stroke="#e2e8f0" strokeWidth="20" strokeLinecap="round" />
              <path
                d="M 20 120 A 80 80 0 0 1 180 120"
                fill="none" stroke="url(#gaugeGrad)" strokeWidth="20" strokeLinecap="round"
                strokeDasharray={`${(riskHealth * 251.2)} 251.2`} strokeDashoffset="0"
                style={{ transition: 'stroke-dasharray 1s ease' }}
              />
              <line
                x1="100" y1="120"
                x2={100 + 70 * Math.cos((gaugeAngle - 90) * Math.PI / 180)}
                y2={120 + 70 * Math.sin((gaugeAngle - 90) * Math.PI / 180)}
                stroke={gaugeColor} strokeWidth="3" strokeLinecap="round"
                style={{ transition: 'all 1s ease' }}
              />
              <circle cx="100" cy="120" r="6" fill={gaugeColor} />
              <text x="100" y="108" textAnchor="middle" fontSize="24" fontWeight="bold" fill={gaugeColor}>
                {Math.round(riskHealth * 100)}%
              </text>
              <text x="100" y="135" textAnchor="middle" fontSize="10" fill="#94a3b8">مستوى التعرض للمخاطر</text>
            </svg>
            <div className="mt-2 flex w-full justify-between px-4 text-xs text-slate-400">
              <span>🟢 آمن</span><span>🟡 معتدل</span><span>🔴 حرج</span>
            </div>
            <div className="mt-3 w-full rounded-lg bg-slate-50 p-3 text-center">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                riskHealth > 0.5 ? 'bg-red-100 text-red-700' :
                riskHealth > 0.3 ? 'bg-amber-100 text-amber-700' :
                'bg-emerald-100 text-emerald-700'
              }`}>
                {riskHealth > 0.5 ? 'توصية بتنفيذ ضوابط فورية' :
                 riskHealth > 0.3 ? 'مراقبة مستمرة مطلوبة' :
                 'مستوى متوافق مع معايير الأداء'}
              </span>
            </div>
            {/* تفصيل النقاط */}
            <div className="mt-3 flex w-full justify-between gap-2 text-center text-sm">
              {[
                { label: 'الأعلى', value: Math.max(...risks.map(r => r.risk_score)) },
                { label: 'الأدنى', value: Math.min(...risks.map(r => r.risk_score)) },
                { label: 'المتوسط', value: Math.round(totalRisk / risks.length) },
              ].map((item) => (
                <div key={item.label} className="flex-1 rounded-md bg-slate-50 p-1.5">
                  <div className="font-bold text-slate-700">{item.value}</div>
                  <div className="text-slate-400">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Radar + Pie */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="mb-2 text-base font-bold text-slate-800">توزيع المخاطر حسب الفئة</h4>
          {radarData.length > 0 && (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 25]} tick={{ fontSize: 8, fill: '#94a3b8' }} />
                  <Radar name="متوسط الدرجة" dataKey="avgScore" stroke="#1a5632" fill="#1a5632" fillOpacity={0.3} strokeWidth={2} />
                  <Tooltip formatter={(v) => [`${Math.round(v)}/25`, 'متوسط الدرجة']} />
                </RadarChart>
              </ResponsiveContainer>
              <div className="mt-1 grid grid-cols-3 gap-2 text-center">
                {radarData.map((d) => (
                  <div key={d.category} className="rounded-md bg-slate-50 p-1.5">
                    <div className="text-xs font-bold text-slate-700">{d.category}</div>
                    <div className="text-sm text-slate-400">{d.count} خطر · {Math.round(d.avgScore)}/25</div>
                    <div className="text-xs font-bold text-slate-500">{formatSAR(d.totalImpact)}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ===== 3. التأثير المالي + التوزيع الزمني ===== */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Financial Impact */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="mb-2 text-base font-bold text-slate-800">التأثير المالي المقدر</h4>
          <p className="mb-3 text-sm text-slate-400">بالريال السعودي — التكلفة المتوقعة لكل خطر</p>
          <div className="space-y-2.5">
            {risks.sort((a, b) => (b.financialImpact || 0) - (a.financialImpact || 0)).map((risk, idx) => {
              const maxImpact = Math.max(...risks.map((r) => r.financialImpact || 1));
              const pct = ((risk.financialImpact || 0) / maxImpact) * 100;
              const level = risk.level || getRiskLevel(risk.risk_score);
              const barColor = level === 'حرج' ? '#ef4444' : level === 'عالي' ? '#f97316' : level === 'متوسط' ? '#f59e0b' : '#10b981';
              return (
                <div key={idx} className="group">
                  <div className="mb-0.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: barColor }} />
                      <span className="font-bold text-slate-600">{risk.category}</span>
                    </div>
                    <span className="font-black" style={{ color: barColor }}>{formatSAR(risk.financialImpact || 0)}</span>
                  </div>
                  <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full transition-all duration-500 group-hover:opacity-80"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                  {risk.mitigationCost > 0 && (
                    <div className="mt-0.5 flex justify-between text-xs text-slate-400">
                      <span>تكلفة التخفيف: {formatSAR(risk.mitigationCost)}</span>
                      <span>نسبة التخفيف: {Math.round((1 - risk.mitigationCost / (risk.financialImpact || 1)) * 100)}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 p-2.5">
            <span className="text-xs font-bold text-slate-600">إجمالي التأثير المالي</span>
            <span className="text-base font-black text-slate-800">{formatSAR(totalFinancialImpact)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between rounded-lg bg-emerald-50 p-2">
            <span className="text-xs font-bold text-emerald-600">إجمالي تكلفة التخفيف</span>
            <span className="text-sm font-black text-emerald-700">{formatSAR(totalMitigationCost)}</span>
          </div>
        </div>

        {/* Timeframe + Trends */}
        <div className="space-y-4">
          {timeframeData.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="mb-3 text-base font-bold text-slate-800">التوزيع الزمني للمخاطر</h4>
              <div className="flex items-end justify-center gap-4">
                {timeframeData.map((t, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-sm font-bold text-slate-600">
                      <span>{t.value}</span>
                      <span className="font-normal text-slate-400">خطر</span>
                    </div>
                    <div className="mt-1 w-16 rounded-t-lg transition-all" style={{ height: `${Math.max(20, (t.value / Math.max(1, ...timeframeData.map((x) => x.value))) * 80)}px`, backgroundColor: t.color }} />
                    <div className="mt-1 text-sm text-slate-500">{t.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="mb-3 text-base font-bold text-slate-800">اتجاهات المخاطر</h4>
            <div className="space-y-2">
              {risks.sort((a, b) => b.risk_score - a.risk_score).map((risk, idx) => {
                const level = risk.level || getRiskLevel(risk.risk_score);
                const lc = levelColors[level] || levelColors.متوسط;
                return (
                  <div key={idx} className="flex items-center justify-between rounded-lg border border-slate-100 p-2 transition-colors hover:bg-slate-50">
                    <div className="flex items-center gap-2">
                      <span className={`inline-block h-2 w-2 rounded-full ${lc.dot}`} />
                      <span className="text-sm font-bold text-slate-700">{risk.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">{risk.timeframe || '—'}</span>
                      <span className="text-sm">{trendIcon(risk.trend)}</span>
                      <span className={`inline-block rounded-full px-1.5 py-0.5 text-sm font-bold ${lc.bg} ${lc.text}`}>
                        {level}
                      </span>
                      <span className="text-xs font-black text-slate-800">{risk.risk_score}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ===== 4. خريطة الحرارة (Heat Map) مطورة ===== */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h4 className="mb-4 text-base font-bold text-slate-800">
          خريطة الحرارة &#x2014; الاحتمالية مقابل التأثير
          <span className="mr-2 text-xs font-normal text-slate-400">(كثافة المخاطر)</span>
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="p-1 text-slate-500">الاحتمالية \ التأثير</th>
                {[1, 2, 3, 4, 5].map((i) => (
                  <th key={i} className="p-2 font-medium text-slate-600">{i} - {['نادر', 'ضعيف', 'متوسط', 'كبير', 'كارثي'][i - 1]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[5, 4, 3, 2, 1].map((p) => (
                <tr key={p}>
                  <td className="p-1 text-slate-500">{p} - {['شبه مؤكد', 'مرتفع', 'محتمل', 'ضعيف', 'نادر'][5 - p]}</td>
                  {[1, 2, 3, 4, 5].map((i) => {
                    const cellRisks = risks.filter((r) => r.probability === p && r.impact === i);
                    const density = cellRisks.length;
                    return (
                      <td
                        key={i}
                        className={`relative rounded-md p-2 text-sm font-medium transition-all ${getHeatColor(p, i)} ${density > 0 ? 'ring-2 ring-slate-400 ring-offset-1' : ''}`}
                      >
                        {density > 0 ? (
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="text-xs font-bold opacity-90">{density} خطر</span>
                            {cellRisks.map((r, idx) => (
                              <span key={idx} className="truncate whitespace-nowrap text-xs font-bold opacity-80">{r.category}</span>
                            ))}
                          </div>
                        ) : (
                          <span className="opacity-30">{p * i}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-emerald-400" /> منخفض (1-3)</span>
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-lime-400" /> ضعيف (4-5)</span>
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-amber-400" /> متوسط (6-9)</span>
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-orange-500" /> عالي (10-14)</span>
          <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-red-600" /> حرج (15-25)</span>
        </div>
      </div>

      {/* ===== 5. سجل المخاطر التفصيلي المطور ===== */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-100">
        <h4 className="mb-5 text-base font-bold text-slate-800 flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
          سجل المخاطر التفصيلي
          <span className="mr-auto text-xs font-normal text-slate-400">{risks.length} خطر</span>
        </h4>
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full min-w-[950px] border-collapse text-sm">
            <thead>
              <tr className="bg-gradient-to-br from-[#1a5632] to-[#154728] text-white">
                <th className="p-3 text-right font-bold text-xs uppercase tracking-wider opacity-80">الفئة</th>
                <th className="p-3 text-right font-bold text-xs uppercase tracking-wider opacity-80">وصف المخاطرة</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">احتمال</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">تأثير</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">الدرجة</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">المستوى</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">الاستراتيجية</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">المسؤول</th>
                <th className="p-3 text-center font-bold text-xs uppercase tracking-wider opacity-80">التأثير المالي</th>
                <th className="p-3 text-right font-bold text-xs uppercase tracking-wider opacity-80">مؤشرات الإنذار</th>
              </tr>
            </thead>
            <tbody>
              {risks.sort((a, b) => b.risk_score - a.risk_score).map((risk, idx) => {
                const level = risk.level || getRiskLevel(risk.risk_score);
                const lc = levelColors[level] || levelColors.متوسط;
                const strat = strategyLabels[risk.strategy] || { ar: risk.strategy, color: 'bg-slate-100 text-slate-700' };
                return (
                  <tr key={idx} className={`border-b border-slate-100 transition-all duration-150 hover:bg-blue-50/40 ${idx % 2 === 1 ? 'bg-slate-50/40' : ''}`}>
                    <td className="p-3 font-bold text-slate-700">{risk.category}</td>
                    <td className="p-3 text-slate-600 max-w-[200px]">
                      <div className="truncate leading-6" title={risk.description}>{risk.description}</div>
                    </td>
                    <td className="p-3 text-center font-bold">{risk.probability}/5</td>
                    <td className="p-3 text-center font-bold">{risk.impact}/5</td>
                    <td className="p-3 text-center">
                      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-black text-white ${risk.risk_score >= 15 ? 'bg-red-500' : risk.risk_score >= 10 ? 'bg-orange-500' : risk.risk_score >= 6 ? 'bg-amber-500' : 'bg-emerald-500'}`}>
                        {risk.risk_score}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${lc.bg} ${lc.text}`}>
                        {level} {trendIcon(risk.trend)}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`inline-block rounded-md px-2 py-1 text-xs font-bold ${strat.color}`}>
                        {strat.ar}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-sm font-bold text-slate-700">{risk.owner || '—'}</span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`text-sm font-bold ${risk.financialImpact > 500000 ? 'text-red-600' : 'text-amber-600'}`}>
                        {risk.financialImpact ? formatSAR(risk.financialImpact) : '—'}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-slate-500 max-w-[150px]">
                      {risk.key_indicators?.length > 0
                        ? risk.key_indicators.slice(0, 2).map((k, i) => <div key={i} className="truncate leading-5"><span className="text-slate-300">•</span> {k}</div>)
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== 6. بطاقات خطة الاستجابة المطورة ===== */}
      <div className="flex items-center justify-between">
        <h4 className="text-base font-bold text-slate-800">خطة الاستجابة والعلاج لكل مخاطرة</h4>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500">
          تكلفة التخفيف الإجمالية: {formatSAR(totalMitigationCost)}
        </span>
      </div>
      <div className="grid gap-4">
        {risks.sort((a, b) => b.risk_score - a.risk_score).map((risk, idx) => {
          const level = risk.level || getRiskLevel(risk.risk_score);
          const lc = levelColors[level] || levelColors.متوسط;
          const strat = strategyLabels[risk.strategy] || { ar: risk.strategy, desc: '', color: 'bg-slate-100 text-slate-700' };
          const steps = Array.isArray(risk.implementation_steps)
            ? risk.implementation_steps
            : typeof risk.implementation_steps === 'string'
              ? risk.implementation_steps.split(/[.،\n]+/).filter(Boolean)
              : [];

          // Probability/impact labels
          const probLabels = ['نادر جداً', 'ضعيفة', 'محتملة', 'مرتفعة', 'شبه مؤكدة'];
          const impactLabels = ['طفيف', 'ضعيف', 'متوسط', 'كبير', 'كارثي'];

          return (
            <div
              key={idx}
              className={`rounded-xl border-r-4 p-5 shadow-sm transition-all hover:shadow-md ${
                level === 'حرج' ? 'border-r-red-500 bg-gradient-to-r from-red-50/40 to-white' :
                level === 'عالي' ? 'border-r-orange-500 bg-gradient-to-r from-orange-50/40 to-white' :
                level === 'متوسط' ? 'border-r-amber-500 bg-gradient-to-r from-amber-50/40 to-white' :
                'border-r-emerald-500 bg-gradient-to-r from-emerald-50/40 to-white'
              }`}
            >
              {/* رأس البطاقة المطور */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-block h-3 w-3 rounded-full ${lc.dot}`} />
                  <span className="text-xs font-bold text-slate-500">{risk.category}</span>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-sm font-bold ${lc.bg} ${lc.text}`}>
                    {level}
                  </span>
                  <span className="text-lg font-black text-slate-800">{risk.risk_score}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{trendIcon(risk.trend)} {risk.trend}</span>
                </div>
                <div className="flex items-center gap-2">
                  {risk.financialImpact > 0 && (
                    <span className="rounded-lg bg-red-50 px-2 py-1 text-sm font-bold text-red-700">
                      💰 {formatSAR(risk.financialImpact)}
                    </span>
                  )}
                  {risk.timeframe && (
                    <span className="rounded-lg bg-blue-50 px-2 py-1 text-sm font-bold text-blue-700">
                      🕐 {risk.timeframe}
                    </span>
                  )}
                  <span className={`inline-block rounded px-1.5 py-0.5 text-sm font-bold ${strat.color}`}>
                    {strat.ar}
                  </span>
                  <span className="text-sm font-bold text-slate-500">👤 {risk.owner || 'غير محدد'}</span>
                </div>
              </div>

              {/* وصف المخاطرة المطور */}
              <p className="mb-3 text-sm font-medium leading-6 text-slate-800">{risk.description}</p>
              {risk.impactDescription && (
                <div className="mb-3 rounded-lg border border-red-100 bg-red-50/50 p-2.5">
                  <div className="flex items-start gap-2">
                    <span className="text-sm">⚡</span>
                    <div>
                      <span className="text-sm font-bold text-red-600">التأثير المحتمل: </span>
                      <span className="text-sm text-red-700">{risk.impactDescription}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* أشرطة الاحتمالية والتأثير */}
              <div className="mb-3 grid grid-cols-3 gap-3">
                <div>
                  <div className="mb-1 flex items-center justify-between text-sm text-slate-500">
                    <span>الاحتمالية</span>
                    <span className="font-bold text-amber-700">{risk.probability}/5</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${(risk.probability / 5) * 100}%` }} />
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">{probLabels[(risk.probability || 1) - 1]}</div>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-sm text-slate-500">
                    <span>التأثير</span>
                    <span className="font-bold text-red-700">{risk.impact}/5</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-red-500 transition-all" style={{ width: `${(risk.impact / 5) * 100}%` }} />
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">{impactLabels[(risk.impact || 1) - 1]}</div>
                </div>
                {risk.mitigationCost > 0 && (
                  <div>
                    <div className="mb-1 flex items-center justify-between text-sm text-slate-500">
                      <span>تكلفة التخفيف</span>
                      <span className="font-bold text-emerald-700">{risk.mitigationCost ? formatSAR(risk.mitigationCost) : '—'}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${risk.financialImpact ? Math.min((risk.mitigationCost / risk.financialImpact) * 100, 100) : 0}%` }} />
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      {risk.financialImpact ? `${Math.round((1 - risk.mitigationCost / risk.financialImpact) * 100)}% توفير` : '—'}
                    </div>
                  </div>
                )}
              </div>

              {/* خطوات التنفيذ */}
              {steps.length > 0 && (
                <div className="mb-3">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="text-xs">📋</span>
                    <span className="text-sm font-bold text-slate-500">خطوات التنفيذ:</span>
                  </div>
                  <ol className="space-y-1">
                    {steps.slice(0, 4).map((step, si) => (
                      <li key={si} className="flex items-start gap-2 text-sm leading-5 text-slate-600">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                          {si + 1}
                        </span>
                        <span>{step.replace(/^[\s\d.،]+/, '').trim()}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* مؤشرات الإنذار المبكر */}
              {risk.key_indicators?.length > 0 && (
                <div>
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="text-xs">🚨</span>
                    <span className="text-sm font-bold text-slate-500">مؤشرات الإنذار المبكر:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {risk.key_indicators.map((ind, si) => (
                      <span key={si} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm font-medium text-slate-600 shadow-sm">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-300" />
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default FeasibilityPage;
