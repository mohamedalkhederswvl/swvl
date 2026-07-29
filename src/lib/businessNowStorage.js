// ─── In-memory cache to avoid repeated JSON.parse/stringify ──
const _cache = new Map();
const _CACHE_TTL = 3000; // 3 seconds

const read = (key, fallback) => {
  const cached = _cache.get(key);
  if (cached && Date.now() - cached.ts < _CACHE_TTL) return cached.val;
  try {
    const value = localStorage.getItem(key);
    const val = value ? JSON.parse(value) : fallback;
    _cache.set(key, { val, ts: Date.now() });
    return val;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  _cache.set(key, { val: value, ts: Date.now() });
  // Batch the storage event — microtask so multiple writes in same tick fire once
  queueMicrotask(() => window.dispatchEvent(new CustomEvent('business-now-storage')));
};

const KEYS = {
  studies: 'businessNow_studies',
  favorites: 'businessNow_favorite_ideas',
  consultation: 'businessNow_consultation_history',
  marketing: 'businessNow_marketing_content',
  onboarding: 'businessNow_onboarding_seen',
  aiSettings: 'businessNow_ai_settings',
  usedIdeas: 'businessNow_used_ideas',
  archivedIdeas: 'businessNow_archived_ideas',
};

const DEFAULT_AI_SETTINGS = {
  activeProvider: 'opencode',
  providers: {
    opencode: { apiKey: '', selectedModel: '', models: [], status: 'idle', lastCheckedAt: '', baseUrl: '', endpoint: 'chat/completions' },
    openrouter: { apiKey: '', selectedModel: '', models: [], status: 'idle', lastCheckedAt: '' },
    gemini: { apiKey: '', selectedModel: '', models: [], status: 'idle', lastCheckedAt: '' },
  },
};

export const storage = {
  _clearCache() { _cache.clear(); }, // for testing

  getAiSettings() {
    return read(KEYS.aiSettings, DEFAULT_AI_SETTINGS);
  },
  saveAiSettings(settings) {
    write(KEYS.aiSettings, settings);
    return settings;
  },

  getStudies() { return read(KEYS.studies, []); },
  saveStudy(study) {
    const studies = storage.getStudies();
    const next = [{ ...study, updatedAt: new Date().toISOString() }, ...studies.filter((item) => item.id !== study.id)];
    write(KEYS.studies, next);
    return next;
  },
  deleteStudy(id) {
    const next = storage.getStudies().filter((study) => study.id !== id);
    write(KEYS.studies, next);
    return next;
  },

  getFavorites() { return read(KEYS.favorites, []); },
  setFavorites(items) { write(KEYS.favorites, items); },

  getConsultation() { return read(KEYS.consultation, []); },
  setConsultation(messages) { write(KEYS.consultation, messages); },

  getMarketing() { return read(KEYS.marketing, []); },
  saveMarketing(bundle) {
    const current = storage.getMarketing();
    const next = [{ ...bundle, id: bundle.id || crypto.randomUUID(), createdAt: new Date().toISOString() }, ...current];
    write(KEYS.marketing, next);
    return next;
  },

  // ─── Used / Archived Ideas ──
  getUsedIdeaNames() { return new Set(read(KEYS.usedIdeas, [])); },
  markIdeasUsed(names) {
    const set = read(KEYS.usedIdeas, []);
    const updated = [...new Set([...set, ...names])];
    write(KEYS.usedIdeas, updated);
  },
  getArchivedIdeas() { return read(KEYS.archivedIdeas, []); },
  archiveIdea(idea) {
    const current = storage.getArchivedIdeas();
    const exists = current.some((a) => a.idea_name_ar === idea.idea_name_ar);
    if (exists) return current;
    const next = [{ ...idea, archivedAt: new Date().toISOString() }, ...current];
    write(KEYS.archivedIdeas, next);
    return next;
  },
  unarchiveIdea(ideaName) {
    const next = storage.getArchivedIdeas().filter((a) => a.idea_name_ar !== ideaName);
    write(KEYS.archivedIdeas, next);
    return next;
  },

  exportAll() {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      studies: storage.getStudies(),
      favorites: storage.getFavorites(),
      consultation: storage.getConsultation(),
      marketing: storage.getMarketing(),
      aiSettings: storage.getAiSettings(),
      archivedIdeas: storage.getArchivedIdeas(),
      usedIdeaNames: [...storage.getUsedIdeaNames()],
    };
  },
  importAll(payload) {
    if (!payload || typeof payload !== 'object') throw new Error('ملف الاستيراد غير صالح');
    write(KEYS.studies, Array.isArray(payload.studies) ? payload.studies : []);
    write(KEYS.favorites, Array.isArray(payload.favorites) ? payload.favorites : []);
    write(KEYS.consultation, Array.isArray(payload.consultation) ? payload.consultation : []);
    write(KEYS.marketing, Array.isArray(payload.marketing) ? payload.marketing : []);
    if (payload.aiSettings) write(KEYS.aiSettings, payload.aiSettings);
    if (payload.archivedIdeas) write(KEYS.archivedIdeas, payload.archivedIdeas);
    if (payload.usedIdeaNames) write(KEYS.usedIdeas, payload.usedIdeaNames);
  },

  hasSeenOnboarding() { return localStorage.getItem(KEYS.onboarding) === '1'; },
  markOnboardingSeen() { localStorage.setItem(KEYS.onboarding, '1'); },

  // ─── Background Task Persistence ──
  setBgResult(taskKey, data) {
    try { localStorage.setItem(`bg_result_${taskKey}`, JSON.stringify(data)); } catch {}
  },
  getBgResult(taskKey) {
    try {
      const raw = localStorage.getItem(`bg_result_${taskKey}`);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  clearBgResult(taskKey) {
    try { localStorage.removeItem(`bg_result_${taskKey}`); } catch {}
  },
  setBgPending(taskKey) {
    try { sessionStorage.setItem(`bg_pending_${taskKey}`, Date.now().toString()); } catch {}
  },
  clearBgPending(taskKey) {
    try { sessionStorage.removeItem(`bg_pending_${taskKey}`); } catch {}
  },
  isBgPending(taskKey) {
    try { return sessionStorage.getItem(`bg_pending_${taskKey}`) !== null; } catch { return false; }
  },
};
