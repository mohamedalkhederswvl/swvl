import { useState, useEffect, useRef, useCallback } from 'react';
import {
  BookOpen, Download, Loader2, Mic, MicOff, Send, Trash2, User, Bot,
  ChevronDown, Sparkles, AlertCircle, RefreshCw, Volume2,
} from 'lucide-react';
import { storage } from '../lib/businessNowStorage.js';
import { continueChat, getApiErrorMessage } from '../lib/businessNowAi.js';
import { useStreamAI } from '../hooks/useStreamAI.js';
import toast from 'react-hot-toast';
import PageTitle from '../components/PageTitle.jsx';
import './ConsultationPage.css';

/* ─── Tiny markdown → JSX for chat bubbles ─────────────────────── */
function renderMd(text) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let inList = false;
  let listKey = 0;

  const flushList = () => {
    if (inList) { elements.push(<ul key={`ul-${listKey++}`} className="my-1 space-y-0.5">{listItems}</ul>); inList = false; }
  };

  let listItems = [];
  let pKey = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) { flushList(); continue; }

    // Unordered list
    const listMatch = trimmed.match(/^[-*]\s+(.+)/);
    if (listMatch) {
      flushList();
      inList = true;
      const content = inlineMd(listMatch[1]);
      listItems.push(<li key={`li-${listKey}-${i}`} className="flex gap-1.5 leading-7"><span className="mt-0 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-current opacity-50" />{content}</li>);
      continue;
    }

    flushList();
    elements.push(<p key={`p-${pKey++}`} className="leading-7">{inlineMd(trimmed)}</p>);
  }
  flushList();
  return elements;
}

function inlineMd(text) {
  const parts = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={`t-${last}`}>{text.slice(last, m.index)}</span>);
    parts.push(<strong key={`b-${m.index}`} className="font-bold">{m[1]}</strong>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(<span key={`t-${last}`}>{text.slice(last)}</span>);
  return parts.length ? parts : text;
}

