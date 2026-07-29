// ReportingPage.jsx - لوحة التقارير والإحصائيات الشاملة
import { useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Activity, Archive, Award, BarChart3, BookOpen, Brain,
  Calendar, Clock, Download, FileText, Flame, Heart,
  Lightbulb, ListChecks, PieChart as PieIcon,
  Star, Target, Timer, TrendingUp, Users, Zap,
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  Pie, PieChart, ResponsiveContainer,
  Tooltip as RechartsTooltip, XAxis, YAxis,
} from 'recharts';
import { feasibilitySections } from '../lib/businessNowAi.js';
import { storage } from '../lib/businessNowStorage.js';
import { exportReportPdf } from '../lib/exportPdf.js';

const COLORS = ['#2d6aa8', '#0ea5a1', '#d4a24c', '#7c3aed', '#e11d48', '#0891b2', '#ca8a04', '#dc2626'];
const SCT = {
  'تقنية المعلومات': '#2d6aa8',
  'التجارة والتجزئة': '#0ea5a1',
  'الصحة واللياقة': '#e11d48',
  'التعليم والتدريب': '#d4a24c',
  'العقارات والتشييد': '#7c3aed',
  'السياحة والضيافة': '#0891b2',
  'الطاقة والاستدامة': '#ca8a04',
  'المالية والاستثمار': '#059669',
  'اللوجستيات والنقل': '#dc2626',
  'الزراعة والأمن الغذائي': '#65a30d',
  'أخرى': '#94a3b8',
};

const ArabicTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/30 bg-white/95 px-4 py-3 shadow-soft backdrop-blur-md">
      <p className="mb-1 text-xs font-semibold text-slate-500">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-bold" style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString('ar-SA')}
        </p>
      ))}
    </div>
  );
};

function CountUp({ value, suffix = '' }) {
  return (
    <motion.span className="tabular-nums"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}>
      {typeof value === 'number' ? value.toLocaleString('ar-SA') : value}{suffix}
    </motion.span>
  );
}

function StatCard({ icon: Icon, value, label, trend, trendLabel, color = 'ink', progress, subtext }) {
  const cm = {
    ink: { bg: 'from-slate-900/10', icon: 'text-slate-900', border: 'hover:border-slate-300/50', accent: '#2d6aa8' },
    gold: { bg: 'from-amber-500/10', icon: 'text-amber-600', border: 'hover:border-amber-300/50', accent: '#d4a24c' },
    teal: { bg: 'from-teal-500/10', icon: 'text-teal-600', border: 'hover:border-teal-300/50', accent: '#0ea5a1' },
    violet: { bg: 'from-violet-500/10', icon: 'text-violet-600', border: 'hover:border-violet-300/50', accent: '#7c3aed' },
    rose: { bg: 'from-rose-500/10', icon: 'text-rose-600', border: 'hover:border-rose-300/50', accent: '#e11d48' },
    cyan: { bg: 'from-cyan-500/10', icon: 'text-cyan-600', border: 'hover:border-cyan-300/50', accent: '#0891b2' },
  };
  const c = cm[color] || cm.ink;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className={'relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/85 p-5 shadow-soft backdrop-blur transition-all duration-300 ' + c.border}>
      <div className={'absolute inset-0 bg-gradient-to-br ' + c.bg + ' to-transparent pointer-events-none'} />
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="text-3xl font-black tracking-tight text-slate-900"><CountUp value={value} /></div>
            <p className="text-sm font-medium text-slate-500">{label}</p>
          </div>
          <div className={'flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 shadow-sm ' + c.icon}>
            <Icon size={22} />
          </div>
        </div>
        {subtext && <p className="mt-2 text-xs font-medium text-slate-400">{subtext}</p>}
        {progress !== undefined && (
          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg,' + c.accent + ',#0ea5a1)' }}
                initial={{ width: 0 }} animate={{ width: Math.min(progress, 100) + '%' }}
                transition={{ duration: 1, delay: 0.3 }} />
            </div>
          </div>
        )}
        {trend && (
          <div className="mt-2 flex items-center gap-1 text-xs font-semibold" dir="ltr">
            <TrendingUp size={12} className={trend === 'up' ? 'text-emerald-600' : 'text-red-500'} />
            <span className={trend === 'up' ? 'text-emerald-600' : 'text-red-500'}>
              {trendLabel || (trend === 'up' ? 'ارتفاع' : 'انخفاض')}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function InsightCard({ icon: Icon, title, value, description, color = 'ink' }) {
  const cm = { ink: 'border-r-slate-500 bg-slate-50/50', gold: 'border-r-amber-500 bg-amber-50/50',
    teal: 'border-r-teal-500 bg-teal-50/50', violet: 'border-r-violet-500 bg-violet-50/50', rose: 'border-r-rose-500 bg-rose-50/50' };
  const tc = { ink: 'text-slate-600', gold: 'text-amber-600', teal: 'text-teal-600', violet: 'text-violet-600', rose: 'text-rose-600' };
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -2 }}
      className={'rounded-xl border-r-4 border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 ' + (cm[color] || cm.ink)}>
      <div className="flex items-center gap-3">
        <div className={'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ' + (tc[color] || tc.ink)}>
          <Icon size={20} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="text-xl font-black text-slate-900">{value}</p>
        </div>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </motion.div>
  );
}

