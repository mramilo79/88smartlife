import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, User, ArrowLeft, BookOpen, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';
import { getBlogPostById, BlogPost } from '../lib/store';

export function BlogPostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | undefined>(undefined);

  useEffect(() => {
    const fetchPost = async () => {
      if (id) {
        try {
          const foundPost = await getBlogPostById(id);
          if (foundPost) {
            setPost(foundPost);
          } else {
            navigate('/blog');
          }
        } catch (error) {
          console.error('Error fetching blog post:', error);
          navigate('/blog');
        }
      }
    };
    fetchPost();
  }, [id, navigate]);

  if (!post) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link 
          to="/blog" 
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 mb-8 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Blog
        </Link>

        <article className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="h-64 md:h-96 w-full overflow-hidden">
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="p-8 md:p-12">
            <div className="flex items-center gap-2 mb-6">
              <span className="px-3 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs font-bold rounded-md uppercase tracking-wider">
                {post.category}
              </span>
              <span className="text-gray-300 dark:text-gray-700">•</span>
              <span className="text-sm text-gray-500 dark:text-gray-500 flex items-center gap-1">
                <Calendar size={14} /> {post.date}
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-8 tracking-tight leading-tight">
              {post.title}
            </h1>

            <div className="flex items-center gap-4 mb-10 pb-10 border-b border-gray-100 dark:border-gray-800">
              <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <User size={24} />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{post.author}</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">Founder of 88 Smart Life</p>
              </div>
            </div>

            <div 
              className="prose prose-lg dark:prose-invert max-w-none text-gray-700 dark:text-gray-300"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            <div className="mt-16 pt-10 border-t border-gray-100 dark:border-gray-800">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Share this post:</span>
                  <div className="flex gap-2">
                    <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-600 dark:text-gray-400 hover:bg-blue-500 hover:text-white transition-all">
                      <Facebook size={18} />
                    </button>
                    <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-600 dark:text-gray-400 hover:bg-sky-400 hover:text-white transition-all">
                      <Twitter size={18} />
                    </button>
                    <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-600 dark:text-gray-400 hover:bg-blue-700 hover:text-white transition-all">
                      <Linkedin size={18} />
                    </button>
                    <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-600 dark:text-gray-400 hover:bg-purple-500 hover:text-white transition-all">
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
                
                <Link 
                  to="/blog" 
                  className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-2xl transition-all shadow-lg shadow-purple-500/20"
                >
                  <BookOpen size={20} />
                  Read More Articles
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