/* ─── Provider info badges ─────────────────────────────────────── */
const providerColors = {
  opencode: { bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500', label: 'OpenCode' },
  openrouter: { bg: 'bg-blue-100', text: 'text-blue-800', dot: 'bg-blue-500', label: 'OpenRouter' },
  gemini: { bg: 'bg-violet-100', text: 'text-violet-800', dot: 'bg-violet-500', label: 'Gemini' },
};

/* ─── Suggestion chips ─────────────────────────────────────────── */
const SUGGESTIONS = [
  '💡 كيف أبدأ مشروع في السعودية؟',
  '📊 ما هي أفضل طريقة لتحليل السوق؟',
  '💰 كيف أحسب التكلفة التشغيلية؟',
  '📋 وش يحتاج دراسة الجدوى؟',
  '🏗️ كيف أختار موقع المشروع؟',
  '📈 كيف أحدد السعر المناسب للمنتج؟',
];

/* ─── Voice recognition with dual fallback ────────────────────── */
function useVoiceInput({ onResult, onEnd, lang = 'ar-SA' }) {
  const [supported, setSupported] = useState(
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [method, setMethod] = useState(''); // 'speech' | 'record' | ''
  const recognitionRef = useRef(null);
  const interimRef = useRef('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const supportsRecording = typeof navigator !== 'undefined' &&
    !!(navigator.mediaDevices?.getUserMedia || navigator.getUserMedia);

  // ── Stop helper ──
  const stopAll = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    interimRef.current = '';
    setInterim('');
    setListening(false);
  }, []);

  // ── API transcription (MediaRecorder fallback) ──
  const transcribeAudio = useCallback(async (blob) => {
    const settings = storage.getAiSettings();
    const activeProvider = settings.activeProvider || 'opencode';
    const cfg = settings.providers?.[activeProvider];
    const apiKey = cfg?.apiKey?.trim();
    if (!apiKey) { toast.error('❌ ضبط مفتاح API في الإعدادات'); return; }

    const formData = new FormData();
    formData.append('audio', blob, `recording.${blob.type.split('/')[1] || 'webm'}`);
    formData.append('provider', activeProvider);
    formData.append('apiKey', apiKey);
    formData.append('model', cfg?.selectedModel || '');
    formData.append('language', 'ar');
    if (activeProvider === 'opencode') {
      formData.append('baseUrl', '/proxy-opencode/zen/v1');
    }

    try {
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data?.transcript) return data.transcript.trim();
      throw new Error(data?.error || 'فشل التفريغ');
    } catch (err) {
      console.warn('Transcribe error:', err);
      toast.error('❌ فشل تفريغ الصوت، حاول مرة أخرى');
      return null;
    }
  }, []);

  // ── Method 1: Web Speech API ──
  const startSpeech = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return false;

    stopAll();
    setMethod('speech');

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += t;
        else interimTranscript += t;
      }
      interimRef.current = interimTranscript;
      if (interimTranscript) setInterim(interimTranscript);
      if (finalTranscript) {
        interimRef.current = '';
        setInterim('');
        onResult?.(finalTranscript.trim());
      }
    };

    recognition.onend = () => {
      const pending = interimRef.current.trim();
      if (pending) { onResult?.(pending); }
      interimRef.current = '';
      setInterim('');
      setListening(false);
      setMethod('');
      recognitionRef.current = null;
      onEnd?.();
    };

    recognition.onerror = (e) => {
      console.warn('🎤 SpeechRecognition error:', e.error);
      interimRef.current = '';
      setInterim('');
      recognitionRef.current = null;
      // If not-supported, fall through to recording method
      if (e.error === 'not-allowed') {
        toast.error('❌ صلاحية الميكروفون مرفوضة');
        setListening(false);
        setMethod('');
        onEnd?.();
        return;
      }
      // For other errors, try recording fallback
      stopAll();
      setListening(false);
      setMethod('');
      startRecording(); // try fallback
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
    interimRef.current = '';
    setInterim('');
    return true;
  }, [lang, onResult, onEnd, stopAll]);

  // ── Method 2: MediaRecorder + API transcription ──
  const startRecording = useCallback(() => {
    if (!supportsRecording) {
      toast.error('❌ الميكروفون غير متاح في هذا المتصفح');
      return false;
    }

    stopAll();
    setMethod('record');
    toast('🎤 التسجيل الصوتي... اضغط مرة أخرى للإيقاف', { duration: 3000 });

    const getUserMedia = navigator.mediaDevices?.getUserMedia || navigator.getUserMedia;
    getUserMedia({ audio: true })
      .then((stream) => {
        const recorder = new MediaRecorder(stream, {
          mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4',
        });
        audioChunksRef.current = [];
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          setListening(false);
          setInterim('⏳ جاري تفريغ الصوت...');

          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType });
          audioChunksRef.current = [];
          mediaRecorderRef.current = null;

          if (blob.size > 0) {
            const transcript = await transcribeAudio(blob);
            if (transcript) {
              toast.success('✅ تم التفريغ');
              onResult?.(transcript);
            } else {
              toast.error('❌ فشل التفريغ الصوتي');
            }
          }
          setInterim('');
          setMethod('');
          onEnd?.();
        };

        recorder.onerror = () => {
          stream.getTracks().forEach((t) => t.stop());
          setListening(false);
          setInterim('');
          setMethod('');
          toast.error('❌ خطأ في التسجيل');
          onEnd?.();
        };

        recorder.start(250); // slice every 250ms
        setListening(true);
      })
      .catch(() => {
        toast.error('❌ صلاحية الميكروفون مرفوضة');
        setMethod('');
      });

    return true;
  }, [supportsRecording, transcribeAudio, stopAll, onResult, onEnd]);

  // ── Start: choose best method ──
  const start = useCallback(() => {
    if (supported) {
      const ok = startSpeech();
      if (ok) return;
    }
    startRecording();
  }, [supported, startSpeech, startRecording]);

  // ── Stop ──
  const stop = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else {
      const pending = interimRef.current.trim();
      if (pending) onResult?.(pending);
    }
    stopAll();
    setMethod('');
    onEnd?.();
  }, [onResult, stopAll, onEnd]);

  return { supported, listening, interim, method, start, stop };
}

