import { useState } from 'react';
import { Loader2, Sparkles, Youtube } from 'lucide-react';
import { VideoExtraction } from '../types';
import { extractVideoId } from '../utils/markdownRenderer';
import { mockHistory } from '../data/mockData';

interface VideoInputProps {
  onExtracted: (item: VideoExtraction) => void;
}

export default function VideoInput({ onExtracted }: VideoInputProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExtract = async () => {
    setError('');
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a video URL.');
      return;
    }

    const videoId = extractVideoId(trimmed);
    if (!videoId) {
      setError('Could not parse a YouTube video ID from this URL.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1800));

    const existing = mockHistory.find((h) => h.videoId === videoId);
    if (existing) {
      const newItem: VideoExtraction = {
        ...existing,
        id: Date.now().toString(),
        extractedAt: new Date().toISOString(),
      };
      onExtracted(newItem);
    } else {
      const newItem: VideoExtraction = {
        id: Date.now().toString(),
        url: trimmed,
        videoId,
        title: `YouTube Video — ${videoId}`,
        description: 'Video extracted from YouTube.',
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        duration: '—',
        channel: 'Unknown Channel',
        publishedAt: '—',
        extractedAt: new Date().toISOString(),
        tags: [],
        views: '—',
        markdown: `# YouTube Video\n\n**Video ID:** ${videoId}\n**URL:** ${trimmed}\n\n---\n\n> This is a simulated extraction. In production, this would call a real video analysis API.\n`,
      };
      onExtracted(newItem);
    }

    setLoading(false);
    setUrl('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleExtract();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
          <Youtube size={16} className="text-red-500" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Extract Video to Markdown</h2>
          <p className="text-xs text-gray-500">Paste a YouTube URL to generate structured markdown notes</p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="flex-1 relative">
          <input
            type="url"
            value={url}
            onChange={(e) => { setUrl(e.target.value); setError(''); }}
            onKeyDown={handleKeyDown}
            placeholder="https://www.youtube.com/watch?v=..."
            className={`w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400 ${
              error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 hover:bg-white'
            }`}
            disabled={loading}
          />
        </div>

        <button
          onClick={handleExtract}
          disabled={loading || !url.trim()}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-medium rounded-xl transition-all shadow-sm hover:shadow-md disabled:shadow-none"
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              <span>Extracting...</span>
            </>
          ) : (
            <>
              <Sparkles size={15} />
              <span>Extract</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs text-red-500">{error}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {['youtube.com/watch?v=...', 'youtu.be/...'].map((hint) => (
          <span key={hint} className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {hint}
          </span>
        ))}
      </div>
    </div>
  );
}
