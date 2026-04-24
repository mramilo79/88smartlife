import { VideoItem } from '../lib/store';
import { PlayCircle } from 'lucide-react';

export function VideoCard({ video }: { video: VideoItem; key?: string | number }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden group hover:shadow-md transition-all duration-300">
      <a 
        href={video.videoUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block relative aspect-video bg-gray-100 dark:bg-gray-800 overflow-hidden"
      >
        <img 
          src={video.thumbnailUrl || 'https://picsum.photos/seed/video/640/360'} 
          alt={video.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
          <PlayCircle size={64} className="text-white opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 drop-shadow-lg" />
        </div>
      </a>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
          {video.title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {new Date(video.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}
