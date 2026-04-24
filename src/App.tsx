/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeProvider';
import { AuthProvider } from './components/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { WindowsApps } from './pages/WindowsApps';
import { AndroidApps } from './pages/AndroidApps';
import { Tutorials } from './pages/Tutorials';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Admin } from './pages/Admin';
import { Login } from './pages/Login';
import { Search } from './pages/Search';
import { SuggestApp } from './pages/SuggestApp';
import { Blog } from './pages/Blog';
import { BlogPostDetail } from './pages/BlogPostDetail';
import { DownloadPage } from './pages/DownloadPage';
import { LessonPlans } from './pages/LessonPlans';
import { UploadLessonPlan } from './pages/UploadLessonPlan';
import { CalendarMaker } from './pages/CalendarMaker';

import { AdminLogin } from './pages/AdminLogin';
import { useAuth } from './components/AuthContext';

function AdminRoute() {
  const { user, isAdmin, isAuthReady } = useAuth();
  
  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (user && isAdmin) {
    return <Admin />;
  }
  
  return <AdminLogin />;
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="88smartlife-theme">
      <AuthProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/windows-apps" element={<WindowsApps />} />
                <Route path="/android-apps" element={<AndroidApps />} />
                <Route path="/tutorials" element={<Tutorials />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/admin" element={<AdminRoute />} />
                <Route path="/login" element={<Login />} />
                <Route path="/search" element={<Search />} />
                <Route path="/suggest" element={<SuggestApp />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<BlogPostDetail />} />
                <Route path="/download/:id" element={<DownloadPage />} />
                <Route path="/lesson-plans" element={<LessonPlans />} />
                <Route path="/upload-lesson-plan" element={<UploadLessonPlan />} />
                <Route path="/calendar-maker" element={<CalendarMaker />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
