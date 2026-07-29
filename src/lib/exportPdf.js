/**
 * 📄 PDF Export Utility — jsPDF directly with embedded Arabic font
 * NO html2canvas — uses doc.text() for reliable Arabic rendering
 */

import { jsPDF } from 'jspdf';

// ─── Load Cairo font base64 ──
import cairoFontData from '../assets/fonts/cairo-base64.json';

async function ensureFont(doc) {
  try {
    const data = cairoFontData;
    if (!data || !data.font_0) throw new Error('No font data');
    doc.addFileToVFS('Cairo-Regular.ttf', data.font_0);
    doc.addFont('Cairo-Regular.ttf', 'Cairo', 'normal');
    doc.addFileToVFS('Cairo-Bold.ttf', data.font_1);
    doc.addFont('Cairo-Bold.ttf', 'Cairo', 'bold');
  } catch (e) {
    console.warn('Cairo font load failed, trying public fallback', e);
    try {
      const resp = await fetch('/fonts/Cairo-Regular.ttf');
      const blob = await resp.blob();
      const reader = new FileReader();
      const b64 = await new Promise((res, rej) => {
        reader.onload = () => res(reader.result.split(',')[1]);
        reader.onerror = rej;
        reader.readAsDataURL(blob);
      });
      doc.addFileToVFS('Cairo-Regular.ttf', b64);
      doc.addFont('Cairo-Regular.ttf', 'Cairo', 'normal');
      doc.addFileToVFS('Cairo-Bold.ttf', b64);
      doc.addFont('Cairo-Bold.ttf', 'Cairo', 'bold');
    } catch (e2) {
      console.warn('Cairo fallback failed', e2);
    }
  }
}

// ─── Color Palette ──
const C = {
  primary: [11, 42, 74], accent: [212, 162, 76], success: [5, 150, 105],
  warning: [217, 119, 6], danger: [220, 38, 38], info: [37, 99, 235],
  s50: [248, 250, 252], s100: [241, 245, 249], s200: [226, 232, 240],
  s300: [203, 213, 225], s400: [148, 163, 184], s500: [100, 116, 139],
  s700: [51, 65, 85], s800: [30, 41, 59], white: [255, 255, 255],
};

function setRGB(doc, color) { doc.setTextColor(...color); }
function setFill(doc, color) { doc.setFillColor(...color); }
function setDraw(doc, color) { doc.setDrawColor(...color); }

const ar = (v) => {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'number') return v.toLocaleString('ar-SA');
  return String(v);
};

// ─── Section colors, icons, labels ──
const SEC_COLORS = {
  methodology: C.info, executiveSummary: C.primary, marketReadiness: [3, 105, 161],
  competitiveMatrix: [124, 58, 237], customerPersona: [8, 145, 178],
  swotAndMoat: C.success, businessModelAndEVU: C.warning,
  marketingAndPartnerships: [225, 29, 72], operationalPlan: [79, 70, 229],
  financials: [22, 163, 74], cashFlow: [13, 148, 136],
  dataGovernance: [99, 102, 241], riskAnalysis: C.danger,
  impactAndSustainability: [22, 163, 74], adoptionRoadmap: [147, 51, 234],
  conclusionAndExitStrategy: C.primary,
};

const SEC_ICONS = {
  methodology: '01', executiveSummary: '02', marketReadiness: '03',
  competitiveMatrix: '04', customerPersona: '05', swotAndMoat: '06',
  businessModelAndEVU: '07', marketingAndPartnerships: '08',
  operationalPlan: '09', financials: '10', cashFlow: '11',
  dataGovernance: '12', riskAnalysis: '13', impactAndSustainability: '14',
  adoptionRoadmap: '15', conclusionAndExitStrategy: '16',
};

