import { useState } from 'react';
import { Clock, Eye, Tag, User } from 'lucide-react';
import { VideoExtraction } from '../types';

interface ThumbnailCardProps {
  video: VideoExtraction;
}

export default function ThumbnailCard({ video }: ThumbnailCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        <img
          src={imgError ? `https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?w=640` : video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-2 right-2 bg-black/75 text-white text-xs font-medium px-2 py-0.5 rounded-md">
          {video.duration}
        </div>
        <div className="absolute bottom-2 left-2">
          <span className="text-xs text-white/90 font-medium drop-shadow">{video.channel}</span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 leading-snug mb-3 line-clamp-2">
          {video.title}
        </h3>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <MetaItem icon={<User size={12} />} label="Channel" value={video.channel} />
          <MetaItem icon={<Clock size={12} />} label="Duration" value={video.duration} />
          <MetaItem icon={<Eye size={12} />} label="Views" value={video.views} />
          <MetaItem icon={<Clock size={12} />} label="Published" value={video.publishedAt} />
        </div>

        {video.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-100">
            <Tag size={11} className="text-gray-400 mt-0.5 shrink-0" />
            {video.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MetaItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-1.5">
      <span className="text-gray-400 mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] text-gray-400 uppercase tracking-wide leading-none mb-0.5">{label}</p>
        <p className="text-xs text-gray-700 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}
