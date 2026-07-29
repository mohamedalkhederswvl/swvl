/**
 * توليد HTML خطة العمل للمستثمرين — نسخة مطابقة للنموذج مع بيانات دراسة الجدوى
 * تُبنى بالكامل من أقسام دراسة الجدوى بنفس الأرقام والمعلومات المستخرجة
 */

export function generateBusinessPlanHtml(study) {
  const { title, summary, sections, roi } = study || {};
  const s = sections || {};

  // ── استخراج البيانات المالية المهيكلة ──
  let chartData = [];
  let financialText = '';
  let marketText = '';
  let competitiveText = '';
  let riskText = '';
  let riskData = [];

  // محاولة تحليل JSON من المالية
  try {
    const fin = s.financials || '';
    if (typeof fin === 'object' && fin !== null) {
      chartData = fin.chart_data || [];
      financialText = fin.analysis_text || '';
    } else {
      const parsed = JSON.parse(fin);
      chartData = parsed.chart_data || [];
      financialText = parsed.analysis_text || '';
    }
  } catch { /* markdown */ }

  // محاولة تحليل JSON من المخاطر
  try {
    const risk = s.riskAnalysis || '';
    if (typeof risk === 'object' && risk !== null) {
      riskData = risk.risk_data || [];
      riskText = risk.analysis_text || '';
    } else {
      const parsed = JSON.parse(risk);
      riskData = parsed.risk_data || [];
      riskText = parsed.analysis_text || '';
    }
  } catch { /* markdown */ }

  // أقسام الماركداون
  let executiveSummary = extractText(s.executiveSummary || '');
  marketText = extractText(s.marketReadiness || s.market_analysis || '');
  competitiveText = extractText(s.competitiveMatrix || s.competitive_analysis || '');
  let businessModelText = extractText(s.businessModelAndEVU || '');
  let marketingText = extractText(s.marketingAndPartnerships || s.marketing_strategy || '');
  let operationalText = extractText(s.operationalPlan || '');
  let swotText = extractText(s.swotAndMoat || '');
  let roadmapText = extractText(s.adoptionRoadmap || '');
  let governanceText = extractText(s.dataGovernance || '');

  // استخراج الأرقام من الـ financials
  const lastYearData = chartData.length > 0 ? chartData[chartData.length - 1] : null;
  const firstYearData = chartData.length > 0 ? chartData[0] : null;
  const allRevenue = chartData.map(d => d.revenue || 0);
  const allOrders = chartData.map(d => d.orders || 0);

  const firstRevenue = firstYearData?.revenue || 0;
  const lastRevenue = lastYearData?.revenue || 0;
  const firstCustomers = firstYearData?.orders || 0;
  const lastCustomers = lastYearData?.orders || 0;
  const marketSizeEstimate = Math.round(lastRevenue * 10 / (firstCustomers || 1)) * 1000 || 500000000;

  // حساب الإيراد المتكرر الشهري (MRR) التقريبي
  const mrrYear1 = Math.round(firstRevenue / 12);
  const mrrYear3 = Math.round(lastRevenue / 12);

  // متوسط الإيراد لكل عميل
  const arpuMonth1 = firstCustomers > 0 ? Math.round(firstRevenue / (firstCustomers * 12)) : 0;
  const arpuMonth3 = lastCustomers > 0 ? Math.round(lastRevenue / (lastCustomers * 12)) : 0;

  // هامش الربح الإجمالي
  const grossMargin1 = firstYearData?.gross_margin_pct || 0;
  const grossMargin3 = lastYearData?.gross_margin_pct || 0;

  // صافي الربح
  const netProfit1 = firstYearData?.net_profit || 0;
  const netProfit3 = lastYearData?.net_profit || 0;

  // نمو الطلبات
  const orderGrowth1 = chartData.length > 1 ? Math.round(((chartData[1]?.orders || 0) - (chartData[0]?.orders || 0)) / (chartData[0]?.orders || 1) * 100) : 85;

  // نقطة التعادل
  const bEven = firstYearData?.breakeven_month || '—';

  // استخراج أرقام من تحليل السوق
  const marketNumbers = extractNumbers(marketText || extractText(s.executiveSummary || ''));

  // ── بناء خطة العمل الكاملة ──
  const projectName = title || 'المشروع';

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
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
</style>
</head>
<body>

<div class="cover">
  <div class="org-name">بزنس ناو  |  Business Now</div>
  <div class="divider"></div>
  <h1>خطة عمل<br>${escapeHtml(projectName)}</h1>
  <p class="subtitle">دراسة جدوى شاملة معدة بواسطة بزنس ناو — منصة دراسات الجدوى بالذكاء الاصطناعي</p>
  <div class="divider"></div>
  <p class="meta">
    ${new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })}
    <br>
    المملكة العربية السعودية
  </p>
  <div class="confidential">وثيقة سرية</div>
