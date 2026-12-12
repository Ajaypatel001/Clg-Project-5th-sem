import { Link } from 'react-router-dom';
import { Sprout, PlusCircle, Search, FileCheck, Ticket, CloudSun, UserCog, ArrowUpRight } from 'lucide-react';

const ACTIONS = [
  { title: 'Add New Crop', desc: 'Log sowing & track stage', to: '/crop-management', icon: Sprout, accent: 'bg-emerald-50 text-emerald-700' },
  { title: 'Sell Seeds', desc: 'List harvest seed stock', to: '/marketplace', icon: PlusCircle, accent: 'bg-green-50 text-green-700' },
  { title: 'Find Seeds', desc: 'Browse certified varieties', to: '/marketplace', icon: Search, accent: 'bg-teal-50 text-teal-700' },
  { title: 'Register Wheat', desc: 'Submit MSP / crop form', to: '/gov-portal', icon: FileCheck, accent: 'bg-amber-50 text-amber-700' },
  { title: 'Book Procurement Token', desc: 'Reserve mandi queue slot', to: '/gov-portal', icon: Ticket, accent: 'bg-blue-50 text-blue-700' },
  { title: 'Check Weather', desc: '7-day forecast & spray tips', to: '/weather', icon: CloudSun, accent: 'bg-sky-50 text-sky-700' },
  { title: 'Update Farmer Profile', desc: 'Edit farm & crop details', to: '/profile', icon: UserCog, accent: 'bg-slate-100 text-slate-700' }
];

export default function QuickActionsGrid() {
  return (
    <section className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Quick Actions</h2>
          <p className="text-xs text-slate-500 dark:text-gray-400">Jump directly to common farming workflows</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.to}
              className="group p-3.5 rounded-2xl bg-slate-50/70 dark:bg-farm-dark/60 border border-slate-200/70 dark:border-farm-border hover:bg-white dark:hover:bg-farm-card hover:border-emerald-400 hover:shadow-sm transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className={`p-2 rounded-xl ${action.accent} dark:bg-farm-neon/10 dark:text-farm-neon`}>
                  <Icon className="w-4 h-4" />
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-600 transition-colors" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-farm-neon leading-snug">
                  {action.title}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-0.5 line-clamp-1">{action.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
