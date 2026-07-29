/**
 * Convert HTML → PDF for Arabic business plan
 * Reads the HTML file directly and generates PDF
 */
import { promises as fs } from 'fs';
import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const htmlPath = path.resolve(__dirname, '..', 'BusinessPlan_بزنس_ناو.html');
  const pdfPath = path.resolve(__dirname, '..', 'BusinessPlan_بزنس_ناو.pdf');

  console.log('Reading HTML...');
  const html = await fs.readFile(htmlPath, 'utf-8');

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });

  console.log('Generating PDF...');
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    margin: { top: '15mm', bottom: '15mm', right: '15mm', left: '15mm' },
    printBackground: true,
    displayHeaderFooter: true,
    footerTemplate: `
      <div style="width:100%;text-align:center;font-size:8pt;color:#6a7a6a;font-family:Cairo,sans-serif;padding:0 20mm;">
        <span class="pageNumber"></span> / <span class="totalPages"></span> - بزنس ناو . سري
      </div>
    `,
    preferCSSPageSize: true,
    timeout: 60000,
  });

  await browser.close();
  console.log('PDF generated:', pdfPath);
}

main().catch(console.error);
