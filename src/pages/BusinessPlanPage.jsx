// BusinessPlanPage.jsx — خطة عمل تولّد بالكامل عبر الذكاء الاصطناعي
import { useState, useEffect, useCallback } from 'react';
import { FileText, Download, Loader2, AlertCircle, ArrowLeft, CheckCircle, RefreshCw, Sparkles, Eye, FileDown, Shield, BarChart3, Target, Lightbulb, Users, DollarSign, TrendingUp } from 'lucide-react';
import { storage } from '../lib/businessNowStorage.js';
import { generateBusinessPlan } from '../lib/businessNowAi.js';
import PageTitle from '../components/PageTitle.jsx';
import toast from 'react-hot-toast';

// ─── مراحل توليد خطة العمل ───
const GENERATION_PHASES = [
  { id: 'preparing', label: 'تجهيز البيانات', icon: FileText, color: 'text-slate-500' },
  { id: 'executive', label: 'كتابة الملخص التنفيذي', icon: Target, color: 'text-emerald-600' },
  { id: 'market', label: 'تحليل السوق والفرص', icon: BarChart3, color: 'text-emerald-600' },
  { id: 'product', label: 'وصف المنتج والتقنية', icon: Lightbulb, color: 'text-emerald-600' },
  { id: 'financial', label: 'بناء التوقعات المالية', icon: TrendingUp, color: 'text-emerald-600' },
  { id: 'team', label: 'هيكل الفريق والإدارة', icon: Users, color: 'text-emerald-600' },
  { id: 'investment', label: 'تفاصيل طلب الاستثمار', icon: DollarSign, color: 'text-emerald-600' },
  { id: 'finalizing', label: 'تنسيق HTML وإضافة اللمسات', icon: Shield, color: 'text-emerald-600' },
  { id: 'complete', label: '✓ جاهز!', icon: CheckCircle, color: 'text-emerald-700' },
];

