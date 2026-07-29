import { Router } from 'express';

const router = Router();

// ─── Cache ─────────────────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

// ─── Government Sources ────────────────────────────────────────────
const SAUDI_SOURCES = {
  fees: {
    name: 'الرسوم الحكومية للأنشطة التجارية',
    url: 'https://mc.gov.sa',
    description: 'وزارة التجارة - رسوم السجلات التجارية والأنشطة',
  },
  sagia: {
    name: 'هيئة الاستثمار السعودية (SAGIA)',
    url: 'https://investsaudi.sa',
    description: 'معلومات الاستثمار وفرص السوق السعودي',
  },
  monshaat: {
    name: 'الهيئة العامة للمنشآت الصغيرة والمتوسطة (منشآت)',
    url: 'https://monshaat.gov.sa',
    description: 'دعم رواد الأعمال والمنشآت الصغيرة',
  },
  sdpl: {
    name: 'صندوق تنمية الموارد البشرية (هدف)',
    url: 'https://hrdf.org.sa',
    description: 'برامج دعم التوظيف والتدريب',
  },
  sdb: {
    name: 'صندوق التنمية الصناعية السعودي',
    url: 'https://sdb.gov.sa',
    description: 'تمويل المشاريع الصناعية',
  },
  vision2030: {
    name: 'رؤية السعودية 2030',
    url: 'https://vision2030.gov.sa',
    description: 'استراتيجية المملكة وخطة التنمية',
  },
  zakat: {
    name: 'الهيئة العامة للزكاة والضريبة والجمارك',
    url: 'https://zatca.gov.sa',
    description: 'الأنظمة الضريبية والزكوية',
  },
};

// ─── GET /api/sources ──────────────────────────────────────────────
router.get('/sources', (req, res) => {
  res.json({
    success: true,
    sources: SAUDI_SOURCES,
    note: 'هذه المصادر الحكومية الرسمية يمكن الرجوع إليها للحصول على أحدث المعلومات',
  });
});

// ─── GET /api/sources/:key ─────────────────────────────────────────
router.get('/sources/:key', (req, res) => {
  const source = SAUDI_SOURCES[req.params.key];
  if (!source) {
    return res.status(404).json({ error: '❌ المصدر غير موجود' });
  }
  res.json({ success: true, source });
});

export default router;