const SEC_LABELS = {
  methodology: 'منهجية الدراسة والافتراضات المالية',
  executiveSummary: 'الملخص التنفيذي الاستراتيجي',
  marketReadiness: 'جاهزية السوق الرقمي والتجزئة الذكية',
  competitiveMatrix: 'مصفوفة المقارنة التنافسية',
  customerPersona: 'تحليل شخصية العميل',
  swotAndMoat: 'تحليل SWOT والميزة التنافسية العميقة',
  businessModelAndEVU: 'نموذج العمل والقيمة الاقتصادية للمستخدم',
  marketingAndPartnerships: 'استراتيجية التسويق والشراكات',
  operationalPlan: 'الخطة التشغيلية والفنية والمواهب',
  financials: 'التوقعات المالية',
  cashFlow: 'إدارة التدفقات النقدية والسيولة',
  dataGovernance: 'الحوكمة وإدارة البيانات والامتثال',
  riskAnalysis: 'إدارة المخاطر',
  impactAndSustainability: 'الأثر والاستدامة',
  adoptionRoadmap: 'خارطة طريق تبني المنتج',
  conclusionAndExitStrategy: 'التوصيات واستراتيجية الخروج',
};

// ==================================================
//  PDF HELPERS
// ==================================================

function newPage(doc) {
  doc.addPage();
  addPageHeader(doc);
}

function addPageHeader(doc) {
  setFill(doc, C.primary);
  doc.rect(0, 0, 210, 12, 'F');
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(8);
  doc.text('بزنس ناو | Business Now', 105, 8, { align: 'center' });
}

function addFooter(doc, n) {
  setRGB(doc, C.s400);
  doc.setFont('Cairo', 'normal');
  doc.setFontSize(7);
  doc.text(String(n), 105, 292, { align: 'center' });
}

function drawSectionHeader(doc, y, num, title, color) {
  if (y > 260) { newPage(doc); y = 20; }
  setFill(doc, color || C.primary);
  doc.roundedRect(12, y, 186, 10, 2, 2, 'F');
  setFill(doc, C.white);
  doc.roundedRect(172, y + 1.5, 7, 7, 1, 1, 'F');
  setRGB(doc, color || C.primary);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(9);
  doc.text(num, 175.5, y + 6.5, { align: 'center' });
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(10);
  doc.text(title, 168, y + 6.8);
  return y + 14;
}

// ==================================================
//  SHORTEN
// ==================================================

function shorten(text, max) {
  if (!text) return text;
  const s = String(text).trim();
  if (s.length <= max) return s;
  return s.substring(0, max - 1) + '…';
}

// ==================================================
//  SMART TABLE — with auto column widths
// ==================================================

function drawTable(doc, headers, rows, startY, colors = {}) {
  let y = startY;
  const x0 = 12;
  const x1 = 198;
  const fullW = x1 - x0;
  const rowH = 8;
  const fsize = 7.5;
  const hfsize = 7.5;

  // Column widths based on content length
  const lens = headers.map((h, ci) => {
    let max = h.length;
    for (const r of rows) {
      const v = String(r[ci] ?? '').length;
      if (v > max) max = v;
    }
    return Math.max(max, 1);
  });
  const total = lens.reduce((a, b) => a + b, 0);
  let colW = lens.map(w => Math.max(fullW * w / total, 22));
  const cTotal = colW.reduce((a, b) => a + b, 0);
  if (cTotal > fullW) colW = colW.map(w => w * fullW / cTotal);
  // Ensure last column fills
  const diff = fullW - colW.reduce((a, b) => a + b, 0);
  if (diff > 0) colW[colW.length - 1] += diff;

  const hColor = colors.header || C.primary;

  // Header
  setFill(doc, hColor);
  doc.roundedRect(x0, y, fullW, rowH, 2, 2, 'F');
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(hfsize);
  let hx = x0;
  for (let i = 0; i < headers.length; i++) {
    doc.text(headers[i], hx + colW[i] / 2, y + 5.5, { align: 'center' });
    hx += colW[i];
  }
  y += rowH + 1;

  // Data rows
  doc.setFontSize(fsize);
  for (let r = 0; r < rows.length; r++) {
    if (y > 278) { newPage(doc); y = 20; }

    const bg = r % 2 === 0 ? C.white : C.s50;
    setFill(doc, bg);
    doc.roundedRect(x0, y, fullW, rowH, 1, 1, 'F');
    setDraw(doc, C.s200);
    doc.line(x0, y + rowH, x1, y + rowH);

    let cx = x0;
    for (let c = 0; c < headers.length; c++) {
      let cell = String(rows[r][c] ?? '—');
      const maxC = Math.floor((colW[c] - 3) / (fsize * 0.42));
      if (cell.length > maxC && maxC > 4) cell = shorten(cell, maxC);

      const bold = (c === 0 || r === rows.length - 1);
      doc.setFont('Cairo', bold ? 'bold' : 'normal');

      // Color numbers
      if (c > 0 && /[\d,٬]/.test(cell)) {
        const isNeg = cell.startsWith('-') || cell === '—';
        setRGB(doc, isNeg ? C.danger : [5, 120, 80]);
      } else {
        setRGB(doc, C.s700);
      }

      doc.text(cell, cx + colW[c] / 2, y + 5.5, { align: 'center' });
      cx += colW[c];
    }
    y += rowH;
  }

  // Border
  setDraw(doc, C.s300);
  doc.roundedRect(x0, startY, fullW, y - startY, 2, 2, 'S');
  let vx = x0;
  for (let c = 1; c < headers.length; c++) {
    vx += colW[c - 1];
    doc.line(vx, startY + rowH + 1, vx, y);
  }

  return y + 4;
}

