// md2html.js — تحويل بسيط من Markdown إلى HTML للعرض داخل القالب
// يدعم: العناوين، القوائم، الجداول، النصوص العادية،blockquote

module.exports = function mdToHtml(md) {
  if (!md || typeof md !== 'string') return '';

  let html = md;

  // 1) Headers: ### → h3, ## → h2, # → h1
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // 2) Bold: **text**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // 3) Italic: *text*
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // 4) Blockquote: > text
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');

  // 5) Tables: find markdown tables and convert
  html = html.replace(/^(\|.+\|)\n(\|[-| :]+\|)\n((?:\|.+\|\n?)*)/gm, (match, header, sep, body) => {
    const ths = header.split('|').filter(c => c.trim()).map(c => `<th>${c.trim()}</th>`).join('');
    const rows = body.trim().split('\n').map(row => {
      const tds = row.split('|').filter(c => c.trim()).map(c => `<td>${c.trim()}</td>`).join('');
      return `<tr>${tds}</tr>`;
    }).join('');
    return `<table><thead><tr>${ths}</tr></thead><tbody>${rows}</tbody></table>`;
  });

  // 6) Unordered list items: - text or * text
  html = html.replace(/^(?:-|\*) (.+)$/gm, '<li>$1</li>');
  // Wrap consecutive <li> in <ul>
  html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>');

  // 7) Ordered list items: 1. text
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // 8) Horizontal rule
  html = html.replace(/^---+$/gm, '<hr>');

  // 9) Paragraphs: wrap remaining plain text lines
  html = html.split('\n').map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<')) return line;
    return `<p>${trimmed}</p>`;
  }).join('\n');

  return html;
};