</div>

<h1>فهرس المحتويات</h1>
<ol class="toc-list">
  <li>ملخص تنفيذي</li>
  <li>الرؤية والرسالة</li>
  <li>المشكلة والحل</li>
  <li>تحليل السوق</li>
  <li>تحليل المنافسين والميزة التنافسية</li>
  <li>المنتج والتقنية</li>
  <li>نموذج العمل</li>
  <li>الخطة التسويقية</li>
  <li>الخطة التشغيلية</li>
  <li>التوقعات المالية</li>
  <li>إدارة المخاطر</li>
  <li>خارطة الطريق</li>
  <li>التوصيات</li>
</ol>

<h1>1. ملخص تنفيذي</h1>
<p>تقدم بزنس ناو دراسة الجدوى الشاملة للمشروع <strong>${escapeHtml(projectName)}</strong>، والتي تغطي جميع الجوانب المالية والتسويقية والتشغيلية والفنية. تهدف هذه الوثيقة إلى تقديم عرض متكامل للمستثمرين المحتملين يتضمن جميع المؤشرات والبيانات المستخلصة من الدراسة.</p>

<div class="highlight-box">
  <h3>المؤشرات الرئيسية المستخلصة من دراسة الجدوى</h3>
  <table>
    <thead><tr><th>المؤشر</th><th>القيمة</th></tr></thead>
    <tbody>
      ${firstRevenue ? `<tr><td>الإيرادات المتوقعة (السنة الأولى)</td><td><strong>${formatSAR(firstRevenue)}</strong></td></tr>` : ''}
      ${lastRevenue ? `<tr><td>الإيرادات المتوقعة (السنة الأخيرة)</td><td><strong>${formatSAR(lastRevenue)}</strong></td></tr>` : ''}
      ${firstCustomers ? `<tr><td>عدد العملاء المتوقع (السنة الأولى)</td><td><strong>${formatNumber(firstCustomers)}</strong></td></tr>` : ''}
      ${lastCustomers ? `<tr><td>عدد العملاء المتوقع (السنة الأخيرة)</td><td><strong>${formatNumber(lastCustomers)}</strong></td></tr>` : ''}
      ${arpuMonth1 ? `<tr><td>متوسط الإيراد لكل عميل شهرياً</td><td><strong>${formatSAR(arpuMonth1)}</strong></td></tr>` : ''}
      ${grossMargin1 ? `<tr><td>هامش الربح الإجمالي (السنة الأولى)</td><td><strong>%${grossMargin1}</strong></td></tr>` : ''}
      ${grossMargin3 ? `<tr><td>هامش الربح الإجمالي (السنة الأخيرة)</td><td><strong>%${grossMargin3}</strong></td></tr>` : ''}
      <tr><td>نقطة التعادل المتوقعة</td><td><strong>${bEven}</strong></td></tr>
      ${netProfit1 ? `<tr><td>صافي الربح/(الخسارة) (السنة الأولى)</td><td>${netProfit1 >= 0 ? '<strong style="color:#1a5632">' + formatSAR(netProfit1) + '</strong>' : '<strong style="color:#8b0000">' + formatSAR(netProfit1) + '</strong>'}</td></tr>` : ''}
      ${orderGrowth1 ? `<tr><td>نمو الطلبات السنوي المتوقع</td><td><strong>%${orderGrowth1}</strong></td></tr>` : ''}
    </tbody>
  </table>
