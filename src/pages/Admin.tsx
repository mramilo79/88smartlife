import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { Settings, Plus, Trash2, Monitor, Smartphone, Youtube, Lightbulb, BookOpen, Menu as MenuIcon, Database, Upload, Download } from 'lucide-react';
import { getApps, getVideos, getSuggestedApps, getBlogPosts, getMenus, saveApp, saveVideo, saveBlogPost, saveMenu, deleteApp, deleteVideo, deleteSuggestedApp, deleteBlogPost, deleteMenu, exportData, importData, AppItem, VideoItem, SuggestedApp, BlogPost, MenuItem, Platform } from '../lib/store';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';

export function Admin() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [apps, setApps] = useState<AppItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [suggestedApps, setSuggestedApps] = useState<SuggestedApp[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<'apps' | 'videos' | 'suggested' | 'blog' | 'menus' | 'settings'>('apps');
  const [loading, setLoading] = useState(true);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [appsData, videosData, suggestedData, blogData, menusData] = await Promise.all([
          getApps(),
          getVideos(),
          getSuggestedApps(),
          getBlogPosts(),
          getMenus()
        ]);
        setApps(appsData);
        setVideos(videosData);
        setSuggestedApps(suggestedData);
        setBlogPosts(blogData);
        setMenus(menusData);
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin, navigate]);

  // App Form State
  const [appTitle, setAppTitle] = useState('');
  const [appDesc, setAppDesc] = useState('');
  const [appImage, setAppImage] = useState('');
  const [appCategory, setAppCategory] = useState('Software');
  const [appPlatforms, setAppPlatforms] = useState<{ type: Platform; downloadUrl: string }[]>([
    { type: 'windows', downloadUrl: '' }
  ]);

  const handleAddPlatform = () => {
    setAppPlatforms([...appPlatforms, { type: 'windows', downloadUrl: '' }]);
  };

  const handleRemovePlatform = (index: number) => {
    setAppPlatforms(appPlatforms.filter((_, i) => i !== index));
  };

  const handlePlatformChange = (index: number, field: 'type' | 'downloadUrl', value: string) => {
    const newPlatforms = [...appPlatforms];
    if (field === 'type') {
      newPlatforms[index].type = value as Platform;
    } else {
      newPlatforms[index].downloadUrl = value;
    }
    setAppPlatforms(newPlatforms);
  };

  // Video Form State
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  // Blog Form State
  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogCategory, setBlogCategory] = useState('Teaching Tips');
  const [blogImage, setBlogImage] = useState('');

  // Menu Form State
  const [menuLabel, setMenuLabel] = useState('');
  const [menuPath, setMenuPath] = useState('');
  const [menuOrder, setMenuOrder] = useState(0);
  const [menuIsExternal, setMenuIsExternal] = useState(false);
  const [menuParentId, setMenuParentId] = useState('');

  // Settings State
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);

  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*, .doc, .docx, .ppt, .pptx, .xls, .xlsx');
    input.click();

    input.onchange = async () => {
      const file = input.files ? input.files[0] : null;
      if (file) {
        try {
          const storageRef = ref(storage, `uploads/${Date.now()}_${file.name}`);
          await uploadBytes(storageRef, file);
          const url = await getDownloadURL(storageRef);
          
          const quill = quillRef.current?.getEditor();
          if (quill) {
            const range = quill.getSelection(true);
            if (file.type.startsWith('image/')) {
              quill.insertEmbed(range.index, 'image', url);
            } else {
              quill.insertText(range.index, file.name, 'link', url);
            }
          }
        } catch (error) {
          console.error("Error uploading file:", error);
          alert("Failed to upload file.");
        }
      }
    };
  };

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'align': [] }],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        ['link', 'image'],
        ['clean']
      ],
      handlers: {
        image: imageHandler
      }
    }
  }), []);

  const getYoutubeThumbnail = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : 'https://picsum.photos/seed/video/640/360';
  };

  const handleAddApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appTitle || !appDesc || !appImage || appPlatforms.some(p => !p.downloadUrl)) return;
    
    try {
      const newApp = await saveApp({
        title: appTitle,
        description: appDesc,
        imageUrl: appImage,
        platforms: appPlatforms,
        category: appCategory,
      });
      
      setApps([newApp, ...apps]);
      setAppTitle('');
      setAppDesc('');
      setAppImage('');
      setAppCategory('Software');
      setAppPlatforms([{ type: 'windows', downloadUrl: '' }]);
    } catch (error) {
      console.error('Error adding app:', error);
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle || !videoUrl) return;
    
    try {
      const newVideo = await saveVideo({
        title: videoTitle,
        description: 'Tutorial video',
        videoUrl: videoUrl,
        thumbnailUrl: getYoutubeThumbnail(videoUrl),
        category: 'Tutorial',
      });
      
      setVideos([newVideo, ...videos]);
      setVideoTitle('');
      setVideoUrl('');
    } catch (error) {
      console.error('Error adding video:', error);
    }
  };

  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle || !blogExcerpt || !blogContent || !blogImage) return;

    try {
      const newPost = await saveBlogPost({
        title: blogTitle,
        excerpt: blogExcerpt,
        content: blogContent,
        category: blogCategory,
        imageUrl: blogImage,
        author: 'Marlon Ramilo',
      });

      setBlogPosts([newPost, ...blogPosts]);
      setBlogTitle('');
      setBlogExcerpt('');
      setBlogContent('');
      setBlogImage('');
    } catch (error) {
      console.error('Error adding blog post:', error);
    }
  };

  const handleAddMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuLabel || !menuPath) return;

    try {
      const newMenu = await saveMenu({
        label: menuLabel,
        path: menuPath,
        order: menuOrder,
        isExternal: menuIsExternal,
        parentId: menuParentId || null
      });

      setMenus([...menus, newMenu].sort((a, b) => a.order - b.order));
      setMenuLabel('');
      setMenuPath('');
      setMenuOrder(0);
      setMenuIsExternal(false);
      setMenuParentId('');
    } catch (error) {
      console.error('Error adding menu:', error);
    }
  };

  const handleBackup = async () => {
    setBackupLoading(true);
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `88smartlife_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Backup failed:', error);
      alert('Backup failed. Check console for details.');
    } finally {
      setBackupLoading(false);
    }
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm('Are you sure you want to restore from this backup? This will overwrite existing data with the same IDs.')) {
      e.target.value = '';
      return;
    }

    setRestoreLoading(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await importData(data);
      alert('Restore completed successfully! Please refresh the page.');
      window.location.reload();
    } catch (error) {
      console.error('Restore failed:', error);
      alert('Restore failed. Make sure the file is a valid backup JSON.');
    } finally {
      setRestoreLoading(false);
      e.target.value = '';
    }
  };

  const handleDeleteApp = async (id: string) => {
    // In a real app, use a custom modal instead of confirm
    if (window.confirm('Are you sure you want to delete this app?')) {
      try {
        await deleteApp(id);
        setApps(apps.filter(a => a.id !== id));
      } catch (error) {
        console.error('Error deleting app:', error);
      }
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      try {
        await deleteVideo(id);
        setVideos(videos.filter(v => v.id !== id));
      } catch (error) {
        console.error('Error deleting video:', error);
      }
    }
  };

  const handleDeleteSuggestedApp = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this suggestion?')) {
      try {
        await deleteSuggestedApp(id);
        setSuggestedApps(suggestedApps.filter(s => s.id !== id));
      } catch (error) {
        console.error('Error deleting suggestion:', error);
      }
    }
  };

  const handleDeleteBlogPost = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      try {
        await deleteBlogPost(id);
        setBlogPosts(blogPosts.filter(p => p.id !== id));
      } catch (error) {
        console.error('Error deleting blog post:', error);
      }
    }
  };

  const handleDeleteMenu = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await deleteMenu(id);
        setMenus(menus.filter(m => m.id !== id));
      } catch (error) {
        console.error('Error deleting menu item:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gray-900 dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-gray-900">
            <Settings size={24} />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Admin Dashboard
          </h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden mb-8">
          <div className="flex border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={() => setActiveTab('apps')}
              className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-colors ${
                activeTab === 'apps' 
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              Manage Apps
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-colors ${
                activeTab === 'videos' 
                  ? 'bg-red-50 text-red-600 border-b-2 border-red-600 dark:bg-red-900/20 dark:text-red-400 dark:border-red-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              Manage Videos
            </button>
            <button
              onClick={() => setActiveTab('suggested')}
              className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-colors ${
                activeTab === 'suggested' 
                  ? 'bg-yellow-50 text-yellow-600 border-b-2 border-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              Suggested Apps
            </button>
            <button
              onClick={() => setActiveTab('blog')}
              className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-colors ${
                activeTab === 'blog' 
                  ? 'bg-purple-50 text-purple-600 border-b-2 border-purple-600 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              Manage Blog
            </button>
            <button
              onClick={() => setActiveTab('menus')}
              className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-colors ${
                activeTab === 'menus' 
                  ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              Menus
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-colors ${
                activeTab === 'settings' 
                  ? 'bg-teal-50 text-teal-600 border-b-2 border-teal-600 dark:bg-teal-900/20 dark:text-teal-400 dark:border-teal-400' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              Backup
            </button>
          </div>

          <div className="p-6 md:p-8">
            {activeTab === 'apps' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-1">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <Plus size={20} /> Add New App
                  </h2>
                  <form onSubmit={handleAddApp} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">App Title</label>
                      <input type="text" value={appTitle} onChange={e => setAppTitle(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                      <textarea value={appDesc} onChange={e => setAppDesc(e.target.value)} required rows={3} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image URL</label>
                      <input type="url" value={appImage} onChange={e => setAppImage(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://..." />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                      <input type="text" value={appCategory} onChange={e => setAppCategory(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. Software, Mobile App, Education" />
                    </div>
                    
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Platforms & Download Links</label>
                        <button 
                          type="button" 
                          onClick={handleAddPlatform}
                          className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                        >
                          + Add Platform
                        </button>
                      </div>
                      
                      {appPlatforms.map((platform, index) => (
                        <div key={index} className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/30 space-y-2">
                          <div className="flex items-center gap-2">
                            <select 
                              value={platform.type} 
                              onChange={e => handlePlatformChange(index, 'type', e.target.value)}
                              className="flex-1 px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                            >
                              <option value="windows">Windows</option>
                              <option value="android">Android</option>
                              <option value="linux">Linux</option>
                            </select>
                            {appPlatforms.length > 1 && (
                              <button 
                                type="button" 
                                onClick={() => handleRemovePlatform(index)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                          <input 
                            type="url" 
                            value={platform.downloadUrl} 
                            onChange={e => handlePlatformChange(index, 'downloadUrl', e.target.value)}
                            required 
                            placeholder="Google Drive Link"
                            className="w-full px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                          />
                        </div>
                      ))}
                    </div>

                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors mt-4">
                      Save App
                    </button>
                  </form>
                </div>
                
                <div className="lg:col-span-2">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Existing Apps</h2>
                  <div className="space-y-4">
                    {apps.map(app => (
                      <div key={app.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                        <div className="flex items-center gap-4">
                          <img src={app.imageUrl} alt={app.title} className="w-16 h-16 object-cover rounded-lg" />
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                              <div className="flex gap-1">
                                {app.platforms.some(p => p.type === 'windows') && <Monitor size={14} className="text-blue-500" />}
                                {app.platforms.some(p => p.type === 'android') && <Smartphone size={14} className="text-green-500" />}
                                {app.platforms.some(p => p.type === 'linux') && <Monitor size={14} className="text-orange-500" />}
                              </div>
                              {app.title}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{app.description}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteApp(app.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                    {apps.length === 0 && (
                      <p className="text-gray-500 dark:text-gray-400 text-center py-8">No apps added yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'videos' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-1">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <Plus size={20} /> Add New Video
                  </h2>
                  <form onSubmit={handleAddVideo} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Video Title</label>
                      <input type="text" value={videoTitle} onChange={e => setVideoTitle(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">YouTube URL</label>
                      <input type="url" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="https://youtube.com/watch?v=..." />
                    </div>
                    <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                      Save Video
                    </button>
                  </form>
                </div>
                
                <div className="lg:col-span-2">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Existing Videos</h2>
                  <div className="space-y-4">
                    {videos.map(video => (
                      <div key={video.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center text-red-500">
                            <Youtube size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{video.title}</h3>
                            <a href={video.videoUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-500 hover:underline line-clamp-1">{video.videoUrl}</a>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteVideo(video.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                    {videos.length === 0 && (
                      <p className="text-gray-500 dark:text-gray-400 text-center py-8">No videos added yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'blog' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-1">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <Plus size={20} /> Add New Post
                  </h2>
                  <form onSubmit={handleAddBlogPost} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Post Title</label>
                      <input type="text" value={blogTitle} onChange={e => setBlogTitle(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Excerpt (Short Summary)</label>
                      <textarea value={blogExcerpt} onChange={e => setBlogExcerpt(e.target.value)} required rows={2} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
                      <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden">
                        <ReactQuill 
                          ref={quillRef}
                          theme="snow" 
                          value={blogContent} 
                          onChange={setBlogContent} 
                          modules={modules}
                          className="h-64 mb-12"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image URL</label>
                      <input type="url" value={blogImage} onChange={e => setBlogImage(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none" placeholder="https://..." />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                      <select value={blogCategory} onChange={e => setBlogCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none">
                        <option value="Teaching Tips">Teaching Tips</option>
                        <option value="Technology">Technology</option>
                        <option value="Classroom Management">Classroom Management</option>
                        <option value="Productivity">Productivity</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                      Save Blog Post
                    </button>
                  </form>
                </div>
                
                <div className="lg:col-span-2">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Existing Posts</h2>
                  <div className="space-y-4">
                    {blogPosts.map(post => (
                      <div key={post.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                        <div className="flex items-center gap-4">
                          <img src={post.imageUrl} alt={post.title} className="w-16 h-12 object-cover rounded-lg" />
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">{post.title}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{post.date} • {post.category}</p>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteBlogPost(post.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                    {blogPosts.length === 0 && (
                      <p className="text-gray-500 dark:text-gray-400 text-center py-8">No blog posts added yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'suggested' && (
              <div className="max-w-4xl mx-auto">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <Lightbulb size={20} className="text-yellow-500" /> User Suggestions
                </h2>
                <div className="space-y-4">
                  {suggestedApps.map(app => (
                    <div key={app.id} className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                            {app.category === 'Windows' ? <Monitor size={18} className="text-blue-500" /> : <Smartphone size={18} className="text-green-500" />}
                            {app.title}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Suggested on {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <button onClick={() => handleDeleteSuggestedApp(app.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 size={20} />
                        </button>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        {app.description}
                      </p>
                    </div>
                  ))}
                  {suggestedApps.length === 0 && (
                    <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                      <Lightbulb size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                      <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">No suggestions yet</h3>
                      <p className="text-gray-500 dark:text-gray-400">When users suggest apps, they will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {activeTab === 'menus' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                  <form onSubmit={handleAddMenu} className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 space-y-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Plus size={20} className="text-blue-600 dark:text-blue-400" />
                      Add Menu Item
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Label</label>
                      <input type="text" value={menuLabel} onChange={e => setMenuLabel(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. Support" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Path / URL</label>
                      <input type="text" value={menuPath} onChange={e => setMenuPath(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="/support or https://..." />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Order</label>
                      <input type="number" value={menuOrder} onChange={e => setMenuOrder(Number(e.target.value))} required className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Parent Menu (Optional)</label>
                      <select value={menuParentId} onChange={e => setMenuParentId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none">
                        <option value="">None (Top Level)</option>
                        {menus.filter(m => !m.parentId).map(m => (
                          <option key={m.id} value={m.id}>{m.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="isExternal" checked={menuIsExternal} onChange={e => setMenuIsExternal(e.target.checked)} className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      <label htmlFor="isExternal" className="text-sm font-medium text-gray-700 dark:text-gray-300">External Link</label>
                    </div>
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                      Save Menu Item
                    </button>
                  </form>
                </div>
                <div className="lg:col-span-2">
                  <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">Current Menu Items</h3>
                    </div>
                    <div className="divide-y divide-gray-200 dark:divide-gray-800">
                      {menus.length === 0 ? (
                        <div className="p-6 text-center text-gray-500 dark:text-gray-400">No dynamic menu items found.</div>
                      ) : (
                        menus.map(menu => (
                          <div key={menu.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            <div>
                              <h4 className="font-bold text-gray-900 dark:text-white">{menu.label}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {menu.path} {menu.isExternal && '(External)'} - Order: {menu.order}
                                {menu.parentId && ` - Parent: ${menus.find(m => m.id === menu.parentId)?.label || 'Unknown'}`}
                              </p>
                            </div>
                            <button onClick={() => handleDeleteMenu(menu.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                              <Trash2 size={20} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <Database size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Backup & Restore</h3>
                      <p className="text-gray-500 dark:text-gray-400">Manage your entire website data</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                        <Download size={18} className="text-blue-500" />
                        Export Data
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                        Download a complete backup of all apps, videos, blogs, and menus as a JSON file.
                      </p>
                      <button 
                        onClick={handleBackup}
                        disabled={backupLoading}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        {backupLoading ? 'Exporting...' : 'Download Backup'}
                      </button>
                    </div>

                    <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <h4 className="font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                        <Upload size={18} className="text-green-500" />
                        Restore Data
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                        Upload a previously downloaded JSON backup file to restore the website data.
                      </p>
                      <div className="relative">
                        <input 
                          type="file" 
                          accept=".json" 
                          onChange={handleRestore}
                          disabled={restoreLoading}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                        <div className={`w-full flex items-center justify-center gap-2 ${restoreLoading ? 'bg-green-400' : 'bg-green-600 hover:bg-green-700'} text-white font-medium py-2 px-4 rounded-lg transition-colors`}>
                          {restoreLoading ? 'Restoring...' : 'Upload Backup File'}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900/30">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      <strong>Warning:</strong> Restoring from a backup will overwrite existing records with the same IDs. It is recommended to take a fresh backup before restoring an older one.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
