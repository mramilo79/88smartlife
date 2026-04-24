import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeProvider';
import { useAuth } from './AuthContext';
import { Moon, Sun, Menu, X, Monitor, Smartphone, Youtube, Info, Mail, Shield, FileText, Settings, LogIn, Search, Lightbulb, LogOut, BookOpen, Link as LinkIcon } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { getMenus, MenuItem } from '../lib/store';

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { isLoggedIn, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dynamicMenus, setDynamicMenus] = useState<MenuItem[]>([]);

  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const menus = await getMenus();
        setDynamicMenus(menus);
      } catch (error) {
        console.error('Error fetching menus:', error);
      }
    };
    fetchMenus();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Windows Apps', path: '/windows-apps', icon: Monitor },
    { name: 'Android Apps', path: '/android-apps', icon: Smartphone },
    { name: 'Tutorials', path: '/tutorials', icon: Youtube },
    { name: 'Blog', path: '/blog', icon: BookOpen },
    { name: 'Suggest App', path: '/suggest', icon: Lightbulb },
  ];

  const toolsItems = [
    { name: 'Calendar Maker', path: '/calendar-maker', icon: FileText },
  ];

  const renderDesktopNavItems = () => {
    const items = [...navItems];
    
    const topLevelMenus = dynamicMenus.filter(m => !m.parentId);
    const getSubMenus = (parentId: string) => dynamicMenus.filter(m => m.parentId === parentId);

    return (
      <>
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              'px-3 py-2 rounded-md text-sm font-medium transition-colors',
              location.pathname === item.path
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            {item.name}
          </Link>
        ))}

        {/* Tools Dropdown */}
        <div className="relative group">
          <button
            className={cn(
              'px-3 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1',
              location.pathname.startsWith('/calendar-maker')
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            Tools
            <span className="ml-1 text-xs">▼</span>
          </button>
          <div className="absolute left-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-gray-900 ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="py-1" role="menu" aria-orientation="vertical">
              {toolsItems.map((tool) => (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  {tool.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {topLevelMenus.map((menu) => {
          const subMenus = getSubMenus(menu.id);
          const hasSubMenus = subMenus.length > 0;

          return (
            <div key={menu.id} className="relative group">
              {menu.isExternal ? (
                <a
                  href={menu.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors inline-flex items-center gap-1"
                >
                  {menu.label}
                  {hasSubMenus && <span className="ml-1 text-xs">▼</span>}
                </a>
              ) : (
                <Link
                  to={menu.path}
                  className={cn(
                    'px-3 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1',
                    location.pathname === menu.path
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                  )}
                >
                  {menu.label}
                  {hasSubMenus && <span className="ml-1 text-xs">▼</span>}
                </Link>
              )}

              {hasSubMenus && (
                <div className="absolute left-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-gray-900 ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-1" role="menu" aria-orientation="vertical">
                    {subMenus.map(subMenu => (
                      subMenu.isExternal ? (
                        <a
                          key={subMenu.id}
                          href={subMenu.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          {subMenu.label}
                        </a>
                      ) : (
                        <Link
                          key={subMenu.id}
                          to={subMenu.path}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          {subMenu.label}
                        </Link>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </>
    );
  };

  const renderMobileNavItems = () => {
    const topLevelMenus = dynamicMenus.filter(m => !m.parentId);
    const getSubMenus = (parentId: string) => dynamicMenus.filter(m => m.parentId === parentId);

    return (
      <>
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setIsOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium',
              location.pathname === item.path
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            )}
          >
            {item.icon && <item.icon size={18} />}
            {item.name}
          </Link>
        ))}

        {/* Tools Section Mobile */}
        <div className="pt-2 pb-1">
          <div className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
            Tools
          </div>
          {toolsItems.map((tool) => (
            <Link
              key={tool.path}
              to={tool.path}
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium',
                location.pathname === tool.path
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
              )}
            >
              {tool.icon && <tool.icon size={18} />}
              {tool.name}
            </Link>
          ))}
        </div>

        {topLevelMenus.map((menu) => {
          const subMenus = getSubMenus(menu.id);
          
          return (
            <div key={menu.id}>
              {menu.isExternal ? (
                <a
                  href={menu.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  <LinkIcon size={18} />
                  {menu.label}
                </a>
              ) : (
                <Link
                  to={menu.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium',
                    location.pathname === menu.path
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                  )}
                >
                  <LinkIcon size={18} />
                  {menu.label}
                </Link>
              )}
              
              {subMenus.length > 0 && (
                <div className="pl-6 mt-1 space-y-1 border-l-2 border-gray-100 dark:border-gray-800 ml-4">
                  {subMenus.map(subMenu => (
                    subMenu.isExternal ? (
                      <a
                        key={subMenu.id}
                        href={subMenu.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setIsOpen(false)}
                        className="block px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                      >
                        {subMenu.label}
                      </a>
                    ) : (
                      <Link
                        key={subMenu.id}
                        to={subMenu.path}
                        onClick={() => setIsOpen(false)}
                        className="block px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                      >
                        {subMenu.label}
                      </Link>
                    )
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </>
    );
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                88
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">
                Smart Life
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex lg:items-center lg:space-x-4">
            {renderDesktopNavItems()}
            
            <form onSubmit={handleSearch} className="relative ml-2">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 xl:w-64 pl-9 pr-4 py-2 rounded-full border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white transition-all"
              />
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </form>

            <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-200 dark:border-gray-800">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 transition-colors"
                  title="Admin Dashboard"
                >
                  <Settings size={20} />
                  <span className="hidden xl:inline text-sm font-bold">Admin</span>
                </Link>
              )}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                  title="Login"
                >
                  <LogIn size={20} />
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="lg:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search apps and tutorials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </form>
          </div>
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {renderMobileNavItems()}
            {isLoggedIn ? (
              <button
                onClick={() => {
                  handleLogout();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <LogOut size={18} />
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <LogIn size={18} />
                Login / Register
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30"
              >
                <Settings size={18} />
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
