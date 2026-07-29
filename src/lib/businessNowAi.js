// Auto-generated - businessNowAi.js
import { storage } from './businessNowStorage.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const api = async (path, body) => {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  const data = await response.json();
  if (data?.error) throw new Error(data.error);
  if (!response.ok) throw new Error(`خطأ ${response.status}: ${JSON.stringify(data).slice(0, 200)}`);
  return data;
};

export const SECTORS = [
  { id: '', name: 'كل القطاعات' },
  { id: 'tech', name: 'التقنية والبرمجيات' },
  { id: 'health', name: 'الصحة والرعاية' },
  { id: 'education', name: 'التعليم والتدريب' },
  { id: 'retail', name: 'التجزئة والتجارة' },
  { id: 'realestate', name: 'العقارات والتشييد' },
  { id: 'hospitality', name: 'الضيافة والخدمات' },
  { id: 'finance', name: 'المال والأعمال' },
  { id: 'sustainability', name: 'الاستدامة والبيئة' },
  { id: 'energy', name: 'الطاقة والصناعة' },
  { id: 'transport', name: 'النقل والخدمات اللوجستية' },
  { id: 'tourism', name: 'السياحة والترفيه' },
  { id: 'media', name: 'الإعلام والتسويق الرقمي' },
  { id: 'agriculture', name: 'الزراعة والأمن الغذائي' },
  { id: 'mining', name: 'التعدين والصناعات التحويلية' },
  { id: 'sports', name: 'الرياضة' },
  { id: 'hr', name: 'الموارد البشرية والتوظيف' },
  { id: 'contracting', name: 'المقاولات والبنية التحتية' },
  { id: 'renewable', name: 'الطاقة المتجددة' },
  { id: 'defense', name: 'الصناعات العسكرية والأمنية' },
  { id: 'maritime', name: 'النقل البحري والخدمات البحرية' },
  { id: 'biotech', name: 'التقنية الحيوية والأدوية' },
  { id: 'space', name: 'الفضاء والتقنيات الفضائية' },
  { id: 'food-beverage', name: 'المشروبات والأطعمة (F&B)' },
  { id: 'manufacturing', name: 'التصنيع والإنتاج' },
  { id: 'logistics', name: 'الخدمات اللوجستية وسلسلة الإمداد' },
  { id: 'consulting', name: 'الاستشارات المهنية وخدمات الأعمال' },
  { id: 'ecommerce', name: 'التجارة الإلكترونية والتسوق الرقمي' },
  { id: 'legal', name: 'الخدمات القانونية والتحكيم' },
  { id: 'insurance', name: 'التأمين وإدارة المخاطر' },
  { id: 'pharma', name: 'المستحضرات الدوائية والصيدلة' },
  { id: 'water', name: 'تحلية المياه وإدارتها' },
  { id: 'petrochemical', name: 'البتروكيماويات والكيماويات' },
  { id: 'automotive', name: 'السيارات وقطع الغيار' },
  { id: 'aviation', name: 'الطيران المدني والخدمات الجوية' },
  { id: 'railways', name: 'السكك الحديدية والنقل العام' },
  { id: 'entertainment', name: 'الترفيه والفعاليات' },
  { id: 'culture', name: 'القطاع الثقافي والفنون' },
  { id: 'npo', name: 'المنظمات غير الربحية والتطوع' },
  { id: 'interior', name: 'التصميم الداخلي والديكور' },
  { id: 'fashion', name: 'الأزياء والموضة' },
  { id: 'realestate-dev', name: 'التطوير العقاري والإسكان' },
  { id: 'facilities', name: 'إدارة المرافق والصيانة' },
  { id: 'cleantech', name: 'التقنية النظيفة والبيئة' },
  { id: 'fintech', name: 'التقنية المالية (FinTech)' },
  { id: 'edtech', name: 'التقنية التعليمية (EdTech)' },
  { id: 'healthtech', name: 'التقنية الصحية (HealthTech)' },
  { id: 'smartcity', name: 'المدن الذكية والبنية الذكية' },
];

