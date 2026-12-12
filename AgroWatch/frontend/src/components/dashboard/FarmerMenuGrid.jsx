import { Link } from 'react-router-dom';
import {
  UserCircle,
  Sprout,
  Tractor,
  FlaskConical,
  Wheat,
  Ticket,
  ShoppingBag,
  CloudSun,
  Bell,
  FileCheck,
  Wallet
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function FarmerMenuGrid() {
  const { t } = useLanguage();

  const tiles = [
    { key: 'tile.profile', sub: 'tile.profile.sub', to: '/profile', icon: UserCircle, color: 'bg-emerald-50 text-emerald-700' },
    { key: 'tile.crops', sub: 'tile.crops.sub', to: '/crop-management', icon: Sprout, color: 'bg-green-50 text-green-700' },
    { key: 'tile.farm', sub: 'tile.farm.sub', to: '/farms', icon: Tractor, color: 'bg-teal-50 text-teal-700' },
    { key: 'tile.fertilizer', sub: 'tile.fertilizer.sub', to: '/fertilizers', icon: FlaskConical, color: 'bg-lime-50 text-lime-700' },
    { key: 'tile.wheat', sub: 'tile.wheat.sub', to: '/wheat-selling', icon: Wheat, color: 'bg-amber-50 text-amber-700' },
    { key: 'tile.token', sub: 'tile.token.sub', to: '/gov-portal', icon: Ticket, color: 'bg-blue-50 text-blue-700' },
    { key: 'tile.seeds', sub: 'tile.seeds.sub', to: '/marketplace', icon: ShoppingBag, color: 'bg-emerald-50 text-emerald-700' },
    { key: 'tile.weather', sub: 'tile.weather.sub', to: '/weather', icon: CloudSun, color: 'bg-sky-50 text-sky-700' },
    { key: 'tile.notifications', sub: 'tile.notifications.sub', to: '/notifications', icon: Bell, color: 'bg-rose-50 text-rose-700' },
    { key: 'tile.applications', sub: 'tile.applications.sub', to: '/gov-portal?tab=registrations', icon: FileCheck, color: 'bg-indigo-50 text-indigo-700' },
    { key: 'tile.payments', sub: 'tile.payments.sub', to: '/payments', icon: Wallet, color: 'bg-purple-50 text-purple-700' }
  ];

  return (
    <section className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{t('dash.menu.title')}</h2>
          <p className="text-xs text-slate-500 dark:text-gray-400">{t('dash.menu.subtitle')}</p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
          Demo Mode · किसान सहायता पोर्टल
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {tiles.map(tile => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.key}
              to={tile.to}
              className="group p-4 rounded-2xl bg-slate-50/70 dark:bg-farm-dark/50 border border-slate-200/80 dark:border-farm-border hover:bg-white dark:hover:bg-farm-card hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-start gap-2.5"
            >
              <div className={`p-2.5 rounded-xl ${tile.color} dark:bg-farm-neon/10 dark:text-farm-neon group-hover:scale-105 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{t(tile.key)}</p>
                <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-0.5">{t(tile.sub)}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
