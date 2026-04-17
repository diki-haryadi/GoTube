import { Clock, Play, Search, Trash2 } from 'lucide-react';
import { VideoExtraction } from '../types';
import { formatDate } from '../utils/markdownRenderer';

interface HistorySidebarProps {
  history: VideoExtraction[];
  selectedId: string | null;
  onSelect: (item: VideoExtraction) => void;
  onDelete: (id: string) => void;
}

export default function HistorySidebar({ history, selectedId, onSelect, onDelete }: HistorySidebarProps) {
  return (
    <aside className="w-72 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <Clock size={14} className="text-gray-500" />
          <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">History</span>
          <span className="ml-auto text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded-full">
            {history.length}
          </span>
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search history..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
            readOnly
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center px-4">
            <Play size={24} className="text-gray-300 mb-2" />
            <p className="text-xs text-gray-400">No extractions yet</p>
            <p className="text-xs text-gray-300">Paste a video URL to get started</p>
          </div>
        ) : (
          history.map((item) => (
            <HistoryItem
              key={item.id}
              item={item}
              isSelected={selectedId === item.id}
              onSelect={onSelect}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </aside>
  );
}

interface HistoryItemProps {
  item: VideoExtraction;
  isSelected: boolean;
  onSelect: (item: VideoExtraction) => void;
  onDelete: (id: string) => void;
}

function HistoryItem({ item, isSelected, onSelect, onDelete }: HistoryItemProps) {
  return (
    <div
      className={`group mx-2 mb-1 rounded-xl cursor-pointer transition-all ${
        isSelected
          ? 'bg-blue-50 ring-1 ring-blue-200'
          : 'hover:bg-gray-100'
      }`}
      onClick={() => onSelect(item)}
    >
      <div className="flex gap-2.5 p-2.5">
        <div className="relative shrink-0">
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-16 h-10 object-cover rounded-lg bg-gray-200"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?w=128`;
            }}
          />
          <span className="absolute bottom-0.5 right-0.5 text-[9px] font-medium bg-black/70 text-white px-1 rounded">
            {item.duration}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <p className={`text-xs font-medium leading-snug line-clamp-2 mb-0.5 ${
            isSelected ? 'text-blue-800' : 'text-gray-800'
          }`}>
            {item.title}
          </p>
          <p className="text-[10px] text-gray-500 truncate">{item.channel}</p>
          <p className="text-[10px] text-gray-400">{formatDate(item.extractedAt)}</p>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item.id);
          }}
          className="opacity-0 group-hover:opacity-100 shrink-0 self-start mt-0.5 p-1 rounded-md hover:bg-red-100 text-gray-400 hover:text-red-500 transition-all"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
