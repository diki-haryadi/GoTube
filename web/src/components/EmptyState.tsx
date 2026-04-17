import { ArrowLeft, FileText, Sparkles } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-16">
      <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-5">
        <FileText size={28} className="text-blue-400" />
      </div>
      <h2 className="text-lg font-semibold text-gray-800 mb-2">No Video Selected</h2>
      <p className="text-sm text-gray-500 max-w-xs mb-6 leading-relaxed">
        Extract a video by pasting a YouTube URL above, or select a past extraction from the history sidebar.
      </p>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3 text-left">
          <div className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles size={13} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-0.5">Auto-Extract</p>
            <p className="text-[11px] text-gray-500">Paste a YouTube URL and click Extract to generate structured markdown notes.</p>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3 text-left">
          <div className="w-7 h-7 bg-green-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            <ArrowLeft size={13} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-0.5">Browse History</p>
            <p className="text-[11px] text-gray-500">Click any item in the sidebar to view a previously extracted video.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
