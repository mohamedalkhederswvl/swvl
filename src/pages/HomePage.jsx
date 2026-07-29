// HomePage.jsx — تصميم فاخر، ألوان منسقة، بطاقات بدون تداخل
import { useMemo, useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { storage } from '../lib/businessNowStorage.js';
import { Lightbulb, FileText, MessageCircle, ArrowLeft } from 'lucide-react';

/* ─── عداد متحرك ─── */
function CountUp({ to, suffix = '' }) {
  const [v, setV] = useState(0);
  const r = useRef(null);
  const seen = useInView(r, { once: true });
  const n = typeof to === 'number' ? to : parseFloat(String(to).replace(/[^\d.]/g, '')) || 0;
  useEffect(() => {
    if (!seen) return;
    let cur = 0, id;
    const step = Math.max(1, Math.floor(n / 40));
    id = setInterval(() => { cur += step; if (cur >= n) { setV(n); clearInterval(id); } else setV(cur); }, 20);
    return () => clearInterval(id);
  }, [seen, n]);
  return <span ref={r}>{seen ? v.toLocaleString('ar-SA') : '0'}{suffix}</span>;
}

export default function HomePage({ setView, studies = [] }) {
  const stats = useMemo(() => {
    const sc = studies.reduce((s, st) => s + Object.keys(st.sections || {}).length, 0);
    const ar = (typeof storage.getArchivedIdeas === 'function' ? storage.getArchivedIdeas() : []).length;
    return { ideas: 1200 + ar, studies: studies.length, users: 8500, rate: 92 };
  }, [studies]);

  const sectors = ['التقنية','التجارة الإلكترونية','الصحة','التعليم','العقارات','الضيافة','الاستدامة','المالية'];

  return (
    <div className="flex flex-col">

      {/* ════════════════════════════════════════ */}
      {/*  HERO — بدون تشويش، مساحة كافية          */}
      {/* ════════════════════════════════════════ */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-gradient-to-br from-[#0d0d14] via-[#14141e] to-[#0d0d14] px-6">
        {/* زخارف خلفية */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/3 top-1/4 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-[#d4a24c]/6 to-transparent blur-[150px]" />
          <div className="absolute right-1/4 bottom-1/3 h-[400px] w-[400px] rounded-full bg-gradient-to-br from-[#e8d1a0]/4 to-transparent blur-[120px]" />
          <div className="absolute inset-0 opacity-[0.012]" style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {/* شعار */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 flex items-center gap-3"
          >
            <span className="h-[1px] w-12 bg-[#d4a24c]/50" />
            <span className="font-['Tajawal'] text-xs font-bold tracking-[0.3em] text-[#d4a24c] uppercase">
              بزنس ناو
            </span>
          </motion.div>

          {/* العنوان */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-['Cairo'] text-6xl font-black leading-[1.08] text-white md:text-8xl lg:text-9xl"
          >
            أفكار
            <br />
            <span className="bg-gradient-to-r from-[#d4a24c] via-[#e8d1a0] to-[#d4a24c] bg-clip-text text-transparent">
              تصنع المستقبل
            </span>
          </motion.h1>

          {/* الوصف */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-xl font-['Tajawal'] text-lg leading-9 text-white/40 md:text-xl"
          >
            منصة رواد الأعمال الأولى في السعودية. أدوات ذكية، دراسات جدوى احترافية،
            واستشارات فورية — صممناها لتناسب طموحك.
          </motion.p>

          {/* أزرار — مسافة كافية قبل البطاقات */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <button
              onClick={() => setView('ideas')}
              className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#c3943c] px-7 py-3.5 font-['Cairo'] text-sm font-black text-[#0d0d14] shadow-xl shadow-[#d4a24c]/20 transition-all duration-300 hover:shadow-2xl hover:shadow-[#d4a24c]/30 hover:brightness-110 active:scale-[0.97]"
            >
              ابدأ رحلتك
              <ArrowLeft size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => setView('feasibility')}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 font-['Tajawal'] text-sm font-bold text-white/60 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:text-white hover:bg-white/10"
            >
              <FileText size={16} />
              دراسات الجدوى
            </button>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════ */}
      {/*  شريط الإحصائيات — منفصل تماماً، بدون تداخل */}
      {/* ════════════════════════════════════════ */}
      <section className="bg-[#0d0d14] px-6 pb-16 pt-12">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl border border-white/8 bg-gradient-to-br from-[#1a1a28] to-[#14141e] px-6 py-8 shadow-2xl shadow-black/30"
          >
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-4">
              {[
                { val: stats.ideas, suf: '+', label: 'فكرة مبتكرة', sub: 'مولدة بالذكاء الاصطناعي' },
                { val: stats.studies, suf: '', label: 'دراسة جدوى', sub: 'شاملة ومتكاملة' },
                { val: stats.users, suf: '+', label: 'رائد أعمال', sub: 'استفاد من المنصة' },
                { val: stats.rate, suf: '%', label: 'نسبة نجاح', sub: 'للمشاريع المقترحة' },
              ].map((item, i) => (
                <div key={item.label} className="rounded-xl bg-white/5 px-4 py-5 text-center transition-all duration-300 hover:bg-white/8 hover:shadow-md">
                  <p className="font-['Cairo'] text-4xl font-black text-white md:text-5xl" dir="ltr">
                    <CountUp to={item.val} suffix={item.suf} />
                  </p>
                  <p className="mt-2 font-['Cairo'] text-sm font-bold text-[#d4a24c]">{item.label}</p>
                  <p className="mt-1 font-['Tajawal'] text-xs leading-5 text-white/25">{item.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════ */}
      {/*  الخدمات — شبكة مريحة مع مسافات واضحة    */}
      {/* ════════════════════════════════════════ */}
      <section className="bg-[#f5f0e8] px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-14"
          >
            <span className="font-['Tajawal'] text-xs font-bold tracking-[0.3em] text-[#d4a24c] uppercase">
              الخدمات
            </span>
            <h2 className="mt-3 font-['Cairo'] text-4xl font-black text-[#0d0d14] md:text-5xl">
              كل ما تحتاجه
              <span className="text-[#d4a24c]"> في مكان واحد</span>
            </h2>
            <p className="mt-3 max-w-lg font-['Tajawal'] text-base leading-8 text-[#4a4a5a]">
              ثلاث أدوات متكاملة تغطي رحلة رائد الأعمال من الشرارة الأولى إلى دراسة الجدوى والانطلاق.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3 md:gap-6">
            {[
              {
                icon: Lightbulb,
                title: 'توليد الأفكار',
                desc: 'آلاف الأفكار المبتكرة المصنفة حسب القطاع. كل فكرة مدروسة بعناية لتناسب السوق السعودي.',
                action: () => setView('ideas'),
              },
              {
                icon: FileText,
                title: 'دراسات الجدوى',
                desc: 'دراسة متكاملة من ١٤ قسماً مع تحليل مالي دقيق، مؤشرات مخاطر، وخطة تشغيلية كاملة.',
                action: () => setView('feasibility'),
              },
              {
                icon: MessageCircle,
                title: 'استشارات ذكية',
                desc: 'حوار مباشر مع مساعد AI خبير في المبيعات B2B وريادة الأعمال. أجب عن أسئلتك فوراً.',
                action: () => setView('consultation'),
              },
            ].map((feat, i) => (
              <motion.button
                key={feat.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                onClick={feat.action}
                className="group relative overflow-hidden rounded-2xl bg-white p-8 text-right shadow-lg shadow-black/5 transition-all duration-500 hover:shadow-2xl hover:shadow-[#d4a24c]/10"
              >
                <span className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-[#d4a24c] via-[#e8d1a0] to-transparent scale-x-0 transition-transform duration-500 group-hover:scale-x-100" />

                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0d0d14] to-[#1a1a28] text-[#d4a24c] shadow-md transition-all duration-500 group-hover:from-[#d4a24c] group-hover:to-[#c3943c] group-hover:text-white">
                    <feat.icon size={24} />
                  </div>
                  <h3 className="mt-5 font-['Cairo'] text-xl font-black text-[#0d0d14]">{feat.title}</h3>
                  <p className="mt-2 font-['Tajawal'] text-sm leading-7 text-[#4a4a5a]">{feat.desc}</p>
                  <div className="mt-5 flex items-center gap-1.5 font-['Cairo'] text-xs font-bold text-[#d4a24c] transition-all duration-300 group-hover:gap-2.5">
                    ابدأ الآن
                    <ArrowLeft size={12} />
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════ */}
      {/*  القطاعات — شبكة متوازنة                  */}
      {/* ════════════════════════════════════════ */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10"
          >
            <span className="font-['Tajawal'] text-xs font-bold tracking-[0.3em] text-[#d4a24c] uppercase">
              القطاعات
            </span>
            <h2 className="mt-2 font-['Cairo'] text-3xl font-black text-[#0d0d14]">
              القطاعات الأكثر طلباً
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-4">
            {sectors.map((s, i) => (
              <motion.div
                key={s}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3 }}
                className="group cursor-default rounded-xl border border-[#0d0d14]/8 bg-white px-5 py-5 shadow-sm transition-all duration-300 hover:border-[#d4a24c]/30 hover:bg-[#faf8f5] hover:shadow-md"
              >
                <p className="font-['Cairo'] text-sm font-black text-[#0d0d14] transition-colors group-hover:text-[#d4a24c]">{s}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="h-px w-6 bg-[#d4a24c]/30" />
                  <span className="font-['Tajawal'] text-[9px] font-bold tracking-widest text-[#d4a24c]/50 uppercase">قطاع</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════ */}
      {/*  CTA — قسم منفصل بمسافة كافية            */}
      {/* ════════════════════════════════════════ */}
      <section className="bg-[#f5f0e8] px-6 pb-28 pt-4">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d0d14] via-[#14141e] to-[#0d0d14] px-10 py-16 text-center shadow-2xl shadow-black/30 md:py-20"
          >
            <div className="pointer-events-none absolute -top-48 -right-48 h-96 w-96 rounded-full bg-gradient-to-br from-[#d4a24c]/8 to-transparent blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-48 -left-48 h-96 w-96 rounded-full bg-gradient-to-br from-[#e8d1a0]/5 to-transparent blur-[120px]" />

            <div className="relative">
              <h2 className="font-['Cairo'] text-4xl font-black leading-[1.2] text-white md:text-5xl">
                ابدأ بصناعة
                <br />
                <span className="text-[#d4a24c]">المستقبل</span>
              </h2>
              <p className="mx-auto mt-4 max-w-sm font-['Tajawal'] text-base leading-8 text-white/60">
                لا تحتاج خبرة مسبقة. المنصة صممت خصيصاً لك —
                من فكرة إلى دراسة جدوى متكاملة في خطوات.
              </p>
              <button
                onClick={() => setView('ideas')}
                className="mt-8 inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#d4a24c] to-[#c3943c] px-7 py-3.5 font-['Cairo'] text-sm font-black text-[#0d0d14] shadow-xl shadow-[#d4a24c]/20 transition-all duration-300 hover:shadow-2xl hover:shadow-[#d4a24c]/30 hover:brightness-110 active:scale-[0.97]"
              >
                ابدأ مجاناً
                <ArrowLeft size={16} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════ */}
      {/*  FOOTER                                  */}
      {/* ════════════════════════════════════════ */}
      <footer className="bg-[#0d0d14] px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/5 py-10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4a24c] to-[#c3943c] shadow-lg shadow-[#d4a24c]/20">
                <span className="font-['Cairo'] text-base font-black text-[#0d0d14] leading-none">BN</span>
              </span>
              <div>
                <p className="font-['Cairo'] text-base font-black text-white">بزنس ناو</p>
                <p className="font-['Tajawal'] text-xs text-white/40">Business Now</p>
              </div>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2">
              {[
                { label: 'أفكار', view: 'ideas' },
                { label: 'دراسات', view: 'feasibility' },
                { label: 'استشارات', view: 'consultation' },
                { label: 'تقارير', view: 'reports' },
                { label: 'أرشيف', view: 'archive' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => setView(item.view)}
                  className="font-['Tajawal'] text-sm text-white/30 transition-colors duration-200 hover:text-[#d4a24c]"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 py-6">
            <p className="font-['Tajawal'] text-xs text-white/40">
              © {new Date().getFullYear()} Business Now
            </p>
            <p className="font-['Tajawal'] text-xs tracking-wide text-white/40">
              صُنع في المملكة العربية السعودية
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}