// ==================================================
//  RICH CONTENT RENDERER
// ==================================================

/**
 * Renders markdown-like content into the PDF.
 * Handles: tables (|...|), ## headings, **bold**, lists, --- hr
 */
function renderContent(doc, text, x, y, maxW, opts = {}) {
  if (!text || !String(text).trim()) return y;
  const lines = String(text).split('\n');
  let buffer = [];       // table rows accumulator
  let inTable = false;

  function flushTable() {
    if (buffer.length < 2) { buffer = []; inTable = false; return; }
    // buffer[0] = headers, rest = rows (skip separator if present)
    const b1 = buffer[1] ? buffer[1].filter(c => c.trim()).map(c => c.replace(/^:*/, '').replace(/:*$/, '').trim()) : [];
    const isSep = b1.length > 0 && b1.every(s => /^[-:]+\s*$/.test(s));
    const hdrs = buffer[0];
    const data = isSep ? buffer.slice(2) : buffer.slice(1);
    if (hdrs.length >= 2 && data.length > 0) {
      y += 2;
      y = drawTable(doc, hdrs, data, y, { header: C.info });
      y += 4;
    }
    buffer = [];
    inTable = false;
  }

  for (let i = 0; i < lines.length; i++) {
    if (y > 275) { newPage(doc); y = 20; }

    let raw = lines[i];
    let line = raw.trim();

    // --- TABLE DETECTION ---
    // Line that starts and ends with |
    if (/^\|.+\|$/.test(line)) {
      const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
      if (!inTable) {
        inTable = true;
        buffer = [];
      }
      buffer.push(cells);
      continue;
    }

    // Table separator line
    if (inTable && /^[\s|:-]+$/.test(line)) {
      continue;
    }

    // End of table
    if (inTable) {
      flushTable();
    }

    // --- EMPTY LINE ---
    if (!line) {
      y += 4;
      continue;
    }

    // --- HORIZONTAL RULE ---
    if (/^-{3,}\s*$/.test(line)) {
      setDraw(doc, C.s200);
      doc.setLineWidth(0.3);
      doc.line(x, y + 2, x + maxW, y + 2);
      y += 5;
      continue;
    }

    // --- HEADING (## or ###) ---
    if (/^#{2,4}\s/.test(line)) {
      const hText = line.replace(/^#{2,4}\s*/, '');
      const isSmall = line.startsWith('###') || line.startsWith('####');
      setRGB(doc, C.primary);
      doc.setFont('Cairo', 'bold');
      doc.setFontSize(isSmall ? 10 : 11);
      const wrapped = doc.splitTextToSize(hText, maxW);
      for (const w of wrapped) {
        if (y > 275) { newPage(doc); y = 20; }
        doc.text(w, x, y);
        y += (isSmall ? 5.5 : 6.5);
      }
      y += 2;
      continue;
    }

    // --- BOLD ENTIRE LINE (**text**) ---
    if (/^\*\*.+\*\*$/.test(line)) {
      const bText = line.replace(/^\*\*(.*)\*\*$/, '$1');
      setRGB(doc, C.primary);
      doc.setFont('Cairo', 'bold');
      doc.setFontSize(9);
      const wrapped = doc.splitTextToSize(bText, maxW);
      for (const w of wrapped) {
        if (y > 275) { newPage(doc); y = 20; }
        doc.text(w, x, y);
        y += 5;
      }
      y += 1;
      continue;
    }

    // --- BULLET LIST ---
    if (/^[-*]\s/.test(line)) {
      const bText = line.replace(/^[-*]\s*/, '');
      setRGB(doc, C.accent);
      doc.setFont('Cairo', 'bold');
      doc.setFontSize(8.5);
      doc.text('•', x, y);
      setRGB(doc, C.s700);
      doc.setFont('Cairo', 'normal');
      const wrapped = doc.splitTextToSize(bText, maxW - 5);
      for (let j = 0; j < wrapped.length; j++) {
        if (y > 275) { newPage(doc); y = 20; }
        doc.text(wrapped[j], j === 0 ? x + 4 : x + 4, y);
        y += 5;
      }
      y += 1;
      continue;
    }

    // --- NUMBERED LIST ---
    if (/^\d+[.)]\s/.test(line)) {
      const m = line.match(/^(\d+[.)])\s*(.*)/);
      doc.setFont('Cairo', 'bold');
      doc.setFontSize(8.5);
      setRGB(doc, C.primary);
      doc.text(m[1], x, y);
      setRGB(doc, C.s700);
      doc.setFont('Cairo', 'normal');
      const wrapped = doc.splitTextToSize(m[2], maxW - 7);
      for (let j = 0; j < wrapped.length; j++) {
        if (y > 275) { newPage(doc); y = 20; }
        doc.text(wrapped[j], j === 0 ? x + 6 : x + 6, y);
        y += 5;
      }
      y += 1;
      continue;
    }

    // --- REGULAR TEXT ---
    doc.setFont('Cairo', 'normal');
    doc.setFontSize(9);
    setRGB(doc, C.s700);

    // Strip inline **bold** markers for pdf (jsPDF can't do mixed styles)
    let clean = line;
    let hasBold = false;
    if (clean.includes('**')) {
      hasBold = true;
      clean = clean.replace(/\*\*/g, '');
    }

    const wrapped = doc.splitTextToSize(clean, maxW);
    for (const w of wrapped) {
      if (y > 275) { newPage(doc); y = 20; }
      // If original had **, highlight entire line
      if (hasBold) {
        setRGB(doc, C.primary);
        doc.setFont('Cairo', 'bold');
      } else {
        setRGB(doc, C.s700);
        doc.setFont('Cairo', 'normal');
      }
      doc.text(w, x, y);
      y += 4.5;
    }
  }

  // Flush table if still open
  if (inTable) flushTable();

  return y + 3;
}