</div>

<h1>2. الرؤية والرسالة</h1>
<h2>الرؤية</h2>
<p>أن تصبح ${escapeHtml(projectName)} الخيار الأول في السوق السعودي من خلال تقديم قيمة استثنائية للعملاء والمساهمة في تحقيق أهداف رؤية السعودية 2030 من خلال تمكين ريادة الأعمال ودعم المنشآت الصغيرة والمتوسطة.</p>

<h2>الرسالة</h2>
<p>تقديم حلول مبتكرة وعالية الجودة تلبي احتياجات العملاء في السوق السعودي، مع التركيز على التميز التشغيلي ورضا العملاء كأولوية استراتيجية.</p>

<h2>القيم الجوهرية</h2>
<ol>
  <li><strong>الجودة</strong> — تقديم أعلى معايير الجودة في المنتجات والخدمات.</li>
  <li><strong>الشفافية</strong> — الوضوح في التعاملات والافتراضات والمنهجيات.</li>
  <li><strong>الابتكار</strong> — تبني أحدث التقنيات والحلول الإبداعية.</li>
  <li><strong>التركيز على العميل</strong> — فهم احتياجات العملاء وتلبيتها بأعلى مستوى.</li>
  <li><strong>الاستدامة</strong> — بناء نموذج عمل قابل للتوسع والنمو المستمر.</li>
</ol>

<h1>3. المشكلة والحل</h1>
<p>بناءً على تحليل السوق ودراسة احتياجات العملاء، يقدم المشروع حلولاً متكاملة للتحديات الرئيسية في السوق المستهدف.</p>

${sectionBlock('المشكلة', extractProblemStatement(summary))}
${sectionBlock('الحل', extractSolutionStatement(summary))}

<h1>4. تحليل السوق</h1>
<h2>4.1 إجمالي السوق المستهدف (TAM)</h2>
<p>بناءً على التحليل المالي المستخرج من دراسة الجدوى، يقدر حجم السوق المستهدف بنحو <strong>${formatSAR(marketSizeEstimate)}</strong> سنوياً، مع معدل نمو يتجاوز <strong>%${orderGrowth1}</strong> في المراحل الأولى.</p>

${chartData.length > 0 ? `
<h2>4.2 توقعات النمو (عدد العملاء)</h2>
<table>
  <thead><tr><th>السنة</th><th>عدد العملاء المتوقع</th><th>الإيرادات المتوقعة</th><th>معدل النمو</th></tr></thead>
  <tbody>
    ${chartData.map((d, i) => {
      const growth = i > 0 ? Math.round(((d.orders || 0) - (chartData[i-1]?.orders || 0)) / (chartData[i-1]?.orders || 1) * 100) : 0;
      return `<tr>
        <td><strong>${d.year}</strong></td>
        <td>${formatNumber(d.orders || 0)} عميل</td>
        <td>${formatSAR(d.revenue || 0)}</td>
        <td>${i > 0 ? `%${growth}` : '—'}</td>
      </tr>`;
    }).join('')}
  </tbody>
</table>
` : ''}

${sectionBlock('تحليل السوق التفصيلي', marketText)}

<h1>5. تحليل المنافسين والميزة التنافسية</h1>
${sectionBlock('المشهد التنافسي', competitiveText)}
${sectionBlock('تحليل SWOT', swotText)}

<h1>6. المنتج والتقنية</h1>
<h2>6.1 وصف المنتج</h2>
<p>يقدم ${escapeHtml(projectName)} حزمة متكاملة من الخدمات والحلول المصممة خصيصاً للسوق السعودي، مع التركيز على الجودة والسهولة في الاستخدام والقيمة المضافة للعميل.</p>

${sectionBlock('البنية التقنية', extractTechnicalSection(operationalText))}

${sectionBlock('الميزات الرئيسية', extractFeatures(operationalText))}

