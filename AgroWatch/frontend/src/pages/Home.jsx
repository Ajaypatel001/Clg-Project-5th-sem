import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, TrendingUp, Users, Landmark, ShoppingBag, CloudSun, Sprout } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import TestimonialsSection from '../components/TestimonialsSection';
import WeatherWidget from '../components/WeatherWidget';
import InfoCards from '../components/InfoCards';
import QuickActionsGrid from '../components/dashboard/QuickActionsGrid';
import NetworkMarketplacePreview from '../components/dashboard/NetworkMarketplacePreview';

const heroImages = [
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1592982537447-6f23f1b46571?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1920&q=80'
];

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [previewData, setPreviewData] = useState({ posts: [], farmers: [], listings: [] });
  const [loadingPreview, setLoadingPreview] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/api/posts').catch(() => []),
      apiFetch('/api/farmers').catch(() => []),
      apiFetch('/api/marketplace/listings').catch(() => [])
    ])
      .then(([posts, farmers, listings]) => {
        if (!active) return;
        setPreviewData({
          posts: Array.isArray(posts) ? posts : [],
          farmers: Array.isArray(farmers) ? farmers : [],
          listings: Array.isArray(listings) ? listings : []
        });
      })
      .finally(() => {
        if (active) setLoadingPreview(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="bg-[#f4f7f5] dark:bg-farm-dark">
      {/* Personalized Signed-In Banner */}
      {user && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-emerald-200 dark:border-farm-border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">
                  Welcome back, {user.name}!
                </p>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  {user.location || 'India'} · {user.primary_crop || 'Smart Farming'} — View your real-time farm zones, tokens, and advisories.
                </p>
              </div>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Open Farmer Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Clean Precision Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="relative rounded-3xl overflow-hidden shadow-md border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-card grid grid-cols-1 lg:grid-cols-12">
          {/* Left Content */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center space-x-2 bg-emerald-50 dark:bg-farm-neon/10 border border-emerald-200 dark:border-farm-neon/30 rounded-full px-4 py-1.5 w-max">
              <Leaf className="w-4 h-4 text-emerald-600 dark:text-farm-neon" />
              <span className="text-xs font-bold tracking-wide text-emerald-700 dark:text-farm-neon">{t('home.badge')}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Agro<span className="text-emerald-600 dark:text-farm-neon">Watch</span>
              <span className="block text-2xl sm:text-3xl mt-2 font-semibold text-slate-600 dark:text-gray-300">
                {t('home.hero.title')}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-gray-300 max-w-2xl leading-relaxed">
              {t('home.hero.desc')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/dashboard"
                className="group inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white px-7 py-3.5 rounded-full text-sm font-bold transition-all shadow-sm"
              >
                {t('home.btn.start')}
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-farm-dark dark:hover:bg-white/10 text-slate-800 dark:text-white px-7 py-3.5 rounded-full text-sm font-bold transition-all"
              >
                {user ? 'My Profile' : t('home.btn.profile')}
              </Link>
            </div>

            {/* Platform Modules Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-farm-border text-xs">
              <Link to="/feed" className="flex items-center gap-2 text-slate-600 dark:text-gray-300 hover:text-emerald-700 font-semibold">
                <Users className="w-4 h-4 text-emerald-600" /> Farmer Network
              </Link>
              <Link to="/marketplace" className="flex items-center gap-2 text-slate-600 dark:text-gray-300 hover:text-emerald-700 font-semibold">
                <ShoppingBag className="w-4 h-4 text-emerald-600" /> Seed Market
              </Link>
              <Link to="/crop-management" className="flex items-center gap-2 text-slate-600 dark:text-gray-300 hover:text-emerald-700 font-semibold">
                <Sprout className="w-4 h-4 text-emerald-600" /> Soil & Zones
              </Link>
              <Link to="/gov-portal" className="flex items-center gap-2 text-slate-600 dark:text-gray-300 hover:text-emerald-700 font-semibold">
                <Landmark className="w-4 h-4 text-emerald-600" /> Gov Tokens
              </Link>
            </div>
          </div>

          {/* Right Farm Photo Showcase */}
          <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] bg-emerald-950">
            {heroImages.map((img, index) => (
              <img
                key={index}
                src={img}
                alt="Smart Agriculture Farm"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                  index === currentImageIndex ? 'opacity-95' : 'opacity-0'
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 bg-white/90 dark:bg-farm-card/90 backdrop-blur-md rounded-2xl p-4 border border-white/60 shadow-lg flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-emerald-700 dark:text-farm-neon uppercase tracking-wider">Precision Smart Farming</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">Zone Monitoring, Weather & Marketplace</p>
              </div>
              <CloudSun className="w-8 h-8 text-emerald-600 shrink-0" />
            </div>
          </div>
        </div>
      </section>

      {/* Core Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: TrendingUp, title: 'Data-Driven Yields', desc: 'Maximize farm output with soil NPK logs, zone health scores, and live APMC mandi prices.', to: '/dashboard' },
            { icon: Leaf, title: 'Smart Irrigation & Zones', desc: 'Track moisture by zone and schedule irrigation directly from weather & soil insights.', to: '/crop-management' },
            { icon: ShieldCheck, title: 'Gov Schemes & Crop Protection', desc: 'Register crops for MSP/insurance, book mandi queue tokens, and diagnose plant diseases.', to: '/gov-portal' }
          ].map((feature, idx) => (
            <Link
              key={idx}
              to={feature.to}
              className="bg-white dark:bg-farm-card rounded-2xl p-6 shadow-sm border border-slate-200/80 dark:border-farm-border hover:border-emerald-400 hover:shadow-md transition-all group"
            >
              <div className="bg-emerald-50 dark:bg-farm-neon/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border border-emerald-100 dark:border-farm-neon/20">
                <feature.icon className="w-6 h-6 text-emerald-700 dark:text-farm-neon" />
              </div>
              <h3 className="font-bold text-lg mb-1.5 text-slate-900 dark:text-white group-hover:text-emerald-700">{feature.title}</h3>
              <p className="text-slate-500 dark:text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <QuickActionsGrid />
      </div>

      {/* Live Weather Widget */}
      <WeatherWidget />

      {/* Live Info Cards: Mandi, Guidance, Seeds */}
      <InfoCards />

      {/* Live Farmer Network & Seed Marketplace Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <NetworkMarketplacePreview
          posts={previewData.posts}
          farmers={previewData.farmers}
          listings={previewData.listings}
          currentUserId={user?.id}
          loading={loadingPreview}
        />
      </div>

      {/* Smart Farming Showcase Image */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <img
          src="/SmartFarming.jpg"
          alt="Smart Farming"
          className="rounded-3xl shadow-md border border-slate-200 dark:border-farm-border w-full h-auto object-cover"
        />
      </div>

      {/* Impact Section */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-farm-card rounded-3xl border border-slate-200 dark:border-farm-border p-8 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80"
              alt="Happy Farmer"
              className="rounded-2xl shadow-md"
            />
            <div className="absolute -bottom-4 -right-4 bg-emerald-600 p-5 rounded-2xl shadow-lg max-w-[210px]">
              <p className="text-white font-bold text-sm leading-tight">"Real-time weather & seed access transformed our harvest."</p>
              <p className="text-emerald-100 text-xs mt-1.5">- AgroWatch Farmers</p>
            </div>
          </div>
          <div className="space-y-5">
            <h2 className="text-3xl font-bold leading-tight text-slate-900 dark:text-white">Built for Modern Indian Agriculture</h2>
            <p className="text-base text-slate-600 dark:text-gray-400 leading-relaxed">
              AgroWatch connects precision farm analytics, peer farmer networking, a trusted seed marketplace, and government procurement token services in one unified platform.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-gray-300">
              {[
                'Real-Time Weather & Spraying Advisories',
                'Direct Farmer-to-Farmer Seed Trading',
                'Transparent MSP Registration & Mandi Tokens'
              ].map((item, i) => (
                <li key={i} className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-emerald-600 dark:bg-farm-neon rounded-full"></div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Farmer Testimonials */}
      <TestimonialsSection />
    </div>
  );
}