// ==================================================
//  REPORT EXPORT
// ==================================================

export async function exportReportPdf({ metrics, studies, filename = 'business-now-report' }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  await ensureFont(doc);

  doc.setPage(1);
  setFill(doc, C.primary);
  doc.rect(0, 0, 210, 297, 'F');
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(28);
  doc.text('التقرير الشامل', 105, 100, { align: 'center' });
  doc.setFontSize(14);
  doc.text('بزنس ناو | Business Now', 105, 115, { align: 'center' });
  doc.setFontSize(10);
  doc.text(`تم الإنشاء: ${new Date().toLocaleString('ar-SA')}`, 105, 128, { align: 'center' });

  const stats = [
    ['دراسات الجدوى', metrics.ts], ['الأقسام المولدة', metrics.sc],
    ['إجمالي الكلمات', metrics.tw], ['معدل الإكمال', metrics.cr + '%'],
    ['الأفكار المحفوظة', metrics.ai], ['العناصر المفضلة', metrics.fc],
  ];
  let y = 150;
  for (let i = 0; i < stats.length; i += 2) {
    for (let j = 0; j < 2 && i + j < stats.length; j++) {
      const x = 30 + j * 90;
      setFill(doc, C.white);
      doc.roundedRect(x, y, 80, 18, 3, 3, 'F');
      setRGB(doc, C.primary);
      doc.setFont('Cairo', 'bold');
      doc.setFontSize(14);
      doc.text(String(stats[i + j][1]), x + 40, y + 10, { align: 'center' });
      doc.setFontSize(8);
      doc.setFont('Cairo', 'normal');
      doc.text(stats[i + j][0], x + 40, y + 15, { align: 'center' });
    }
    y += 22;
  }

  setRGB(doc, C.s400);
  doc.setFontSize(7);
  doc.text('بزنس ناو | Business Now © ' + new Date().getFullYear(), 105, 290, { align: 'center' });

  if (metrics.sec?.length > 0) {
    newPage(doc);
    y = 20;
    y = drawSectionHeader(doc, y, '00', 'توزيع القطاعات', C.primary);
    const total = metrics.sec.reduce((s, x) => s + x.value, 0);
    y = drawTable(doc, ['القطاع', 'العدد', 'النسبة'], metrics.sec.map(s => [s.name, String(s.value), ((s.value / total) * 100).toFixed(1) + '%']), y + 2);
  }

  doc.save(`${filename}.pdf`);
}