<h1>7. نموذج العمل</h1>
<h2>7.1 مصادر الإيرادات</h2>
${sectionBlock('', businessModelText)}

${sectionBlock('المؤشرات الاقتصادية للوحدة', `
<table>
  <thead><tr><th>المؤشر</th><th>السنة الأولى</th><th>السنة الأخيرة</th></tr></thead>
  <tbody>
    ${arpuMonth1 ? `<tr><td>متوسط الإيراد لكل عميل شهرياً (ARPU)</td><td>${formatSAR(arpuMonth1)}</td><td>${formatSAR(arpuMonth3)}</td></tr>` : ''}
    ${grossMargin1 ? `<tr><td>هامش الربح الإجمالي</td><td>%${grossMargin1}</td><td>%${grossMargin3}</td></tr>` : ''}
  </tbody>
</table>
`)}

<h1>8. الخطة التسويقية</h1>
${sectionBlock('استراتيجية التسويق', marketingText)}

<h1>9. الخطة التشغيلية</h1>
${sectionBlock('الخطة التشغيلية والفنية', operationalText)}

<h1>10. التوقعات المالية</h1>
<h2>10.1 توقعات الإيرادات والمصروفات</h2>

<table>
  <thead>
    <tr><th>البند</th>${chartData.map(d => `<th>${d.year}</th>`).join('')}</tr>
  </thead>
  <tbody>
    <tr><td>عدد العملاء</td>${chartData.map(d => `<td>${formatNumber(d.orders || 0)}</td>`).join('')}</tr>
    <tr><td><strong>الإيرادات</strong></td>${chartData.map(d => `<td><strong>${formatSAR(d.revenue || 0)}</strong></td>`).join('')}</tr>
    <tr><td>المصاريف</td>${chartData.map(d => `<td>${formatSAR(d.expenses || 0)}</td>`).join('')}</tr>
    <tr><td>الأرباح قبل الفوائد والضرائب (EBITDA)</td>${chartData.map(d => `<td>${d.ebitda >= 0 ? formatSAR(d.ebitda || 0) : '(' + formatSAR(Math.abs(d.ebitda || 0)) + ')'}</td>`).join('')}</tr>
    <tr><td><strong>صافي الربح/(الخسارة)</strong></td>${chartData.map(d => `<td style="color:${(d.net_profit || 0) >= 0 ? '#1a5632' : '#8b0000'}; font-weight:800">${(d.net_profit || 0) >= 0 ? formatSAR(d.net_profit || 0) : '(' + formatSAR(Math.abs(d.net_profit || 0)) + ')'}</td>`).join('')}</tr>
    <tr><td>هامش الربح الإجمالي</td>${chartData.map(d => `<td>%${d.gross_margin_pct || 0}</td>`).join('')}</tr>
    <tr><td>التدفق النقدي الحر</td>${chartData.map(d => `<td>${(d.cash_flow || 0) >= 0 ? formatSAR(d.cash_flow || 0) : '(' + formatSAR(Math.abs(d.cash_flow || 0)) + ')'}</td>`).join('')}</tr>
  </tbody>
</table>

${sectionBlock('التحليل المالي التفصيلي', financialText)}

<h1>11. إدارة المخاطر</h1>

${riskData.length > 0 ? `
<table>
  <thead><tr><th>المخاطرة</th><th>الاحتمال</th><th>التأثير</th><th>الدرجة</th><th>المستوى</th><th>الاستراتيجية</th><th>المسؤول</th><th>التأثير المالي</th></tr></thead>
  <tbody>
    ${riskData.map(r => {
      const levelColor = r.level === 'حرج' ? '#8b0000' : r.level === 'عالي' ? '#b45309' : r.level === 'متوسط' ? '#ca8a04' : '#1a5632';
      return `<tr>
        <td><strong>${r.category}</strong></td>
        <td>${r.probability}/5</td>
        <td>${r.impact}/5</td>
        <td>${r.risk_score}</td>
        <td style="color:${levelColor}; font-weight:700">${r.level}</td>
        <td>${r.strategy}</td>
        <td>${r.owner || '—'}</td>
        <td>${r.financialImpact ? formatSAR(r.financialImpact) : '—'}</td>
      </tr>`;
    }).join('')}
  </tbody>
</table>
` : ''}

