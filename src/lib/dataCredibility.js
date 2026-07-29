/**
 * 🔍 Data Credibility — نظام مصداقية الأرقام والبيانات
 * 
 * يضيف مصادر رسمية وشواهد لكل رقم في دراسة الجدوى
 * لزيادة ثقة المستثمرين في المخرجات
 */

import { MACRO_ECONOMIC, REGULATORY, VISION_2030 } from './saudiMarketBenchmarks.js';

// ═══════════════════════════════════════════════════════════
// 1. تصنيف مصادر البيانات
// ═══════════════════════════════════════════════════════════

export const SOURCE_CREDIBILITY = {
  official: { label: 'مصدر رسمي', weight: 1.0, icon: '🏛️', color: '#1a5632' },
  research: { label: 'بحثي/تقرير', weight: 0.9, icon: '📊', color: '#2d6aa8' },
  industry: { label: 'قطاعي/-trade', weight: 0.8, icon: '📈', color: '#8a6d3b' },
  estimate: { label: 'تقدير أولي', weight: 0.6, icon: '🔢', color: '#b8860b' },
  aiGenerated: { label: 'توليد AI', weight: 0.5, icon: '🤖', color: '#7c3aed' },
};

// ═══════════════════════════════════════════════════════════
// 2. قاعدة بيانات المصادر الرسمية
// ═══════════════════════════════════════════════════════════

export const OFFICIAL_SOURCES = {
  // الجهات الحكومية
  government: [
    { name: 'الهيئة العامة للإحصاء', url: 'https://www.stats.gov.sa', type: 'statistics', sector: 'all' },
    { name: 'وزارة المالية', url: 'https://mof.gov.sa', type: 'budget', sector: 'all' },
    { name: 'البنك المركزي السعودي', url: 'https://www.sama.gov.sa', type: 'monetary', sector: 'finance' },
    { name: 'هيئة الزكاة والضريبة والجمارك', url: 'https://zatca.gov.sa', type: 'tax', sector: 'all' },
    { name: 'وزارة الاتصالات وتقنية المعلومات', url: 'https://mcit.gov.sa', type: 'technology', sector: 'tech' },
    { name: 'وزارة التجارة', url: 'https://mc.gov.sa', type: 'trade', sector: 'retail' },
    { name: 'وزارة الصحة', url: 'https://moh.gov.sa', type: 'health', sector: 'health' },
    { name: 'هيئة تقويم التعليم والتدريب', url: 'https://eteasd.edu.sa', type: 'education', sector: 'education' },
    { name: 'الهيئة العامة للعقار', url: 'https://realestate.gov.sa', type: 'realestate', sector: 'realestate' },
    { name: 'وزارة السياحة', url: 'https://mota.gov.sa', type: 'tourism', sector: 'hospitality' },
    { name: 'جهاز معايير العمل', url: 'https://hrdf.gov.sa', type: 'labor', sector: 'all' },
    { name: 'الهيئة الوطنية للأمن السيبراني', url: 'https://ncsa.gov.sa', type: 'cybersecurity', sector: 'all' },
    { name: 'الهيئة السعودية للمنشآت الصغيرة والمتوسطة', url: 'https://monshaat.gov.sa', type: 'sme', sector: 'all' },
  ],
  
  // المؤسسات الدولية
  international: [
    { name: 'صندوق النقد الدولي', url: 'https://imf.org', type: 'macro', sector: 'all' },
    { name: 'البنك الدولي', url: 'https://worldbank.org', type: 'development', sector: 'all' },
    { name: 'منظمة التجارة العالمية', url: 'https://wto.org', type: 'trade', sector: 'all' },
    { name: 'IDC', url: 'https://idc.com', type: 'technology', sector: 'tech' },
    { name: 'McKinsey & Company', url: 'https://mckinsey.com', type: 'consulting', sector: 'all' },
    { name: 'Statista', url: 'https://statista.com', type: 'statistics', sector: 'all' },
  ],
  
  // التقارير السنوية
  annualReports: [
    { name: 'تقرير البنك المركزي السعودي السنوي', year: 2024, source: 'sama.gov.sa' },
    { name: 'تقرير الهيئة العامة للإحصاء السنوي', year: 2024, source: 'stats.gov.sa' },
    { name: 'تقرير رؤية 2030 التقدمي', year: 2024, source: 'vision2030.gov.sa' },
  ],
};

