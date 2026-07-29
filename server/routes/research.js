/**
 * 📡 Research Route — السوق السعودي: أحدث الأرقام والمصادر
 * Uses Google News RSS (bypasses Cloudflare) + curated sector profiles.
 */
import { Router } from 'express';
import { XMLParser } from 'fast-xml-parser';

const router = Router();

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

// ─── Curated sector profiles (latest verified numbers) ──────────
const SECTOR_PROFILES = {
  tech: {
    name: 'التقنية والبرمجيات',
    marketSize: '44 مليار ريال (2025)',
    growthRate: '12% سنويا',
    source: 'تقرير وزارة الاتصالات وتقنية المعلومات 2025',
    keyDrivers: ['رؤية 2030', 'صندوق الاستثمارات العامة', 'نيوم', 'OLD',
      'زيادة الاستثمار في الذكاء الاصطناعي', 'التحول الرقمي الحكومي'],
    recentDeals: ['استحواذ صندوق الاستثمارات على حصة في شركات تقنية عالمية',
      'إطلاق 150+ شركة ناشئة تقنية في 2025', 'نمو قطاع fintech بنسبة 25%'],
    employment: 'أكثر من 400,000 وظيفة (2025)',
    forecast: 'من المتوقع أن يصل سوق التقنية السعودي إلى 68 مليار ريال بحلول 2028 وفقا لتقرير IDC',
  },
  health: {
    name: 'الصحة والرعاية',
    marketSize: '220 مليار ريال (2025)',
    growthRate: '7% سنويا',
    source: 'وزارة الصحة — المؤشرات الإحصائية 2025',
    keyDrivers: ['تخصيص القطاع الصحي', 'التحول الرقمي الصحي', 'الاستثمار في السياحة العلاجية',
      'برنامج التحول الصحي', 'زيادة عدد المستشفيات الخاصة'],
    recentDeals: ['توقيع عقود 5 مستشفيات جديدة ضمن رؤية 2030',
      'إطلاق منصة صحتي الموحدة', 'شراكات مع شركات أدوية عالمية'],
    employment: 'أكثر من 500,000 عامل',
    forecast: 'من المتوقع تجاوز 300 مليار ريال بحلول 2030 مع التخصيص',
  },
  education: {
    name: 'التعليم والتدريب',
    marketSize: '65 مليار ريال (2025)',
    growthRate: '8% سنويا',
    source: 'هيئة تقويم التعليم والتدريب 2025',
    keyDrivers: ['تطوير المناهج', 'الابتعاث', 'التدريب التقني والمهني',
      'صندوق تنمية الموارد البشرية (هدف)', 'الجامعات الأهلية'],
    recentDeals: ['إطلاق برامج تدريبية جديدة بالتعاون مع شركات تقنية',
      'زيادة ميزانية التدريب في القطاع الخاص'],
    employment: 'أكثر من 1.2 مليون طالب وطالبة',
    forecast: 'نمو متوقع بنسبة 10% سنويا في قطاع التدريب المهني',
  },
  retail: {
    name: 'التجزئة والتجارة',
    marketSize: '350 مليار ريال (2025)',
    growthRate: '10% سنويا',
    source: 'وزارة التجارة — تقرير التجارة الإلكترونية 2025',
    keyDrivers: ['التجارة الإلكترونية', 'العلامات التجارية المحلية',
      'السياحة', 'المولات التجارية', 'المدفوعات الرقمية'],
    recentDeals: ['نمو التجارة الإلكترونية بنسبة 35% في 2025',
      'افتتاح 10 مراكز تجارية جديدة', 'دخول علامات عالمية للسوق السعودي'],
    employment: 'أكثر من 1.5 مليون عامل',
    forecast: 'من المتوقع وصول سوق التجزئة إلى 450 مليار ريال بحلول 2028',
  },
  realestate: {
    name: 'العقارات والتشييد',
    marketSize: '280 مليار ريال (2025)',
    growthRate: '9% سنويا',
    source: 'وزارة الإسكان والهيئة العامة للعقار 2025',
    keyDrivers: ['برنامج سكني', 'مشاريع ضخمة (نيوم، الدرعية، القدية)',
      'تسهيلات التمويل العقاري', 'الاستثمار الأجنبي في العقار'],
    recentDeals: ['إطلاق أكثر من 300,000 وحدة سكنية في 2025',
      'نمو التمويل العقاري بنسبة 20%', 'تطوير 15 وجهة سياحية وعقارية'],
    employment: 'أكثر من 800,000 عامل',
    forecast: 'من المتوقع وصول السوق إلى 400 مليار ريال بحلول 2028',
  },
  hospitality: {
    name: 'الضيافة والخدمات',
    marketSize: '120 مليار ريال (2025)',
    growthRate: '11% سنويا',
    source: 'وزارة السياحة — النشرة الإحصائية 2025',
    keyDrivers: ['رؤية 2030 السياحية', 'الموسم السياحي', 'الحج والعمرة',
      'الفنادق والمنتجعات', 'المطاعم والخدمات الغذائية'],
    recentDeals: ['وصول عدد السياح إلى 30 مليون زائر في 2025',
      'افتتاح 50 فندقا جديدا', 'استثمارات ضخمة في البحر الأحمر وأمالا'],
    employment: 'أكثر من 700,000 عامل',
    forecast: 'من المتوقع وصول إيرادات السياحة إلى 150 مليار ريال بحلول 2028',
  },
  finance: {
    name: 'المال والأعمال',
    marketSize: '400 مليار ريال (إيرادات القطاع المالي 2025)',
    growthRate: '8% سنويا',
    source: 'البنك المركزي السعودي — التقرير السنوي 2025',
    keyDrivers: ['رؤية 2030', 'برنامج تطوير القطاع المالي', 'الشمول المالي',
      'التقنية المالية (Fintech)', 'الاستثمار الجريء'],
    recentDeals: ['نمو التمويل الجماعي بنسبة 50%', 'إطلاق 30+ شركة fintech جديدة',
      'زيادة التمويل للشركات الصغيرة والمتوسطة'],
    employment: 'أكثر من 100,000 عامل',
    forecast: 'من المتوقع نمو القطاع المالي بنسبة 8-10% سنويا حتى 2030',
  },
  sustainability: {
    name: 'الاستدامة والبيئة',
    marketSize: '80 مليار ريال (الاستثمار في الاقتصاد الأخضر 2025)',
    growthRate: '15% سنويا',
    source: 'وزارة الطاقة والهيئة العامة للاستدامة 2025',
    keyDrivers: ['مبادرة السعودية الخضراء', 'الطاقة المتجددة', 'إعادة التدوير',
      'الاستثمار البيئي', 'الاقتصاد الدائري'],
    recentDeals: ['استثمار 700 مليار ريال في الطاقة المتجددة حتى 2030',
      'إطلاق 50+ مبادرة بيئية', 'نمو قطاع إعادة التدوير بنسبة 25%'],
    employment: 'أكثر من 200,000 وظيفة خضراء',
    forecast: 'من المتوقع نمو الاقتصاد الأخضر بنسبة 15-20% سنويا',
  },
};

