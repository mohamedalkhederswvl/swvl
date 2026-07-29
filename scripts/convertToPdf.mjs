/**
 * Convert Business Plan Markdown → PDF with Arabic RTL support
 * Uses puppeteer with Cairo font for proper Arabic rendering
 */
import { promises as fs } from 'fs';
import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function mdToHtml(md) {
  let html = md;

  // Code blocks (must be before other inline stuff)
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

  // Tables
  html = html.replace(/\|(.+)\|/g, (match) => {
    if (match.includes('---')) return '<hr class="table-divider" />';
    const cells = match.split('|').filter(c => c.trim());
    const isHeader = match.includes('---') ? false : true;
    // Check if the next line is a separator
    return `<tr>${cells.map(c => {
      const trimmed = c.trim();
      // Check for bold markers
      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        return `<th>${trimmed.slice(2, -2)}</th>`;
      }
      return isHeader ? `<th>${trimmed}</th>` : `<td>${trimmed}</td>`;
    }).join('')}</tr>`;
  });
  html = html.replace(/<tr>[\s\S]*?<\/tr>/g, (match) => {
    if (match.includes('<th>')) return `<thead>${match}</thead>`;
    return match;
  });
  // Wrap consecutive table rows
  html = html.replace(/((?:<thead>[\s\S]*?<\/thead>)?(?:\s*<tr>[\s\S]*?<\/tr>\s*)+)/g, '<table>$1</table>');
  // Clean empty tables
  html = html.replace(/<table>\s*<\/table>/g, '');
  html = html.replace(/<hr class="table-divider" \/>/g, '');

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Lists (ordered)
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>(\s*<li>[\s\S]*?<\/li>)*)/g, '<ol>$1</ol>');

  // Bullet lists
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>(\s*<li>[\s\S]*?<\/li>)*)(?!\s*<\/?o)/g, (match) => {
    if (match.includes('<ol>')) return match;
    return `<ul>${match}</ul>`;
  });

  // Paragraphs — wrap remaining text
  html = html.replace(/^([^<].+)$/gm, (match) => {
    const trimmed = match.trim();
    if (!trimmed || trimmed.startsWith('<') || trimmed.startsWith('---') || trimmed.startsWith('|')) return match;
    return `<p>${trimmed}</p>`;
  });

  // Horizontal rules
  html = html.replace(/^---+$/gm, '<hr />');

  // Blockquotes
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');

  // Clean up nested paragraph issues
  html = html.replace(/<p>\s*<(h[1-3]|ul|ol|li|table|pre|blockquote)/g, '<$1');
  html = html.replace(/\/(h[1-3]|ul|ol|li|table|pre|blockquote)>\s*<\/p>/g, '/$1>');

  // Line breaks
  html = html.replace(/\n{2,}/g, '\n');

  return html;
}