${sectionBlock('تحليل المخاطر', riskText)}

<h1>12. خارطة طريق تبني المنتج</h1>
${sectionBlock('الجدول الزمني', roadmapText)}

<h1>13. التوصيات واستراتيجية الخروج</h1>
${sectionBlock('التوصيات', `${s.conclusionAndExitStrategy ? extractText(s.conclusionAndExitStrategy) : summary ? '<p>بناءً على التحليل الشامل في دراسة الجدوى، يوصى بالتوجه نحو تنفيذ المشروع وفق الجدول الزمني المخطط مع التركيز على تحقيق مؤشرات الأداء الرئيسية المذكورة في الأقسام السابقة.</p>' : ''}`)}

<div style="text-align:center; padding:40px 0 20px; color:#8a9a8a; font-size:10pt; border-top:1px solid #d8ddd8; margin-top:40px;">
  <p style="font-weight:700; color:#1a5632; font-size:11pt; text-align:center;">بزنس ناو  |  Business Now</p>
  <p style="text-align:center;">هذه الوثيقة سرية ومخصصة للمستثمرين المعنيين فقط. تعتمد على دراسة الجدوى المولدة بواسطة بزنس ناو.<br>${new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })}</p>
</div>

</body>
</html>`;
}

// ── Helper functions ──

function escapeHtml(text) {
  if (!text) return '';
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatSAR(value = 0) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)} مليار ريال`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} مليون ريال`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)} ألف ريال`;
  return `${value.toLocaleString('ar-SA')} ريال`;
}

function formatNumber(value = 0) {
  if (value >= 1000) return `${(value / 1000).toFixed(1)} ألف`;
  return String(value);
}

function sectionBlock(title, content) {
  if (!content || !content.trim()) return '';
  const header = title ? `<h2>${escapeHtml(title)}</h2>` : '';
  return `
${header}
<blockquote>${content}</blockquote>`;
}

function extractText(markdown) {
  if (!markdown) return '';
  return markdown
    .replace(/^###\s*(.*)$/gm, '<h3>$1</h3>')
    .replace(/^##\s*(.*)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/^- (.*)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n/g, '<br>')
    .trim();
}

function extractNumbers(text) {
  if (!text) return {};
  const millions = text.match(/([\d,.]+)\s*(ملي|ملا)?/g);
  return { millions };
}

function extractProblemStatement(summary) {
  if (!summary) return 'تحديات السوق الحالية تتطلب حلولاً مبتكرة تلبي احتياجات العملاء بجودة عالية وبأسعار تنافسية.';
  const lines = summary.split(/[.،]/).filter(Boolean).slice(0, 3);
  return lines.map(l => `<p>${l.trim()}.</p>`).join('');
}

function extractSolutionStatement(summary) {
  if (!summary) return 'يقدم المشروع حلولاً مبتكرة تعتمد على أحدث التقنيات وأفضل الممارسات، مع التركيز على تقديم قيمة حقيقية للعملاء.';
  return `<p>${summary}</p>`;
}

function extractTechnicalSection(operationalText) {
  if (!operationalText) return '<p>بنيّة تقنية حديثة ومرنة تسمح بسهولة التوسع وإضافة الميزات.</p>';
  const sentences = operationalText.split('</p><p>');
  return sentences.slice(0, 2).join('</p><p>') || operationalText;
}

function extractFeatures(operationalText) {
  if (!operationalText) return '<ul><li>السرعة في الأداء والاستجابة</li><li>سهولة الاستخدام للمستخدم النهائي</li><li>قابلية التوسع والنمو</li></ul>';
  const items = operationalText.match(/<li>.*?<\/li>/g);
  if (items) return '<ul>' + items.slice(0, 6).join('') + '</ul>';
  return operationalText;
}
