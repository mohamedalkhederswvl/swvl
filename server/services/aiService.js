import fetch from 'node-fetch';

// ─── Provider Config ───────────────────────────────────────────────
const PROVIDERS = {
  opencode: {
    baseUrl: 'https://opencode.ai/zen/v1',
    label: 'OpenCode',
    headers: (key) => ({ Authorization: `Bearer ${key}` }),
    body: (model, prompt, system) => ({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      max_tokens: 4096,
      temperature: 0.7,
    }),
    extractContent: (data) => data?.choices?.[0]?.message?.content || '',
    extractModels: (data) => (data?.data || []).map((m) => ({ id: m.id, name: m.id })),
  },

  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    label: 'OpenRouter',
    headers: (key) => ({
      Authorization: `Bearer ${key}`,
      'HTTP-Referer': 'https://business-now.local',
      'X-Title': 'Business Now',
    }),
    body: (model, prompt, system) => ({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      max_tokens: 4096,
      temperature: 0.7,
    }),
    extractContent: (data) => data?.choices?.[0]?.message?.content || '',
    extractModels: (data) => (data?.data || []).map((m) => ({ id: m.id, name: m.name || m.id })),
  },

  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    label: 'Gemini',
    headers: () => ({}),
    body: (model, prompt, system) => ({
      contents: [{ role: 'user', parts: [{ text: `${system}\n\n${prompt}` }] }],
      generationConfig: {
        maxOutputTokens: 4096,
        temperature: 0.7,
        topP: 0.95,
      },
    }),
    extractContent: (data) => data?.candidates?.[0]?.content?.parts?.[0]?.text || '',
    extractModels: (data) =>
      (data?.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => ({ id: m.name.replace(/^models\//, ''), name: m.displayName || m.name })),
    urlForModel: (model, key) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
    urlForModels: (key) => `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
  },
};

// ─── System Prompt Builder ─────────────────────────────────────────
function buildSystemPrompt(task) {
  const base = `أنت مساعد متخصص في ريادة الأعمال في المملكة العربية السعودية. التزم برؤية 2030 والقوانين السعودية.`;

  const taskPrompts = {
    ideas: `${base}\n\nقم بتوليد أفكار مشاريع مبتكرة مناسبة للسوق السعودي.`,
    feasibility: `${base}\n\nقم بإعداد دراسة جدوى احترافية مع مؤشرات مالية ومخاطر قابلة للقياس.`,
    consultation: `${base}\n\nقدم استشارة أعمال بالعربية الفصحى مع نصائح عملية.`,
    marketing: `${base}\n\nقم بصياغة محتوى تسويقي احترافي باللغة العربية الفصحى.`,
  };

  return taskPrompts[task] || base;
}

// ─── API Call ────────────────────────────────────────────────────────
async function callProvider(provider, apiKey, model, prompt, system, customBaseUrl, customEndpoint) {
  const cfg = PROVIDERS[provider];
  if (!cfg) throw new Error(`⚠️ مزود AI غير معروف: ${provider}`);

  const fullModel = model || cfg.fallbackModels?.[0];
  if (!fullModel) throw new Error(`⚠️ لم يتم تحديد نموذج لمزود ${provider}`);

  const baseUrl = customBaseUrl?.trim() || cfg.baseUrl;
  const endpoint = customEndpoint?.trim() || 'chat/completions';
  const url = provider === 'gemini'
    ? cfg.urlForModel(fullModel, apiKey)
    : `${baseUrl}/${endpoint}`;

  // Build request body based on endpoint type
  let body;
  if (endpoint === 'responses') {
    body = {
      model: fullModel,
      input: [
        { role: 'developer', content: system },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    };
  } else if (endpoint === 'messages') {
    body = {
      model: fullModel,
      max_tokens: 4096,
      system,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    };
  } else {
    body = cfg.body(fullModel, prompt, system);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...cfg.headers(apiKey),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`⚠️ ${cfg.label}: خطأ ${response.status} - ${errorText.slice(0, 200)}`);
  }

  const data = await response.json();

  // Extract content based on endpoint type
  let content;
  if (endpoint === 'responses') {
    content = data.output?.[0]?.content?.[0]?.text || data.output?.[0]?.content || '';
  } else if (endpoint === 'messages') {
    content = data.content?.[0]?.text || '';
  } else {
    content = cfg.extractContent(data);
  }
  if (!content) throw new Error(`⚠️ ${cfg.label}: لم يتم استلام رد من النموذج`);

  return content;
}

// ─── Streaming ──────────────────────────────────────────────────────
async function* streamAI({ provider, apiKey, model, prompt, system }) {
  const cfg = PROVIDERS[provider];
  if (!cfg) throw new Error(`⚠️ مزود غير معروف: ${provider}`);

  const fullModel = model || cfg.fallbackModels?.[0];
  const url = provider === 'gemini'
    ? `${cfg.urlForModel(fullModel, apiKey)}&alt=sse`
    : `${cfg.baseUrl}/chat/completions`;

  const body = JSON.stringify({
    ...cfg.body(fullModel, prompt, system),
    stream: true,
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...cfg.headers(apiKey),
    },
    body,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`⚠️ ${cfg.label}: خطأ ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (jsonStr === '[DONE]') return;

      try {
        const chunk = JSON.parse(jsonStr);
        const text = chunk?.choices?.[0]?.delta?.content ||
                     chunk?.candidates?.[0]?.content?.parts?.[0]?.text ||
                     '';
        if (text) yield text;
      } catch {
        // Skip malformed chunks
      }
    }
  }
}

// ─── Fetch Models ───────────────────────────────────────────────────
async function fetchModels(provider, apiKey, customBaseUrl) {
  const cfg = PROVIDERS[provider];
  if (!cfg) throw new Error(`⚠️ مزود غير معروف: ${provider}`);

  const baseUrl = customBaseUrl?.trim() || cfg.baseUrl;
  const url = provider === 'gemini'
    ? cfg.urlForModels(apiKey)
    : `${baseUrl}/models`;

  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...cfg.headers(apiKey),
    },
  });

  if (!response.ok) throw new Error(`⚠️ ${cfg.label}: ${response.status}`);
  const data = await response.json();
  return cfg.extractModels(data);
}

// ─── Exports ────────────────────────────────────────────────────────
export {
  callProvider,
  streamAI,
  fetchModels,
  buildSystemPrompt,
  PROVIDERS,
};
