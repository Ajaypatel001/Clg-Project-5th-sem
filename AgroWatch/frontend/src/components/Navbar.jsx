import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Leaf, LayoutDashboard, UserCircle, Settings, Users, Globe, ChevronDown, Menu, X, Tractor, Bell, TrendingUp, Bug } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close everything on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDropdownOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const mainLinks = [
    { name: 'Home', path: '/', icon: Leaf },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Farms', path: '/farms', icon: Tractor },
    { name: 'Alerts', path: '/alerts', icon: Bell },
    { name: 'Admin', path: '/admin', icon: Settings },
  ];

  const dropdownLinks = [
    { name: 'Community', path: '/community', icon: Users },
    { name: 'Groups', path: '/groups', icon: Users },
    { name: 'Profile', path: '/profile', icon: UserCircle },
    { name: 'Market History', path: '/market-history', icon: TrendingUp },
    { name: 'Crop Diseases', path: '/crop-diseases', icon: Bug },
  ];

  const allLinks = [...mainLinks, ...dropdownLinks];
  const isDropdownActive = dropdownLinks.some(l => location.pathname === l.path);

  return (
    <nav className="fixed top-0 w-full bg-farm-dark/80 backdrop-blur-xl border-b border-farm-border shadow-lg z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-farm-neon/10 rounded-lg group-hover:bg-farm-neon/20 transition-all shadow-[0_0_10px_rgba(44,253,154,0.1)]">
              <Leaf className="w-6 h-6 text-farm-neon glow-text" />
            </div>
            <span className="font-bold text-xl text-white tracking-tight">Agro<span className="text-farm-neon">Watch</span></span>
          </Link>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-gray-400 hover:bg-white/5"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          {/* Desktop nav */}
          <div className="hidden md:flex items-center space-x-1">
            {mainLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-farm-neon/10 text-farm-neon shadow-[0_0_15px_rgba(44,253,154,0.1)]'
                      : 'text-gray-400 hover:bg-farm-neon/5 hover:text-farm-neon'
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-farm-neon glow-text' : 'text-gray-500'}`} />
                  {t('nav.' + link.name.toLowerCase())}
                </Link>
              );
            })}

            {/* Dropdown: Community / Groups / Profile */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isDropdownActive
                    ? 'bg-farm-neon/10 text-farm-neon shadow-[0_0_15px_rgba(44,253,154,0.1)]'
                    : 'text-gray-400 hover:bg-farm-neon/5 hover:text-farm-neon'
                }`}
              >
                <Users className={`w-4 h-4 mr-2 ${isDropdownActive ? 'text-farm-neon glow-text' : 'text-gray-500'}`} />
                My Space
                <ChevronDown className={`w-3.5 h-3.5 ml-1.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-farm-card/95 backdrop-blur-xl rounded-xl border border-farm-border shadow-2xl py-1.5 z-50 overflow-hidden">
                  {dropdownLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`flex items-center px-4 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-farm-neon/10 text-farm-neon'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <Icon className={`w-4 h-4 mr-2.5 ${isActive ? 'text-farm-neon glow-text' : 'text-gray-500'}`} />
                        {t('nav.' + link.name.toLowerCase())}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="flex items-center ml-4 pl-4 border-l border-farm-border group">
              <Globe className="w-4 h-4 text-gray-500 group-hover:text-farm-neon transition-colors mr-1.5" />
              <select 
                className="bg-transparent text-sm font-bold text-gray-300 outline-none cursor-pointer hover:text-farm-neon transition-colors py-1"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en" className="bg-farm-card">English</option>
                <option value="hi" className="bg-farm-card">हिंदी</option>
                <option value="pa" className="bg-farm-card">ਪੰਜਾਬੀ</option>
                <option value="mr" className="bg-farm-card">मराठी</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-farm-border bg-farm-card/95 backdrop-blur-xl shadow-2xl">
          <div className="px-4 py-3 space-y-1">
            {allLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-farm-neon/10 text-farm-neon'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 mr-3 ${isActive ? 'text-farm-neon glow-text' : 'text-gray-500'}`} />
                  {t('nav.' + link.name.toLowerCase())}
                </Link>
              );
            })}
            {/* Mobile Language Selector */}
            <div className="flex items-center px-4 py-3 border-t border-farm-border mt-2 pt-3">
              <Globe className="w-4 h-4 text-gray-500 mr-2" />
              <select 
                className="bg-transparent text-sm font-bold text-gray-300 outline-none cursor-pointer py-1 flex-1"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en" className="bg-farm-card">English</option>
                <option value="hi" className="bg-farm-card">हिंदी</option>
                <option value="pa" className="bg-farm-card">ਪੰਜਾਬੀ</option>
                <option value="mr" className="bg-farm-card">मराठी</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
