import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Monitor, Smartphone, Youtube, ArrowRight, Download, Users, BookOpen, Calendar, Heart, X } from 'lucide-react';
import { getApps, getVideos, getBlogPosts, AppItem, VideoItem, BlogPost } from '../lib/store';
import { AppCard } from '../components/AppCard';
import { VideoCard } from '../components/VideoCard';
import { motion, AnimatePresence } from 'motion/react';

export function Home() {
  const [apps, setApps] = useState<AppItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDonationModal, setShowDonationModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsData, videosData, blogData] = await Promise.all([
          getApps(),
          getVideos(),
          getBlogPosts()
        ]);
        setApps(appsData);
        setVideos(videosData);
        setBlogPosts(blogData);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const featuredWindows = apps.filter(a => a.platforms.some(p => p.type === 'windows')).slice(0, 3);
  const featuredAndroid = apps.filter(a => a.platforms.some(p => p.type === 'android')).slice(0, 3);
  const featuredVideos = videos.slice(0, 3);
  const featuredBlogPosts = blogPosts.slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-950 pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/tech/1920/1080')] bg-cover bg-center opacity-5 dark:opacity-10 mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-8">
              Empowering Teachers with <span className="text-blue-600 dark:text-blue-400">Smart Tools</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed">
              Discover free Windows applications and Android APKs designed specifically to make teachers' jobs easier, faster, and more efficient.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/windows-apps" className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40">
                <Monitor size={24} />
                Windows Apps
              </Link>
              <Link to="/android-apps" className="inline-flex items-center justify-center gap-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-sm">
                <Smartphone size={24} />
                Android APKs
              </Link>
            </div>
            <div className="mt-6">
              <button 
                onClick={() => setShowDonationModal(true)}
                className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium hover:underline transition-all"
              >
                <Heart size={18} className="fill-current" />
                Support via Donation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Modal */}
      <AnimatePresence>
        {showDonationModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative"
            >
              <button 
                onClick={() => setShowDonationModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors z-10"
              >
                <X size={20} />
              </button>
              
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600 dark:text-blue-400">
                  <Heart size={32} className="fill-current" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Support My Work</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  Your donations help me keep these tools free and updated for all teachers. Thank you for your support!
                </p>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="aspect-square bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-2 overflow-hidden flex items-center justify-center">
                      <img 
                        src="/assets/donations/gcash.png" 
                        alt="GCash QR Code" 
                        className="w-full h-full object-contain rounded-xl"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://picsum.photos/seed/gcash/400/400";
                        }}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <p className="font-bold text-blue-600 dark:text-blue-400">GCash</p>
                  </div>
                  <div className="space-y-3">
                    <div className="aspect-square bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-2 overflow-hidden flex items-center justify-center">
                      <img 
                        src="/assets/donations/maya.png" 
                        alt="Maya QR Code" 
                        className="w-full h-full object-contain rounded-xl"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://picsum.photos/seed/maya/400/400";
                        }}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <p className="font-bold text-green-600 dark:text-green-400">Maya</p>
                  </div>
                </div>
                
                <p className="mt-8 text-xs text-gray-500 dark:text-gray-500">
                  Scan the QR code using your GCash or Maya app to donate.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-blue-100 dark:bg-blue-900/50 rounded-2xl flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400">
                <Download size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">100% Free Downloads</h3>
              <p className="text-gray-600 dark:text-gray-400">All our tools are completely free to download and use. Hosted securely on Google Drive.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900/50 rounded-2xl flex items-center justify-center mb-6 text-green-600 dark:text-green-400">
                <Youtube size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Video Tutorials</h3>
              <p className="text-gray-600 dark:text-gray-400">Step-by-step YouTube guides to help you get the most out of every application.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-purple-100 dark:bg-purple-900/50 rounded-2xl flex items-center justify-center mb-6 text-purple-600 dark:text-purple-400">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Built for Educators</h3>
              <p className="text-gray-600 dark:text-gray-400">Designed by Marlon Ramilo specifically to solve real problems faced by teachers daily.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Windows Apps */}
      {featuredWindows.length > 0 && (
        <section className="py-20 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Featured Windows Apps</h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl">Powerful desktop tools to streamline your workflow.</p>
              </div>
              <Link to="/windows-apps" className="hidden sm:flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium hover:underline">
                View all <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredWindows.map(app => <AppCard key={app.id} app={app} />)}
            </div>
            <div className="mt-8 sm:hidden text-center">
              <Link to="/windows-apps" className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium hover:underline">
                View all Windows Apps <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Videos */}
      {featuredVideos.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Latest Tutorials</h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl">Learn how to use our tools effectively.</p>
              </div>
              <Link to="/tutorials" className="hidden sm:flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium hover:underline">
                View all <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredVideos.map(video => <VideoCard key={video.id} video={video} />)}
            </div>
          </div>
        </section>
      )}

      {/* Latest Blog Posts */}
      {featuredBlogPosts.length > 0 && (
        <section className="py-20 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Teacher's Blog</h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl">Insights and tips for the modern educator.</p>
              </div>
              <Link to="/blog" className="hidden sm:flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium hover:underline">
                View all articles <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredBlogPosts.map(post => (
                <article key={post.id} className="bg-white dark:bg-gray-950 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-md transition-all group">
                  <Link to={`/blog/${post.id}`} className="block h-48 overflow-hidden">
                    <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                  </Link>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-0.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-[10px] font-bold rounded uppercase tracking-wider">
                        {post.category}
                      </span>
                      <span className="text-gray-300 dark:text-gray-700">•</span>
                      <span className="text-[10px] text-gray-500 flex items-center gap-1">
                        <Calendar size={10} /> {post.date}
                      </span>
                    </div>
                    <Link to={`/blog/${post.id}`}>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                        {post.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                      {post.excerpt}
                    </p>
                    <Link to={`/blog/${post.id}`} className="inline-flex items-center gap-1 text-purple-600 dark:text-purple-400 text-sm font-bold hover:gap-2 transition-all">
                      Read More <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter / Login CTA */}
      <section className="py-24 bg-blue-600 dark:bg-blue-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/pattern/1920/1080')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Never Miss an Update</h2>
          <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
            Create a free account to receive notifications when new tools, apps, and tutorials are released. (Downloads are always available without logging in!)
          </p>
          <Link to="/login" className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 hover:bg-gray-50 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
}