// ==================================================
//  FEASIBILITY EXPORT
// ==================================================

export async function exportFeasibilityPdf({ project, sections, studyId, filename }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  await ensureFont(doc);

  let pageNum = 1;

  // ─── COVER ───
  setFill(doc, C.primary);
  doc.rect(0, 0, 210, 297, 'F');
  setFill(doc, C.accent);
  doc.rect(60, 90, 90, 1, 'F');
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(32);
  doc.text('دراسة جدوى', 105, 110, { align: 'center' });
  doc.setFontSize(20);
  doc.text(project.title || 'بدون عنوان', 105, 125, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('Cairo', 'normal');
  doc.text(`تم الإنشاء: ${new Date().toLocaleString('ar-SA')}`, 105, 138, { align: 'center' });

  if (project.summary) {
    setFill(doc, [20, 50, 90]);
    doc.roundedRect(30, 150, 150, 25, 3, 3, 'F');
    setRGB(doc, C.white);
    doc.setFontSize(9);
    const sum = doc.splitTextToSize(project.summary, 140);
    doc.text(sum.slice(0, 3), 105, 158, { align: 'center' });
  }

  const secCount = Object.keys(sections).filter(k => sections[k]).length;
  setFill(doc, [20, 60, 100]);
  doc.roundedRect(40, 190, 55, 20, 3, 3, 'F');
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'normal');
  doc.setFontSize(8);
  doc.text('العائد المتوقع', 67.5, 196, { align: 'center' });
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(12);
  doc.text(project.roi || '—', 67.5, 204, { align: 'center' });

  setFill(doc, [10, 80, 60]);
  doc.roundedRect(115, 190, 55, 20, 3, 3, 'F');
  setRGB(doc, C.white);
  doc.setFont('Cairo', 'normal');
  doc.setFontSize(8);
  doc.text('عدد الأقسام', 142.5, 196, { align: 'center' });
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(12);
  doc.text(String(secCount), 142.5, 204, { align: 'center' });

  // ─── TOC ───
  doc.addPage();
  pageNum = 2;
  addPageHeader(doc);
  let y = 20;
  setRGB(doc, C.primary);
  doc.setFont('Cairo', 'bold');
  doc.setFontSize(16);
  doc.text('فهرس المحتويات', 105, y, { align: 'center' });
  y += 12;

  for (const [key, title] of Object.entries(SEC_LABELS)) {
    if (!sections[key]) continue;
    const color = SEC_COLORS[key] || C.primary;
    const num = SEC_ICONS[key] || '00';
    setFill(doc, color);
    doc.roundedRect(15, y, 10, 7, 1, 1, 'F');
    setRGB(doc, C.white);
    doc.setFont('Cairo', 'bold');
    doc.setFontSize(8);
    doc.text(num, 20, y + 5, { align: 'center' });
    setRGB(doc, C.s700);
    doc.setFont('Cairo', 'normal');
    doc.setFontSize(10);
    doc.text(title, 28, y + 5);
    setDraw(doc, C.s200);
    doc.setLineDashPattern([1, 1], 0);
    doc.line(28, y + 8, 198, y + 8);
    doc.setLineDashPattern([], 0);
    y += 10;
  }

  // ─── SECTIONS ───
  let sectionCount = 0;
  for (const [key, title] of Object.entries(SEC_LABELS)) {
    const content = sections[key];
    if (!content) continue;
    sectionCount++;

    const color = SEC_COLORS[key] || C.primary;
    const num = SEC_ICONS[key] || '00';

    doc.addPage();
    pageNum++;
    addPageHeader(doc);
    y = 20;
    y = drawSectionHeader(doc, y, num, title, color);
    y += 4;

    if (key === 'financials' && content.chart_data?.length) {
      y = renderFinancialsSection(doc, content, y);
    } else if (key === 'riskAnalysis' && content.risk_data?.length) {
      y = renderRiskSection(doc, content, y);
    } else if (typeof content === 'object' && content !== null) {
      y = renderContent(doc, content.analysis_text, 15, y, 180);
    } else {
      y = renderContent(doc, String(content), 15, y, 180);
    }

    addFooter(doc, pageNum);
  }

  doc.save(`${filename || project.title || 'feasibility'}-study.pdf`);
}

