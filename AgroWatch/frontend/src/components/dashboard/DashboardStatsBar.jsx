import { MapPin, RefreshCw, Maximize, Sprout, ShoppingBag, PackageCheck, FileCheck, Ticket, Bell, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardStatsBar({
  user,
  farms = [],
  selectedFarmId,
  onSelectFarm,
  stats,
  loading,
  onRefresh
}) {
  const kpis = [
    { label: 'Total Land Area', value: `${stats.totalLandArea} ac`, icon: Maximize, tone: 'bg-emerald-50 text-emerald-700', link: '/farms' },
    { label: 'Active Crops', value: stats.activeCrops, icon: Sprout, tone: 'bg-green-50 text-green-700', link: '/crop-management' },
    { label: 'Available Seeds', value: stats.availableSeeds, icon: ShoppingBag, tone: 'bg-teal-50 text-teal-700', link: '/marketplace' },
    { label: 'My Listings', value: stats.myListings, icon: PackageCheck, tone: 'bg-lime-50 text-lime-700', link: '/marketplace' },
    { label: 'Pending Gov Apps', value: stats.pendingGovApps, icon: FileCheck, tone: 'bg-amber-50 text-amber-700', link: '/gov-portal' },
    { label: 'Booked Tokens', value: stats.bookedTokens, icon: Ticket, tone: 'bg-blue-50 text-blue-700', link: '/gov-portal' },
    { label: 'Notifications', value: stats.unreadNotifications, icon: Bell, tone: 'bg-rose-50 text-rose-700', link: '/notifications' }
  ];

  return (
    <div className="space-y-4">
      {/* Context & Welcome Bar (AgriVision-inspired) */}
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <img
            src={
              user?.image_url ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Farmer')}&background=16a34a&color=fff&size=96`
            }
            alt={user?.name || 'Farmer'}
            className="w-12 h-12 rounded-2xl object-cover border border-emerald-200"
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, {user?.name || 'Farmer'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 flex flex-wrap items-center gap-2 mt-0.5">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-farm-neon font-medium">
                <MapPin className="w-3.5 h-3.5" /> {user?.location || 'Location not set'}
              </span>
              <span>·</span>
              <span>Primary Crop: <strong className="text-slate-700 dark:text-gray-200">{user?.primary_crop || 'Not set'}</strong></span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {farms.length > 0 && (
            <select
              value={selectedFarmId}
              onChange={(e) => onSelectFarm(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-xs font-semibold text-slate-700 dark:text-gray-200 outline-none"
              aria-label="Select Farm"
            >
              {farms.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          )}
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-farm-dark text-slate-700 dark:text-gray-200 text-xs font-bold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/crop-management"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Activity</span>
          </Link>
        </div>
      </div>

      {/* 7 Real-Time Database KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.link}
              className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-3.5 shadow-sm hover:border-emerald-300 hover:shadow transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`p-2 rounded-xl ${kpi.tone} dark:bg-farm-neon/10 dark:text-farm-neon`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-none">
                  {loading ? '--' : kpi.value}
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-gray-400 mt-1 truncate">
                  {kpi.label}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