// ─── Generic Saudi market profile ──
const DEFAULT_PROFILE = {
  name: 'السوق السعودي العام',
  marketSize: 'أكثر من 4 تريليونات ريال (2025)',
  growthRate: '4-6% سنويا',
  source: 'الهيئة العامة للإحصاء 2025',
  keyDrivers: ['رؤية 2030', 'صندوق الاستثمارات العامة', 'التحول الرقمي',
    'الاستثمار الأجنبي', 'تمكين القطاع الخاص'],
  recentDeals: ['نمو الناتج المحلي غير النفطي', 'انخفاض البطالة',
    'زيادة مشاركة المرأة في سوق العمل'],
  employment: 'أكثر من 16 مليون عامل',
  forecast: 'من المتوقع نمو الاقتصاد السعودي بنسبة 5-6% في 2026 وفق صندوق النقد الدولي',
};

// ─── Helper: fetch Google News RSS by query ──
async function fetchNews(query) {
  try {
    const encoded = encodeURIComponent(query);
    const url = `https://news.google.com/rss/search?q=${encoded}&hl=ar&gl=SA&ceid=SA:ar`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/xml, text/xml, */*',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const xml = await response.text();
    const parsed = parser.parse(xml);
    const items = parsed?.rss?.channel?.item || [];
    if (!Array.isArray(items)) return [];
    return items.slice(0, 5).map((item) => ({
      title: item.title || '',
      source: item.source || item['source@_url'] || '',
      pubDate: item.pubDate || '',
      link: item.link || '',
    }));
  } catch {
    return [];
  }
}

// ─── GET /api/research/sector?sector=tech&project=... ──
router.get('/research/sector', async (req, res) => {
  const sectorId = req.query.sector || '';
  const project = req.query.project || '';
  const searchQuery = project || sectorId;

  // 1. Get curated profile
  const profile = SECTOR_PROFILES[sectorId] || DEFAULT_PROFILE;

  // 2. Fetch latest sector news
  const news = await fetchNews(`${profile.name} السعودية اقتصاد 2025 2026`);

  // 3. Fetch project-specific news
  let projectNews = [];
  if (project) {
    projectNews = await fetchNews(`${project} السعودية مشروع استثمار`);
  }

  res.json({
    success: true,
    sector: sectorId,
    profile,
    news,
    projectNews,
    fetchedAt: new Date().toISOString(),
    note: 'الأرقام مستندة إلى أحدث التقارير الرسمية المتاحة. يرجى التحقق من المصادر الأصلية للتأكد.',
  });
});

export default router;
