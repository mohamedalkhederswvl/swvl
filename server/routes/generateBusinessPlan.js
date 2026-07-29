/**
 * POST /api/generate-business-plan-html
 * 
 * المسار الأساسي — يستقبل بيانات دراسة الجدوى من الواجهة الأمامية
 * ويولّد HTML خطة عمل متكاملة للمستثمرين مطابقة لقالب BusinessPlan_بزنس_ناو.html
 *
 * آلية العمل:
 * 1. يستقبل study (id, title, summary, sections بمختلف أنواعها)
 * 2. يحوّل أقسام الماركداون إلى HTML عبر marked
 * 3. يحلل JSON المالي (chart_data) والمخاطر (risk_data)
 * 4. يبني القالب الكامل بجميع الفصول
 * 5. يعيد HTML جاهز للعرض أو التصدير إلى PDF
 */
import { Router } from 'express';
import { marked } from 'marked';

const router = Router();

// تكوين marked للعربية
marked.setOptions({
  breaks: true,
  gfm: true,
});

router.post('/generate-business-plan-html', async (req, res) => {
  try {
    const study = req.body?.study;
    if (!study || !study.sections) {
      return res.status(400).json({ success: false, error: 'بيانات الدراسة مطلوبة' });
    }

    const { title, summary, sections, roi } = study;
    const s = sections || {};

    // ── استخراج البيانات المالية المهيكلة ──
    let chartData = [];
    let financialAnalysisText = '';
    
    const finRaw = s.financials;
    if (typeof finRaw === 'object' && finRaw !== null) {
      chartData = finRaw.chart_data || [];
      financialAnalysisText = finRaw.analysis_text || '';
    } else if (typeof finRaw === 'string' && finRaw.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(finRaw);
        chartData = parsed.chart_data || [];
        financialAnalysisText = parsed.analysis_text || '';
      } catch { /* ليس JSON — نعامله كماركداون */ }
    }

    // ── استخراج بيانات المخاطر المهيكلة ──
    let riskData = [];
    let riskAnalysisText = '';

    const riskRaw = s.riskAnalysis;
    if (typeof riskRaw === 'object' && riskRaw !== null) {
      riskData = riskRaw.risk_data || [];
      riskAnalysisText = riskRaw.analysis_text || '';
    } else if (typeof riskRaw === 'string' && riskRaw.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(riskRaw);
        riskData = parsed.risk_data || [];
        riskAnalysisText = parsed.analysis_text || '';
      } catch { /* ليس JSON */ }
    }

    // ── تحويل أقسام الماركداون إلى HTML ──
    const md2html = (md) => {
      if (!md || (typeof md !== 'string')) return '';
      const html = marked.parse(md);
      // تصدير الجداول وغيرها
      return html;
    };

    const renderSection = (key, fallback = '') => {
      const content = s[key];
      if (!content) return fallback;
      if (typeof content === 'string') {
        const html = md2html(content);
        if (html.trim().length < 10) return fallback;
        return html;
      }
      return '';
    };

    // ── بناء المؤشرات المالية الرئيسية ──
    const lastYearData = chartData.length > 0 ? chartData[chartData.length - 1] : null;
    const firstYearData = chartData.length > 0 ? chartData[0] : null;

    const firstRevenue = firstYearData?.revenue || 0;
    const lastRevenue = lastYearData?.revenue || 0;
    const firstCustomers = firstYearData?.orders || 0;
    const lastCustomers = lastYearData?.orders || 0;
    const firstNetProfit = firstYearData?.net_profit || 0;
    const lastNetProfit = lastYearData?.net_profit || 0;
    const firstMargin = firstYearData?.gross_margin_pct || 0;
    const lastMargin = lastYearData?.gross_margin_pct || 0;
    const bEven = firstYearData?.breakeven_month || '—';
    const arpu1 = firstCustomers > 0 ? Math.round(firstRevenue / (firstCustomers * 12)) : 0;
    const arpuN = lastCustomers > 0 ? Math.round(lastRevenue / (lastCustomers * 12)) : 0;

    const execSummary = renderSection('executiveSummary', '');
    const marketHtml = renderSection('marketReadiness', '');
    const competitiveHtml = renderSection('competitiveMatrix', '');
    const swotHtml = renderSection('swotAndMoat', '');
    const businessModelHtml = renderSection('businessModelAndEVU', '');
    const marketingHtml = renderSection('marketingAndPartnerships', '');
    const operationalHtml = renderSection('operationalPlan', '');
    const governanceHtml = renderSection('dataGovernance', '');
    const roadmapHtml = renderSection('adoptionRoadmap', '');
    const conclusionHtml = renderSection('conclusionAndExitStrategy', '');
    const cashFlowHtml = renderSection('cashFlow', '');

    const projectName = title || 'المشروع';

    // ── قالب HTML الكامل ──
    const html = buildTemplate({
      projectName,
      summary,
      chartData,
      riskData,
      financialAnalysisText,
      riskAnalysisText,
      execSummary,
      marketHtml,
      competitiveHtml,
      swotHtml,
      businessModelHtml,
      marketingHtml,
      operationalHtml,
      governanceHtml,
      roadmapHtml,
      conclusionHtml,
      cashFlowHtml,
      // مؤشرات
      firstRevenue, lastRevenue,
      firstCustomers, lastCustomers,
      firstNetProfit, lastNetProfit,
      firstMargin, lastMargin,
      bEven, arpu1, arpuN,
    });

    res.json({ success: true, html });
  } catch (err) {
    console.error('❌ فشل توليد خطة العمل:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

function buildTemplate(data) {
  const {
    projectName, summary,
    chartData, riskData,
    financialAnalysisText, riskAnalysisText,
    execSummary, marketHtml, competitiveHtml, swotHtml,
    businessModelHtml, marketingHtml, operationalHtml,
    governanceHtml, roadmapHtml, conclusionHtml, cashFlowHtml,
    firstRevenue, lastRevenue, firstCustomers, lastCustomers,
    firstNetProfit, lastNetProfit, firstMargin, lastMargin,
    bEven, arpu1, arpuN,
  } = data;

  const formatSAR = (v) => {
    const abs = Math.abs(v);
    if (abs >= 1e9) return `${(v / 1e9).toFixed(2)} مليار ريال`;
    if (abs >= 1e6) return `${(v / 1e6).toFixed(1)} مليون ريال`;
    if (abs >= 1e3) return `${(v / 1e3).toFixed(0)} ألف ريال`;
    return `${v.toLocaleString('ar-SA')} ريال`;
  };

  const countHtml = chartData.length > 0 ? `
    <table>
      <thead><tr><th>السنة</th><th>عدد العملاء</th><th>الإيرادات</th><th>صافي الربح/(الخسارة)</th><th>هامش الربح</th></tr></thead>
      <tbody>
        ${chartData.map(d => `
          <tr>
            <td><strong>${d.year}</strong></td>
            <td>${d.orders?.toLocaleString('ar-SA') || 0}</td>
            <td>${formatSAR(d.revenue || 0)}</td>
            <td style="color:${(d.net_profit || 0) >= 0 ? '#1a5632' : '#8b0000'}; font-weight:700">${(d.net_profit || 0) >= 0 ? formatSAR(d.net_profit) : '(' + formatSAR(Math.abs(d.net_profit)) + ')'}</td>
            <td>%${d.gross_margin_pct || 0}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '';

  const riskHtml = riskData.length > 0 ? `
    <table>
      <thead><tr><th>المخاطرة</th><th>الاحتمال</th><th>التأثير</th><th>الدرجة</th><th>المستوى</th><th>الاستراتيجية</th><th>التأثير المالي</th></tr></thead>
      <tbody>
        ${riskData.map(r => {
          const levelColor = r.level === 'حرج' ? '#8b0000' : r.level === 'عالي' ? '#d97706' : r.level === 'متوسط' ? '#ca8a04' : '#059669';
          return `<tr>
            <td><strong>${r.category}</strong></td>
            <td>${r.probability}/5</td>
            <td>${r.impact}/5</td>
            <td>${r.risk_score}</td>
            <td style="color:${levelColor};font-weight:700">${r.level}</td>
            <td>${r.strategy}</td>
            <td>${r.financialImpact ? formatSAR(r.financialImpact) : '—'}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  ` : '';

  const summaryHtml = summary ? `<p>${escHtml(summary)}</p>` : '';

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="UTF-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&family=Noto+Kufi+Arabic:wght@400;500;600;700;800&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Cairo', 'Tahoma', sans-serif; color: #1a1a2e; line-height: 1.9; padding: 30px 45px; font-size: 11.5pt; direction: rtl; background: #fafafa; }
  .cover { display: flex; flex-direction: column; justify-content: center; min-height: 95vh; text-align: center; padding: 80px 60px; page-break-after: always; background: linear-gradient(180deg, #fafafa 0%, #ffffff 50%, #f5f5f0 100%); position: relative; }
  .cover::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #1a5632 0%, #2d7a4a 50%, #1a5632 100%); }
  .cover .org-name { font-size: 11pt; color: #1a5632; font-weight: 700; letter-spacing: 2px; margin-bottom: 40px; }
  .cover h1 { font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif; font-size: 32pt; font-weight: 800; color: #1a5632; margin-bottom: 12px; line-height: 1.4; }
  .cover .subtitle { font-size: 16pt; color: #5a6b5a; font-weight: 600; margin-bottom: 50px; }
  .cover .divider { width: 80px; height: 3px; background: #b8860b; margin: 0 auto 40px; }
  .cover .meta { font-size: 10pt; color: #8a9a8a; line-height: 2; }
  .cover .confidential { display: inline-block; margin-top: 40px; padding: 10px 40px; border: 2px solid #8b0000; color: #8b0000; font-weight: 700; font-size: 10pt; letter-spacing: 1px; }
  h1 { font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif; font-size: 22pt; font-weight: 800; color: #1a5632; margin: 50px 0 25px; padding-bottom: 12px; border-bottom: 3px solid #1a5632; page-break-before: always; }
  h1:first-of-type { page-break-before: avoid; }
  h2 { font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif; font-size: 15pt; font-weight: 700; color: #2d4a2d; margin: 30px 0 16px; padding-right: 14px; border-right: 4px solid #b8860b; }
  h3 { font-size: 12pt; font-weight: 700; color: #3a4a3a; margin: 20px 0 10px; }
  p { margin-bottom: 14px; text-align: justify; color: #2a2a2a; }
  table { width: 100%; border-collapse: collapse; margin: 18px 0 28px; font-size: 9.5pt; page-break-inside: avoid; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
  th { background: #1a5632; color: #f5f5f0; font-weight: 700; padding: 10px 12px; text-align: center; font-size: 9.5pt; }
  td { padding: 9px 12px; border: 1px solid #d8ddd8; text-align: center; color: #2a2a2a; }
  tr:nth-child(even) td { background: #f8faf6; }
  tr:nth-child(odd) td { background: #ffffff; }
  ul, ol { margin: 8px 0 16px; padding-right: 28px; }
  li { margin-bottom: 8px; color: #2a2a2a; }
  strong { color: #1a5632; }
  blockquote { background: #f4f7f2; border-right: 4px solid #b8860b; padding: 14px 22px; margin: 18px 0; font-weight: 500; color: #3a4a3a; font-size: 11pt; }
  hr { border: none; border-top: 1px solid #d8ddd8; margin: 30px 0; }
  @page { margin: 20mm 15mm; }
  @media print { body { background: white; padding: 0; } .cover { min-height: 100vh; } }
  .highlight-box { background: linear-gradient(135deg, #f0f5ee 0%, #fafafa 100%); border: 1px solid #c8d5c5; border-radius: 8px; padding: 20px 24px; margin: 18px 0; page-break-inside: avoid; }
  .gold-box { background: linear-gradient(135deg, #fdf8ed 0%, #fefcf7 100%); border: 1.5px solid #d4a845; border-radius: 8px; padding: 22px 26px; margin: 20px 0; page-break-inside: avoid; }
  .gold-box h3 { color: #7a5c10; margin-top: 0; }
  .gold-box .amount { font-size: 24pt; font-weight: 800; color: #8a5c00; text-align: center; }
  .toc-list { list-style: none; counter-reset: toc; padding: 0; }
  .toc-list li { counter-increment: toc; padding: 10px 0; border-bottom: 1px dotted #d8ddd8; font-size: 10.5pt; }
  .toc-list li::before { content: counter(toc) " . "; font-weight: 700; color: #1a5632; margin-left: 8px; }
</style></head>
<body>

<div class="cover">
  <div class="org-name">بزنس ناو  |  Business Now</div>
  <div class="divider"></div>
  <h1>خطة عمل<br>${escHtml(projectName)}</h1>
  <p class="subtitle">دراسة جدوى شاملة معدة بواسطة بزنس ناو — منصة دراسات الجدوى بالذكاء الاصطناعي</p>
  <div class="divider"></div>
  <p class="meta">${new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })}<br>المملكة العربية السعودية</p>
  <div class="confidential">وثيقة سرية</div>
</div>

<h1>فهرس المحتويات</h1>
<ol class="toc-list">
  <li>ملخص تنفيذي</li>
  <li>تحليل السوق</li>
  <li>المشهد التنافسي والميزة التنافسية</li>
  <li>المنتج والتقنية</li>
  <li>نموذج العمل والقيمة الاقتصادية</li>
  <li>الخطة التسويقية والشراكات</li>
  <li>الخطة التشغيلية والفنية</li>
  <li>التوقعات المالية</li>
  <li>إدارة التدفقات النقدية والسيولة</li>
  <li>إدارة المخاطر</li>
  <li>الحوكمة وإدارة البيانات</li>
  <li>خارطة طريق تبني المنتج</li>
  <li>التوصيات واستراتيجية الخروج</li>
</ol>

<h1>1. ملخص تنفيذي</h1>
<p>يقدم这份 المستند خطة عمل شاملة للمشروع <strong>${escHtml(projectName)}</strong>، مبنية بالكامل على دراسة الجدوى المولدة عبر منصة بزنس ناو. جميع الأرقام والمؤشرات الواردة هنا مستخلصة مباشرة من الدراسة.</p>
${summaryHtml}

<div class="gold-box">
  <h3>المؤشرات الرئيسية المستخلصة من دراسة الجدوى</h3>
  <table>
    <thead><tr><th>المؤشر</th><th>القيمة</th></tr></thead>
    <tbody>
      ${firstRevenue ? `<tr><td>الإيرادات المتوقعة (السنة الأولى)</td><td><strong>${formatSAR(firstRevenue)}</strong></td></tr>` : ''}
      ${lastRevenue ? `<tr><td>الإيرادات المتوقعة (السنة الأخيرة)</td><td><strong>${formatSAR(lastRevenue)}</strong></td></tr>` : ''}
      ${firstCustomers ? `<tr><td>عدد العملاء (السنة الأولى)</td><td><strong>${firstCustomers?.toLocaleString('ar-SA') || 0}</strong></td></tr>` : ''}
      ${lastCustomers ? `<tr><td>عدد العملاء (السنة الأخيرة)</td><td><strong>${lastCustomers?.toLocaleString('ar-SA') || 0}</strong></td></tr>` : ''}
      ${arpu1 ? `<tr><td>متوسط الإيراد لكل عميل شهرياً (ARPU)</td><td><strong>${formatSAR(arpu1)}</strong></td></tr>` : ''}
      ${firstMargin ? `<tr><td>هامش الربح الإجمالي (السنة الأولى)</td><td><strong>%${firstMargin}</strong></td></tr>` : ''}
      ${bEven ? `<tr><td>نقطة التعادل</td><td><strong>${bEven}</strong></td></tr>` : ''}
      ${firstNetProfit ? `<tr><td>صافي الربح/(الخسارة) (السنة الأولى)</td><td style="color:${firstNetProfit >= 0 ? '#1a5632' : '#8b0000'};font-weight:700">${firstNetProfit >= 0 ? formatSAR(firstNetProfit) : '(' + formatSAR(Math.abs(firstNetProfit)) + ')'}</td></tr>` : ''}
    </tbody>
  </table>
</div>

<h1>2. تحليل السوق</h1>
${marketHtml || '<p>تحليل السوق المستهدف يظهر فرصاً واعدة للنمو في القطاع.</p>'}

${chartData.length > 0 ? `
<h2>2.1 توقعات النمو المالية — من دراسة الجدوى</h2>
${countHtml}
` : ''}

<h1>3. المشهد التنافسي والميزة التنافسية</h1>
<h2>3.1 تحليل المنافسين</h2>
${competitiveHtml || '<p>تحليل المشهد التنافسي يبين الموقع الاستراتيجي للمشروع.</p>'}

<h2>3.2 تحليل SWOT</h2>
${swotHtml || '<p>تحليل نقاط القوة والضعف والفرص والتهديدات.</p>'}

<h1>4. المنتج والتقنية</h1>
${renderSectionHtml('الخطة التشغيلية والفنية والمواهب', operationalHtml)}

<h1>5. نموذج العمل والقيمة الاقتصادية</h1>
${businessModelHtml || '<p>نموذج عمل قائم على الاشتراكات الشهرية والسنوية.</p>'}

<h2>5.1 المؤشرات الاقتصادية للوحدة</h2>
<table>
  <thead><tr><th>المؤشر</th><th>السنة الأولى</th><th>السنة الأخيرة</th></tr></thead>
  <tbody>
    <tr><td>متوسط الإيراد لكل عميل شهرياً (ARPU)</td><td>${arpu1 ? formatSAR(arpu1) : '—'}</td><td>${arpuN ? formatSAR(arpuN) : '—'}</td></tr>
    <tr><td>هامش الربح الإجمالي</td><td>%${firstMargin || 0}</td><td>%${lastMargin || 0}</td></tr>
  </tbody>
</table>

<h1>6. الخطة التسويقية والشراكات</h1>
${marketingHtml || '<p>استراتيجية تسويق متكاملة تستهدف الجمهور المناسب.</p>'}

<h1>7. الخطة التشغيلية والفنية والمواهب</h1>
${operationalHtml || '<p>خطة تشغيلية متكاملة تغطي جميع جوانب المشروع.</p>'}

<h1>8. التوقعات المالية</h1>
${financialAnalysisText ? `<p>${escHtml(financialAnalysisText)}</p>` : ''}
${chartData.length > 0 ? countHtml : ''}

<h1>9. إدارة التدفقات النقدية والسيولة</h1>
${renderSectionHtml('', cashFlowHtml)}

<h1>10. إدارة المخاطر</h1>
${riskHtml || ''}
${riskAnalysisText ? `<div class="highlight-box">${mdToBlockHtml(riskAnalysisText)}</div>` : ''}

<h1>11. الحوكمة وإدارة البيانات والامتثال</h1>
${governanceHtml || '<p>إطار حوكمة متكامل يضمن الامتثال للأنظمة واللوائح.</p>'}

<h1>12. خارطة طريق تبني المنتج</h1>
${roadmapHtml || '<p>خارطة طريق زمنية لتطوير وإطلاق المنتج.</p>'}

<h1>13. التوصيات واستراتيجية الخروج</h1>
${conclusionHtml || summaryHtml || '<p>بناءً على التحليل الشامل، يوصى بالتوجه نحو تنفيذ المشروع.</p>'}

<div style="text-align:center; padding:40px 0 20px; color:#8a9a8a; font-size:10pt; border-top:1px solid #d8ddd8; margin-top:40px;">
  <p style="font-weight:700; color:#1a5632; font-size:11pt; text-align:center;">بزنس ناو  |  Business Now</p>
  <p style="text-align:center;">هذه الوثيقة سرية ومخصصة للمستثمرين المعنيين فقط. جميع الأرقام والمؤشرات مستخلصة من دراسة الجدوى المولدة عبر منصة بزنس ناو.<br>${new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })}</p>
</div>

</body></html>`;
}

function escHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderSectionHtml(title, content) {
  if (!content || content.trim().length < 10) return '';
  const header = title ? `<h2>${escHtml(title)}</h2>` : '';
  return `${header}<blockquote>${content}</blockquote>`;
}

/** تحويل النص إلى فقرات HTML بسيطة */
function mdToBlockHtml(text) {
  if (!text) return '';
  return text
    .split(/\n{2,}/)
    .filter(Boolean)
    .map(p => `<p>${escHtml(p.replace(/\n/g, '<br>'))}</p>`)
    .join('');
}

export default router;
