import { useState, useRef, useEffect } from 'react';
import { Check, Download, Loader2, RefreshCcw, ShieldCheck, Upload, X, Zap, Key, Server, CheckCircle, AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';
import { storage } from '../lib/businessNowStorage.js';
import { getApiErrorMessage, fetchProviderModels, validateProviderKey } from '../lib/businessNowAi.js';
import toast from 'react-hot-toast';

const providerMeta = {
  opencode: {
    label: 'OpenCode Zen 🆓',
    icon: Zap,
    color: 'emerald',
    subtitle: 'موديلات مجانية — أدخل المفتاح واختار',
    hint: 'مفاتيح OpenCode Zen — يظهر لك الموديلات المجانية فقط (deepseek-v4-flash-free, mimo-v2.5-free وغيرها). أدخل مفتاحك واختار اللي يناسبك.',
    endpointDesc: 'chat/completions'
  },
  openrouter: {
    label: 'OpenRouter',
    icon: Server,
    color: 'blue',
    subtitle: 'منصة موحّدة — نماذج متعدّدة',
    hint: 'نقطة وصول موحدة لـ OpenAI وAnthropic وGoogle وغيرها بمزايا إضافية.',
    endpointDesc: 'chat/completions'
  },
  gemini: {
    label: 'Gemini',
    icon: Server,
    color: 'violet',
    subtitle: 'Google AI Studio — مباشر',
    hint: 'خوادم Google Gemini عبر Google AI Studio.',
    endpointDesc: 'gemini'
  },
};

const downloadText = (filename, text, type) => {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

function SettingsModal({ onClose, refreshStudies }) {
  const fileRef = useRef(null);
  const [aiSettings, setAiSettings] = useState(storage.getAiSettings());
  const [checking, setChecking] = useState('');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState(aiSettings.activeProvider || 'opencode');
  const [localKeys, setLocalKeys] = useState(() => {
    const keys = {};
    Object.keys(aiSettings.providers || {}).forEach((p) => { keys[p] = aiSettings.providers[p]?.apiKey || ''; });
    return keys;
  });
  const [modelSearch, setModelSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const activeCfg = aiSettings.providers[aiSettings.activeProvider];
  const activeProvider = aiSettings.activeProvider;
  const tabCfg = aiSettings.providers[tab] || {};

  useEffect(() => {
    if (!aiSettings.providers[tab]) {
      setTab(Object.keys(aiSettings.providers)[0] || 'opencode');
    }
  }, [aiSettings, tab]);

  const updateProvider = (provider, patch) => {
    setAiSettings((current) => ({
      ...current,
      providers: { ...current.providers, [provider]: { ...current.providers[provider], ...patch } },
    }));
  };

  const saveSettings = (next) => {
    // Sync localKeys into aiSettings before saving
    const synced = { ...aiSettings, providers: { ...aiSettings.providers } };
    Object.keys(localKeys).forEach((p) => {
      if (localKeys[p]?.trim()) {
        synced.providers[p] = { ...synced.providers[p], apiKey: localKeys[p].trim() };
      }
    });
    const data = next || synced;
    setAiSettings(data);
    setSaving(true);
    storage.saveAiSettings(data);
    setTimeout(() => setSaving(false), 250);
    toast.success('✅ تم حفظ الإعدادات');
    onClose();
  };

  const checkProvider = async (provider) => {
    const apiKey = localKeys[provider]?.trim();
    if (!apiKey) { toast.error('أدخل مفتاح API أولاً'); return; }
    setChecking(provider);
    updateProvider(provider, { status: 'checking', error: '' });
    try {
      const result = await validateProviderKey(provider, apiKey);
      const selectedModel = aiSettings.providers[provider]?.selectedModel || result.defaultModel;
      const next = {
        ...aiSettings,
        activeProvider: provider,
        providers: {
          ...aiSettings.providers,
          [provider]: {
            ...aiSettings.providers[provider],
            apiKey,
            models: result.models,
            selectedModel,
            status: 'valid',
            lastCheckedAt: result.checkedAt,
            error: '',
          },
        },
      };
      setAiSettings(next);
      storage.saveAiSettings(next);
      toast.success(`✓ ${providerMeta[provider].label} — ${result.models.length} نموذج مجاني`);
    } catch (error) {
      updateProvider(provider, {
        status: 'invalid',
        error: getApiErrorMessage(error),
        models: aiSettings.providers[provider]?.models?.length ? aiSettings.providers[provider].models : [],
      });
      toast.error(getApiErrorMessage(error));
    } finally {
      setChecking('');
    }
  };

  const refreshModels = async (provider) => {
    const apiKey = localKeys[provider]?.trim();
    if (!apiKey) { toast.error('أدخل مفتاح API أولاً'); return; }
    setChecking(provider);
    try {
      const models = await fetchProviderModels(provider, apiKey);
      const next = {
        ...aiSettings,
        providers: {
          ...aiSettings.providers,
          [provider]: {
            ...aiSettings.providers[provider],
            apiKey,
            models,
            selectedModel: aiSettings.providers[provider]?.selectedModel || models[0]?.id || '',
            status: 'valid',
            lastCheckedAt: new Date().toISOString(),
            error: '',
          },
        },
      };
      setAiSettings(next);
      storage.saveAiSettings(next);
      toast.success(`✓ تم تحديث القائمة — ${models.length} نموذج`);
    } catch (error) {
      updateProvider(provider, { status: 'invalid', error: getApiErrorMessage(error) });
      toast.error(getApiErrorMessage(error));
    } finally {
      setChecking('');
    }
  };

  const activateProvider = (provider) => {
    const cfg = aiSettings.providers[provider];
    if (!cfg?.selectedModel) { toast.error('اختار نموذج أولاً'); return; }
    const next = { ...aiSettings, activeProvider: provider };
    setAiSettings(next);
    storage.saveAiSettings(next);
    toast.success(`✓ ${providerMeta[provider].label} نشط الآن`);
  };

  const resetAllData = () => {
      if (window.confirm('⚠️ سيتم مسح جميع إعدادات الذكاء الاصطناعي. هل أنت متأكد؟')) {
        localStorage.removeItem('businessNow_ai_settings');
        setAiSettings(storage.getAiSettings());
        setLocalKeys({});
        toast.success('✅ تم مسح جميع الإعدادات — أدخل مفتاحك من جديد');
      }
    };

    const testGeneration = async (provider) => {
      const apiKey = localKeys[provider]?.trim();
      if (!apiKey) { toast.error('أدخل مفتاح API أولاً'); return; }
      setChecking(provider);
      updateProvider(provider, { status: 'checking', error: '' });
      try {
        // Use selected model or provider-appropriate default
        const testModel = provider === 'gemini'
          ? (aiSettings.providers?.[provider]?.selectedModel || 'gemini-2.0-flash')
          : (aiSettings.providers?.[provider]?.selectedModel || 'deepseek-v4-flash-free');
        // Try to generate a simple test to verify the key works for actual generation
        const result = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            task: 'test',
            provider,
            apiKey,
            model: testModel,
            messages: [{ role: 'user', content: 'say hello' }],
          }),
        });
        const data = await result.json();
        if (data?.error) throw new Error(data.error);
        if (!data?.text) throw new Error('لم يتم إرجاع نص من التوليد');
        updateProvider(provider, { status: 'valid', error: '', lastCheckedAt: new Date().toISOString() });
        toast.success(`✅ المفتاح يعمل — التوليد ناجح`);
      } catch (error) {
        updateProvider(provider, { status: 'invalid', error: getApiErrorMessage(error) });
        toast.error(getApiErrorMessage(error));
      } finally {
        setChecking('');
      }
    };

    const exportData = () => {
    downloadText('business-now-data.json', JSON.stringify(storage.exportAll(), null, 2), 'application/json;charset=utf-8');
    toast.success('تم التصدير');
  };

  const importData = async (file) => {
    try {
      const text = await file.text();
      storage.importAll(JSON.parse(text));
      setAiSettings(storage.getAiSettings());
      refreshStudies();
      toast.success('تم الاستيراد');
    } catch { toast.error('الملف غير صالح'); }
  };

  const statusColor = (status) => {
    if (status === 'valid') return 'border-emerald-400 bg-emerald-50';
    if (status === 'invalid') return 'border-red-300 bg-red-50';
    if (status === 'checking') return 'border-amber-300 bg-amber-50';
    return 'border-slate-200 bg-white';
  };

  const isReady = activeCfg?.status === 'valid' && activeCfg?.selectedModel;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4" dir="rtl">
      <div className="surface-card flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden p-0">
        {/* ── Header ── */}
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-xl font-black tracking-tight">⚙️ الإعدادات</h2>
          <button className="icon-btn rounded-full p-2 hover:bg-slate-100" onClick={onClose} aria-label="إغلاق"><X size={20} /></button>
        </div>

        {/* ── المزوّد النشط ── */}
        <div className={`mx-4 mt-4 rounded-xl border p-4 text-sm font-medium leading-7 transition-all ${isReady ? `border-emerald-300 bg-emerald-50/60` : `border-amber-200 bg-amber-50/50`}`}>
          {isReady ? (
            <span>🟢 المزوّد النشط: <strong>{providerMeta[activeProvider]?.label}</strong> ← {activeCfg.selectedModel}</span>
          ) : (
            <span>⚠️ <strong>ما في مزود نشط</strong> — اختار مزود من تحت، أدخل مفتاحك، وجيب النماذج</span>
          )}
        </div>

        {/* ── Tabs ── */}
        <div className="mx-4 mt-4 flex gap-2 border-b pb-0">
          {Object.entries(providerMeta).map(([key, meta]) => {
            const cfg = aiSettings.providers[key] || {};
            const isActive = key === activeProvider && isReady;
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2 rounded-t-lg px-4 py-2.5 text-sm font-bold transition-all ${
                  tab === key
                    ? 'border-x border-t border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'text-slate-500 hover:bg-slate-50'
                } ${isActive ? 'ring-2 ring-emerald-400 ring-inset' : ''}`}
              >
                <meta.icon size={16} />
                {meta.label}
                {cfg.status === 'valid' && <Check size={14} className="text-emerald-500" />}
                {isActive && <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] text-white">نشط</span>}
              </button>
            );
          })}
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-auto p-4">
          {Object.entries(providerMeta).map(([provider, meta]) => {
            if (provider !== tab) return null;
            const cfg = aiSettings.providers[provider] || {};
            const isChecking = checking === provider;
            const isActiveProv = provider === activeProvider && isReady;
            const models = cfg.models || [];

            return (
              <div key={provider} className={`rounded-xl border-2 p-5 ${statusColor(cfg.status)} transition-all`}>
                {/* Provider header */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`rounded-xl p-2.5 ${
                      provider === 'opencode' ? 'bg-emerald-100 text-emerald-700' :
                      provider === 'openrouter' ? 'bg-blue-100 text-blue-700' :
                      'bg-violet-100 text-violet-700'
                    }`}>
                      <meta.icon size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black">{meta.label}</span>
                        {cfg.status === 'valid' && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">✓ صالح</span>}
                        {cfg.status === 'invalid' && <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">✗ غير صالح</span>}
                        {isActiveProv && <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-white">نشط</span>}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{meta.subtitle}</p>
                    </div>
                  </div>
                  {isActiveProv && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">مفعل ✓</span>}
                </div>

                {/* خطوات سهلة */}
                <div className="mb-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-lg bg-white/60 px-3 py-1.5 font-bold">① أدخل المفتاح</span>
                  <span className="text-slate-300">→</span>
                  <span className="rounded-lg bg-white/60 px-3 py-1.5 font-bold">② تحقق وجيب النماذج</span>
                  <span className="text-slate-300">→</span>
                  <span className="rounded-lg bg-white/60 px-3 py-1.5 font-bold">③ اختار النموذج وفعّل</span>
                </div>

                {/* API Key */}
                                <div className="mb-3">
                                  <label className="mb-1 block text-xs font-bold text-slate-600">
                                    <Key size={13} className="inline" /> مفتاح API
                                  </label>
                                  <div className="flex gap-2">
                                    <input
                                      className="input flex-1 font-mono text-sm"
                                      type="password"
                                      value={localKeys[provider] || ''}
                                      onChange={(e) => setLocalKeys((k) => ({ ...k, [provider]: e.target.value }))}
                                      placeholder="sk-..."
                                      dir="ltr"
                                    />
                                    <button
                                      className="btn-primary whitespace-nowrap"
                                      onClick={() => checkProvider(provider)}
                                      disabled={isChecking || !localKeys[provider]?.trim()}
                                    >
                                      {isChecking ? <Loader2 className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
                                      تحقق وجلب
                                    </button>
                                    <button
                                      className="btn-secondary"
                                      onClick={() => refreshModels(provider)}
                                      disabled={isChecking || !localKeys[provider]?.trim()}
                                      title="تحديث قائمة النماذج"
                                    >
                                      <RefreshCcw size={16} />
                                    </button>
                                    <button
                                      className="btn-secondary"
                                      onClick={() => testGeneration(provider)}
                                      disabled={isChecking || !localKeys[provider]?.trim()}
                                      title="اختبار توليد حقيقي للمفتاح"
                                    >
                                      <Zap size={16} /> اختبار
                                    </button>
                                  </div>
                                  {provider === 'opencode' && (
                                    <p className="mt-1 text-[11px] text-emerald-600">🆓 بعد التحقق، راح تظهر لك الموديلات المجانية فقط</p>
                                  )}
                                </div>

                {/* Model Select — Searchable */}
                {models.length > 0 && (
                  <div className="mb-3">
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      🤖 النموذج ( {models.length} متاح )
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          className="input w-full text-sm"
                          type="text"
                          value={modelSearch}
                          onChange={(e) => { setModelSearch(e.target.value); setShowDropdown(true); }}
                          onFocus={() => setShowDropdown(true)}
                          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                          placeholder="🔍 اكتب اسم الموديل..."
                          dir="rtl"
                        />
                        {modelSearch && (
                          <button
                            className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            onClick={() => { setModelSearch(''); setShowDropdown(true); }}
                            aria-label="مسح البحث"
                          >
                            <X size={14} />
                          </button>
                        )}
                        {showDropdown && (
                          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                            {(() => {
                              const filtered = modelSearch
                                ? models.filter((m) =>
                                    (m.name || m.id).toLowerCase().includes(modelSearch.toLowerCase())
                                  )
                                : models;
                              if (filtered.length === 0) {
                                return (
                                  <div className="p-3 text-center text-sm text-slate-400">
                                    لا توجد نتائج
                                  </div>
                                );
                              }
                              return filtered.map((m) => (
                                <button
                                  key={m.id}
                                  className={`w-full px-3 py-2 text-right text-sm transition-colors hover:bg-emerald-50 ${
                                    cfg.selectedModel === m.id
                                      ? 'bg-emerald-100 font-bold text-emerald-800'
                                      : 'text-slate-700'
                                  }`}
                                  onClick={() => {
                                    updateProvider(provider, { selectedModel: m.id });
                                    setModelSearch(m.name || m.id);
                                    setShowDropdown(false);
                                  }}
                                >
                                  <span className="flex items-center justify-between">
                                    <span>{m.name || m.id}</span>
                                    <span className="flex items-center gap-1">
                                      {m.id.includes('free') && <span className="text-[11px]">🆓</span>}
                                      {cfg.selectedModel === m.id && <span className="text-emerald-600">✓</span>}
                                    </span>
                                  </span>
                                </button>
                              ));
                            })()}
                          </div>
                        )}
                      </div>
                      <button
                        className="btn-primary whitespace-nowrap"
                        onClick={() => activateProvider(provider)}
                        disabled={!cfg.selectedModel}
                      >
                        <Zap size={16} /> تفعيل
                      </button>
                    </div>
                  </div>
                )}

                {/* Error */}
                {cfg.error && (
                  <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle size={14} className="inline" /> {cfg.error}
                  </div>
                )}

                {/* Info */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                  {cfg.lastCheckedAt && <span>آخر تحقق: {new Date(cfg.lastCheckedAt).toLocaleString('ar-SA')}</span>}
                  {provider === 'opencode' && models.length > 0 && <span className="text-emerald-600">🆓 كلها مجانية</span>}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Footer ── */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t p-4">
          <button className="btn-primary" onClick={() => saveSettings()} disabled={saving}>
            {saving ? <Loader2 className="animate-spin" size={17} /> : <Check size={17} />}
            حفظ الإعدادات
          </button>
          <button
            className="btn-secondary text-xs text-red-600 border-red-300 hover:bg-red-50"
            onClick={resetAllData}
          >
            <Trash2 size={15} /> مسح الإعدادات
          </button>
          <div className="flex flex-wrap gap-2">
            <button className="btn-secondary text-xs" onClick={exportData}>
              <Download size={15} /> تصدير
            </button>
            <button className="btn-secondary text-xs" onClick={() => fileRef.current?.click()}>
              <Upload size={15} /> استيراد
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
