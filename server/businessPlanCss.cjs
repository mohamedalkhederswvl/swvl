// businessPlanCss.cjs — CSS احترافي لخطة العمل للمستثمرين
// تحسين الخطوط والمسافات والوضوح

module.exports = function getBusinessPlanCSS() {
  return `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Noto+Kufi+Arabic:wght@400;500;600;700;800;900&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: 'Cairo', 'Tahoma', sans-serif;
  color: #1a1a2e;
  line-height: 2.0;
  padding: 40px 55px;
  font-size: 13pt;
  direction: rtl;
  background: #fafafa;
  letter-spacing: 0.2px;
}

/* ─── صفحة الغلاف ─── */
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
  font-size: 13pt;
  color: #1a5632;
  font-weight: 700;
  letter-spacing: 3px;
  margin-bottom: 40px;
}
.cover h1 {
  font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
  font-size: 36pt;
  font-weight: 900;
  color: #1a5632;
  margin-bottom: 16px;
  line-height: 1.5;
  letter-spacing: 1px;
}
.cover .subtitle {
  font-size: 18pt;
  color: #5a6b5a;
  font-weight: 600;
  margin-bottom: 50px;
  line-height: 1.8;
}
.cover .divider {
  width: 100px;
  height: 4px;
  background: #b8860b;
  margin: 0 auto 40px;
}
.cover .meta {
  font-size: 12pt;
  color: #8a9a8a;
  line-height: 2.2;
}
.cover .confidential {
  display: inline-block;
  margin-top: 40px;
  padding: 12px 45px;
  border: 2px solid #8b0000;
  color: #8b0000;
  font-weight: 700;
  font-size: 11pt;
  letter-spacing: 2px;
}

/* ─── العناوين ─── */
h1 {
  font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
  font-size: 24pt;
  font-weight: 900;
  color: #1a5632;
  margin: 55px 0 28px;
  padding-bottom: 14px;
  border-bottom: 3px solid #1a5632;
  page-break-before: always;
  line-height: 1.6;
}
h1:first-of-type { page-break-before: avoid; }

h2 {
  font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
  font-size: 17pt;
  font-weight: 800;
  color: #004823;
  margin: 35px 0 18px;
  padding-right: 16px;
  border-right: 4px solid #b8860b;
  line-height: 1.6;
}

h3 {
  font-family: 'Cairo', 'Tahoma', sans-serif;
  font-size: 14pt;
  font-weight: 800;
  color: #3a4a3a;
  margin: 24px 0 12px;
  line-height: 1.6;
}

/* ─── الفقرات ─── */
p {
  margin-bottom: 16px;
  text-align: justify;
  color: #2a2a2a;
  line-height: 2.0;
  font-size: 13pt;
}

/* ─── الجداول ─── */
table {
  width: 100%;
  border-collapse: collapse;
  margin: 22px 0 32px;
  font-size: 11.5pt;
  page-break-inside: avoid;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border-radius: 8px;
  overflow: hidden;
}
th {
  background: #1a5632;
  color: #f5f5f0;
  font-weight: 800;
  padding: 14px 16px;
  text-align: center;
  font-size: 12pt;
  letter-spacing: 0.3px;
}
td {
  padding: 12px 16px;
  border: 1px solid #d8ddd8;
  text-align: center;
  color: #2a2a2a;
  font-size: 11.5pt;
  line-height: 1.8;
}
tr:nth-child(even) td { background: #f8faf6; }
tr:nth-child(odd) td { background: #ffffff; }
tr:hover td { background: #eef5ee; }

/* ─── القوائم ─── */
ul, ol {
  margin: 10px 0 20px;
  padding-right: 32px;
}
li {
  margin-bottom: 10px;
  color: #2a2a2a;
  font-size: 13pt;
  line-height: 1.9;
}

strong { color: #1a5632; font-weight: 800; }

blockquote {
  background: #f4f7f2;
  border-right: 4px solid #b8860b;
  padding: 18px 26px;
  margin: 22px 0;
  font-weight: 600;
  color: #3a4a3a;
  font-size: 13pt;
  line-height: 1.9;
  border-radius: 0 8px 8px 0;
}

pre {
  background: #1e293b;
  color: #e2e8f0;
  padding: 18px 22px;
  border-radius: 8px;
  direction: ltr;
  text-align: left;
  font-size: 10pt;
  overflow-x: auto;
  margin: 16px 0;
  line-height: 1.6;
}
code { font-family: 'Consolas', 'Courier New', monospace; }

hr { border: none; border-top: 1px solid #d8ddd8; margin: 35px 0; }

@page { margin: 20mm 15mm; }
@media print {
  body { background: white; padding: 0; }
  .cover { min-height: 100vh; }
}

/* ─── الصناديق المميزة ─── */
.highlight-box {
  background: linear-gradient(135deg, #f0f5ee 0%, #fafafa 100%);
  border: 1px solid #c8d5c5;
  border-radius: 10px;
  padding: 24px 28px;
  margin: 22px 0;
  page-break-inside: avoid;
}
.highlight-box h3 {
  color: #1a5632;
  margin-top: 0;
  font-size: 14pt;
}

.gold-box {
  background: linear-gradient(135deg, #fdf8ed 0%, #fefcf7 100%);
  border: 1.5px solid #d4a845;
  border-radius: 10px;
  padding: 26px 30px;
  margin: 24px 0;
  page-break-inside: avoid;
}
.gold-box h3 {
  color: #7a5c10;
  margin-top: 0;
  font-size: 14pt;
}
.gold-box .amount {
  font-size: 28pt;
  font-weight: 900;
  color: #8a5c00;
}

/* ─── فهرس المحتويات ─── */
.toc-list {
  list-style: none;
  counter-reset: toc;
  padding: 0;
}
.toc-list li {
  counter-increment: toc;
  padding: 12px 0;
  border-bottom: 1px dotted #d8ddd8;
  font-size: 12pt;
  line-height: 1.8;
}
.toc-list li::before {
  content: counter(toc) " . ";
  font-weight: 800;
  color: #1a5632;
  margin-left: 10px;
  font-size: 13pt;
}
`;
};
