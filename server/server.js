import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';

config();

const PORT = process.env.PORT || 4000;
const app = express();

// Security middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: ['http://127.0.0.1:5173', 'http://localhost:5173'] }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '❌ تجاوزت حد الطلبات المسموح' },
});
app.use('/api/generate', limiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// Test endpoint for Business Plan generation
app.post('/api/generate-business-plan-html', (req, res) => {
  const study = req.body?.study;
  
  if (!study || !study.sections) {
    return res.status(400).json({ 
      success: false, 
      error: 'بيانات الدراسة مطلوبة' 
    });
  }
  
  try {
    // استخراج البيانات من الدراسة
    const { title, summary, sections, roi } = study;
    const s = sections || {};
    
    // إنشاء HTML بسيط للاختبار
    const html = `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <title>${title || 'دراسة الجدوى'}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; direction: rtl; }
        .header { background: #1a5632; color: white; padding: 20px; border-radius: 5px; }
        .content { margin-top: 20px; }
        .section { margin-bottom: 15px; padding: 15px; border-left: 3px solid #1a5632; }
        .financial-data { background: #f0f8f0; }
        button { background: #1a5632; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #2d7a4a; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>خطة العمل للمستثمرين</h1>
        <p>${title || 'المشروع'}</p>
        <p>تم إنشاؤها بواسطة منصة بزنس ناو (Business Now)</p>
      </div>
      
      <div class="content">
        <div class="section financial-data">
          <h2>المؤشرات المالية الرئيسية</h2>
          <p><strong>العائد المتوقع:</strong> ${roi || 'N/A'}</p>
          <p><strong>وصف المشروع:</strong> ${summary || 'لا يوجد وصف'}</p>
        </div>
        
        <div class="section">
          <h2>تفاصيل دراسة الجدوى</h2>
          <p><strong>عدد الأقسام المتوفرة:</strong> ${Object.keys(s).length}</p>
          
          ${s.executiveSummary ? `
          <div class="subsection">
            <h3>الملخص التنفيذي</h3>
            <p>${s.executiveSummary.substring(0, 200)}...</p>
          </div>
          ` : ''}
          
          ${s.marketReadiness ? `
          <div class="subsection">
            <h3>جاهزية السوق</h3>
            <p>${s.marketReadiness.substring(0, 200)}...</p>
          </div>
          ` : ''}
        </div>
        
        <div class="section">
          <h2>الإجراءات</h2>
          <button onclick="window.print()">طباعة/حفظ PDF</button>
          <button onclick="alert('تم التصدير بنجاح!')">تنزيل الخطة</button>
        </div>
      </div>
      
      <div style="margin-top: 30px; padding: 15px; background: #f8f9fa; border-radius: 5px; text-align: center;">
        <p><strong>تم إنشاؤها بواسطة بزنس ناو</strong> - منصة سعودية لدراسات الجدوى</p>
        <p style="font-size: 12px; color: #666;">جميع الأرقام والمستخرجات من دراسة الجدوى المولدة عبر الذكاء الاصطناعي</p>
      </div>
    </body>
    </html>
    `;
    
    res.json({ 
      success: true, 
      html: html
    });
    
  } catch (error) {
    console.error('خطأ في توليد خطة العمل:', error);
    res.status(500).json({
      success: false,
      error: 'فشل في توليد خطة العمل'
    });
  }
});

// تصدير PDF بسيط
app.post('/api/export-business-plan-pdf', (req, res) => {
  const { html } = req.body;
  
  if (!html) {
    return res.status(400).json({ 
      success: false, 
      error: 'المحتوى مطلوب للتصدير' 
    });
  }
  
  try {
    // إنشاء Blob للتصدير
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', 'attachment; filename=business-plan.html');
    
    res.send(html);
    
    URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('خطأ في تصدير PDF:', error);
    res.status(500).json({
      success: false,
      error: 'فشل في تصدير PDF'
    });
  }
});

// الواجهة الأمامية الثابتة - استخدام مجلد dist
app.use(express.static('dist'));
app.get('*', (req, res) => {
  res.sendFile('dist/index.html');
});

// معالجة الأخطاء الرسمية
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: '❌ حدث خطأ غير متوقع' });
});

// بدء تشغيل الخادم
const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════╗\n` +
              `║ 🏢 بزنس ناو | Business Now API      ║\n` +
              `║ 🌐 http://127.0.0.1:${PORT}         ║\n` +
              `║ ⚡ جاهز لتوليد خطة العمل للمستثمرين  ║\n` +
              `╚════════════════════════════════════╝\n`);
});

export default app;
export { server };