function SectionCard({ title, children, icon: Icon }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200/70 bg-white/90 p-6 shadow-soft backdrop-blur-sm transition-all duration-300 hover:shadow-md">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/5 text-slate-600"><Icon size={20} /></div>
        <h2 className="text-lg font-black text-slate-900">{title}</h2>
      </div>
      {children}
    </motion.div>
  );
}

// ---- Data Helpers ----
function extractSectors(studies) {
  const s = [
    { kw: ['تقني','تكنولوجيا','رقمي','برمج','تطبيق','سوفت','saas','cloud','ai','ذكاء'], lb: 'تقنية المعلومات' },
    { kw: ['تجارة','متجر','تجزئة','بيع','منتجات','استهلاك','food','أغذية','مطعم'], lb: 'التجارة والتجزئة' },
    { kw: ['صحي','طبي','صحة','دواء','مستشفى','لياقة','رياض'], lb: 'الصحة واللياقة' },
    { kw: ['تعليم','تدريب','مدرسة','جامعة','دورة','أكاديم'], lb: 'التعليم والتدريب' },
    { kw: ['عقار','سكن','بناء','مقاول','عمران'], lb: 'العقارات والتشييد' },
    { kw: ['سياح','سفر','فندق','ضيافة','ترفيه'], lb: 'السياحة والضيافة' },
    { kw: ['طاقة','نفط','غاز','كهرباء','بيئة','استدامة'], lb: 'الطاقة والاستدامة' },
    { kw: ['مال','بنك','استثمار','تمويل','تأمين'], lb: 'المالية والاستثمار' },
    { kw: ['لوجست','نقل','شحن','توصيل','سلسلة'], lb: 'اللوجستيات والنقل' },
    { kw: ['زراع','ثروة','مياه','غذاء'], lb: 'الزراعة والأمن الغذائي' },
  ];
  const c = {};
  for (const st of studies) {
    let m = false;
    for (const sec of s) {
      if (sec.kw.some(k => st.title?.toLowerCase().includes(k))) { c[sec.lb] = (c[sec.lb]||0)+1; m = true; break; }
    }
    if (!m) c['أخرى'] = (c['أخرى']||0)+1;
  }
  return Object.entries(c).map(([n,v])=>({name:n,value:v})).sort((a,b)=>b.value-a.value);
}

function generateMonthlyTimeline(studies) {
  const months = {}; const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear()+'-'+(d.getMonth()+1);
    months[key] = { month: d.toLocaleDateString('ar-SA',{month:'short'}), دراسات: 0, أقسام: 0 };
  }
  for (const s of studies) {
    const d = new Date(s.createdAt);
    const key = d.getFullYear()+'-'+(d.getMonth()+1);
    if (months[key]) { months[key].دراسات++; months[key].أقسام += Object.keys(s.sections||{}).length; }
  }
  return Object.values(months);
}

function getTopSection(studies) {
  const c = {};
  for (const [k] of feasibilitySections) c[k]=0;
  for (const s of studies) for (const k of Object.keys(s.sections||{})) if (c[k]!==undefined) c[k]++;
  return Object.entries(c).map(([k,v])=>({key:k,title:(feasibilitySections.find(([x])=>x===k)?.[1]||k),value:v})).sort((a,b)=>b.value-a.value);
}

