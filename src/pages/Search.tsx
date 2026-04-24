import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { getApps, getVideos, AppItem, VideoItem } from '../lib/store';
import { AppCard } from '../components/AppCard';
import { VideoCard } from '../components/VideoCard';

export function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [appResults, setAppResults] = useState<AppItem[]>([]);
  const [videoResults, setVideoResults] = useState<VideoItem[]>([]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) {
        setAppResults([]);
        setVideoResults([]);
        return;
      }

      const lowerQuery = query.toLowerCase();
      
      try {
        const [allApps, allVideos] = await Promise.all([getApps(), getVideos()]);
        
        const apps = allApps.filter(app => 
          app.title.toLowerCase().includes(lowerQuery) || 
          app.description.toLowerCase().includes(lowerQuery)
        );
        
        const videos = allVideos.filter(video => 
          video.title.toLowerCase().includes(lowerQuery)
        );

        setAppResults(apps);
        setVideoResults(videos);
      } catch (error) {
        console.error('Error fetching search results:', error);
      }
    };
    fetchResults();
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <SearchIcon size={24} />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Search Results
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl">
            {query ? `Showing results for "${query}"` : 'Enter a search term to find apps and tutorials.'}
          </p>
        </div>

        {!query ? (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
            <SearchIcon size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Start Searching</h3>
            <p className="text-gray-500 dark:text-gray-400">Use the search bar in the navigation menu to find what you're looking for.</p>
          </div>
        ) : appResults.length === 0 && videoResults.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
            <SearchIcon size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">No results found</h3>
            <p className="text-gray-500 dark:text-gray-400">We couldn't find anything matching "{query}". Try different keywords.</p>
          </div>
        ) : (
          <div className="space-y-16">
            {appResults.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
                  Apps ({appResults.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {appResults.map(app => (
                    <AppCard key={app.id} app={app} />
                  ))}
                </div>
              </section>
            )}

            {videoResults.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-gray-800 pb-2">
                  Tutorials ({videoResults.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {videoResults.map(video => (
                    <VideoCard key={video.id} video={video} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
