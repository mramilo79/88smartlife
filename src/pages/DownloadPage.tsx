import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Download, Monitor, Smartphone, Shield, Clock, Star, ExternalLink } from 'lucide-react';
import { getAppById, AppItem, incrementDownloadCount } from '../lib/store';

export function DownloadPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<AppItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApp = async () => {
      if (!id) return;
      try {
        const data = await getAppById(id);
        if (data) {
          setApp(data);
        } else {
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching app:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchApp();
  }, [id, navigate]);

  const handleDownload = async (platformType: string, url: string) => {
    if (app) {
      await incrementDownloadCount(app.id);
      window.open(url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!app) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-8 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Apps
        </button>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/3 p-8 bg-gray-50 dark:bg-gray-800/50 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800">
              <img 
                src={app.imageUrl} 
                alt={app.title} 
                className="w-48 h-48 object-cover rounded-2xl shadow-lg mb-6"
                referrerPolicy="no-referrer"
              />
              <div className="flex items-center gap-1 text-yellow-500 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} fill={i < Math.round(app.rating || 0) ? "currentColor" : "none"} />
                ))}
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">({app.ratingsCount || 0})</span>
              </div>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{app.category}</p>
            </div>

            <div className="md:w-2/3 p-8 md:p-12">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  {app.title}
                </h1>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg">
                  {(app.downloadCount || 0).toLocaleString()} Downloads
                </span>
              </div>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                {app.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30">
                  <Shield className="text-green-600 dark:text-green-400" size={24} />
                  <div>
                    <p className="text-xs text-green-700 dark:text-green-300 font-bold uppercase tracking-wider">Security</p>
                    <p className="text-sm text-green-800 dark:text-green-200 font-medium">Verified Safe & Clean</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30">
                  <Clock className="text-blue-600 dark:text-blue-400" size={24} />
                  <div>
                    <p className="text-xs text-blue-700 dark:text-blue-300 font-bold uppercase tracking-wider">Updated</p>
                    <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">{new Date(app.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Choose Your Platform</h3>
                <div className="grid grid-cols-1 gap-4">
                  {app.platforms.map((platform, index) => (
                    <button
                      key={index}
                      onClick={() => handleDownload(platform.type, platform.downloadUrl)}
                      className="flex items-center justify-between p-5 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:scale-[1.02] transition-all group shadow-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-white/10 dark:bg-gray-900/10">
                          {platform.type === 'windows' && <Monitor size={24} />}
                          {platform.type === 'android' && <Smartphone size={24} />}
                          {platform.type === 'linux' && <Monitor size={24} />}
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-lg capitalize">Download for {platform.type}</p>
                          <p className="text-xs opacity-70">Hosted on Google Drive</p>
                        </div>
                      </div>
                      <Download size={24} className="group-hover:translate-y-1 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Ad Space Placeholder */}
          <div className="bg-gray-100 dark:bg-gray-800/50 p-12 border-t border-gray-200 dark:border-gray-800 text-center">
            <div className="max-w-2xl mx-auto">
              <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-4">Advertisement</p>
              <div className="w-full h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-gray-500 dark:text-gray-400 font-medium mb-2">Google AdSense Space</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xs mx-auto">
                    This space is reserved for advertisements to support the development of free tools for teachers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Having trouble downloading? <Link to="/contact" className="text-blue-600 dark:text-blue-400 hover:underline">Contact us</Link> for support.
          </p>
        </div>
      </div>
    </div>
  );
}
