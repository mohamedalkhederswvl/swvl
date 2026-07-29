import { Router } from 'express';

const router = Router();

// ─── Cache ─────────────────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours (market data changes slowly)

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

// ─── Market Overview Data ──────────────────────────────────────────
const MARKET_OVERVIEW = {
  lastUpdated: '2026-07-10',
  source: 'الهيئة العامة للإحصاء + وزارة الاقتصاد والتخطيط',
  disclaimer: 'هذه البيانات تقريبية ويجب الرجوع للمصادر الرسمية للحصول على أحدث المعلومات',
  indicators: {
    gdp: {
      label: 'الناتج المحلي الإجمالي',
      value: '4.2 تريليون ريال',
      growth: '3.8%',
      trend: 'up',
      description: 'نمو مدعوم بقطاعات السياحة والخدمات والصناعة',
    },
    population: {
      label: 'عدد السكان',
      value: '36.5 مليون',
      growth: '2.1%',
      trend: 'up',
      description: 'نمو سكاني مستمر مع زيادة نسبة الشباب',
    },
    smes: {
      label: 'عدد المنشآت الصغيرة والمتوسطة',
      value: '1.2 مليون',
      growth: '8.5%',
      trend: 'up',
      description: 'ارتفاع ملحوظ بدعم من برامج منشآت وبنك المنشآت',
    },
    unemployment: {
      label: 'نسبة البطالة (السعوديين)',
      value: '7.5%',
      growth: '-1.2%',
      trend: 'down',
      description: 'انخفاض مستمر بفضل برامج التوطين (سعودي إلا سعودي)',
    },
    inflation: {
      label: 'معدل التضخم',
      value: '2.3%',
      growth: '0.1%',
      trend: 'stable',
      description: 'مستقر ضمن المستهدفات',
    },
    fdi: {
      label: 'الاستثمار الأجنبي المباشر',
      value: '32 مليار ريال',
      growth: '12%',
      trend: 'up',
      description: 'زيادة ملحوظة بعد تحسين بيئة الاستثمار',
    },
  },
  sectors: [
    {
      name: 'التقنية والذكاء الاصطناعي',
      growth: '22%',
      opportunities: ['SaaS', 'FinTech', 'HealthTech', 'EdTech', 'GovTech'],
      description: 'أسرع القطاعات نمواً بدعم من صندوق الاستثمارات العامة وبرامج رؤية 2030',
    },
    {
      name: 'السياحة والضيافة',
      growth: '18%',
      opportunities: ['السياحة الترفيهية', 'سياحة الأعمال', 'الضيافة الفاخرة', 'السياحة الدينية'],
      description: 'قطاع جاذب للاستثمار مع مشاريع ضخمة مثل القدية والبحر الأحمر',
    },
    {
      name: 'الخدمات اللوجستية',
      growth: '15%',
      opportunities: ['التخزين', 'النقل', 'إدارة سلاسل الإمداد', 'التجارة الإلكترونية'],
      description: 'الموقع الاستراتيجي للمملكة يجعلها مركزاً لوجستياً عالمياً',
    },
    {
      name: 'الطاقة المتجددة',
      growth: '25%',
      opportunities: ['الطاقة الشمسية', 'طاقة الرياح', 'الهيدروجين الأخضر', 'كفاءة الطاقة'],
      description: 'مشاريع ضخمة ضمن مبادرة السعودية الخضراء',
    },
    {
      name: 'الصناعة والتصنيع',
      growth: '10%',
      opportunities: ['التصنيع الغذائي', 'الأدوية', 'المواد الكيميائية', 'السيارات الكهربائية'],
      description: 'نمو مدعوم بالصندوق الصناعي ومناطق اقتصادية خاصة',
    },
  ],
  vision2030Progress: [
    { initiative: 'صندوق الاستثمارات العامة', progress: '85%', target: '7 تريليون ريال أصول' },
    { initiative: 'التوطين الصناعي', progress: '60%', target: 'توطين 75% من المحتوى' },
    { initiative: 'التحول الرقمي', progress: '70%', target: '80% من الخدمات رقمية' },
    { initiative: 'السياحة', progress: '55%', target: '150 مليون زيارة سنوياً' },
    { initiative: 'تمكين المنشآت الصغيرة', progress: '65%', target: '40% من الناتج المحلي' },
  ],
};

// ─── Market Trends ─────────────────────────────────────────────────
const MARKET_TRENDS = [
  {
    trend: 'التحول الرقمي للمنشآت الصغيرة والمتوسطة',
    impact: 'مرتفع',
    description: 'اعتماد متزايد على الحلول الرقمية والتجارة الإلكترونية',
    timeframe: 'قصير الأمد',
  },
  {
    trend: 'الاستثمار في الذكاء الاصطناعي',
    impact: 'مرتفع جداً',
    description: 'المملكة تستثمر بقوة في AI وصندوق استثماري مخصص بـ 40 مليار دولار',
    timeframe: 'مستمر',
  },
  {
    trend: 'زيادة المحتوى المحلي',
    impact: 'مرتفع',
    description: 'توجيه حكومي لزيادة نسبة المحتوى المحلي في المشتريات',
    timeframe: 'مستمر',
  },
  {
    trend: 'التوجه نحو الاستدامة',
    impact: 'متوسط',
    description: 'اشتراطات بيئية جديدة للمشاريع الكبيرة والصغيرة',
    timeframe: 'طويل الأمد',
  },
  {
    trend: 'تمكين ريادة الأعمال',
    impact: 'مرتفع',
    description: 'تسهيلات جديدة لريادة الأعمال وتمويل يصل إلى 500 ألف ريال',
    timeframe: 'قصير الأمد',
  },
  {
    trend: 'التكامل الاقتصادي الخليجي',
    impact: 'متوسط',
    description: 'فرص تصديرية وتجارية مع دول الخليج بعد إزالة الحواجز',
    timeframe: 'متوسط الأمد',
  },
];

// ─── GET /api/market/overview ──────────────────────────────────────
router.get('/market/overview', (req, res) => {
  const cached = getCached('market-overview');
  if (cached) return res.json({ success: true, ...cached, cached: true });

  setCache('market-overview', MARKET_OVERVIEW);
  res.json({ success: true, ...MARKET_OVERVIEW, cached: false });
});

// ─── GET /api/market/trends ───────────────────────────────────────−
router.get('/market/trends', (req, res) => {
  const cached = getCached('market-trends');
  if (cached) return res.json({ success: true, trends: cached, cached: true });

  setCache('market-trends', MARKET_TRENDS);
  res.json({ success: true, trends: MARKET_TRENDS, cached: false });
});

export default router;
