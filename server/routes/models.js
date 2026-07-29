import { Router } from 'express';
import { fetchModels, PROVIDERS } from '../services/aiService.js';

const router = Router();

// ─── POST /api/models ──────────────────────────────────────────────
router.post('/models', async (req, res) => {
  try {
    const { provider, apiKey, baseUrl } = req.body;

    if (!apiKey?.trim()) {
      return res.status(400).json({ error: '❌ مفتاح API مطلوب' });
    }
    if (!provider || !PROVIDERS[provider]) {
      return res.status(400).json({
        error: '❌ مزود غير معروف',
        availableProviders: Object.keys(PROVIDERS),
      });
    }

    const models = await fetchModels(provider, apiKey.trim(), baseUrl);
    res.json({ success: true, models, provider });
  } catch (err) {
    console.error('Models fetch error:', err);
    res.status(500).json({ error: err.message || '❌ فشل جلب النماذج' });
  }
});

// ─── GET /api/providers ────────────────────────────────────────────
router.get('/providers', (req, res) => {
  const info = Object.entries(PROVIDERS).map(([key, val]) => ({
    id: key,
    label: val.label,
    baseUrl: val.baseUrl,
  }));
  res.json({ success: true, providers: info });
});

export default router;