// ==================================================
//  FINANCIALS
// ==================================================

function renderFinancialsSection(doc, data, startY) {
  let y = startY;

  if (data.analysis_text) {
    y = renderContent(doc, data.analysis_text, 15, y, 180);
    y += 3;
  }

  const rows = data.chart_data.map(r => ({ ...r, profit: r.revenue - r.expenses }));
  const totR = rows.reduce((s, r) => s + r.revenue, 0);
  const totE = rows.reduce((s, r) => s + r.expenses, 0);
  const totP = rows.reduce((s, r) => s + r.profit, 0);

  // KPI cards
  const kpis = [
    ['إجمالي الإيرادات', ar(totR), C.info],
    ['صافي الأرباح', ar(totP), C.success],
    ['المصروفات', ar(totE), C.warning],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 15 + i * 62;
    setFill(doc, kpis[i][2]);
    doc.roundedRect(x, y, 58, 12, 2, 2, 'F');
    setRGB(doc, C.white);
    doc.setFont('Cairo', 'bold');
    doc.setFontSize(10);
    doc.text(kpis[i][1], x + 29, y + 7, { align: 'center' });
    doc.setFont('Cairo', 'normal');
    doc.setFontSize(6);
    doc.text(kpis[i][0], x + 29, y + 11, { align: 'center' });
  }
  y += 16;

  // Financial table
  const tableRows = rows.map(r => [String(r.year), ar(r.revenue), ar(r.expenses), ar(r.profit)]);
  tableRows.push(['الإجمالي', ar(totR), ar(totE), ar(totP)]);
  y = drawTable(doc, ['السنة', 'الإيرادات', 'المصروفات', 'الربح الصافي'], tableRows, y);

  return y;
}

// ==================================================
//  RISK
// ==================================================

function renderRiskSection(doc, data, startY) {
  let y = startY;

  if (data.analysis_text) {
    y = renderContent(doc, data.analysis_text, 15, y, 180);
    y += 3;
  }

  const risks = data.risk_data;
  const crit = risks.filter(r => r.level === 'حرج' || r.risk_score >= 15).length;
  const high = risks.filter(r => r.level === 'عالي' || (r.risk_score >= 10 && r.risk_score < 15)).length;
  const med = risks.filter(r => r.level === 'متوسط' || (r.risk_score >= 6 && r.risk_score < 10)).length;
  const low = risks.filter(r => r.level === 'منخفض' || r.risk_score < 6).length;

  const cards = [
    ['إجمالي', risks.length, C.s800], ['حرج', crit, C.danger],
    ['عالي', high, C.warning], ['متوسط', med, [245, 158, 11]],
    ['منخفض', low, C.success],
  ];
  for (let i = 0; i < 5; i++) {
    const x = 15 + i * 37;
    setFill(doc, cards[i][2]);
    doc.roundedRect(x, y, 35, 10, 2, 2, 'F');
    setRGB(doc, C.white);
    doc.setFont('Cairo', 'bold');
    doc.setFontSize(11);
    doc.text(String(cards[i][1]), x + 17.5, y + 7, { align: 'center' });
    doc.setFont('Cairo', 'normal');
    doc.setFontSize(6);
    doc.text(cards[i][0], x + 17.5, y + 10, { align: 'center' });
  }
  y += 14;

  const tableRows = risks.map(r => [
    r.category || '—', String(r.risk_score || 0),
    r.level || (r.risk_score >= 15 ? 'حرج' : r.risk_score >= 10 ? 'عالي' : r.risk_score >= 6 ? 'متوسط' : 'منخفض'),
    String(r.probability || 0) + '/5', String(r.impact || 0) + '/5',
    r.strategy || '—',
  ]);
  y = drawTable(doc, ['الفئة', 'الدرجة', 'المستوى', 'الاحتمالية', 'التأثير', 'الاستراتيجية'], tableRows, y);

  return y;
}
