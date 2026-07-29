"use strict";

const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { requireAuth } = require('./auth.cjs');
const { getClient, isConfigured } = require('./supabase.cjs');

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ════════════════════════════════════════════════════════════
// 🔒 طبقات الحماية (Security Layers)
// ════════════════════════════════════════════════════════════

// 1. Helmet — رؤوس أمان HTTP
app.use(helmet({
  contentSecurityPolicy: false, // نعطّل CSP مؤقتاً لخدمة الصفحات
  crossOriginEmbedderPolicy: false,
}));

// 2. CORS — فقط من النطاق المسموح
app.use(cors({
  origin: [
    FRONTEND_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4000',
    'http://127.0.0.1:4000',
  ].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Rate Limiting — منع الهجمات الجماعية
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 200, // حد أقصى 200 طلب لكل 15 دقيقة
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '❌ تجاوزت حد الطلبات — حاول بعد 15 دقيقة' },
});
app.use('/api', apiLimiter);

// Rate Limiting أشد لطلبات المصادقة
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 محاولات فقط
  message: { error: '❌ محاولات كثيرة — حاول بعد 15 دقيقة' },
});

// 4. Body parser بحجم محدود
app.use(express.json({ limit: '5mb' }));

// 5. منع تسريب معلومات السيرفر
app.disable('x-powered-by');

// ════════════════════════════════════════════════════════════
// 📋 السجلات
// ════════════════════════════════════════════════════════════
function log(emoji, msg) {
  console.log(`${emoji} [${new Date().toISOString()}] ${msg}`);
}

// ════════════════════════════════════════════════════════════
// 🌐 نقاط عامة (لا تحتاج مصادقة)
// ════════════════════════════════════════════════════════════

// —— Health Check ——
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '2.0.0-secure' });
});

// —— Provider defaults ——
const PROVIDER_DEFAULTS = {
  opencode: { baseUrl: 'https://opencode.ai/zen/v1' },
  openrouter: { baseUrl: 'https://openrouter.ai/api/v1' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta' },
};

// —— جلب النماذج من مزود خارجي ——
app.post('/api/models', async (req, res) => {
  const { provider, apiKey, baseUrl } = req.body;
  if (!provider || !apiKey) {
    return res.status(400).json({ error: 'provider and apiKey required' });
  }
  try {
    const providerConfig = PROVIDER_DEFAULTS[provider] || {};
    const providerBaseUrl = baseUrl || providerConfig.baseUrl || '';
    if (!providerBaseUrl) throw new Error(`مزود غير معروف: ${provider}`);

    const apiUrl = provider === 'gemini'
      ? `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
      : `${providerBaseUrl.replace(/\/$/, '')}/models`;

    const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = FRONTEND_URL;
      headers['X-Title'] = 'Business Now';
    }

    const response = await fetch(apiUrl, { headers });
    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      return res.status(200).json({ models: [], error: `${provider} ${response.status}: ${errorText.slice(0, 300)}` });
    }

    const contentType = response.headers.get('content-type') || '';
    let data;
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try { data = JSON.parse(text); } catch { data = { data: [] }; }
    }

    if (provider === 'gemini') {
      const models = (data.models || [])
        .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map(m => ({ id: m.name.replace('models/', ''), name: m.displayName || m.name.replace('models/', '') }));
      return res.json({ models });
    }

    const models = (data.data || []).map(m => ({ id: m.id, name: m.id }));
    return res.json({ models });
  } catch (error) {
    return res.status(200).json({ models: [], error: error.message || 'Unknown error' });
  }
});

// —— توليد النصوص عبر الذكاء الاصطناعي (Proxy) ——
app.post('/api/generate', async (req, res) => {
  const { provider, apiKey, model, messages, prompt, baseUrl } = req.body;
  if (!provider || !apiKey) {
    return res.status(400).json({ error: 'provider and apiKey required' });
  }

  let actualProvider = provider;
  let actualKey = apiKey;
  let actualModel = model || (provider === 'gemini' ? 'gemini-2.0-flash' : 'deepseek-v4-flash-free');
  let actualUrl = baseUrl;

  const reqBody = { model: actualModel, temperature: 0.7 };
  if (messages && Array.isArray(messages) && messages.length > 0) {
    reqBody.messages = messages.map(m => ({ role: m.role || 'user', content: m.content }));
  } else if (prompt) {
    reqBody.messages = [{ role: 'user', content: prompt }];
  } else {
    return res.status(400).json({ error: 'لا يوجد نص للتوليد' });
  }

  try {
    if (actualProvider === 'gemini') {
      const systemMsg = reqBody.messages.find(m => m.role === 'system');
      const userMsgs = reqBody.messages.filter(m => m.role !== 'system');
      const gbody = {
        contents: userMsgs.map(m => ({ role: 'user', parts: [{ text: m.content }] })),
        generationConfig: { temperature: 0.7 },
      };
      if (systemMsg) gbody.system_instruction = { parts: [{ text: systemMsg.content }] };
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(actualModel)}:generateContent?key=${encodeURIComponent(actualKey)}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gbody) }
      );
      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        return res.status(200).json({ error: `Gemini ${response.status}: ${errText.slice(0, 300)}` });
      }
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
      return res.json({ text });
    } else {
      const providerConfig = PROVIDER_DEFAULTS[actualProvider] || PROVIDER_DEFAULTS.opencode;
      const providerBaseUrl = actualUrl || providerConfig.baseUrl;
      const url = `${providerBaseUrl.replace(/\/+$/, '')}/chat/completions`;

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${actualKey}`,
      };
      if (actualProvider === 'openrouter') {
        headers['HTTP-Referer'] = FRONTEND_URL;
        headers['X-Title'] = 'Business Now';
      }

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(reqBody),
        signal: AbortSignal.timeout(120000),
      });
      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        return res.status(200).json({ error: `${actualProvider} ${response.status}: ${errText.slice(0, 300)}` });
      }
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content || '';
      return res.json({ text });
    }
  } catch (err) {
    log('❌', `Proxy error: ${err.message}`);
    res.status(502).json({ error: 'فشل الاتصال بمزود الذكاء الاصطناعي: ' + (err.message || '') });
  }
});