function getAvgCompletionDays(studies) {
  const done = studies.filter(s=>Object.keys(s.sections||{}).length>=feasibilitySections.length);
  if (!done.length) return null;
  const days = done.map(s=>Math.max(1,Math.round(((s.updatedAt?new Date(s.updatedAt):new Date())-new Date(s.createdAt))/(1000*60*60*24))));
  return Math.round(days.reduce((a,b)=>a+b,0)/days.length);
}

function getWeeklyActivity(studies) {
  const dn = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const days = Array.from({length:7},(_,i)=>({day:dn[i],value:0}));
  for (const s of studies) {
    const d = new Date(s.createdAt); days[d.getDay()].value++;
    if (s.updatedAt) { const u = new Date(s.updatedAt); days[u.getDay()].value += 0.5; }
  }
  return days;
}

function getFastestStudyInfo(studies) {
  let f=null, m=Infinity;
  for (const s of studies) {
    const keys=Object.keys(s.sections||{});
    if (keys.length<3) continue;
    const d=Math.max(1,Math.round(((s.updatedAt?new Date(s.updatedAt):new Date())-new Date(s.createdAt))/(1000*60*60*24)));
    if (d<m) { m=d; f=s; }
  }
  return {study:f, days:m===Infinity?null:m};
}

function getRecentActivity(studies) {
  const a=[];
  for (const s of studies) {
    a.push({type:'study_created', title:s.title||'دراسة', date:new Date(s.createdAt), icon:FileText, color:'#2d6aa8'});
    if (s.updatedAt) a.push({type:'study_updated', title:'تحديث: '+(s.title||'دراسة'), date:new Date(s.updatedAt), icon:Activity, color:'#0ea5a1'});
  }
  const arch=(typeof storage.getArchivedIdeas==='function'?storage.getArchivedIdeas():[])||[];
  for (const idea of arch) a.push({type:'idea_archived', title:'حفظ فكرة: '+(idea.title||''), date:idea.savedAt?new Date(idea.savedAt):new Date(), icon:Archive, color:'#d4a24c'});
  return a.sort((a,b)=>b.date-a.date).slice(0,20);
}

function ExportButton({data,filename,metrics,studies}) {
  const exportPdf = useCallback(async () => {
    try {
      await exportReportPdf({ metrics, studies, filename });
    } catch (err) {
      toast.error('تعذر تصدير التقرير ك PDF');
    }
  }, [metrics, studies, filename]);

  return (
    <div className="flex gap-2">
      <button onClick={()=>{const b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename+'.json';a.click();URL.revokeObjectURL(u);}}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900">
        <Download size={16} /> تصدير JSON
      </button>
      <button onClick={exportPdf}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-700">
        <FileText size={16} /> تصدير PDF
      </button>
    </div>
  );
}