async function buildHtml(mdContent) {
  const bodyHtml = mdToHtml(mdContent);

  return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Cairo', 'Tahoma', sans-serif;
    color: #1a1a2e;
    line-height: 1.8;
    padding: 40px 50px;
    font-size: 12pt;
    direction: rtl;
  }

  /* Cover page */
  .cover {
    text-align: center;
    padding: 120px 0 80px;
    page-break-after: always;
  }
  .cover h1 {
    font-size: 36pt;
    font-weight: 800;
    color: #059669;
    margin-bottom: 8px;
  }
  .cover .subtitle {
    font-size: 18pt;
    color: #475569;
    font-weight: 600;
    margin-bottom: 40px;
  }
  .cover .meta {
    font-size: 11pt;
    color: #94a3b8;
    margin-top: 60px;
  }
  .cover .confidential {
    display: inline-block;
    margin-top: 30px;
    padding: 8px 30px;
    border: 2px solid #dc2626;
    color: #dc2626;
    font-weight: 700;
    font-size: 11pt;
    border-radius: 4px;
  }
  .cover .banner {
    margin-top: 80px;
    font-size: 13pt;
    color: #64748b;
  }

  /* TOC */
  .toc { page-break-after: always; }
  .toc h2 { font-size: 22pt; color: #059669; border: none; margin-bottom: 24px; }
  .toc ol { list-style: none; counter-reset: toc; }
  .toc ol li { counter-increment: toc; padding: 8px 0; border-bottom: 1px dotted #e2e8f0; }
  .toc ol li::before { content: counter(toc) ". "; font-weight: 700; color: #059669; }

  /* Section headers */
  h1 {
    font-size: 26pt;
    font-weight: 800;
    color: #059669;
    margin: 40px 0 20px;
    padding-bottom: 10px;
    border-bottom: 4px solid #059669;
    page-break-before: always;
  }
  h1:first-of-type { page-break-before: avoid; }

  h2 {
    font-size: 18pt;
    font-weight: 700;
    color: #1e293b;
    margin: 30px 0 15px;
    padding-right: 12px;
    border-right: 4px solid #10b981;
  }

  h3 {
    font-size: 14pt;
    font-weight: 700;
    color: #334155;
    margin: 20px 0 10px;
  }

  p { margin-bottom: 12px; text-align: justify; }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 16px 0 24px;
    font-size: 10pt;
    page-break-inside: avoid;
  }
  th {
    background: #059669;
    color: white;
    font-weight: 700;
    padding: 10px 12px;
    text-align: center;
  }
  td {
    padding: 8px 12px;
    border: 1px solid #e2e8f0;
    text-align: center;
  }
  tr:nth-child(even) td { background: #f0fdf4; }
  tr:nth-child(odd) td { background: #ffffff; }

  /* Lists */
  ul, ol { margin: 8px 0 16px; padding-right: 24px; }
  li { margin-bottom: 6px; }

  /* Strong */
  strong { color: #059669; }

  /* Blockquotes */
  blockquote {
    background: #f0fdf4;
    border-right: 4px solid #059669;
    padding: 12px 20px;
    margin: 16px 0;
    font-weight: 600;
    color: #065f46;
  }

  /* Code */
  pre {
    background: #1e293b;
    color: #e2e8f0;
    padding: 16px 20px;
    border-radius: 8px;
    direction: ltr;
    text-align: left;
    font-size: 9pt;
    overflow-x: auto;
    margin: 12px 0;
  }
  code { font-family: 'Consolas', 'Courier New', monospace; }

  /* HR */
  hr { border: none; border-top: 2px solid #e2e8f0; margin: 30px 0; }

  /* Print page numbers */
  @page { margin: 20mm 15mm; }
  @media print {
    body { padding: 0; }
    .cover { page-break-after: always; }
  }

  /* Two column layout for certain sections */
  .two-col {
    display: flex;
    gap: 20px;
    margin: 16px 0;
  }
  .two-col > div { flex: 1; }

  /* Metric cards */
  .metric-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin: 16px 0;
    page-break-inside: avoid;
  }
  .metric-card {
    background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
    border: 1px solid #a7f3d0;
    border-radius: 12px;
    padding: 16px;
    text-align: center;
  }
  .metric-card .value {
    font-size: 20pt;
    font-weight: 800;
    color: #059669;
  }
  .metric-card .label {
    font-size: 9pt;
    color: #64748b;
    margin-top: 4px;
  }

  /* Investment callout */
  .invest-box {
    background: linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%);
    border: 2px solid #f59e0b;
    border-radius: 16px;
    padding: 24px;
    margin: 20px 0;
    page-break-inside: avoid;
  }
  .invest-box h3 { color: #92400e; margin-top: 0; }
  .invest-box .amount { font-size: 28pt; font-weight: 800; color: #b45309; }
</style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;
}

async function main() {
  const mdPath = path.resolve(__dirname, '..', 'BusinessPlan_بزنس_ناو.md');
  const htmlPath = path.resolve(__dirname, '..', 'BusinessPlan_بزنس_ناو.html');
  const pdfPath = path.resolve(__dirname, '..', 'BusinessPlan_بزنس_ناو.pdf');

  console.log('📖 Reading markdown...');
  const md = await fs.readFile(mdPath, 'utf-8');

  console.log('🛠️  Building HTML...');
  const html = await buildHtml(md);
  await fs.writeFile(htmlPath, html, 'utf-8');
  console.log(`✅ HTML saved: ${htmlPath}`);

  console.log('🚀 Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });

  console.log('📄 Generating PDF...');
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    margin: { top: '15mm', bottom: '15mm', right: '15mm', left: '15mm' },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `
      <div style="width:100%;text-align:center;font-size:8pt;color:#94a3b8;font-family:Cairo,sans-serif;padding:0 20mm;">
        <span class="pageNumber"></span> / <span class="totalPages"></span> — بزنس ناو · سري
      </div>
    `,
    preferCSSPageSize: true,
    timeout: 60000,
  });

  await browser.close();
  console.log(`🎉 PDF generated: ${pdfPath}`);
}

main().catch(console.error);
