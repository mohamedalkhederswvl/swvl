// businessPlanTemplate.js — القالب الكامل لخطة العمل
// نسخة مطابقة لـ BusinessPlan_بزنس_ناو.html بالضبط

export default `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<style>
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
    color: #004823;
    margin: 30px 0 16px;
    padding-right: 14px;
    border-right: 4px solid #b8860b;
  }

  h3 {
    font-size: 12pt;
    font-weight: 700;
    color: #3a3834;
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
    background: #e8f5ec;
    border-right: 4px solid #b8860b;
    padding: 14px 22px;
    margin: 18px 0;
    font-weight: 500;
    color: #3a3834;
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
    border: 1.5px solid #b8860b;
    border-radius: 8px;
    padding: 22px 26px;
    margin: 20px 0;
    page-break-inside: avoid;
  }
  .gold-box h3 {
    color: #705218;
    margin-top: 0;
  }
  .gold-box .amount {
    font-size: 24pt;
    font-weight: 800;
    color: #886824;
  }

  .toc-list {
    list-style: none;
    counter-reset: toc;
    padding: 0;
  }
  .toc-list li {
    counter-increment: toc;
    padding: 10px 0;
    border-bottom: 1px dotted #d8ddd8;
    font-size: 10.5pt;
  }
  .toc-list li::before {
    content: counter(toc) " . ";
    font-weight: 700;
    color: #1a5632;
    margin-left: 8px;
  }
</style>
</head>
<body>


{{CONTENT}}

</body>
</html>`;
