/**
 * مسار خطة العمل للمستثمرين — عرض وتصدير PDF
 * GET  /api/business-plan-html         ← إرجاع محتوى HTML خطة العمل
 * POST /api/export-business-plan-pdf   ← توليد PDF وإرجاعه
 */
import { Router } from 'express';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = Router();

// مسار ملف HTML الثابت
const htmlPath = path.resolve(__dirname, '..', '..', 'BusinessPlan_بزنس_ناو.html');

/**
 * GET /api/business-plan-html
 * يعيد محتوى HTML خطة العمل كاملاً
 */
router.get('/business-plan-html', async (_req, res) => {
  try {
    const html = await fs.readFile(htmlPath, 'utf-8');
    res.json({ success: true, html });
  } catch (err) {
    console.error('❌ فشل قراءة ملف خطة العمل:', err.message);
    res.status(500).json({ success: false, error: 'فشل تحميل محتوى خطة العمل' });
  }
});

/**
 * POST /api/export-business-plan-pdf
 * يستقبل محتوى HTML اختيارياً، يولّد PDF ويعيده
 * Body (اختياري): { html: '...' } — إذا لم يُرسل، يُقرأ من الملف الثابت
 */
router.post('/export-business-plan-pdf', async (req, res) => {
  try {
    const startTime = Date.now();
    let html = req.body?.html;

    // إذا لم يُرسل HTML، نقرأ من الملف الثابت
    if (!html) {
      html = await fs.readFile(htmlPath, 'utf-8');
    }

    console.log('📄 جاري توليد PDF لخطة العمل...');

    const browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });

    const page = await browser.newPage();

    // ضبط حجم الصفحة لتناسب A4
    await page.setViewport({ width: 1240, height: 1754 });

    // تحميل HTML
    await page.setContent(html, {
      waitUntil: 'networkidle0',
      timeout: 30000,
    });

    // انتظار تحميل fonts
    await page.evaluate(() => document.fonts.ready);
    // انتظار إضافي للخطوط المضمنة
    await new Promise((r) => setTimeout(r, 1500));

    // توليد PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '20mm', bottom: '20mm', right: '15mm', left: '15mm' },
      printBackground: true,
      preferCSSPageSize: true,
    });

    await browser.close();

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const sizeKB = (pdfBuffer.length / 1024).toFixed(1);
    console.log(`✅ PDF جاهز (${sizeKB}KB) في ${elapsed}ث`);

    // إرسال الملف
    const filename = `BusinessPlan_بزنس_ناو_${Date.now()}.pdf`;
    const encodedFilename = encodeURIComponent(filename);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodedFilename}; filename="business-plan.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (err) {
    console.error('❌ فشل توليد PDF:', err.message);
    res.status(500).json({ success: false, error: 'فشل توليد PDF: ' + err.message });
  }
});

export default router;