export default function ReportingPage({ studies = [] }) {
  const [timeRange, setTimeRange] = useState('all');
  const [hoveredSector, setHoveredSector] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const fStudies = useMemo(() => {
    if (timeRange === 'all') return studies;
    const c = new Date(); c.setMonth(c.getMonth() - (timeRange==='3m'?3:6));
    return studies.filter(s=>new Date(s.createdAt)>=c);
  }, [studies, timeRange]);

  const m = useMemo(() => {
    const ts=fStudies.length, sp=ts*feasibilitySections.length;
    const sc=fStudies.reduce((s,st)=>s+Object.keys(st.sections||{}).length,0);
    const cr=Math.round((sc/Math.max(sp,1))*100);
    const tw=fStudies.reduce((s,st)=>s+JSON.stringify(st.sections||{}).split(/\s+/).length,0);
    const ad=getAvgCompletionDays(fStudies);
    const ai=(typeof storage.getArchivedIdeas==='function'?storage.getArchivedIdeas():[]).length;
    const fv=(typeof storage.getFavorites==='function'?storage.getFavorites():[]);
    const md=generateMonthlyTimeline(fStudies), sd=getTopSection(fStudies), sec=extractSectors(fStudies);
    const wd=getWeeklyActivity(fStudies), ra=getRecentActivity(fStudies);
    const tmc=md[md.length-1]?.دراسات||0, pmc=md.length>1?md[md.length-2]?.دراسات||0:0;
    return {ts,sc,cr,tw,ad,ai,fc:fv.length,md,sd,sec,wd,ra,tmc,st:tmc>pmc?'up':tmc<pmc?'down':null};
  }, [fStudies]);

  if (!studies.length && !m.ai) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100"><BarChart3 className="text-slate-400" size={36} /></div>
        <h2 className="text-2xl font-black text-slate-900">لا توجد بيانات بعد</h2>
        <p className="mt-2 text-slate-500">ابدأ بتوليد الأفكار أو إنشاء دراسات جدوى لتظهر لك التقارير.</p>
      </div>
    );
  }

  const tabs = [
    { key:'overview', label:'نظرة عامة', icon:BarChart3 },
    { key:'analytics', label:'تحليلات متقدمة', icon:TrendingUp },
    { key:'timeline', label:'النشاط الحديث', icon:Activity },
  ];

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">التقارير والإحصائيات</h1>
          <p className="mt-1 text-slate-500">لوحة تحكم شاملة بكل ما يتفاعل معه المستخدم في المنصة</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {[{key:'all',label:'الكل'},{key:'6m',label:'6 أشهر'},{key:'3m',label:'3 أشهر'}].map(({key,label})=>(
              <button key={key} onClick={()=>setTimeRange(key)}
                className={'px-4 py-2 text-sm font-bold transition '+(timeRange===key?'bg-slate-900 text-white':'text-slate-500 hover:bg-slate-50')}>{label}</button>
            ))}
          </div>
          <ExportButton data={{studies,metrics:m,exportedAt:new Date().toISOString()}} filename="business-now-report" metrics={m} studies={studies} />
        </div>
      </motion.div>

      {/* TABS */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {tabs.map(({key,label,icon:Icon})=>(
          <button key={key} onClick={()=>setActiveTab(key)}
            className={'inline-flex items-center gap-2 rounded-t-xl px-5 py-3 text-sm font-bold transition '+
              (activeTab===key?'bg-white text-slate-900 shadow-sm':'text-slate-400 hover:text-slate-700')}>
            <Icon size={17}/> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab==='overview' && (
        <div className="space-y-6">
          <SectionCard title="نظرة عامة" icon={BarChart3}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard icon={FileText} value={m.ts} label="دراسات الجدوى" color="ink"
                trend={m.st} trendLabel={m.tmc>0?'+'+m.tmc+' هذا الشهر':undefined} />
              <StatCard icon={ListChecks} value={m.sc} label="الأقسام المولدة" color="teal"
                progress={m.cr} subtext={'من '+(m.ts*feasibilitySections.length)+' إجمالي'} />
              <StatCard icon={BookOpen} value={m.tw.toLocaleString('ar-SA')} label="إجمالي الكلمات" color="violet"
                subtext={'~ '+Math.round(m.tw/Math.max(m.ts,1))+' كلمة/دراسة'} />
              <StatCard icon={Award} value={m.cr+'%'} label="معدل الإكمال" color="gold" progress={m.cr} />
              <StatCard icon={Archive} value={m.ai} label="أفكار محفوظة" color="rose" />
              <StatCard icon={Heart} value={m.fc} label="المفضلة" color="cyan" />
            </div>
          </SectionCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="النشاط الشهري" icon={TrendingUp}>
              {m.md.length>0 ? (
                <ResponsiveContainer width="100%" height={280} dir="ltr">
                  <AreaChart data={m.md} margin={{top:10,right:10,left:0,bottom:0}}>
                    <defs>
                      <linearGradient id="mS" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2d6aa8" stopOpacity={0.25}/><stop offset="95%" stopColor="#2d6aa8" stopOpacity={0.02}/></linearGradient>
                      <linearGradient id="mS2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0ea5a1" stopOpacity={0.2}/><stop offset="95%" stopColor="#0ea5a1" stopOpacity={0.02}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0"/>
                    <XAxis dataKey="month" tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
                    <RechartsTooltip content={<ArabicTooltip/>}/>
                    <Area type="monotone" dataKey="دراسات" stroke="#2d6aa8" strokeWidth={2.5} fill="url(#mS)" name="دراسات"/>
                    <Area type="monotone" dataKey="أقسام" stroke="#0ea5a1" strokeWidth={2.5} fill="url(#mS2)" name="أقسام"/>
                  </AreaChart>
                </ResponsiveContainer>
              ) : <p className="py-10 text-center text-sm text-slate-400">لا توجد بيانات شهرية كافية</p>}
            </SectionCard>

            <SectionCard title="توزيع النشاط الأسبوعي" icon={Calendar}>
              {m.wd.some(d=>d.value>0) ? (
                <ResponsiveContainer width="100%" height={280} dir="ltr">
                  <BarChart data={m.wd} margin={{top:10,right:10,left:0,bottom:0}}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false}/>
                    <XAxis dataKey="day" tick={{fontSize:11,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
                    <RechartsTooltip content={<ArabicTooltip/>}/>
                    <Bar dataKey="value" radius={[6,6,0,0]} maxBarSize={40}>
                      {m.wd.map((_,i)=><Cell key={i} fill={['#2d6aa8','#0ea5a1','#d4a24c','#7c3aed','#e11d48','#0891b2','#ca8a04'][i%7]}/>)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="py-10 text-center text-sm text-slate-400">لا توجد بيانات أسبوعية</p>}
            </SectionCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="توزيع القطاعات" icon={PieIcon}>
              {m.sec.length>0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center justify-center" dir="ltr">
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie data={m.sec} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={88} paddingAngle={3}
                          onMouseEnter={(_,i)=>setHoveredSector(i)} onMouseLeave={()=>setHoveredSector(null)}>
                          {m.sec.map((e,i)=>(
                            <Cell key={i} fill={SCT[e.name]||COLORS[i%COLORS.length]}
                              opacity={hoveredSector===null||hoveredSector===i?1:0.5} stroke="white" strokeWidth={2}/>
                          ))}
                        </Pie>
                        <RechartsTooltip content={<ArabicTooltip/>}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-col justify-center space-y-2">
                    {m.sec.slice(0,8).map((s,i)=>(
                      <div key={s.name} className="flex items-center gap-2 text-sm"
                        onMouseEnter={()=>setHoveredSector(i)} onMouseLeave={()=>setHoveredSector(null)}>
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{background:SCT[s.name]||COLORS[i]}}/>
                        <span className="font-medium text-slate-700">{s.name}</span>
                        <span className="mr-auto font-bold text-slate-900">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <p className="py-10 text-center text-sm text-slate-400">لا توجد بيانات قطاعات</p>}
            </SectionCard>

            <SectionCard title="الأقسام الأكثر توليداً" icon={ListChecks}>
              {m.sd.length>0&&m.sd[0].value>0 ? (
                <div className="space-y-3" dir="ltr">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={m.sd.slice(0,10)} layout="vertical" margin={{top:0,right:10,left:40,bottom:0}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false}/>
                      <XAxis type="number" tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/>
                      <YAxis type="category" dataKey="title" tick={{fontSize:11,fill:'#475569'}} axisLine={false} tickLine={false} width={140}/>
                      <RechartsTooltip content={<ArabicTooltip/>}/>
                      <Bar dataKey="value" radius={[0,6,6,0]} maxBarSize={18}>
                        {m.sd.slice(0,10).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="py-10 text-center text-sm text-slate-400">لم يتم توليد أي أقسام بعد</p>}
            </SectionCard>
          </div>

          <SectionCard title="رؤى ذكية" icon={Brain}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <InsightCard icon={Target} title="القطاع الأكثر تركيزاً" value={m.sec[0]?.name||'-'} color="gold"
                description={'يمثل '+(m.sec[0]?.value||0)+' دراسة من إجمالي '+(m.ts||0)}/>
              <InsightCard icon={Timer} title="أسرع دراسة مكتملة" value={m.ad?m.ad+' أيام':'-'} color="teal"
                description={m.ad?'متوسط وقت إنجاز دراسة جدوى كاملة':(m.ts?'ما زالت الدراسات قيد الإنجاز':'لم تكتمل أي دراسة بعد')}/>
              <InsightCard icon={Star} title="القسم الأكثر شيوعاً" value={m.sd[0]?.title||'-'} color="violet"
                description={'تم توليده '+(m.sd[0]?.value||0)+' مرة'}/>
              <InsightCard icon={Flame} title="الأكثر تفاعلاً" value={m.tmc>0?'+'+m.tmc+' هذا الشهر':'0'} color="rose"
                description={m.tmc>0?'نشاط متزايد في توليد دراسات الجدوى':'لم يتم تسجيل نشاط هذا الشهر'}/>
            </div>
          </SectionCard>
        </div>
      )}

      {/* TAB 2: ADVANCED ANALYTICS */}
      {activeTab==='analytics' && (
        <div className="space-y-6">
          <SectionCard title="تحليلات متقدمة" icon={Brain}>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200/70 bg-white p-5">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-500"><Target size={16}/> مؤشرات الأداء الرئيسية</h3>
                  <div className="space-y-3">
                    {[
                      {label:'معدل إكمال الدراسات', value:m.cr+'%', max:100, color:'#2d6aa8', pct:m.cr},
                      {label:'متوسط وقت الإنجاز', value:m.ad?m.ad+' أيام':'--', max:30, color:'#0ea5a1', pct:Math.min((m.ad||30)/30*100,100)},
                      {label:'الأفكار المحفوظة', value:m.ai, max:Math.max(m.ai,1)*2, color:'#d4a24c', pct:Math.min((m.ai||0)/Math.max(m.ai,1)*100,100)},
                      {label:'العناصر المفضلة', value:m.fc, max:Math.max(m.fc,1)*2, color:'#7c3aed', pct:Math.min((m.fc||0)/Math.max(m.fc,1)*100,100)},
                    ].map((item,i)=>(
                      <div key={i}>
                        <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-slate-600">{item.label}</span><span className="font-bold text-slate-900">{item.value}</span></div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <motion.div className="h-full rounded-full" style={{background:item.color}}
                            initial={{width:0}} animate={{width:item.pct+'%'}} transition={{duration:1,delay:i*0.2}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/70 bg-white p-5">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-500"><Zap size={16}/> توزيع المهام</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {label:'دراسات كاملة', value:m.sd.filter(s=>s.value>=14).length, total:m.ts, color:'#2d6aa8'},
                      {label:'قيد الإنجاز', value:m.ts-m.sd.filter(s=>s.value>=14).length, total:m.ts, color:'#d4a24c'},
                    ].map((item,i)=>(
                      <div key={i} className="rounded-lg border border-slate-100 bg-slate-50/50 p-4 text-center">
                        <p className="text-2xl font-black text-slate-900">{item.value}</p>
                        <p className="mt-1 text-xs font-medium text-slate-500">{item.label}</p>
                        <div className="mx-auto mt-2 h-1.5 w-full max-w-[80px] overflow-hidden rounded-full bg-slate-200">
                          <motion.div className="h-full rounded-full" style={{background:item.color}}
                            initial={{width:0}} animate={{width:(item.value/Math.max(item.total,1)*100)+'%'}}
                            transition={{duration:1,delay:0.5}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200/70 bg-white p-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-500"><Calendar size={16}/> ملخص الإحصائيات</h3>
                <div className="space-y-4">
                  {[
                    {icon:FileText, label:'إجمالي دراسات الجدوى', value:m.ts, trend:m.tmc>0?'up':null},
                    {icon:ListChecks, label:'إجمالي الأقسام المولدة', value:m.sc, sub:'من أصل '+(m.ts*feasibilitySections.length)},
                    {icon:BookOpen, label:'إجمالي الكلمات المنشورة', value:m.tw.toLocaleString('ar-SA')},
                    {icon:Clock, label:'متوسط وقت الإنجاز', value:m.ad?m.ad+' أيام':'--'},
                    {icon:Archive, label:'الأفكار المؤرشفة', value:m.ai},
                    {icon:Users, label:'عناصر المفضلة', value:m.fc},
                  ].map((item,i)=>(
                    <div key={i} className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600"><item.icon size={16}/></div>
                      <span className="text-sm text-slate-600">{item.label}</span>
                      <span className="mr-auto text-sm font-bold text-slate-900">{item.value}</span>
                      {item.trend && <TrendingUp size={14} className={item.trend==='up'?'text-emerald-600':'text-red-500'}/>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {/* TAB 3: TIMELINE */}
      {activeTab==='timeline' && (
        <SectionCard title="النشاط الحديث" icon={Activity}>
          {m.ra.length>0 ? (
            <div className="space-y-0">
              {m.ra.map((act,i)=>(
                <motion.div key={i} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.03}}
                  className="relative flex items-start gap-4 pb-6 last:pb-0">
                  {i<m.ra.length-1 && <div className="absolute right-[19px] top-10 h-full w-0.5 bg-slate-200"/>}
                  <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm"
                    style={{border:'2px solid '+act.color}}>
                    <act.icon size={16} style={{color:act.color}}/>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900">{act.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {act.date.toLocaleDateString('ar-SA',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : <p className="py-10 text-center text-sm text-slate-400">لا يوجد نشاط حديث</p>}
        </SectionCard>
      )}
    </div>
  );
}
