import { Download, Monitor, Smartphone } from 'lucide-react';
import { AppItem } from '../lib/store';
import { StarRating } from './StarRating';
import React from 'react';
import { Link } from 'react-router-dom';

export function AppCard({ app }: { app: AppItem; key?: string | number }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
      <div className="relative h-48 w-full bg-gray-100 dark:bg-gray-800">
        <img 
          src={app.imageUrl} 
          alt={app.title} 
          className="w-full h-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3 flex gap-2">
          {app.platforms.some(p => p.type === 'windows') && (
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm p-2 rounded-full shadow-sm">
              <Monitor size={18} className="text-blue-600 dark:text-blue-400" />
            </div>
          )}
          {app.platforms.some(p => p.type === 'android') && (
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm p-2 rounded-full shadow-sm">
              <Smartphone size={18} className="text-green-600 dark:text-green-400" />
            </div>
          )}
          {app.platforms.some(p => p.type === 'linux') && (
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm p-2 rounded-full shadow-sm">
              <Monitor size={18} className="text-orange-600 dark:text-orange-400" />
            </div>
          )}
        </div>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-1">
            {app.title}
          </h3>
          <div className="flex flex-col items-end">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md">
              {(app.downloadCount || 0).toLocaleString()} DLs
            </span>
          </div>
        </div>
        <div className="mb-4">
          <StarRating 
            appId={app.id} 
            initialRating={app.rating} 
            initialCount={app.ratingsCount} 
          />
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 flex-grow line-clamp-3">
          {app.description}
        </p>
        <Link 
          to={`/download/${app.id}`}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-xl font-medium transition-colors"
        >
          <Download size={18} />
          Download Free
        </Link>
      </div>
    </div>
  );
}