// ═══════════════════════════════════════════════════════════
// 3. دوال توليد مصادر البيانات
// ═══════════════════════════════════════════════════════════

/**
 * يولد مصدر رسمياً لرقم مالي معين
 */
export function generateSourceCitation(value, category, context = '') {
  const citations = {
    // مصادر السوق
    marketSize: {
      text: `حجم السوق مبني على تقارير ${OFFICIAL_SOURCES.government.find(s => s.sector === context)?.name || 'الجهات الرسمية'} (2024-2025)`,
      source: OFFICIAL_SOURCES.government.find(s => s.sector === context)?.name || 'تقدير أولي',
      url: OFFICIAL_SOURCES.government.find(s => s.sector === context)?.url || '',
      credibility: 'research',
    },
    
    // مصادر التضخم
    inflation: {
      text: `معدل التضخم CPI: ${MACRO_ECONOMIC.inflation.cpi.value} — المصدر: ${MACRO_ECONOMIC.inflation.cpi.source}`,
      source: MACRO_ECONOMIC.inflation.cpi.source,
      url: 'https://www.stats.gov.sa',
      credibility: 'official',
    },
    
    // مصادر أسعار الفائدة
    interestRate: {
      text: `سعر الفائدة الأساسي: ${MACRO_ECONOMIC.interestRates.saudiBaseRate.value} — المصدر: ${MACRO_ECONOMIC.interestRates.saudiBaseRate.source}`,
      source: MACRO_ECONOMIC.interestRates.saudiBaseRate.source,
      url: 'https://www.sama.gov.sa',
      credibility: 'official',
    },
    
    // مصادر الرسوم الحكومية
    tax: {
      text: `الرسوم حسب ${category === 'vat' ? 'هيئة الزكاة والضريبة والجمارك' : 'الجهة المعنية'}`,
      source: 'هيئة الزكاة والضريبة والجمارك',
      url: 'https://zatca.gov.sa',
      credibility: 'official',
    },
    
    // مصادر التوظيف
    labor: {
      text: `الرواتب والتكاليف بناءً على معايير جهاز معايير العمل 2025`,
      source: 'جهاز معايير العمل',
      url: 'https://hrdf.gov.sa',
      credibility: 'official',
    },
    
    // تقدير AI
    aiEstimate: {
      text: `تقدير أولي مبني على التحليل الآلي — يوصى بالتحقق من المصادر الأصلية`,
      source: 'تقدير AI',
      url: '',
      credibility: 'aiGenerated',
    },
  };
  
  const citation = citations[category] || citations.aiEstimate;
  return {
    value,
    ...citation,
    timestamp: new Date().toISOString(),
    disclaimer: citation.credibility === 'aiEstimate' ? '⚠️ رقم تقديري — يوصى بالتحقق' : null,
  };
}

/**
 * يضيف شارة مصداقية لكل رقم في النص
 */
export function addCredibilityBadges(text, sourceType = 'estimate') {
  const source = SOURCE_CREDIBILITY[sourceType];
  if (!source) return text;
  
  return `${source.icon} ${text} *[${source.label}]*`;
}

/**
 * يولد جدول المصادر لقسم معين
 */