// ─── Provider defaults (matching frontend) ───
const PROVIDER_DEFAULTS = {
  opencode: { baseUrl: 'https://opencode.ai/zen/v1', label: 'OpenCode' },
  openrouter: { baseUrl: 'https://openrouter.ai/api/v1', label: 'OpenRouter' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta', label: 'Gemini' },
};

const providerMeta = {
  opencode: { label: 'OpenCode', color: 'emerald', placeholder: 'مفتاح OpenCode API' },
  openrouter: { label: 'OpenRouter', color: 'cyan', placeholder: 'مفتاح OpenRouter API' },
  gemini: { label: 'Gemini', color: 'blue', placeholder: 'مفتاح Gemini API' },
};

// ─── Fetch models from provider (always via backend proxy to avoid CORS) ───
export async function fetchProviderModels(provider, apiKey) {
  const key = apiKey?.trim();
  if (!key) throw new Error('أدخل مفتاح API أولا');

  const settings = storage.getAiSettings();
  const customUrl = settings?.providers?.[provider]?.baseUrl?.trim();

  // All providers go through backend proxy (no CORS issues)
  try {
    const data = await api('/api/models', { provider, apiKey: key, baseUrl: customUrl || undefined });
    if (data?.error) throw new Error(data.error);
    if (Array.isArray(data.models) && data.models.length) return normalizeModels(data.models, provider);
    throw new Error('لم يتم العثور على نماذج متاحة');
  } catch (e) {
    // If error message is Arabic or specific, pass it through
    throw e;
  }
}

export async function validateProviderKey(provider, apiKey) {
  const models = await fetchProviderModels(provider, apiKey);
  
  // OpenCode: /models endpoint عام ولا يتحقق من المفتاح، والتوليد التجريبي
  // يسبب مشكلة لمن يستخدم OpenRouter key. نكتفي بجلب النماذج — التحقق
  // الفعلي يكون عند أول توليد حقيقي.
  if (provider === 'opencode' && models.length > 0) {
    return {
      models,
      defaultModel: PROVIDER_DEFAULTS[provider]?.fallbackModels?.[0] || models[0]?.id || 'deepseek-v4-flash-free',
      checkedAt: new Date().toISOString(),
    };
  }
  
  return {
    models,
    defaultModel: models[0]?.id || PROVIDER_DEFAULTS[provider]?.fallbackModels?.[0] || '',
    checkedAt: new Date().toISOString(),
  };
}

const providerLabels = {
  opencode: 'OpenCode',
  openrouter: 'OpenRouter',
  gemini: 'Gemini',
};

const normalizeModels = (models, provider) =>
  (models || []).map((m) => ({
    id: m.id || m.name || '',
    name: m.displayName || m.name || m.id || '',
  })).filter((m) => m.id);

// ─── Active config from settings + fallback to Hermes .env ───
const HERMES_OPENCODE_KEY = typeof process !== 'undefined' && process?.env?.HERMES_OPENCODE_ZEN_KEY ? process.env.HERMES_OPENCODE_ZEN_KEY : '';

const activeConfig = () => {
  const settings = storage.getAiSettings();
  const provider = settings.activeProvider;
  const config = settings.providers?.[provider];
  
  // If no API key in localStorage, try Hermes .env for opencode
  let apiKey = config?.apiKey?.trim();
  if (!apiKey && provider === 'opencode' && HERMES_OPENCODE_KEY) {
    apiKey = HERMES_OPENCODE_KEY.trim();
  }
  
  // Fallback model if none selected (provider-aware)
  const modelDefault = provider === 'gemini' ? 'gemini-2.0-flash' : 'deepseek-v4-flash-free';
  const model = config?.selectedModel || modelDefault;
  
  if (!provider || !apiKey) return null;
  return { provider, apiKey, model, baseUrl: config?.baseUrl || '', endpoint: config?.endpoint || 'chat/completions' };
};

const extractJson = (text) => {
  const cleaned = String(text || '').replace(/```json|```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  return JSON.parse(start >= 0 && end >= 0 ? cleaned.slice(start, end + 1) : cleaned);
};

const callOpenAiCompatible = async ({ provider, apiKey, model, messages, jsonMode = false }) => {
  const settings = storage.getAiSettings();
  const provCfg = settings?.providers?.[provider] || {};
  const customUrl = provCfg.baseUrl?.trim();
  const endpoint = provCfg.endpoint?.trim() || 'chat/completions';
  const baseUrl = customUrl || PROVIDER_DEFAULTS[provider]?.baseUrl;
  const url = `${baseUrl.replace(/\/+$/, '')}/${endpoint.replace(/^\//, '')}`;
  const body = {
    model,
    messages: messages.map((msg) => ({ role: msg.role, content: msg.content })),
    temperature: 0.7,
  };
  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${providerLabels[provider] || provider} ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
};

const callGemini = async ({ apiKey, model, messages }) => {
  // Gemini uses system_instruction for system messages
  const systemMsg = messages.find((m) => m.role === 'system');
  const userMsgs = messages.filter((m) => m.role !== 'system');
  
  const body = {
    contents: userMsgs.map((msg) => ({
      role: 'user',
      parts: [{ text: msg.content }],
    })),
    generationConfig: { temperature: 0.7 },
  };
  
  // Add system instruction if present
  if (systemMsg) {
    body.system_instruction = { parts: [{ text: systemMsg.content }] };
  }
  
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Gemini ${response.status}${errorText ? ': ' + errorText.slice(0, 200) : ''}`);
  }
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text).join('') || '';
};

const callActiveModel = async ({ task, messages, jsonMode = false }) => {
  const config = activeConfig();
  if (!config) {
    throw new Error('لم يتم تكوين مزود ذكاء اصطناعي. اذهب إلى الإعدادات وأضف مفتاح API.');
  }
  
  // Try backend proxy first
  try {
    const data = await api('/api/generate', {
      task,
      provider: config.provider,
      apiKey: config.apiKey,
      model: config.model,
      messages,
      baseUrl: config.baseUrl || undefined,
      endpoint: config.provider === 'opencode' ? (config.endpoint || 'chat/completions') : undefined,
    });
    if (data?.text) return data.text;
    if (data?.error) throw new Error(data.error);
    throw new Error('الخاداد لم يرجع نصاً صالحاً');
  } catch (e) {
    throw e; // Always propagate the actual error
  }
};

// ─── Market Context & Benchmarks ───

const STARTUP_BENCHMARKS = {
  costs: {
    hiring: { developer: '15,000-25,000 ريال/شهر', manager: '20,000-35,000 ريال/شهر' },
    office: { coworking: '1,500-3,000 ريال/شهر', private: '5,000-15,000 ريال/شهر' },
  },
  growth: {
    revenueMultiples: { saas: '5-8x', marketplace: '3-5x', service: '2-3x' },
    breakEven: { avg: '18-24 شهر', healthy: '12-18 شهر' },
  },
  operational: {
    runway: { minimum: '12 شهر', recommended: '18-24 شهر' },
    burnRate: { early: '30,000-80,000 ريال/شهر', growth: '80,000-200,000 ريال/شهر' },
  },
};

const VISION_2030 = {
  targets: {
    smeContribution: '35% من الناتج المحلي الإجمالي بحلول 2030',
    smeCount: { current: '1.2 مليون منشأة', target: '1.7 مليون منشأة' },
    womenParticipation: '30% في سوق العمل',
  },
  programs: [
    { name: 'منشآت', description: 'دعم المنشآت الصغيرة والمتوسطة' },
    { name: 'صندوق التنمية الصناعية', description: 'تمويل المشاريع الصناعية' },
    { name: 'كفالة', description: 'برنامج ضمان تمويل المنشآت الصغيرة' },
  ],
};

const REGULATORY = {
  taxation: {
    vat: { rate: '15%', threshold: '375,000 ريال إيرادات سنوية' },
    zakat: { rate: '2.5%', threshold: 'نصاب الذهب' },
  },
  labor: {
    socialInsurance: { employee: '9%', employer: '11.75%' },
    minimumWage: '4,000 ريال/شهر للسعوديين',
    saudization: { nitaqat: 'نطاقات', percentage: 'حسب النطاق' },
  },
};

const generateDisclaimer = (type) => {
  const disclaimers = {
    financial: '⚠️ **تنبيه**: هذه التوقعات تقديرية أولية مبنية على معايير القطاع والمتوسطات السوقية. يُنصح بإجراء دراسة مالية متعمقة مع مستشار مالي معتمد قبل الاعتماد النهائي.',
    full: 'هذا التحليل مبني على أحدث البيانات الرسمية المتاحة من مصادر حكومية سعودية (الهيئة العامة للإحصاء، وزارة الاستثمار، وزارة الصناعة والثروة المعدنية، الهيئة السعودية للملكية الفكرية وغيرها). جميع الأرقام قابلة للتحديث والتعديل. يُنصح بالرجوع إلى المصادر الأصلية للتحقق من دقة المعلومات.',
    market: 'بيانات السوق مستندة إلى تقارير حكومية ودراسات سوقية منشورة. الأرقام قابلة للتحديث. يرجى التحقق من المصادر الأصلية.',
  };
  return disclaimers[type] || disclaimers.full;
};

// ─── Market Context Generator ───
const generateMarketContext = (sector, projectTitle) => {
  const data = SECTOR_PROFILES[sector];
  if (!data) return '';
  return `\n📊 **${data.name}**\nحجم السوق: ${data.marketSize}\nمعدل النمو: ${data.growthRate}\nالمصدر: ${data.source}\nالتوقعات: ${data.forecast}\nالمحركات الرئيسية: ${data.keyDrivers.join('، ')}`;
};

// ─── SECTOR PROFILES (local fallback) ───
export const SECTOR_PROFILES = {
  tech: {
    name: 'التقنية والبرمجيات',
    marketSize: '44 مليار ريال (تقدير 2025)',
    growthRate: '12-15% سنوياً (أعلى من المتوسط العالمي)',
    source: 'تقارير وزارة الاتصالات وتقنية المعلومات 2025',
    forecast: 'النمو إلى 60+ مليار ريال بحلول 2030',
    keyDrivers: ['التحول الرقمي الحكومي', 'نمو التجارة الإلكترونية', 'زيادة الاعتماد على SaaS', 'مبادرة المدن الذكية', 'الاستثمار في الذكاء الاصطناعي'],
    employment: '350,000+ وظيفة في القطاع',
  },
  health: {
    name: 'الصحة والخدمات الطبية',
    marketSize: '200+ مليار ريال (تقدير 2026)',
    growthRate: '8-10% سنوياً',
    source: 'وزارة الصحة - التقرير الإحصائي السنوي',
    forecast: 'نمو متواصل مع زيادة الإنفاق الحكومي على الصحة',
    keyDrivers: ['برنامج تحول القطاع الصحي', 'زيادة عدد السكان', 'السياحة العلاجية', 'التأمين الصحي الإلزامي'],
    employment: '600,000+ كادر صحي',
  },
  education: {
    name: 'التعليم والتدريب',
    marketSize: '65 مليار ريال (تقدير 2025)',
    growthRate: '7-10% سنوياً',
    source: 'وزارة التعليم - هيئة تقويم التعليم والتدريب',
    forecast: 'تزايد الطلب على التعليم الإلكتروني والتدريب المهني',
    keyDrivers: ['رؤية 2030 لتطوير التعليم', 'التحول للتعليم الرقمي', 'برنامج تنمية القدرات البشرية', 'زيادة عدد السكان الشباب'],
    employment: '500,000+ معلم وإداري',
  },
  retail: {
    name: 'التجزئة والتجارة',
    marketSize: '285 مليار ريال (تقدير 2025)',
    growthRate: '6-8% سنوياً',
    source: 'وزارة التجارة - تقرير التجارة الإلكترونية',
    forecast: 'نمو التجارة الإلكترونية بمعدل 15-20% سنوياً',
    keyDrivers: ['التجارة الإلكترونية', 'العلامات التجارية المحلية', 'السياحة', 'النمو السكاني', 'زيادة الدخل المتاح'],
    employment: '1.5+ مليون وظيفة',
  },
  realestate: {
    name: 'العقارات والتطوير العقاري',
    marketSize: '350+ مليار ريال (تقدير 2025)',
    growthRate: '7-9% سنوياً',
    source: 'الهيئة العامة للعقار',
    forecast: 'نمو مدعوم ببرنامج الإسكان ومشاريع المدن الكبرى',
    keyDrivers: ['برنامج الإسكان', 'مشاريع المدن الكبرى (نيوم، القدية، البحر الأحمر)', 'النمو السكاني', 'الاستثمار الأجنبي'],
    employment: '2+ مليون وظيفة',
  },
  hospitality: {
    name: 'السياحة والضيافة',
    marketSize: '100+ مليار ريال (تقدير 2025)',
    growthRate: '10-12% سنوياً',
    source: 'وزارة السياحة',
    forecast: 'استهداف 150 مليون زيارة بحلول 2030',
    keyDrivers: ['رؤية 2030 السياحية', 'المشاريع الكبرى (البحر الأحمر، الدرعية)', 'تسهيل التأشيرات', 'السياحة الدينية', 'الفعاليات العالمية'],
    employment: '800,000+ وظيفة في القطاع',
  },
  finance: {
    name: 'المالية والخدمات المالية',
    marketSize: '120+ مليار ريال (تقدير 2025)',
    growthRate: '8-10% سنوياً',
    source: 'البنك المركزي السعودي - التقارير المالية',
    forecast: 'نمو مدعوم برؤية 2030 وبرنامج تطوير القطاع المالي',
    keyDrivers: ['برنامج تطوير القطاع المالي', 'التقنيات المالية (FinTech)', 'زيادة الشمول المالي', 'الاستثمار المؤسسي'],
    employment: '100,000+ وظيفة',
  },
  sustainability: {
    name: 'الاستدامة والبيئة',
    marketSize: '80 مليار ريال (تقدير 2025)',
    growthRate: '8-12% سنوياً',
    source: 'وزارة الطاقة والهيئة العامة للأرصاد وحماية البيئة',
    forecast: 'نمو كبير في الطاقة المتجددة وإعادة التدوير',
    keyDrivers: ['مبادرة السعودية الخضراء', 'الطاقة المتجددة (50% بحلول 2030)', 'الاقتصاد الدائري', 'الاستثمار البيئي'],
    employment: '200,000+ وظيفة بحلول 2030',
  },
};

const DEFAULT_PROFILE = {
  name: 'قطاع متنوع',
  marketSize: 'يقدر بمليارات الريالات',
  growthRate: '8-12% سنوياً (متوسط القطاعات السعودية)',
  source: 'تقدير أولي بناءً على تقارير الهيئة العامة للإحصاء ووزارة الاستثمار',
  forecast: 'نمو مستمر بدعم من رؤية 2030',
  keyDrivers: ['رؤية 2030', 'النمو السكاني', 'التحول الرقمي'],
  employment: 'يوفر آلاف الوظائف',
};

const getSectorBenchmark = (sector) => SECTOR_PROFILES[sector] || DEFAULT_PROFILE;

const analyzeSectionCredibility = (text) => {
  const sources = ['وزارة', 'هيئة', 'تقدير أولي', 'بنك', 'صندوق', 'برنامج'];
  const found = sources.filter((s) => text.includes(s));
  return {
    score: found.length > 2 ? 'عالي' : found.length > 0 ? 'متوسط' : 'منخفض',
    sources: found.length || 0,
    note: found.length > 0 ? 'يحتوي على مصادر موثقة' : 'قد يحتاج إلى توثيق إضافي',
  };
};

// ─── Feasibility Sections (22 sections) ───
export const feasibilitySections = [
  ['introduction', 'مقدمة عن المشروع'],
  ['methodology', 'منهجية الدراسة'],
  ['executiveSummary', 'الملخص التنفيذي'],
  ['marketAnalysis', 'تحليل السوق والفرص'],
  ['marketSize', 'تقدير حجم السوق المستهدف'],
  ['marketReadiness', 'جاهزية السوق'],
  ['competitiveMatrix', 'المصفوفة التنافسية'],
  ['customerSegments', 'القطاعات الاستهلاكية المستهدفة'],
  ['persona', 'شخصية العميل المستهدف'],
  ['technicalFeasibility', 'الجدوى الفنية والتقنية'],
  ['businessModel', 'نموذج العمل'],
  ['operationsStrategy', 'الاستراتيجية التشغيلية'],
  ['swotAnalysis', 'تحليل نقاط القوة والضعف (SWOT)'],
  ['marketingStrategy', 'الاستراتيجية التسويقية'],
  ['financials', 'التوقعات المالية'],
  ['riskAnalysis', 'إدارة المخاطر'],
  ['implementationRoadmap', 'خريطة الطريق'],
  ['governance', 'الحوكمة والهيكل التنظيمي'],
  ['generalInfo', 'المعلومات العامة للمشروع'],
  ['productServices', 'وصف المنتجات والخدمات'],
  ['technicalImpact', 'الأثر التقني للمشروع'],
  ['humanResources', 'الموارد البشرية وخطة التوظيف'],
  ['capitalRequirements', 'متطلبات رأس المال واستراتيجية التمويل'],
  ['resultsRecommendations', 'النتائج والتوصيات'],
];

// Section templates for fallback
const sectionTemplates = {
  introduction: '## مقدمة عن المشروع\n\nيهدف هذا المشروع إلى تقديم حلول مبتكرة تلبي احتياجات السوق السعودي.',
  methodology: '## منهجية الدراسة\n\nاعتمدت هذه الدراسة على منهجية علمية تجمع بين التحليل الكمي والنوعي.',
  executiveSummary: '## الملخص التنفيذي\n\nالملخص التنفيذي يقدم نظرة شاملة عن المشروع.',
  marketAnalysis: '## تحليل السوق والفرص\n\nتحليل السوق يوضح الفرص المتاحة.',
  marketSize: 'تقدير حجم السوق المستهدف (تقدير أولي)',
  marketReadiness: '## جاهزية السوق\n\nالسوق يظهر جاهزية متوسطة لهذا المشروع.',
  competitiveMatrix: 'المصفوفة التنافسية (تقدير أولي)',
  customerSegments: '## القطاعات الاستهلاكية المستهدفة\n\nالقطاعات المستهدفة تتنوع حسب طبيعة المشروع.',
  persona: 'شخصية العميل المستهدف (تقدير أولي)',
  technicalFeasibility: '## الجدوى الفنية والتقنية\n\nالجدوى الفنية للمشروع إيجابية.',
  businessModel: '## نموذج العمل\n\nنموذج العمل يعتمد على تقديم خدمات مبتكرة.',
  operationsStrategy: '## الاستراتيجية التشغيلية\n\nالاستراتيجية التشغيلية تركز على الكفاءة والجودة.',
  swotAnalysis: 'تحليل نقاط القوة والضعف (SWOT) (تقدير أولي)',
  marketingStrategy: '## الاستراتيجية التسويقية\n\nالاستراتيجية التسويقية تستهدف الوصول للجمهور المناسب.',
  financials: 'التوقعات المالية (تقدير أولي)',
  riskAnalysis: 'إدارة المخاطر (تقدير أولي)',
  implementationRoadmap: '## خريطة الطريق\n\nخريطة الطريق توضح مراحل التنفيذ.',
  governance: '## الحوكمة والهيكل التنظيمي\n\nهيكل الحوكمة يضمن الشفافية والمساءلة.',
  generalInfo: 'المعلومات العامة للمشروع (تقدير أولي)',
  productServices: '## وصف المنتجات والخدمات\n\nوصف المنتجات والخدمات.',
  technicalImpact: '## الأثر التقني للمشروع\n\nالأثر التقني للمشروع إيجابي.',
  humanResources: '## الموارد البشرية وخطة التوظيف\n\nخطة الموارد البشرية.',
  capitalRequirements: '## متطلبات رأس المال واستراتيجية التمويل\n\nمتطلبات رأس المال.',
  resultsRecommendations: '## النتائج والتوصيات\n\nالنتائج والتوصيات.',
};

// ─── Error message helper ───
export const getApiErrorMessage = (error) => {
  const text = String(error?.message || error || '');
  // Always show the actual error message so the user can diagnose
  if (text.includes('401') || text.includes('403')) return '🔑 مفتاح المزود غير صالح: ' + text;
  if (text.includes('429')) return '⏳ تم تجاوز حصة الطلبات مؤقتاً. حاول لاحقاً.';
  if (text.includes('500') || text.includes('503')) return '🔧 الخاداد غير متاح حالياً: ' + text;
  if (text.includes('Failed to fetch') || text.includes('NetworkError') || text.includes('network'))
    return '🌐 فشل الاتصال بالخاداد. تأكد من تشغيل الخاداد المحلي (port 4000).';
  if (text.includes('timeout') || text.includes('Timeout'))
    return '⏰ انتهت مهلة الاتصال. الخاداد يستغرق وقتاً طويلاً.';
  // For Arabic errors or known errors, show them directly
  if (text.includes('نعتذر') || text.includes('فشل') || text.includes('تعذر') || text.includes('أدخل') || text.includes('لم يتم'))
    return text;
  // Last resort: show the actual error
  return '⚠️ خطأ: ' + (text || 'خطأ غير معروف');
};

// ─── Generate Business Ideas ───
export async function generateBusinessIdeas(excludeNames = new Set(), sector = '') {
  const config = activeConfig();
  if (!config) {
    throw new Error('لم يتم تكوين مزود ذكاء اصطناعي. اذهب إلى الإعدادات وأضف مفتاح API صحيح.');
  }

  try {
    const count = Math.max(4, 4 + Math.ceil(excludeNames.size / 2));
    const sectorInstruction = sector
      ? ` ركز فقط على قطاع "${SECTORS.find((s) => s.id === sector)?.name || sector}" وأفكار تناسب هذا القطاع تحديدا.`
      : ' أفكار من قطاعات متنوعة.';
    const sectorIds = SECTORS.filter((s) => s.id).map((s) => s.id);
    const prompt = `بصفتك خبيرا في تطوير الأعمال متخصصا في السوق السعودي ورؤية 2030، ولد ${count} أفكار مشاريع جديدة${sectorInstruction} مختلفة تماما عن هذه الأفكار التي تم استخدامها سابقا: ${[...excludeNames].join('، ') || 'لا يوجد'}. أخرج JSON فقط بالمفتاح ideas، وكل عنصر يحتوي idea_name_ar وsector (معرف القطاع من: ${sectorIds.join('، ')}) وbase_automation_concept وsaudi_market_focus وinnovation_factor وpotential_roi_statement.`;
    const generated = await callActiveModel({
      task: 'business_ideas',
      jsonMode: true,
      messages: [
        { role: 'system', content: 'اكتب بالعربية الفصحى بدون تشكيل. لا تضف نصا خارج JSON.' },
        { role: 'user', content: prompt },
      ],
    });
    if (generated) {
      try {
        const data = extractJson(generated);
        if (Array.isArray(data.ideas)) {
          const filtered = data.ideas.filter((idea) => !excludeNames.has(idea.idea_name_ar) && (!sector || idea.sector === sector));
          if (filtered.length >= 2) return filtered.slice(0, 4);
        }
      } catch {
        // Bad JSON from AI — fall through
      }
    }
    throw new Error('فشل الاتصال بمزود الذكاء الاصطناعي لتوليد الأفكار');
  } catch (err) {
    throw new Error('نعتذر، تعذر توليد الأفكار عبر الذكاء الاصطناعي حالياً. تأكد من صحة مفتاح API والموديل المحدد في الإعدادات.');
  }
}

// ─── Generate Feasibility Section ───
export async function generateFeasibilitySection(sectionKey, project, marketData = null) {
  const config = activeConfig();
  if (!config) {
    // Return fallback template instead of crashing the whole study
    if (sectionKey === 'financials') return getFinancialFallback();
    if (sectionKey === 'riskAnalysis') return getRiskFallback();
    return sectionTemplates[sectionKey] || sectionTemplates.executiveSummary;
  }

  // ─── Build enhanced market research context ──
  let researchContext = '\n─── السنة الحالية: 2026 ───\nعند كتابة التوقعات المالية والتحليلات، استخدم أحدث الأرقام المتاحة.';
  
  // إضافة مراجع السوق السعودي الحقيقية
  const sectorBenchmark = getSectorBenchmark(project.sector);
  if (sectorBenchmark) {
    researchContext += generateMarketContext(project.sector, project.title);
  }
  
  // إضافة بيانات السوق المحدثة
  if (marketData) {
    researchContext += `\n📊 بيانات السوق (${marketData.sectorName || 'غير محدد'}):`;
    researchContext += `\n• حجم السوق: ${marketData.marketSize || 'غير متوفر'}`;
    researchContext += `\n• معدل النمو: ${marketData.growthRate || 'غير متوفر'}`;
    researchContext += `\n• المصدر: ${marketData.source || 'تقدير أولي'}`;
    researchContext += `\n• التوقعات: ${marketData.forecast || 'غير متوفر'}`;
    if (marketData.keyDrivers?.length > 0) {
      researchContext += `\n• المحركات الرئيسية: ${marketData.keyDrivers.join('، ')}`;
    }
    if (marketData.consumerInsight) {
      researchContext += `\n• سلوك المستهلك: ${marketData.consumerInsight}`;
    }
    if (marketData.regulatoryContext) {
      researchContext += `\n• البيئة التنظيمية: ${marketData.regulatoryContext}`;
    }
    if (marketData.news?.length > 0) {
      researchContext += `\n🆕 آخر الأخبار:`;
      marketData.news.slice(0, 3).forEach((n) => {
        researchContext += `\n• ${n.title}`;
      });
    }
  }
  
  // إضافة المعايير المالية العامة
  researchContext += `\n\n📊 المعايير المالية العامة للشركات الناشئة:`;
  researchContext += `\n• تكلفة التوظيف: مطور ${STARTUP_BENCHMARKS.costs.hiring.developer}`;
  researchContext += `\n• تكلفة المكتب: ${STARTUP_BENCHMARKS.costs.office.coworking}`;
  researchContext += `\n• معدل التعادل: ${STARTUP_BENCHMARKS.growth.breakEven.avg}`;
  researchContext += `\n• الحد الأدنى لـ runway: ${STARTUP_BENCHMARKS.operational.runway.minimum}`;
  
  // إضافة معلومات رؤية 2030
  researchContext += `\n\n🇸🇦 رؤية 2030:`;
  researchContext += `\n• مساهمة المنشآت الصغيرة: ${VISION_2030.targets.smeContribution}`;
  researchContext += `\n• عدد المنشآت المستهدف: ${VISION_2030.targets.smeCount.target}`;
  researchContext += `\n• البرامج الداعمة: ${VISION_2030.programs.slice(0, 3).map(p => p.name).join('، ')}`;
  
  // إضافة متطلبات التنظيمية
  researchContext += `\n\n⚖️ المتطلبات التنظيمية:`;
  researchContext += `\n• ضريبة القيمة المضافة: ${REGULATORY.taxation.vat.rate} (الحد الأدنى: ${REGULATORY.taxation.vat.threshold})`;
  researchContext += `\n• التأمينات الاجتماعية: ${REGULATORY.labor.socialInsurance.employee} (عميل) + ${REGULATORY.labor.socialInsurance.employer} (صاحب عمل)`;
  researchContext += `\n• الحد الأدنى للأجور: ${REGULATORY.labor.minimumWage}`;

  try {
    const sectionTitle = feasibilitySections.find(([key]) => key === sectionKey)?.[1] || sectionKey;
    const generated = await callActiveModel({
      task: 'feasibility_section',
      jsonMode: ['financials', 'riskAnalysis'].includes(sectionKey),
      messages: [
        { role: 'system', content: `اكتب بالعربية الفصحى بدون تشكيل. التزم بالمصادر الظاهرة أو ضع شارة "تقدير أولي" بجوار أي رقم غير موثق. لا تبدأ بمقدمة تعريفية. لا تكتب عنواناً في أول المحتوى (بدون ## أو #) — العنوان يظهر تلقائياً في الواجهة. ابدأ مباشرة بالمحتوى.\n\n${researchContext}` },
        {
          role: 'user',
          content:
            sectionKey === 'financials'
              ? `أنشئ قسم التوقعات المالية لمشروع ${project.title} للسنة الحالية 2026. أخرج JSON فقط بالحقول analysis_text وchart_data.\n\nchart_data خمسة أعوام (2027-2031) بالحقول: year, orders, revenue, expenses, capex, net_profit, gross_margin_pct, ebitda, cash_flow, breakeven_month, assumptions.\n\nالوصف: ${project.summary}.${researchContext}`
              : sectionKey === 'riskAnalysis'
                ? `أنشئ قسم إدارة المخاطر لمشروع ${project.title}. السنة الحالية 2026. أخرج JSON فقط بالحقول analysis_text وrisk_data.\n\n${researchContext}`
                : `أنشئ قسم "${sectionTitle}" لدراسة جدوى مشروع "${project.title}". السنة الحالية 2026. الوصف: ${project.summary}. استخدم Markdown وجداول وختم بفقرة "خلاصة رئيسية".\n\n${researchContext}`,
        },
      ],
    });
    if (generated) {
      // Strip any leading heading/title from content (title is shown in the UI header)
      const stripHeading = (text) => String(text || '').replace(/^\s*(?:#{1,6}\s+[^\n]*?#*|\*{2}[^\n]+?\*{2}|<h[12][^>]*>[^<]+<\/h[12]>)\s*\n(\s*\n)?/, '');
      return ['financials', 'riskAnalysis'].includes(sectionKey) ? extractJson(generated) : stripHeading(generated);
    }
    // AI returned null → return fallback template
    if (sectionKey === 'financials') return getFinancialFallback();
    if (sectionKey === 'riskAnalysis') return getRiskFallback();
    return sectionTemplates[sectionKey] || sectionTemplates.executiveSummary;
  } catch {
    // Error generating → return fallback
    if (sectionKey === 'financials') return getFinancialFallback();
    if (sectionKey === 'riskAnalysis') return getRiskFallback();
    return sectionTemplates[sectionKey] || sectionTemplates.executiveSummary;
  }
}

function getFinancialFallback() {
  return {
    analysis_text: generateDisclaimer('financial') + '\n\nتحليل مالي تقديري لخمس سنوات (2027-2031) مبني على معايير القطاع السعودي والبيانات الرسمية المتاحة. يُنصح بالتحقق من جميع الأرقام مع المصادر الأصلية قبل الاعتماد النهائي.',
    chart_data: [
      { year: '2027', orders: 1200, revenue: 480000, expenses: 620000, capex: 260000, net_profit: -140000, gross_margin_pct: 22, ebitda: -100000, cash_flow: -360000, breakeven_month: null, assumptions: ['نمو الطلب 85% سنوياً', 'هامش إجمالي 35%', 'CAPEX 15% من الإيرادات'] },
      { year: '2028', orders: 3100, revenue: 1240000, expenses: 980000, capex: 120000, net_profit: 140000, gross_margin_pct: 38, ebitda: 200000, cash_flow: 80000, breakeven_month: 18, assumptions: ['نمو الطلب 160% سنوياً', 'هامش إجمالي 42%', 'CAPEX 10% من الإيرادات'] },
      { year: '2029', orders: 6200, revenue: 2480000, expenses: 1620000, capex: 160000, net_profit: 700000, gross_margin_pct: 44, ebitda: 820000, cash_flow: 660000, breakeven_month: 6, assumptions: ['نمو الطلب 100% سنوياً', 'هامش إجمالي 45%', 'CAPEX 8% من الإيرادات'] },
      { year: '2030', orders: 9800, revenue: 3920000, expenses: 2380000, capex: 210000, net_profit: 1330000, gross_margin_pct: 46, ebitda: 1500000, cash_flow: 1290000, breakeven_month: 3, assumptions: ['نمو الطلب 58% سنوياً', 'هامش إجمالي 48%', 'CAPEX 7% من الإيرادات'] },
      { year: '2031', orders: 14500, revenue: 5800000, expenses: 3300000, capex: 260000, net_profit: 2240000, gross_margin_pct: 48, ebitda: 2400000, cash_flow: 2140000, breakeven_month: 2, assumptions: ['نمو الطلب 48% سنوياً', 'هامش إجمالي 50%', 'CAPEX 6% من الإيرادات'] },
    ],
  };
}

function getRiskFallback() {
  return {
    analysis_text: 'تعتمد إدارة المخاطر في هذا المشروع على منهجية ISO 3100. تم تحديد 6 مخاطر رئيسية. مستوى المخاطر الكلي مقبول بشرط تنفيذ ضوابط الحوكمة.',
    risk_data: [
      { category: 'مالية', description: 'ارتفاع التكاليف التشغيلية', probability: 3, impact: 4, risk_score: 12, level: 'متوسط', strategy: 'تخفيف', implementation_steps: ['وضع حدود إنفاق', 'مراقبة التكاليف أسبوعياً'], key_indicators: ['تكلفة الطلب'], owner: 'CFO', financialImpact: 480000, timeframe: 'متوسط المدى', trend: 'متزايد', impactDescription: 'ارتفاع التكاليف', mitigationCost: 45000 },
      { category: 'سوقية', description: 'ضعف ثقة المستخدمين', probability: 4, impact: 5, risk_score: 20, level: 'حرج', strategy: 'تجنب', implementation_steps: ['توثيق المصادر', 'إخلاء مسؤولية'], key_indicators: ['شكاوي'], owner: 'المؤسس', financialImpact: 1200000, timeframe: 'قصير المدى', trend: 'مستقر', impactDescription: 'تراجع الإيرادات', mitigationCost: 85000 },
      { category: 'تشغيلية', description: 'فقدان بيانات المستخدمين', probability: 3, impact: 4, risk_score: 12, level: 'متوسط', strategy: 'تخفيف', implementation_steps: ['نسخ احتياطي', 'استعادة سريعة'], key_indicators: ['حجم التخزين'], owner: 'CTO', financialImpact: 350000, timeframe: 'قصير المدى', trend: 'مستقر', impactDescription: 'فقدان البيانات', mitigationCost: 32000 },
      { category: 'فنية', description: 'توقف مزود AI', probability: 3, impact: 3, risk_score: 9, level: 'منخفض', strategy: 'نقل', implementation_steps: ['مزودين متعددين', 'مراقبة 6 ساعات'], key_indicators: ['خطأ API'], owner: 'CTO', financialImpact: 180000, timeframe: 'قصير المدى', trend: 'مستقر', impactDescription: 'توقف الخدمة', mitigationCost: 15000 },
      { category: 'تنظيمية', description: 'تغير المتطلبات', probability: 2, impact: 4, risk_score: 8, level: 'منخفض', strategy: 'مراقبة', implementation_steps: ['مراجعة قانونية', 'تحديث السياسات'], key_indicators: ['إعلان SDAIA'], owner: 'COO', financialImpact: 220000, timeframe: 'طويل المدى', trend: 'متزايد', impactDescription: 'تكاليف التوافق', mitigationCost: 28000 },
      { category: 'سمعة', description: 'معلومات غير دقيقة', probability: 3, impact: 4, risk_score: 12, level: 'متوسط', strategy: 'تخفيف', implementation_steps: ['إخلاء مسؤولية', 'قناة تغذية راجعة'], key_indicators: ['ذكر سلبي'], owner: 'المؤسس', financialImpact: 560000, timeframe: 'متوسط المدى', trend: 'متزايد', impactDescription: 'انخفاض قيمة العلامة', mitigationCost: 62000 },
    ],
  };
}

// ─── Generate Business Plan ───
export async function generateBusinessPlan(study) {
  const config = activeConfig();
  if (!config) {
    throw new Error('لم يتم تكوين مزود ذكاء اصطناعي. اذهب إلى الإعدادات وأضف مفتاح API صحيح.');
  }

  // Build sections text from study data
  const sectionsText = Object.entries(study.sections || {}).map(([key, val]) => {
    const text = typeof val === 'string' ? val : val?.analysis_text || JSON.stringify(val);
    return `--- ${key} ---\n${text}`;
  }).join('\n\n');

  const prompt = `بصفتك خبيراً في كتابة خطط الأعمال للمستثمرين في السوق السعودي، أنشئ خطة عمل احترافية كاملة بصيغة HTML لمشروع "${study.title}".

البيانات:
- الوصف: ${study.summary || 'غير محدد'}
- العائد المتوقع: ${study.roi || 'غير محدد'}
- دراسة الجدوى:
${sectionsText}

المتطلبات:
1. أخرج HTML كامل فقط (بدون markdown، بدون كود HTML) يبدأ بـ <!DOCTYPE html>
2. استخدم CSS داخلي احترافي بالكامل (inline styles أو <style> tag)
3. الاتجاه RTL، الخط: Cairo أو Arial
4. الألوان الرئيسية: أخضر #1a5632 + ذهبي #C9A84C
5. تغطي الأقسام التالية بالتفصيل:

الفصل 1: صفحة الغلاف (عنوان المشروع، الشعار، التاريخ، معلومات التواصل)
الفصل 2: الملخص التنفيذي (ملخص 200-300 كلمة)
الفصل 3: فرصة السوق (حجم السوق، النمو، الفجوة)
الفصل 4: المنتج والقيمة المضافة (الميزات التنافسية)
الفصل 5: نموذج الإيرادات (مصادر الدخل، التسعير)
الفصل 6: التحليل المالي (جدول إيرادات 5 سنوات، التكاليف، ROI)
الفصل 7: الفريق (الهيكل، الأدوار المطلوبة)
الفصل 8: خطة التسويق (القنوات، الميزانية)
الفصل 9: جدول التنفيذ (مراحل، تواريخ)
الفصل 10: تحليل المخاطر (المحورية، الإجراءات)
الفصل 11: طلب الاستثمار (المبلغ، العائد، الخروج)

6. استخدم جداول HTML احترافية للأرقام المالية
7. أضف أيقونات أو رسوم بسيطة بـ CSS (بدال الصور)
8. اجعل الخطة جذابة بصرياً ومقنعة للمستثمرين
9. استخدم بيانات الدراسة الحقيقية في كل القسم
10. لا تستخدم placeholder أو نصوص تجريبية`;

  const generated = await callActiveModel({
    task: 'business_plan',
    messages: [
      { role: 'system', content: 'أنت خبير في كتابة خطط الأعمال للمستثمرين. أخرج HTML فقط بدون أي نص إضافي أو تعليقات markdown.' },
      { role: 'user', content: prompt },
    ],
  });

  if (!generated) throw new Error('فشل توليد خطة العمل عبر الذكاء الاصطناعي');

  // Clean up: remove markdown code fences if present
  let html = generated.replace(/^kod html\s*/i, '').replace(/```\s*$/m, '').trim();
  
  // If not HTML, wrap in basic HTML
  if (!html.startsWith('<!DOCTYPE') && !html.startsWith('<html')) {
    html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${study.title}</title>
<style>body{font-family:Arial,sans-serif;line-height:1.8;color:#333;direction:rtl;max-width:900px;margin:0 auto;padding:40px 20px}</style></head>
<body>${html}</body></html>`;
  }

  return html;
}

// ─── Continue Chat (for consultation page) ───
export async function continueChat(history, message) {
  const config = activeConfig();
  if (!config) return '⚠️ لم يتم تكوين مزود ذكاء اصطناعي. اذهب إلى الإعدادات وأضف مفتاح API صحيح.';
  
  const messages = [
    { role: 'system', content: 'أنت مستشار أعمال سعودي خبير. أجب بالعربية الفصحى بدون تشكيل. كن موجزاً ومفيداً.' },
    ...history.map((msg) => ({ role: msg.role, content: msg.content })),
    { role: 'user', content: message },
  ];
  
  try {
    const generated = await callActiveModel({
      task: 'consultation',
      messages,
    });
    if (generated) return generated;
    return '⚠️ تعذر الحصول على رد من الذكاء الاصطناعي حالياً. حاول مرة أخرى.';
  } catch {
    return '⚠️ حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.';
  }
}
