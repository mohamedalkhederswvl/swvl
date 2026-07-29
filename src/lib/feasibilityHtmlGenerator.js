/**
 * 📄 Feasibility HTML Generator — مولد تقرير دراسة الجدوى HTML
 * 
 * يولد تقريراً HTML احترافياً كاملاً من أقسام دراسة الجدوى
 * ويحفظه تلقائياً في التخزين المحلي
 */

import { marked } from 'marked';
import { feasibilitySections } from './businessNowAi.js';
import { generateDisclaimer, analyzeSectionCredibility } from './dataCredibility.js';
import { MACRO_ECONOMIC, VISION_2030 } from './saudiMarketBenchmarks.js';

// ═══════════════════════════════════════════════════════════
// CSS الثابت لتقرير دراسة الجدوى
// ═══════════════════════════════════════════════════════════

const FEASIBILITY_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&family=Noto+Kufi+Arabic:wght@400;500;600;700;800&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Cairo', 'Tahoma', sans-serif;
  color: #1a1a2e;
  line-height: 1.9;
  padding: 30px 45px;
  font-size: 11.5pt;
  direction: rtl;
  background: #fafafa;
}

/* Cover page */
.cover {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 95vh;
  text-align: center;
  padding: 80px 60px;
  page-break-after: always;
  background: linear-gradient(180deg, #fafafa 0%, #ffffff 50%, #f5f5f0 100%);
  position: relative;
}
.cover::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 6px;
  background: linear-gradient(90deg, #1a5632 0%, #2d7a4a 50%, #1a5632 100%);
}
.cover .org-name {
  font-size: 11pt;
  color: #1a5632;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 40px;
}
.cover h1 {
  font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
  font-size: 32pt;
  font-weight: 800;
  color: #1a5632;
  margin-bottom: 12px;
  line-height: 1.4;
}
.cover .subtitle {
  font-size: 16pt;
  color: #5a6b5a;
  font-weight: 600;
  margin-bottom: 50px;
}
.cover .divider {
  width: 80px;
  height: 3px;
  background: #b8860b;
  margin: 0 auto 40px;
}
.cover .meta {
  font-size: 10pt;
  color: #8a9a8a;
  line-height: 2;
}
.cover .confidential {
  display: inline-block;
  margin-top: 40px;
  padding: 10px 40px;
  border: 2px solid #8b0000;
  color: #8b0000;
  font-weight: 700;
  font-size: 10pt;
  letter-spacing: 1px;
}

/* Headings */
h1 {
  font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
  font-size: 22pt;
  font-weight: 800;
  color: #1a5632;
  margin: 50px 0 25px;
  padding-bottom: 12px;
  border-bottom: 3px solid #1a5632;
  page-break-before: always;
}
h1:first-of-type { page-break-before: avoid; }

h2 {
  font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
  font-size: 15pt;
  font-weight: 700;
  color: #2d4a2d;
  margin: 30px 0 16px;
  padding-right: 14px;
  border-right: 4px solid #b8860b;
}

h3 {
  font-size: 12pt;
  font-weight: 700;
  color: #3a4a3a;
  margin: 20px 0 10px;
}

p {
  margin-bottom: 14px;
  text-align: justify;
  color: #2a2a2a;
}

/* Tables */
table {
  width: 100%;
  border-collapse: collapse;
  margin: 18px 0 28px;
  font-size: 9.5pt;
  page-break-inside: avoid;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}
th {
  background: #1a5632;
  color: #f5f5f0;
  font-weight: 700;
  padding: 10px 12px;
  text-align: center;
  font-size: 9.5pt;
}
td {
  padding: 9px 12px;
  border: 1px solid #d8ddd8;
  text-align: center;
  color: #2a2a2a;
}
tr:nth-child(even) td { background: #f8faf6; }
tr:nth-child(odd) td { background: #ffffff; }

/* Lists */
ul, ol { margin: 8px 0 16px; padding-right: 28px; }
li { margin-bottom: 8px; color: #2a2a2a; }

strong { color: #1a5632; }

blockquote {
  background: #f4f7f2;
  border-right: 4px solid #b8860b;
  padding: 14px 22px;
  margin: 18px 0;
  font-weight: 500;
  color: #3a4a3a;
  font-size: 11pt;
}

pre {
  background: #1e293b;
  color: #e2e8f0;
  padding: 16px 20px;
  border-radius: 6px;
  direction: ltr;
  text-align: left;
  font-size: 8.5pt;
  overflow-x: auto;
  margin: 14px 0;
  line-height: 1.5;
}
code { font-family: 'Consolas', 'Courier New', monospace; }

hr { border: none; border-top: 1px solid #d8ddd8; margin: 30px 0; }

@page { margin: 20mm 15mm; }
@media print {
  body { background: white; padding: 0; }
  .cover { min-height: 100vh; }
}

.highlight-box {
  background: linear-gradient(135deg, #f0f5ee 0%, #fafafa 100%);
  border: 1px solid #c8d5c5;
  border-radius: 8px;
  padding: 20px 24px;
  margin: 18px 0;
  page-break-inside: avoid;
}
.highlight-box h3 {
  color: #1a5632;
  margin-top: 0;
  font-size: 12pt;
}

.gold-box {
  background: linear-gradient(135deg, #fdf8ed 0%, #fefcf7 100%);
  border: 1.5px solid #d4a845;
  border-radius: 8px;
  padding: 22px 26px;
  margin: 20px 0;
  page-break-inside: avoid;
}
.gold-box h3 {
  color: #7a5c10;
  margin-top: 0;
}
.gold-box .amount {
  font-size: 24pt;
  font-weight: 800;
  color: #8a5c00;
}

/* Disclaimer */
.disclaimer {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  padding: 16px 20px;
  margin: 20px 0;
  font-size: 10pt;
  color: #856404;
}

/* Source citation */
.source-citation {
  font-size: 9pt;
  color: #6c757d;
  font-style: italic;
  margin-top: 8px;
}
`;

// ═══════════════════════════════════════════════════════════
// دوال توليد HTML
// ═══════════════════════════════════════════════════════════

/**
 * يحول محتوى Markdown إلى HTML
 */
function mdToHtml(content) {
  if (!content || typeof content !== 'string') return '';
  return marked.parse(content);
}

/**
 * يولد صفحة الغلاف
 */
function generateCoverPage(project) {
  const today = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
  return `
<div class="cover">
  <div class="org-name">بزنس ناو  |  Business Now</div>
  <div class="divider"></div>
  <h1>دراسة جدوى<br>${project.title || 'المشروع'}</h1>
  <p class="subtitle">${project.summary || 'دراسة جدوى شاملة مبنية على بيانات السوق السعودي والمعايير الرسمية'}</p>
  <div class="divider"></div>
  <p class="meta">
    ${today}<br>
    المملكة العربية السعودية
  </p>
  <div class="confidential">وثيقة سرية</div>
</div>`;
}

/**
 * يولد فهرس المحتويات
 */
function generateTOC(sections) {
  const items = feasibilitySections
    .filter(([key]) => sections[key])
    .map(([key, title], i) => `  <li>${title}</li>`);
  
  if (items.length === 0) return '';
  
  return `
<h1>فهرس المحتويات</h1>
<ol class="toc-list">
${items.join('\n')}
</ol>`;
}

/**
 * يولد قسماً واحداً
 */
function generateSection(key, title, content, index) {
  if (!content) return '';
  
  let html = `\n<hr>\n<h1>${index + 1}. ${title}</h1>\n`;
  
  // Strip leading heading from content to avoid duplication with title
  const cleanContent = (text) => String(text || '').replace(/^\s*(?:#{1,6}\s+[^\n]*?#*|\*{2}[^\n]+?\*{2}|<h[12][^>]*>[^<]+<\/h[12]>)\s*\n(\s*\n)?/, '');
  
  // تحليل المصداقية
  const rawContent = typeof content === 'string' ? content : JSON.stringify(content);
  const credibility = analyzeSectionCredibility(rawContent);
  
  if (typeof content === 'string') {
    html += mdToHtml(cleanContent(content));
  } else if (content?.analysis_text) {
    html += mdToHtml(cleanContent(content.analysis_text));
  }
  
  // إضافة تنبيه المصداقية
  html += `\n<div class="disclaimer">
    <strong>📊 ملاحظة المصداقية:</strong> درجة المصداقية: ${credibility.credibilityScore.toFixed(1)}/10
    — مصادر رسمية: ${credibility.officialSources} | تقديرات: ${credibility.estimates}
    ${credibility.hasDisclaimer ? '✅ يحتوي تنبيهاً' : '⚠️ يُنصح بإضافة تنبيه'}
  </div>`;
  
  return html;
}

/**
 * يولد صفحة الخاتمة
 */
function generateFooter(project) {
  const today = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
  return `
<hr>
<div style="text-align:center; padding:40px 0 20px; color:#8a9a8a; font-size:10pt; border-top:1px solid #d8ddd8; margin-top:40px;">
  <p style="font-weight:700; color:#1a5632; font-size:11pt; text-align:center;">${project.title || 'المشروع'}</p>
  <p style="text-align:center;">
    هذه الوثيقة سرية ومخصصة لصاحب المشروع فقط.<br>
    النسخة 1.0 — ${today}
  </p>
  <p style="text-align:center; margin-top:10px;">
    ${generateDisclaimer('full')}
  </p>
</div>`;
}

// ═══════════════════════════════════════════════════════════
// الدالة الرئيسية — توليد HTML كامل
// ═══════════════════════════════════════════════════════════

/**
 * يولد تقرير HTML كامل لدراسة الجدوى
 */
export function generateFeasibilityHTML(project, sections) {
  const cover = generateCoverPage(project);
  const toc = generateTOC(sections);
  
  let chapters = '';
  feasibilitySections.forEach(([key, title], index) => {
    if (sections[key]) {
      chapters += generateSection(key, title, sections[key], index);
    }
  });
  
  const footer = generateFooter(project);
  
  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="UTF-8"><style>${FEASIBILITY_CSS}</style></head>
<body>
${cover}
${toc}
${chapters}
${footer}
</body></html>`;
}

/**
 * يحفظ تقرير HTML في التخزين المحلي
 */
export function saveFeasibilityHTML(project, sections, studyId) {
  const html = generateFeasibilityHTML(project, sections);
  const key = `feasibility_html_${studyId}`;
  
  try {
    localStorage.setItem(key, html);
    return { success: true, size: html.length, key };
  } catch (e) {
    console.error('فشل حفظ HTML:', e);
    return { success: false, error: e.message };
  }
}

/**
 * يجلب تقرير HTML المحفوظ
 */
export function getFeasibilityHTML(studyId) {
  const key = `feasibility_html_${studyId}`;
  try {
    return localStorage.getItem(key) || null;
  } catch {
    return null;
  }
}

/**
 * يحذف تقرير HTML المحفوظ
 */
export function deleteFeasibilityHTML(studyId) {
  const key = `feasibility_html_${studyId}`;
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * يحفظ التقرير كملف HTML للتحميل
 */
export function downloadFeasibilityHTML(project, sections) {
  const html = generateFeasibilityHTML(project, sections);
  const filename = `feasibility-study-${(project.title || 'report').replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.html`;
  
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  
  return { filename, size: html.length };
}

export default {
  generateFeasibilityHTML,
  saveFeasibilityHTML,
  getFeasibilityHTML,
  deleteFeasibilityHTML,
  downloadFeasibilityHTML,
};
