import { Router } from 'express';
import { callProvider, buildSystemPrompt } from '../services/aiService.js';

const router = Router();

// ─── POST /api/generate ────────────────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const { provider, apiKey, model, prompt, task, baseUrl, endpoint } = req.body;

    if (!apiKey?.trim()) {
      return res.status(400).json({ error: '❌ مفتاح API مطلوب' });
    }
    if (!prompt?.trim()) {
      return res.status(400).json({ error: '❌ النص المطلوب للتوليد' });
    }

    const system = buildSystemPrompt(task || 'general');
    const content = await callProvider(provider || 'gemini', apiKey.trim(), model, prompt, system, baseUrl, endpoint);

    res.json({ success: true, content });
  } catch (err) {
    console.error('Generate error:', err);
    res.status(500).json({ error: err.message || '❌ فشلت عملية التوليد' });
  }
});

// ─── POST /api/generate/ideas ──────────────────────────────────────
router.post('/generate/ideas', async (req, res) => {
  try {
    const { provider, apiKey, model, count = 5 } = req.body;
    const prompt = `قم بتوليد ${count} أفكار مشاريع مبتكرة للسوق السعودي. كل فكرة يجب أن تحتوي على: اسم المشروع، وصف، الفئة المستهدفة، رأس المال التقديري، العائد المتوقع.`;
    const system = buildSystemPrompt('ideas');
    const content = await callProvider(provider || 'gemini', apiKey, model, prompt, system);
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/generate/feasibility ────────────────────────────────
router.post('/generate/feasibility', async (req, res) => {
  try {
    const { provider, apiKey, model, projectName, projectDescription } = req.body;
    const prompt = `أعدد دراسة جدوى شاملة للمشروع التالي:\n\nالاسم: ${projectName}\nالوصف: ${projectDescription}\n\nيجب أن تشمل: ملخص تنفيذي، تحليل السوق، الجدوى المالية، المخاطر، الخطة التشغيلية.`;
    const system = buildSystemPrompt('feasibility');
    const content = await callProvider(provider || 'gemini', apiKey, model, prompt, system);
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/generate/marketing ──────────────────────────────────
router.post('/generate/marketing', async (req, res) => {
  try {
    const { provider, apiKey, model, projectName, projectSummary, platforms } = req.body;
    const targetPlatforms = platforms?.length ? platforms.join('، ') : 'LinkedIn، تويتر، انستقرام';
    const prompt = `صغ محتوى تسويقي للمشروع التالي:\n\nالاسم: ${projectName}\nالوصف: ${projectSummary}\nالمنصات: ${targetPlatforms}\n\nلكل منصة: نص منشور، وصف الصورة، هاشتاقات مقترحة.`;
    const system = buildSystemPrompt('marketing');
    const content = await callProvider(provider || 'gemini', apiKey, model, prompt, system);
    res.json({ success: true, content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
