import { useState } from 'react';
import Header from './components/Header';
import HistorySidebar from './components/HistorySidebar';
import VideoInput from './components/VideoInput';
import ThumbnailCard from './components/ThumbnailCard';
import MarkdownViewer from './components/MarkdownViewer';
import EmptyState from './components/EmptyState';
import { VideoExtraction } from './types';
import { mockHistory } from './data/mockData';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [history, setHistory] = useState<VideoExtraction[]>(mockHistory);
  const [selected, setSelected] = useState<VideoExtraction | null>(null);
  const [currentMarkdown, setCurrentMarkdown] = useState('');

  const handleSelect = (item: VideoExtraction) => {
    setSelected(item);
    setCurrentMarkdown(item.markdown);
  };

  const handleExtracted = (item: VideoExtraction) => {
    setHistory((prev) => [item, ...prev]);
    setSelected(item);
    setCurrentMarkdown(item.markdown);
  };

  const handleDelete = (id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
    if (selected?.id === id) {
      setSelected(null);
      setCurrentMarkdown('');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 overflow-hidden">
      <Header sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((v) => !v)} />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {sidebarOpen && (
          <HistorySidebar
            history={history}
            selectedId={selected?.id ?? null}
            onSelect={handleSelect}
            onDelete={handleDelete}
          />
        )}

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="p-4 pb-3 shrink-0">
            <VideoInput onExtracted={handleExtracted} />
          </div>

          {selected ? (
            <div className="flex-1 min-h-0 px-4 pb-4 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4">
              <div className="flex flex-col gap-4 min-h-0">
                <ThumbnailCard video={selected} />
              </div>
              <div className="min-h-0 flex flex-col">
                <MarkdownViewer
                  markdown={currentMarkdown}
                  title={selected.title}
                  onMarkdownChange={setCurrentMarkdown}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col">
              <EmptyState />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