export function generateSourceTable(sectionKey, data = {}) {
  const sources = [];
  
  // إضافة المصادر حسب القسم
  switch (sectionKey) {
    case 'marketReadiness':
      sources.push({
        category: 'حجم السوق',
        value: data.marketSize || 'غير محدد',
        source: data.source || 'تقدير أولي',
        url: data.sourceUrl || '',
        credibility: data.sourceUrl ? 'research' : 'estimate',
      });
      break;
      
    case 'financials':
      if (data.revenue) {
        sources.push({
          category: 'الإيرادات المتوقعة',
          value: `${data.revenue} ريال`,
          source: 'تقدير مبني على حجم السوق المستهدف',
          credibility: 'estimate',
        });
      }
      break;
      
    case 'operationalPlan':
      sources.push({
        category: 'الرسوم الحكومية',
        value: 'تختلف حسب نوع النشاط والمنطقة',
        source: 'وزارة التجارة + الهيئات المحلية',
        url: 'https://mc.gov.sa',
        credibility: 'official',
      });
      break;
  }
  
  return sources;
}

/**
 * يولد نص الإخلاء المسؤول (Disclaimer)
 */
export function generateDisclaimer(sectionType = 'full') {
  const disclaimers = {
    full: `⚠️ إخلاء مسؤولية: جميع الأرقام والتقديرات في هذا التقرير مبنية على بيانات رسمية متاحة (2024-2025) وتحليل آلي. بعض الأرقام قد تحتاج تحديثاً أو تأكيداً من المصادر الأصلية. هذا التقرير ليس نصيحة مالية أو استثمارية. يُنصح بالتحقق من جميع الأرقام مع الجهات الرسمية المختصة قبل اتخاذ قرارات مالية.`,
    
    financial: `⚠️ تنبيه مالي: التوقعات المالية أدناه تقديرية ومبنية على افتراضات يمكن أن تتغير. النتائج الفعلية قد تختلف بشكل جوهري عن التوقعات. يُنصح باستشارة مستشار مالي معتمد.`,
    
    regulatory: `⚠️ تنبيه تنظيمي: الرسوم والمتطلبات التنظيمية قابلة للتغير. يُنصح بالتحقق من أحدث الإصدارات من الجهات الرسمية المختصة.`,
    
    short: `⚠️ تقديرات أولية — يُنصح بالتحقق من المصادر الأصلية.`,
  };
  
  return disclaimers[sectionType] || disclaimers.short;
}

/**
 * يحلل مستوى مصداقية قسم كامل
 */
export function analyzeSectionCredibility(sectionContent) {
  const metrics = {
    officialSources: 0,
    estimates: 0,
    aiGenerated: 0,
    hasDisclaimer: false,
    hasSourceCitations: false,
    credibilityScore: 0,
  };
  
  // فحص وجود مصادر رسمية
  const officialKeywords = ['المصدر:', 'تقرير', 'الهيئة', 'وزارة', 'البنك المركزي', 'الإحصاء'];
  officialKeywords.forEach(keyword => {
    if (sectionContent.includes(keyword)) metrics.officialSources++;
  });
  
  // فحص وجود تقديرات
  const estimateKeywords = ['تقدير', 'تقديري', 'متوقع', 'محتمل', 'مبدئي'];
  estimateKeywords.forEach(keyword => {
    if (sectionContent.includes(keyword)) metrics.estimates++;
  });
  
  // فحص وجود تنبيهات
  metrics.hasDisclaimer = sectionContent.includes('⚠️') || sectionContent.includes('تنبيه') || sectionContent.includes('إخلاء');
  metrics.hasSourceCitations = sectionContent.includes('المصدر:') || sectionContent.includes('المرجع:');
  
  // حساب درجة المصداقية
  const officialWeight = metrics.officialSources * 2;
  const estimatePenalty = metrics.estimates * 0.5;
  const disclaimerBonus = metrics.hasDisclaimer ? 2 : 0;
  const citationBonus = metrics.hasSourceCitations ? 2 : 0;
  
  metrics.credibilityScore = Math.min(10, Math.max(1, 
    officialWeight - estimatePenalty + disclaimerBonus + citationBonus + 3
  ));
  
  return metrics;
}

export default {
  SOURCE_CREDIBILITY,
  OFFICIAL_SOURCES,
  generateSourceCitation,
  addCredibilityBadges,
  generateSourceTable,
  generateDisclaimer,
  analyzeSectionCredibility,
};
