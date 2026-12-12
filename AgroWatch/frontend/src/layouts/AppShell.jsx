import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Home,
  LayoutDashboard,
  Map,
  Sprout,
  CloudSun,
  ShoppingBag,
  Users,
  Landmark,
  MessageCircle,
  Bell,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Globe,
  TrendingUp,
  Bug,
  Droplets,
  Bot,
  PackageCheck,
  LogOut,
  UserCircle,
  FlaskConical,
  Wheat,
  Wallet
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import NotificationBell from '../components/notifications/NotificationBell';

export default function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const railLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Farms & Zones', path: '/farms', icon: Map },
    { name: 'Crop Management', path: '/crop-management', icon: Sprout },
    { name: 'Farmer Network', path: '/feed', icon: Users },
    { name: 'Seed Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: 'Gov Services', path: '/gov-portal', icon: Landmark },
    { name: 'Weather', path: '/weather', icon: CloudSun },
    { name: 'Mandi Rates', path: '/mandi', icon: TrendingUp },
    { name: 'Messages', path: '/chat', icon: MessageCircle },
  ];

  const headerNavLinks = [
    { name: 'Overview', path: '/dashboard' },
    { name: 'Farmer Network', path: '/feed' },
    { name: 'Seed Marketplace', path: '/marketplace' },
    { name: 'Crop Management', path: '/crop-management' },
    { name: 'Weather', path: '/weather' },
    { name: 'Gov Services', path: '/gov-portal' },
  ];

  const drawerExtraLinks = [
    { name: 'My Farms', path: '/farms', icon: Map },
    { name: 'Fertilizer Booking', path: '/fertilizers', icon: FlaskConical },
    { name: 'Wheat Selling', path: '/wheat-selling', icon: Wheat },
    { name: 'My Payments', path: '/payments', icon: Wallet },
    { name: 'Soil Analytics', path: '/soil', icon: Leaf },
    { name: 'Irrigation', path: '/irrigation', icon: Droplets },
    { name: 'Crop Diseases', path: '/crop-diseases', icon: Bug },
    { name: 'Market History', path: '/market-history', icon: TrendingUp },
    { name: 'Farmers Directory', path: '/community', icon: Users },
    { name: 'Farmer Groups', path: '/groups', icon: Users },
    { name: 'My Seed Orders', path: '/orders', icon: PackageCheck },
    { name: 'Messages', path: '/chat', icon: MessageCircle },
    { name: 'AI AgroBot', path: '/chatbot', icon: Bot },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    ...(isAdmin ? [{ name: 'Admin Panel', path: '/admin', icon: Settings }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/profile');
  };

  return (
    <div className="min-h-screen flex bg-[#f4f7f5] dark:bg-farm-dark text-slate-800 dark:text-gray-200 transition-colors duration-200">
      {/* Slim Left Icon Rail (Desktop - AgriVision precision layout) */}
      <aside className="hidden lg:flex flex-col items-center justify-between w-16 py-4 bg-white dark:bg-farm-card border-r border-slate-200/80 dark:border-farm-border fixed top-0 bottom-0 left-0 z-40">
        <div className="flex flex-col items-center gap-2 w-full px-2">
          <Link
            to="/"
            className="w-10 h-10 rounded-xl bg-emerald-600 dark:bg-farm-neon text-white dark:text-farm-dark flex items-center justify-center shadow-sm mb-3"
            title="AgroWatch Home"
          >
            <Leaf className="w-5 h-5" />
          </Link>

          {railLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={item.name}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? 'bg-emerald-50 dark:bg-farm-neon/15 text-emerald-700 dark:text-farm-neon border border-emerald-200 dark:border-farm-neon/30 shadow-sm'
                    : 'text-slate-400 dark:text-gray-500 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-emerald-700 dark:hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-2 w-full px-2">
          {isAdmin && (
            <Link
              to="/admin"
              title="Admin Console"
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isActive('/admin')
                  ? 'bg-emerald-50 dark:bg-farm-neon/15 text-emerald-700 dark:text-farm-neon'
                  : 'text-slate-400 dark:text-gray-500 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Settings className="w-5 h-5" />
            </Link>
          )}
          <button
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-farm-neon transition-all"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-16 flex flex-col min-w-0">
        {/* Top Navigation Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-farm-dark/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-farm-border px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2">
              <div className="lg:hidden p-1.5 rounded-lg bg-emerald-600 text-white">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                Agro<span className="text-emerald-600 dark:text-farm-neon">Watch</span>
              </span>
            </Link>
          </div>

          {/* Centered Pill Header Navigation */}
          <nav className="hidden xl:flex items-center bg-slate-100/90 dark:bg-farm-card p-1 rounded-full border border-slate-200/70 dark:border-farm-border">
            {headerNavLinks.map((pill) => {
              const active = isActive(pill.path);
              return (
                <Link
                  key={pill.path}
                  to={pill.path}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white dark:bg-farm-neon text-emerald-700 dark:text-farm-dark shadow-sm'
                      : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {pill.name}
                </Link>
              );
            })}
          </nav>

          {/* Compact Pill Navigation for md-lg screens */}
          <nav className="hidden md:flex xl:hidden items-center bg-slate-100/90 dark:bg-farm-card p-1 rounded-full border border-slate-200/70 dark:border-farm-border overflow-x-auto max-w-md">
            {headerNavLinks.slice(0, 4).map((pill) => {
              const active = isActive(pill.path);
              return (
                <Link
                  key={pill.path}
                  to={pill.path}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white dark:bg-farm-neon text-emerald-700 dark:text-farm-dark shadow-sm'
                      : 'text-slate-600 dark:text-gray-400 hover:text-slate-900'
                  }`}
                >
                  {pill.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities: Language, Theme, Notifications, Profile, Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center px-2.5 py-1.5 rounded-full bg-slate-50 dark:bg-farm-card border border-slate-200 dark:border-farm-border">
              <Globe className="w-3.5 h-3.5 text-slate-400 mr-1" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-gray-200 outline-none cursor-pointer"
                aria-label="Language"
              >
                <option value="en" className="dark:bg-farm-card">EN</option>
                <option value="hi" className="dark:bg-farm-card">हिंदी</option>
                <option value="pa" className="dark:bg-farm-card">ਪੰਜਾਬੀ</option>
                <option value="mr" className="dark:bg-farm-card">मराठी</option>
              </select>
            </div>

            <button
              onClick={toggleTheme}
              className="lg:hidden p-2 rounded-full bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <NotificationBell />

            <Link
              to="/profile"
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border hover:border-emerald-400 transition-colors"
              title="Farmer Profile"
            >
              <img
                src={
                  user?.image_url ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Farmer')}&background=16a34a&color=fff&size=64`
                }
                alt={user?.name || 'Profile'}
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-gray-200 max-w-[96px] truncate">
                {user ? user.name : 'Sign In'}
              </span>
            </Link>

            {user && (
              <button
                onClick={handleLogout}
                title="Logout"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 dark:bg-farm-card dark:text-gray-300 dark:hover:text-red-400 border border-slate-200 dark:border-farm-border text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Logout</span>
              </button>
            )}
          </div>
        </header>

        {/* Responsive Drawer for Mobile */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 top-16 z-40 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
            <div
              className="w-72 h-full bg-white dark:bg-farm-card border-r border-slate-200 dark:border-farm-border p-4 overflow-y-auto space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">Primary Navigation</p>
                <div className="space-y-1">
                  {railLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                          isActive(item.path)
                            ? 'bg-emerald-50 dark:bg-farm-neon/15 text-emerald-700 dark:text-farm-neon font-semibold'
                            : 'text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">Farm & Community Tools</p>
                <div className="space-y-1">
                  {drawerExtraLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${
                          isActive(item.path)
                            ? 'bg-emerald-50 dark:bg-farm-neon/15 text-emerald-700 dark:text-farm-neon font-semibold'
                            : 'text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-farm-border space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-50"
                >
                  <UserCircle className="w-4 h-4 text-emerald-600" />
                  <span>{user ? 'My Profile' : 'Sign In / Register'}</span>
                </Link>
                {user && (
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quick Sub-navigation Strip on Desktop */}
        <div className="hidden lg:flex items-center gap-2 px-6 py-2 bg-white/75 dark:bg-farm-card/40 border-b border-slate-200/60 dark:border-farm-border overflow-x-auto text-xs">
          {drawerExtraLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap transition-colors ${
                  isActive(item.path)
                    ? 'bg-emerald-600 dark:bg-farm-neon text-white dark:text-farm-dark font-semibold'
                    : 'text-slate-600 dark:text-gray-400 hover:bg-white dark:hover:bg-farm-card hover:text-emerald-700 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>

        <main className="flex-grow min-w-0">{children}</main>
      </div>
    </div>
  );
}
