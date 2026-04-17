export function markdownToHtml(md: string): string {
  const lines = md.split('\n');
  const result: string[] = [];
  let inCodeBlock = false;
  let codeLang = '';
  let codeContent: string[] = [];
  let inUnorderedList = false;
  let inOrderedList = false;
  let listItems: string[] = [];

  const flushList = () => {
    if (inUnorderedList && listItems.length > 0) {
      result.push(`<ul>${listItems.map(li => `<li>${inlineFormat(li)}</li>`).join('')}</ul>`);
      listItems = [];
      inUnorderedList = false;
    }
    if (inOrderedList && listItems.length > 0) {
      result.push(`<ol>${listItems.map(li => `<li>${inlineFormat(li)}</li>`).join('')}</ol>`);
      listItems = [];
      inOrderedList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (inCodeBlock) {
      if (line.trimEnd() === '```') {
        result.push(`<pre><code class="lang-${codeLang}">${escapeHtml(codeContent.join('\n'))}</code></pre>`);
        inCodeBlock = false;
        codeContent = [];
        codeLang = '';
      } else {
        codeContent.push(line);
      }
      continue;
    }

    const codeBlockMatch = line.match(/^```(\w*)$/);
    if (codeBlockMatch) {
      flushList();
      inCodeBlock = true;
      codeLang = codeBlockMatch[1] || '';
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (inOrderedList) flushList();
      inUnorderedList = true;
      listItems.push(line.slice(2));
      continue;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)/);
    if (orderedMatch) {
      if (inUnorderedList) flushList();
      inOrderedList = true;
      listItems.push(orderedMatch[1]);
      continue;
    }

    flushList();

    if (line.trim() === '') {
      result.push('<br>');
      continue;
    }

    if (line.match(/^#{1,6}\s/)) {
      const match = line.match(/^(#{1,6})\s+(.*)/);
      if (match) {
        const level = match[1].length;
        result.push(`<h${level}>${inlineFormat(match[2])}</h${level}>`);
        continue;
      }
    }

    if (line.trim() === '---' || line.trim() === '***' || line.trim() === '___') {
      result.push('<hr>');
      continue;
    }

    if (line.startsWith('> ')) {
      result.push(`<blockquote>${inlineFormat(line.slice(2))}</blockquote>`);
      continue;
    }

    result.push(`<p>${inlineFormat(line)}</p>`);
  }

  flushList();

  return result.join('\n');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineFormat(text: string): string {
  let t = text;

  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\*(.+?)\*/g, '<em>$1</em>');
  t = t.replace(/~~(.+?)~~/g, '<del>$1</del>');
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  return t;
}

export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