// —— توليد HTML لخطة المستثمر ——
app.post('/api/generate-business-plan-html', (req, res) => {
  const { study } = req.body;
  if (!study) return res.status(400).json({ success: false, error: 'بيانات الدراسة مطلوبة' });

  const { title = 'مشروع', summary = '', sections = {}, roi = '' } = study;
  const today = new Date().toISOString().split('T')[0];
  const esc = (s) => s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '';

  const mdToHtml = (text) => {
    if (!text) return '';
    let h = esc(text);
    h = h.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    h = h.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    h = h.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/^- (.+)$/gm, '<li>$1</li>');
    h = h.replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`);
    h = h.replace(/\n\n/g, '</p><p>');
    h = `<p>${h}</p>`;
    h = h.replace(/<p><(h[1-3]|ul|table)/g, '<$1');
    h = h.replace(/<\/(h[1-3]|ul|table)><\/p>/g, '</$1>');
    return h;
  };

  let chaptersHtml = '';
  const PLAN_SECTIONS = [
    ['executiveSummary', 'الملخص التنفيذي', '🎯'],
    ['marketAnalysis', 'تحليل السوق', '📊'],
    ['marketReadiness', 'جاهزية السوق', '📈'],
    ['competitiveMatrix', 'المصفوفة التنافسية', '⚔️'],
    ['businessModel', 'نموذج العمل', '💼'],
    ['financials', 'التوقعات المالية', '💰'],
    ['riskAnalysis', 'تحليل المخاطر', '⚠️'],
    ['marketingStrategy', 'الاستراتيجية التسويقية', '📣'],
    ['operationsStrategy', 'الخطة التشغيلية', '⚙️'],
    ['implementationRoadmap', 'خريطة الطريق', '🗺️'],
    ['humanResources', 'الموارد البشرية', '👥'],
    ['governance', 'الحوكمة والهيكل', '🏛️'],
  ];

  let n = 1;
  for (const [key, name, icon] of PLAN_SECTIONS) {
    const raw = typeof sections[key] === 'string' ? sections[key] : sections[key]?.analysis_text || '';
    if (raw) {
      chaptersHtml += `
      <div class="chapter">
        <div class="chapter-header">
          <span class="chapter-icon">${icon}</span>
          <h2>${n}. ${name}</h2>
        </div>
        <div class="chapter-body">${mdToHtml(raw)}</div>
      </div>`;
      n++;
    }
  }

  let financialTable = '';
  const chartData = sections.financials?.chart_data || sections.chart_data || [];
  if (Array.isArray(chartData) && chartData.length > 0) {
    financialTable = `
    <div class="chapter">
      <div class="chapter-header"><span class="chapter-icon">📊</span><h2>الجدول المالي التفصيلي</h2></div>
      <table class="finance-table">
        <thead><tr><th>السنة</th><th>الإيرادات</th><th>التكاليف</th><th>صافي الربح</th><th>التدفق النقدي</th></tr></thead>
        <tbody>${chartData.map(d => `<tr><td>${d.year}</td><td>${Number(d.revenue || 0).toLocaleString('ar-SA')} ر.س</td><td>${Number(d.expenses || 0).toLocaleString('ar-SA')} ر.س</td><td>${Number(d.net_profit || 0).toLocaleString('ar-SA')} ر.س</td><td>${Number(d.cash_flow || 0).toLocaleString('ar-SA')} ر.س</td></tr>`).join('')}</tbody>
      </table>
    </div>`;
  }

  const html = `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} — خطة العمل للمستثمرين</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Cairo', Arial, sans-serif; line-height: 1.8; color: #2d3748; direction: rtl; background: #f7fafc; }
  .cover { text-align: center; padding: 80px 40px; background: linear-gradient(135deg, #1a5632 0%, #2d7a4a 50%, #C9A84C 100%); color: #fff; position: relative; overflow: hidden; }
  .cover::before { content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%); }
  .cover h1 { font-size: 2.5em; font-weight: 900; margin-bottom: 15px; text-shadow: 0 2px 4px rgba(0,0,0,0.2); }
  .cover .subtitle { font-size: 1.2em; opacity: 0.9; margin-bottom: 10px; }
  .cover .date { font-size: 0.9em; opacity: 0.7; margin-top: 20px; }
  .cover .badge { display: inline-block; background: rgba(255,255,255,0.2); padding: 8px 24px; border-radius: 50px; margin-top: 15px; font-size: 0.9em; backdrop-filter: blur(5px); }
  .container { max-width: 900px; margin: 0 auto; padding: 40px 20px; }
  .chapter { background: #fff; border-radius: 12px; padding: 30px; margin-bottom: 25px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); border-right: 4px solid #1a5632; }
  .chapter-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #e2e8f0; }
  .chapter-icon { font-size: 1.5em; }
  .chapter-header h2 { color: #1a5632; font-size: 1.3em; font-weight: 700; }
  .chapter-body { color: #4a5568; font-size: 0.95em; }
  .chapter-body h2 { color: #1a5632; font-size: 1.1em; margin: 20px 0 10px; }
  .chapter-body h3 { color: #2d7a4a; font-size: 1em; margin: 15px 0 8px; }
  .chapter-body p { margin-bottom: 12px; }
  .chapter-body ul { margin: 10px 0 10px 20px; }
  .chapter-body li { margin-bottom: 6px; }
  .chapter-body strong { color: #1a5632; }
  .finance-table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 0.9em; }
  .finance-table th { background: #1a5632; color: #fff; padding: 12px 10px; text-align: right; font-weight: 600; }
  .finance-table td { padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right; }
  .finance-table tr:nth-child(even) { background: #f7fafc; }
  .finance-table tr:hover { background: #edf2f7; }
  .roi-badge { display: inline-block; background: linear-gradient(135deg, #C9A84C, #e0c56a); color: #1a5632; padding: 10px 30px; border-radius: 50px; font-size: 1.1em; font-weight: 700; margin: 15px 0; }
  footer { text-align: center; padding: 30px; color: #718096; border-top: 2px solid #e2e8f0; margin-top: 40px; font-size: 0.85em; }
  @media print { .cover { page-break-after: always; } .chapter { page-break-inside: avoid; } body { background: #fff; } }
</style>
</head>
<body>
<div class="cover">
  <h1>${esc(title)}</h1>
  <div class="subtitle">${esc(summary)}</div>
  ${roi ? `<div class="roi-badge">📈 العائد المتوقع: ${esc(roi)}</div>` : ''}
  <div class="badge">📊 خطة عمل احترافية للمستثمرين</div>
  <div class="date">${today}</div>
</div>
<div class="container">
  ${chaptersHtml}
  ${financialTable}
</div>
<footer>
  <p>© ${today} ${esc(title)} — جميع الحقوق محفوظة</p>
  <p>تم إعداد هذه الخطة بواسطة نظام بزنس ناو للذكاء الاصطناعي</p>
</footer>
</body>
</html>`;

  res.json({ success: true, html });
});

// —— تصدير PDF (HTML) ——
app.post('/api/export-business-plan-pdf', (req, res) => {
  const { html } = req.body;
  if (!html) return res.status(400).json({ success: false, error: 'المحتوى مطلوب' });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="BusinessPlan.html"');
  res.send(html);
});

// ════════════════════════════════════════════════════════════
// 🔐 نقاط محمية (تتطلب مصادقة)
// ════════════════════════════════════════════════════════════

// كل النقاط تحت /api/data/ محمية
app.use('/api/data', requireAuth);

// ─── الدراسات (Studies) ───

// جلب كل الدراسات
app.get('/api/data/studies', async (req, res) => {
  try {
    const { data, error } = await getClient()
      .from('studies')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// حفظ دراسة (تحديث أو إضافة)
app.post('/api/data/studies', async (req, res) => {
  try {
    const study = req.body;
    const now = new Date().toISOString();
    if (study.id) {
      // تحديث دراسة موجودة
      const { data, error } = await getClient()
        .from('studies')
        .update({ ...study, updated_at: now })
        .eq('id', study.id)
        .eq('user_id', req.userId)
        .select();
      if (error) throw error;
      return res.json(data?.[0] || study);
    } else {
      // إضافة دراسة جديدة
      const { id, ...rest } = study;
      const { data, error } = await getClient()
        .from('studies')
        .insert({ ...rest, user_id: req.userId, created_at: now, updated_at: now })
        .select();
      if (error) throw error;
      return res.json(data?.[0] || study);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// حذف دراسة
app.delete('/api/data/studies/:id', async (req, res) => {
  try {
    const { error } = await getClient()
      .from('studies')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.userId);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── الاستشارات (Consultations) ───

app.get('/api/data/consultations', async (req, res) => {
  try {
    const { data, error } = await getClient()
      .from('consultations')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/data/consultations', async (req, res) => {
  try {
    const convo = req.body;
    const now = new Date().toISOString();
    if (convo.id) {
      const { data, error } = await getClient()
        .from('consultations')
        .update({ ...convo, updated_at: now })
        .eq('id', convo.id)
        .eq('user_id', req.userId)
        .select();
      if (error) throw error;
      return res.json(data?.[0] || convo);
    } else {
      const { id, ...rest } = convo;
      const { data, error } = await getClient()
        .from('consultations')
        .insert({ ...rest, user_id: req.userId, created_at: now, updated_at: now })
        .select();
      if (error) throw error;
      return res.json(data?.[0] || convo);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/data/consultations/:id', async (req, res) => {
  try {
    const { error } = await getClient()
      .from('consultations')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.userId);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── الأفكار المؤرشفة (Archived Ideas) ───

app.get('/api/data/archived-ideas', async (req, res) => {
  try {
    const { data, error } = await getClient()
      .from('archived_ideas')
      .select('*')
      .eq('user_id', req.userId)
      .order('archived_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/data/archived-ideas', async (req, res) => {
  try {
    const { idea } = req.body;
    const { data, error } = await getClient()
      .from('archived_ideas')
      .insert({
        user_id: req.userId,
        idea,
        idea_name_ar: idea?.idea_name_ar || '',
        archived_at: new Date().toISOString(),
      })
      .select();
    if (error) throw error;
    res.json(data?.[0] || idea);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/data/archived-ideas/:id', async (req, res) => {
  try {
    const { error } = await getClient()
      .from('archived_ideas')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.userId);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── المفضلة (Favorites) ───

app.get('/api/data/favorites', async (req, res) => {
  try {
    const { data, error } = await getClient()
      .from('favorites')
      .select('items')
      .eq('user_id', req.userId)
      .maybeSingle();
    if (error) throw error;
    res.json(data?.items || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/data/favorites', async (req, res) => {
  try {
    const { items } = req.body;
    const { data, error } = await getClient()
      .from('favorites')
      .upsert({ user_id: req.userId, items, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      .select();
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── المحتوى التسويقي (Marketing) ───

app.get('/api/data/marketing', async (req, res) => {
  try {
    const { data, error } = await getClient()
      .from('marketing_content')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/data/marketing', async (req, res) => {
  try {
    const { bundle } = req.body;
    const { data, error } = await getClient()
      .from('marketing_content')
      .insert({ user_id: req.userId, bundle })
      .select();
    if (error) throw error;
    res.json(data?.[0] || bundle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── الأفكار المستخدمة (Used Ideas) ───

app.get('/api/data/used-ideas', async (req, res) => {
  try {
    const { data, error } = await getClient()
      .from('used_ideas')
      .select('names')
      .eq('user_id', req.userId)
      .maybeSingle();
    if (error) throw error;
    res.json(data?.names || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/data/used-ideas', async (req, res) => {
  try {
    const { names } = req.body;
    const { data, error } = await getClient()
      .from('used_ideas')
      .upsert({ user_id: req.userId, names, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      .select();
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── استيراد/تصدير البيانات ───

app.post('/api/data/export', async (req, res) => {
  try {
    const [studies, consultations, archived, marketing, fav, used] = await Promise.all([
      getClient().from('studies').select('*').eq('user_id', req.userId),
      getClient().from('consultations').select('*').eq('user_id', req.userId),
      getClient().from('archived_ideas').select('*').eq('user_id', req.userId),
      getClient().from('marketing_content').select('*').eq('user_id', req.userId),
      getClient().from('favorites').select('items').eq('user_id', req.userId).maybeSingle(),
      getClient().from('used_ideas').select('names').eq('user_id', req.userId).maybeSingle(),
    ]);

    res.json({
      version: 2,
      exportedAt: new Date().toISOString(),
      studies: studies.data || [],
      consultations: consultations.data || [],
      archivedIdeas: archived.data || [],
      marketing: marketing.data || [],
      favorites: fav.data?.items || [],
      usedIdeaNames: used.data?.names || [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/data/import', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || payload.version !== 2) {
      return res.status(400).json({ error: 'ملف الاستيراد غير صالح' });
    }

    // استيراد الدراسات
    if (Array.isArray(payload.studies)) {
      for (const study of payload.studies) {
        const { id, ...rest } = study;
        await getClient().from('studies').upsert(
          { ...rest, user_id: req.userId },
          { onConflict: 'id' }
        );
      }
    }

    if (Array.isArray(payload.consultations)) {
      for (const c of payload.consultations) {
        const { id, ...rest } = c;
        await getClient().from('consultations').upsert({ ...rest, user_id: req.userId }, { onConflict: 'id' });
      }
    }

    if (Array.isArray(payload.archivedIdeas)) {
      for (const a of payload.archivedIdeas) {
        const { id, ...rest } = a;
        await getClient().from('archived_ideas').upsert({ ...rest, user_id: req.userId }, { onConflict: 'id' });
      }
    }

    if (Array.isArray(payload.marketing)) {
      for (const m of payload.marketing) {
        const { id, ...rest } = m;
        await getClient().from('marketing_content').upsert({ ...rest, user_id: req.userId }, { onConflict: 'id' });
      }
    }

    if (Array.isArray(payload.favorites)) {
      await getClient().from('favorites').upsert(
        { user_id: req.userId, items: payload.favorites, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
    }

    if (Array.isArray(payload.usedIdeaNames)) {
      await getClient().from('used_ideas').upsert(
        { user_id: req.userId, names: payload.usedIdeaNames, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
    }

    res.json({ success: true, message: '✅ تم استيراد البيانات بنجاح' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ════════════════════════════════════════════════════════════
// 📁 خدمة الملفات الثابتة (الإنتاج)
// ════════════════════════════════════════════════════════════
app.use(express.static(path.join(__dirname, '..', 'dist')));
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

// ════════════════════════════════════════════════════════════
// ❌ معالجة الأخطاء العامة
// ════════════════════════════════════════════════════════════
app.use((err, _req, res, _next) => {
  log('❌', `خطأ عام: ${err.message}`);
  res.status(500).json({ error: 'خطأ في الخادم', message: process.env.NODE_ENV === 'production' ? '' : err.message });
});

// ════════════════════════════════════════════════════════════
// 🚀 تشغيل الخادم
// ════════════════════════════════════════════════════════════
app.listen(PORT, () => {
  log('🚀', `بزنس ناو API يعمل على http://127.0.0.1:${PORT}`);
  log('🔒', `الأمان: Helmet ✓ Rate-Limit ✓ CORS ✓ Auth ✓`);
});

module.exports = app;
