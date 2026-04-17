import { useState, useRef } from 'react';
import { Check, Code2, Copy, Download, Eye, FileText, Upload } from 'lucide-react';
import { markdownToHtml } from '../utils/markdownRenderer';

interface MarkdownViewerProps {
  markdown: string;
  title: string;
  onMarkdownChange: (md: string) => void;
}

type ViewMode = 'preview' | 'raw';

export default function MarkdownViewer({ markdown, title, onMarkdownChange }: MarkdownViewerProps) {
  const [mode, setMode] = useState<ViewMode>('preview');
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      onMarkdownChange(text);
      setMode('preview');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const html = markdownToHtml(markdown);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl flex flex-col shadow-sm h-full min-h-0">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 shrink-0">
        <FileText size={14} className="text-gray-500" />
        <span className="text-xs font-semibold text-gray-700 flex-1 truncate">{title}</span>

        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
          <button
            onClick={() => setMode('preview')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
              mode === 'preview'
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Eye size={11} />
            Preview
          </button>
          <button
            onClick={() => setMode('raw')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
              mode === 'raw'
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Code2 size={11} />
            Raw
          </button>
        </div>

        <div className="flex items-center gap-1 ml-1">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            onChange={handleFileLoad}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Load local .md file"
          >
            <Upload size={12} />
            <span className="hidden sm:inline">Load File</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {copied ? (
              <>
                <Check size={12} className="text-green-500" />
                <span className="text-green-600 hidden sm:inline">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Download size={12} />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {mode === 'preview' ? (
          <div
            className="markdown-body px-6 py-5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <textarea
            value={markdown}
            onChange={(e) => onMarkdownChange(e.target.value)}
            className="w-full h-full min-h-[400px] px-6 py-5 font-mono text-xs text-gray-700 bg-gray-50 resize-none focus:outline-none leading-relaxed"
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
}
