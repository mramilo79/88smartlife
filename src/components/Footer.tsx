import { Link } from 'react-router-dom';
import { Monitor, Smartphone, Youtube, Info, Mail, Shield, FileText, Settings, BookOpen } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                88
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">
                Smart Life
              </span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Providing teacher's computer tools to help them make their jobs easy with Windows Applications and Android APKs.
            </p>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Owner: Marlon Ramilo<br />
              Pasig City, Philippines
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Downloads
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/windows-apps" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <Monitor size={16} /> Windows Apps
                </Link>
              </li>
              <li>
                <Link to="/android-apps" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <Smartphone size={16} /> Android Apps
                </Link>
              </li>
              <li>
                <Link to="/tutorials" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <Youtube size={16} /> Video Tutorials
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <BookOpen size={16} /> Teacher's Blog
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <Info size={16} /> About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <Mail size={16} /> Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Legal
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/privacy" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <Shield size={16} /> Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center gap-2">
                  <FileText size={16} /> Terms of Service
                </Link>
              </li>
              <li className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-800">
                <Link to="/admin" className="text-sm text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 flex items-center gap-2">
                  <Settings size={16} /> Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              &copy; {currentYear} 88 Smart Life. All rights reserved.
            </p>
            <div className="text-xs text-gray-400 dark:text-gray-500 text-center md:text-right max-w-2xl italic">
              Disclaimer: All apps are verified safe. Use and distribute at your own risk. No warranties attached.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
