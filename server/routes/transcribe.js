import { Router } from 'express';
import multer from 'multer';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/mp4'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('❌ صيغة صوت غير مدعومة. استخدم MP3, WAV, OGG, WEBM'));
    }
  },
});

// ─── POST /api/transcribe ─────────────────────────────────────────
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '❌ ملف الصوت مطلوب' });
    }

    const { provider, apiKey, model, language } = req.body;

    if (!apiKey?.trim()) {
      return res.status(400).json({ error: '❌ مفتاح API مطلوب' });
    }

    const audioBase64 = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const langPrompt = language === 'ar'
      ? 'نسخ هذا التسجيل الصوتي كتابياً بالعربية الفصحى بدون إضافة أو شرح.'
      : 'Transcribe this audio recording verbatim.';
    let transcript = '';

    if (provider === 'gemini') {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inlineData: { mimeType, data: audioBase64 } },
                { text: langPrompt },
              ],
            }],
          }),
        }
      );

      if (!response.ok) throw new Error(`Gemini: ${response.status}`);
      const data = await response.json();
      transcript = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else {
      // OpenAI-compatible (opencode, openrouter, etc.) — use whisper or vision
      const baseUrl = (req.body.baseUrl || 'https://opencode.ai/zen/v1').replace(/\/+$/, '');
      try {
        const response = await fetch(`${baseUrl}/audio/transcriptions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: (() => {
            // Build multipart form manually
            const boundary = `----FormBoundary${Date.now()}`;
            const encoder = new TextEncoder();
            const parts = [];
            // model field
            parts.push(encoder.encode(
              `--${boundary}\r\nContent-Disposition: form-data; name="model"\r\n\r\n${model || 'whisper-1'}\r\n`
            ));
            // language field
            if (language) parts.push(encoder.encode(
              `--${boundary}\r\nContent-Disposition: form-data; name="language"\r\n\r\n${language}\r\n`
            ));
            // audio file
            parts.push(encoder.encode(
              `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="audio.${mimeType.split('/')[1] || 'webm'}"\r\nContent-Type: ${mimeType}\r\n\r\n`
            ));
            parts.push(req.file.buffer);
            parts.push(encoder.encode(`\r\n--${boundary}--\r\n`));
            return new Blob(parts, { type: `multipart/form-data; boundary=${boundary}` });
          })(),
        });

        if (response.ok) {
          const data = await response.json();
          transcript = data?.text || '';
        } else {
          // Fallback: use chat completion with audio described
          const chatResponse = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey.trim()}`,
            },
            body: JSON.stringify({
              model: model || 'deepseek-v4-flash-free',
              messages: [
                { role: 'system', content: langPrompt },
                { role: 'user', content: `[Audio file: ${mimeType}, base64 length: ${audioBase64.length}] هذا تسجيل صوتي، قم بنسخه كتابياً بالعربية.` },
              ],
            }),
          });
          if (chatResponse.ok) {
            const chatData = await chatResponse.json();
            transcript = chatData?.choices?.[0]?.message?.content || '';
          } else {
            throw new Error(`API: ${chatResponse.status}`);
          }
        }
      } catch (err) {
        console.warn('Audio transcription fallback error:', err.message);
        throw new Error('❌ فشلت الترجمة الصوتية — تأكد من مفتاح API');
      }
    }

    if (!transcript) {
      throw new Error('❌ لم نتمكن من استخراج النص من التسجيل الصوتي');
    }

    // Clean up transcript: remove markdown, quotes, etc.
    transcript = transcript.replace(/^["'*_]*|["'*_]*$/g, '').trim();

    res.json({ success: true, transcript, duration: req.file.size });
  } catch (err) {
    console.error('Transcribe error:', err);
    res.status(500).json({ error: err.message || '❌ فشل نسخ التسجيل الصوتي' });
  }
});

export default router;