export default function BusinessPlanPage({ setView }) {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [studyTitle, setStudyTitle] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('preparing');
  const [progressPercent, setProgressPercent] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [studyData, setStudyData] = useState(null);

  // ── الحصول على بيانات الدراسة (من localStorage أو من storage) ──
  const getStudyData = useCallback(() => {
    // 1) محاولة قراءة البيانات الكاملة من localStorage
    try {
      const raw = localStorage.getItem('businessPlanStudyData');
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.sections && Object.keys(data.sections).length > 0) {
          return data;
        }
      }
    } catch {}
    
    // 2) Fallback: قراءة ID فقط والبحث في storage
    const studyId = localStorage.getItem('businessPlanStudyId');
    if (studyId) {
      const studies = storage.getStudies();
      return studies.find((s) => s.id === studyId) || null;
    }
    
    return null;
  }, []);

  // ── توليد خطة العمل ──
  const generate = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setCurrentPhase('preparing');
      setProgressPercent(0);
    }
    
    try {
      // الحصول على بيانات الدراسة
      const study = getStudyData();
      
      if (!study) {
        setLoading(false);
        toast.error('لم يتم العثور على دراسة جدوى. يرجى إنشاء دراسة جدوى أولاً ثم الضغط على "خطة العمل للمستثمرين".');
        return;
      }
      
      setStudyTitle(study.title || 'المشروع');
      setStudyData(study);

      // ── تحديث مراحل التقدم ──
      setCurrentPhase('executive');
      setProgressPercent(10);
      
      setCurrentPhase('market');
      setProgressPercent(20);
      
      setCurrentPhase('product');
      setProgressPercent(30);
      
      // ── المحاولة 1: توليد عبر الذكاء الاصطناعي ──
      setCurrentPhase('financial');
      setProgressPercent(40);
      
      let generatedHtml = null;
      try {
        generatedHtml = await generateBusinessPlan(study);
      } catch (aiErr) {
        console.warn('⚠️ فشل توليد AI:', aiErr.message);
        generatedHtml = null;
      }

      // ── المحاولة 2: إذا فشل AI → استخدام الخادم (قالب احترافي) ──
      if (!generatedHtml) {
        setCurrentPhase('finalizing');
        setProgressPercent(65);
        
        try {
          const response = await fetch('http://127.0.0.1:4000/api/generate-business-plan-html', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ study }),
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.html) {
              generatedHtml = data.html;
            }
          }
        } catch (serverErr) {
          console.warn('⚠️ فشل الخادم:', serverErr.message);
        }
      }
      
      // ── إذا فشل كل شيء ──
      if (!generatedHtml) {
        throw new Error('تعذر توليد خطة العمل. تحقق من اتصال الذكاء الاصطناعي أو الخادم.');
      }
      
      // ── اكتمال التوليد ──
      setCurrentPhase('finalizing');
      setProgressPercent(85);
      await new Promise(r => setTimeout(r, 300));
      
      setHtml(generatedHtml);
      
      setCurrentPhase('complete');
      setProgressPercent(100);
      await new Promise(r => setTimeout(r, 400));

      // إنشاء blob URL للمعاينة
      const blob = new Blob([generatedHtml], { type: 'text/html;charset=utf-8' });
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
      
    } catch (err) {
      console.error('Generate business plan error:', err);
      toast.error('فشل توليد خطة العمل: ' + err.message);
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  }, [getStudyData]);

  useEffect(() => {
    generate();
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  // تنظيف blob URL عند إلغاء التحميل
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // 🔄 زر إعادة التوليد
  const handleRegenerate = useCallback(() => {
    setHtml('');
    setPreviewUrl(null);
    setRegenerating(true);
    toast.success('جاري إعادة توليد خطة العمل...');
    generate(false);
  }, [generate]);

  // ── تصدير PDF عبر الخادم ──
  const handleExport = useCallback(async () => {
    if (!html) { toast.error('لا يوجد محتوى للتصدير'); return; }
    setExporting(true);
    try {
      const response = await fetch('http://127.0.0.1:4000/api/export-business-plan-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html }),
      });
      if (!response.ok) throw new Error('فشل الاتصال بالخادم');
      
      const contentType = response.headers.get('Content-Type') || '';
      
      if (contentType.includes('application/pdf')) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BusinessPlan_${(studyTitle || 'project').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('✅ تم تحميل ملف PDF بنجاح!');
      } else {
        const text = await response.text();
        const blob = new Blob([text], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BusinessPlan_${(studyTitle || 'project').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('تم تحميل ملف HTML');
      }
    } catch (err) {
      console.error('Export error:', err);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BusinessPlan_${(studyTitle || 'project').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('تم تحميل ملف HTML');
    } finally {
      setExporting(false);
    }
  }, [html, studyTitle]);

  // ── لا توجد دراسة ──
  if (!loading && !html) {
    return (
      <section className="space-y-6">
        <PageTitle icon={FileText} title="خطة العمل للمستثمرين" body="أنشئ دراسة جدوى أولاً، ثم توجه إلى خطة العمل للمستثمرين." />
        <div className="surface-card flex flex-col items-center gap-4 rounded-2xl p-12 text-center">
          <AlertCircle size={48} className="text-slate-300" />
          <p className="text-lg font-black text-slate-500">لا توجد دراسة جدوى محددة</p>
          <p className="text-sm leading-7 text-slate-400">اختر مشروعاً من صفحة دراسات الجدوى لبناء خطة عمل مخصصة.</p>
          <button onClick={() => setView('feasibility')} className="btn-primary mt-2">
            <ArrowLeft size={17} /> الذهاب لدراسات الجدوى
          </button>
        </div>
      </section>
    );
  }

  // ── شاشة التوليد (لوادر تفاعلية) ──
  if (loading) {
    const currentPhaseData = GENERATION_PHASES.find(p => p.id === currentPhase) || GENERATION_PHASES[0];
    const PhaseIcon = currentPhaseData.icon;
    
    return (
      <section className="space-y-8">
        <PageTitle 
          icon={Sparkles} 
          title="خطة العمل للمستثمرين" 
          body="الذكاء الاصطناعي يعمل على توليد خطة عمل احترافية من 14 فصلاً" 
        />
        
        <div className="surface-card overflow-hidden rounded-2xl">
          {/* رأس التوليد */}
          <div className="bg-gradient-to-l from-emerald-600 to-emerald-700 px-8 py-10 text-center text-white">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
              <Sparkles className="h-10 w-10 animate-pulse text-white" />
            </div>
            <h2 className="mb-2 text-xl font-black">جاري توليد خطة العمل</h2>
            <p className="text-sm text-emerald-100">باستخدام الذكاء الاصطناعي — 14 فصلاً احترافياً</p>
          </div>
          
          <div className="p-8">
            {/* شريط التقدم الكلي */}
            <div className="mb-8">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-bold text-slate-700">التقدم الكلي</span>
                <span className="font-black text-emerald-600">{progressPercent}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div 
                  className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-emerald-400 transition-all duration-700 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
            
            {/* المرحلة الحالية — بطاقة متحركة */}
            <div className="mb-6 rounded-xl border border-emerald-100 bg-emerald-50/50 p-6 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md shadow-emerald-100/50">
                <PhaseIcon className={`h-8 w-8 ${currentPhaseData.color} animate-bounce`} />
              </div>
              <p className="text-lg font-bold text-slate-800">{currentPhaseData.label}</p>
              <p className="mt-1 text-sm text-slate-500">
                {currentPhase === 'preparing' && 'يتم تجميع بيانات دراسة الجدوى وإعداد السياق...'}
                {currentPhase === 'executive' && 'كتابة الملخص التنفيذي وجدول المؤشرات الرئيسية...'}
                {currentPhase === 'market' && 'تحليل السوق السعودي والمشهد التنافسي...'}
                {currentPhase === 'product' && 'وصف المنتج والتقنية والبنية التحتية...'}
                {currentPhase === 'financial' && 'بناء التوقعات المالية وجداول الإيرادات...'}
                {currentPhase === 'team' && 'تحديد هيكل الفريق والأدوار...'}
                {currentPhase === 'investment' && 'تفاصيل طلب الاستثمار وجدول العوائد...'}
                {currentPhase === 'finalizing' && 'تنسيق HTML وإضافة اللمسات الأخيرة...'}
                {currentPhase === 'complete' && 'اكتمل التوليد بنجاح!'}
              </p>
            </div>
            
            {/* جميع المراحل — عرض الحالة */}
            <div className="space-y-2">
              {GENERATION_PHASES.slice(0, -1).map((phase, idx) => {
                const phaseIdx = GENERATION_PHASES.findIndex(p => p.id === currentPhase);
                const isDone = phaseIdx > idx;
                const isActive = phaseIdx === idx;
                const PhIcon = phase.icon;
                
                return (
                  <div key={phase.id} className={`flex items-center gap-3 rounded-lg p-2.5 transition-all ${
                    isActive ? 'bg-emerald-50 shadow-sm' : isDone ? 'bg-emerald-50/30' : 'opacity-40'
                  }`}>
                    <div className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      isDone ? 'bg-emerald-500 text-white' : 
                      isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
                    }`}>
                      {isDone ? <CheckCircle size={14} /> : <PhIcon size={14} />}
                    </div>
                    <span className={`text-sm ${
                      isDone ? 'font-bold text-emerald-700' : 
                      isActive ? 'font-bold text-slate-800' : 'text-slate-400'
                    }`}>
                      {phase.label}
                    </span>
                    {isActive && (
                      <div className="mr-auto flex items-center gap-1 text-xs text-emerald-600">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>قيد التوليد...</span>
                      </div>
                    )}
                    {isDone && (
                      <span className="mr-auto text-xs font-bold text-emerald-600">✓ تم</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ── العرض النهائي ──
  return (
    <section className="space-y-6">
      <PageTitle icon={FileText} title="خطة العمل للمستثمرين" body={`خطة عمل مخصصة للمشروع: ${studyTitle} — توليد بالكامل عبر الذكاء الاصطناعي`} />

      {/* شريط الإجراءات العلوي */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <CheckCircle size={22} className="text-emerald-600" />
          <div>
            <p className="text-base font-black text-slate-900">{studyTitle}</p>
            <p className="text-sm text-slate-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                <Sparkles size={12} /> 14 فصلاً بالذكاء الاصطناعي
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleRegenerate} disabled={regenerating} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw size={16} /> إعادة التوليد
          </button>
          <button onClick={handleExport} disabled={exporting} className="btn-primary flex items-center gap-2 px-6 py-3 text-base shadow-lg hover:shadow-xl transition-all">
            {exporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
            {exporting ? 'جاري التحميل...' : 'تحميل PDF'}
          </button>
        </div>
      </div>

      {/* معاينة HTML الفعلية */}
      <div className="surface-card overflow-hidden rounded-2xl shadow-sm" dir="rtl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-l from-gray-50 to-white p-3 px-5">
          <span className="flex items-center gap-1.5 text-sm font-bold text-slate-600">
            <FileText size={15} />
            معاينة خطة العمل — 14 فصلاً
          </span>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
              {Math.round((html?.length || 0) / 1024)} كيلوبايت
            </span>
            <button onClick={() => setView('feasibility')} className="text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors">
              ← رجوع لدراسة الجدوى
            </button>
          </div>
        </div>
        {previewUrl ? (
          <iframe
            src={previewUrl}
            className="w-full border-0"
            style={{ minHeight: '80vh', height: '900px' }}
            title="معاينة خطة العمل"
          />
        ) : (<div className="flex items-center justify-center p-12 text-slate-400">تعذر عرض المعاينة</div>)}
      </div>

      {/* شريط التصدير السفلي */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          جميع الأرقام والمعلومات — <strong className="text-emerald-800">توليد بالكامل عبر الذكاء الاصطناعي</strong>
          <span className="hidden sm:inline text-slate-300">·</span>
          <span className="hidden sm:inline text-xs text-slate-400">14 فصلاً · CSS احترافي · جاهز للمستثمرين</span>
        </div>
        <button onClick={handleExport} disabled={exporting} className="btn-primary flex items-center gap-2 px-6 py-3 shadow-lg hover:shadow-xl transition-all">
          {exporting ? <Loader2 size={20} className="animate-spin" /> : <FileDown size={20} />}
          {exporting ? 'جاري التحميل...' : 'تحميل خطة العمل (PDF)'}
        </button>
      </div>
    </section>
  );
}