/* ════════════════════════════════════════════════════════════════ */
/*                           MAIN  PAGE                           */
/* ════════════════════════════════════════════════════════════════ */
function ConsultationPage() {
  const [messages, setMessages] = useState(() => storage.getConsultation());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [streamingId, setStreamingId] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const scrollRef = useRef(null);
  const streamingRef = useRef('');
  const containerRef = useRef(null);
  const sendRef = useRef(null);
  const { isStreaming, generate: streamGenerate } = useStreamAI();

  /* ─── Active provider from settings ────────────────────────── */
  const [activeInfo, setActiveInfo] = useState(() => {
    const s = storage.getAiSettings();
    const prov = s.activeProvider;
    const cfg = s.providers?.[prov];
    const meta = providerColors[prov];
    return {
      label: meta?.label || prov || '—',
      model: cfg?.selectedModel || '—',
      color: meta || providerColors.opencode,
      ready: cfg?.status === 'valid' && !!cfg?.selectedModel,
    };
  });

  // Refresh active info when settings change (e.g. after closing SettingsModal)
  useEffect(() => {
    const interval = setInterval(() => {
      const s = storage.getAiSettings();
      const prov = s.activeProvider;
      const cfg = s.providers?.[prov];
      const meta = providerColors[prov];
      setActiveInfo({
        label: meta?.label || prov || '—',
        model: cfg?.selectedModel || '—',
        color: meta || providerColors.opencode,
        ready: cfg?.status === 'valid' && !!cfg?.selectedModel,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  /* ─── Persist messages ─────────────────────────────────────── */
  useEffect(() => storage.setConsultation(messages), [messages]);

  /* ─── Auto-scroll ──────────────────────────────────────────── */
  useEffect(() => {
    if (scrollRef.current) {
      const el = scrollRef.current;
      const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      if (isNearBottom) {
        el.scrollTop = el.scrollHeight;
        setShowScrollBtn(false);
      } else if (streamingContent || loading) {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [messages, streamingContent, loading]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    setShowScrollBtn(!isNearBottom);
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  };

  /* ─── Voice handler — مباشر للحوار ─────────────────────────── */
  const onVoiceResult = useCallback((text) => {
    if (text?.trim()) {
      sendRef.current?.(text.trim());
    }
  }, []);

  const voice = useVoiceInput({ onResult: onVoiceResult, lang: 'ar-SA' });

  /* ─── Send message ─────────────────────────────────────────── */
  const send = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;

    setShowSuggestions(false);
    setInput('');

    const userMsg = { role: 'user', content: msg, id: crypto.randomUUID(), ts: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const settings = storage.getAiSettings();
    const activeProvider = settings.activeProvider;
    const providerConfig = settings.providers?.[activeProvider];
    const apiKey = providerConfig?.apiKey?.trim();
    const model = providerConfig?.selectedModel?.trim() || undefined;

    // Build message history for context (last 10 exchanges)
    const allMessages = [...messages, userMsg];
    const contextMsgs = allMessages.slice(-20).map((m) => ({ role: m.role, content: m.content }));

    // ── Try streaming (requires API key) ──
    if (apiKey && model) {
      try {
        streamingRef.current = '';
        const assistantId = crypto.randomUUID();
        setStreamingId(assistantId);

        await streamGenerate({
          prompt: msg,
          system: 'أنت مستشار أعمال سعودي خبير. أجب بالعربية الفصحى مع أمثلة عملية. استخدم **للنقاط المهمة**. التزم بالواقعية والأرقام.',
          provider: activeProvider,
          apiKey,
          model,
          onChunk: (fullText) => {
            streamingRef.current = fullText;
            setStreamingContent(fullText);
          },
          onDone: () => {
            const finalContent = streamingRef.current;
            if (finalContent?.trim()) {
              setMessages((prev) => [...prev, {
                role: 'assistant', content: finalContent, id: assistantId, ts: Date.now(),
              }]);
            }
            setStreamingContent('');
            setStreamingId(null);
            setLoading(false);
          },
        });
        return;
      } catch {
        // Fall through to non-streaming
      }
    }

    // ── Non-streaming fallback (continueChat uses callActiveModel internally) ──
    try {
      const reply = await continueChat(messages, msg);
      if (reply?.trim()) {
        setMessages((prev) => [...prev, {
          role: 'assistant', content: reply, id: crypto.randomUUID(), ts: Date.now(),
        }]);
      } else {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: 'عذراً، لم أتمكن من معالجة طلبك. حاول إعادة الصياغة.',
          id: crypto.randomUUID(), ts: Date.now(),
        }]);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
    setLoading(false);
  }, [input, messages, streamGenerate]);

  // Sync sendRef so voice can call send() directly
  useEffect(() => { sendRef.current = send; }, [send]);

  /* ─── New conversation ─────────────────────────────────────── */
  const newConversation = () => {
    setMessages([]);
    setStreamingContent('');
    setStreamingId(null);
    setShowSuggestions(true);
    storage.setConsultation([]);
    toast('🗑️ تم بدء محادثة جديدة');
  };

  /* ─── Export ───────────────────────────────────────────────── */
  const exportChat = () => {
    const body = messages.map((m) =>
      `**${m.role === 'user' ? '👤 المستخدم' : '🤖 المستشار'}:** ${m.content}`
    ).join('\n\n---\n\n');
    const blob = new Blob([`# 🏢 بزنس ناو — محادثة استشارية\n\n${body}`], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'business-now-consultation.md'; a.click();
    URL.revokeObjectURL(url);
    toast.success('✅ تم تصدير المحادثة');
  };

  /* ─── Handle Enter key ─────────────────────────────────────── */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!loading && !isStreaming) send();
    }
  };

  /* =============================================================== */
  /*                          RENDER                                 */
  /* =============================================================== */
  return (
    <section className="space-y-5" dir="rtl">
      <PageTitle icon={BookOpen} title="استشارة مباشرة" body="اسأل مستشار الأعمال الذكي — صوت أو كتابة." />

      {/* ── Chat toolbar ── */}
      <div className="flex justify-end gap-2">
        <button className="btn-secondary text-xs" onClick={newConversation} disabled={!messages.length && !streamingContent}>
          <Trash2 size={15} /> جديدة
        </button>
        <button className="btn-secondary text-xs" onClick={exportChat} disabled={!messages.length}>
          <Download size={15} /> تصدير
        </button>
      </div>

      {/* ── Chat Container ── */}
      <div ref={containerRef} className="relative">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="surface-card flex min-h-[460px] flex-col overflow-y-auto rounded-2xl p-4"
          style={{ maxHeight: 'calc(100vh - 340px)', scrollBehavior: 'smooth' }}
        >
          {/* Empty State */}
          {messages.length === 0 && !streamingContent && !loading && (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 py-12 text-center">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-100 via-emerald-50 to-white p-5 shadow-sm">
                <Bot size={48} className="text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">كيف أقدر أساعدك؟</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  اسأل عن أي شيء يخص مشروعك — دراسة الجدوى، التمويل، التسويق، الإدارة، أو أي استفسار آخر.
                </p>
              </div>
              {/* Suggestion Chips */}
              {showSuggestions && (
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => send(s)}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 hover:shadow active:scale-95"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Messages */}
          {messages.map((message, idx) => (
            <div
              key={message.id || idx}
              className={`msg-enter mb-2 flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              <div className={`flex max-w-[85%] gap-2.5 sm:max-w-[75%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-sm ${
                  message.role === 'user' ? 'bg-gradient-to-br from-slate-800 to-slate-700 text-white' : 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white'
                }`}>
                  {message.role === 'user' ? <User size={15} /> : <Bot size={15} />}
                </div>
                {/* Bubble */}
                <div className={`rounded-2xl px-4 py-2.5 text-sm leading-7 shadow-sm ${
                  message.role === 'user'
                    ? 'rounded-bl-sm bg-gradient-to-br from-slate-800 to-slate-900 text-white'
                    : 'rounded-br-sm border border-slate-200 bg-white text-slate-900'
                }`}>
                  <div className="[&_ul]:list-none [&_ul]:p-0">
                    {message.role === 'user' ? message.content : renderMd(message.content)}
                  </div>
                  {/* Timestamp */}
                  {message.ts && (
                    <div className={`mt-1 text-[10px] ${message.role === 'user' ? 'text-white/50 text-left' : 'text-slate-400'}`}>
                      {new Date(message.ts).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Streaming message */}
          {streamingContent && (
            <div className="msg-enter-n mb-2 flex justify-start">
              <div className="flex max-w-[85%] gap-2.5 sm:max-w-[75%]">
                <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm">
                  <Bot size={15} />
                </div>
                <div className="rounded-2xl rounded-br-sm border border-slate-200 bg-white px-4 py-2.5 text-sm leading-7 shadow-sm">
                  <div className="[&_ul]:list-none [&_ul]:p-0">{renderMd(streamingContent)}</div>
                  <span className="inline-flex items-center gap-0.5">
                    <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Loading indicator (non-streaming) */}
          {loading && !streamingContent && (
            <div className="msg-enter-n mb-2 flex justify-start">
              <div className="flex max-w-[85%] gap-2.5 sm:max-w-[75%]">
                <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm">
                  <Bot size={15} />
                </div>
                <div className="flex items-center gap-2 rounded-2xl rounded-br-sm border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                  <Loader2 className="animate-spin" size={15} />
                  <span>المستشار يدرس السؤال...</span>
                </div>
              </div>
            </div>
          )}

          {/* Spacer for auto-scroll anchor */}
          <div className="h-2" />
        </div>

        {/* Scroll to bottom button */}
        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 rounded-full border border-slate-200 bg-white p-2 shadow-lg transition-all hover:bg-slate-50 active:scale-95"
          >
            <ChevronDown size={18} className="text-slate-500" />
          </button>
        )}
      </div>

      {/* ── Input Area ── */}
      <div className="surface-card rounded-2xl p-3">
        <div className="flex items-end gap-2">
          {/* Voice button */}
          <button
            onClick={voice.listening ? voice.stop : voice.start}
            className={`flex-shrink-0 rounded-xl p-3 transition-all active:scale-95 ${
              voice.listening
                ? 'bg-red-100 text-red-600 shadow-sm shadow-red-200 animate-pulse'
                : voice.supported
                  ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                  : 'text-slate-300 cursor-not-allowed'
            }`}
            disabled={!voice.supported}
            title={voice.listening ? 'إيقاف التسجيل' : 'تسجيل صوتي'}
            aria-label={voice.listening ? 'إيقاف التسجيل' : 'تسجيل صوتي'}
          >
            {voice.listening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          {/* Text input */}
          <div className="relative flex-1">
            <textarea
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-7 text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              value={voice.listening ? voice.interim : input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={voice.listening ? '🎤 أتحدث...' : isStreaming ? 'جاري استلام الرد...' : 'اكتب سؤالك هنا...'}
              disabled={isStreaming}
              rows={1}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
            />
          </div>

          {/* Send button */}
          <button
            onClick={() => send()}
            disabled={loading || isStreaming || !input.trim()}
            className="flex-shrink-0 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-3 text-white shadow-sm transition-all hover:from-emerald-500 hover:to-emerald-600 hover:shadow active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="إرسال"
          >
            {isStreaming ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>

        {/* Status bar */}
        <div className="mt-2 flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            {!activeInfo.ready && <span>⚠️ الموديل غير نشط</span>}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            {voice.supported ? (
              voice.listening ? (
                <span className="flex items-center gap-1.5 font-bold text-red-500">
                  <span className="inline-flex h-3 w-3 items-center justify-center">
                    <span className="absolute inline-flex h-3 w-3 animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
                  </span>
                  {voice.method === 'speech' ? 'تسجيل صوتي...' : voice.method === 'record' ? 'تسجيل...' : 'يستمع...'}
                  {voice.interim && <span className="max-w-[200px] truncate text-slate-400 font-normal">"{voice.interim}"</span>}
                  {voice.method === 'record' && !voice.interim && <span className="text-slate-400 font-normal">اضغط للإيقاف</span>}
                </span>
              ) : (
                <span>🎤 اضغط للتحدث {voice.supported ? '' : 'أو التسجيل'}</span>
              )
            ) : voice.listening ? (
              <span className="flex items-center gap-1.5 font-bold text-red-500">
                <span className="inline-flex h-3 w-3 items-center justify-center">
                  <span className="absolute inline-flex h-3 w-3 animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
                </span>
                تسجيل... اضغط للإيقاف
              </span>
            ) : (
              <span>🎤 اضغط للتسجيل الصوتي</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ConsultationPage;
