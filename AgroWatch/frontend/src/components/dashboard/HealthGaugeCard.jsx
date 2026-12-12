import { Droplets, Thermometer, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HealthGaugeCard({ healthIndex, soilReading, weatherToday, loading }) {
  const safeHealth = Math.max(0, Math.min(100, Number(healthIndex || 0)));
  // Semi-circle SVG arc calculation (radius = 60, circumference = pi * 60 ≈ 188.5)
  const radius = 60;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength - (safeHealth / 100) * arcLength;

  return (
    <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-900 dark:text-white text-sm">Summary Health Index</h3>
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
          safeHealth >= 75 ? 'bg-emerald-50 text-emerald-700' : safeHealth >= 50 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
        }`}>
          {safeHealth >= 75 ? 'Good' : safeHealth >= 50 ? 'Attention' : 'Action Needed'}
        </span>
      </div>

      {/* Semi-Circular Gauge */}
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 160 95" className="w-44 h-28 overflow-visible">
          <defs>
            <linearGradient id="healthArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <path
            d="M 20 80 A 60 60 0 0 1 140 80"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 20 80 A 60 60 0 0 1 140 80"
            fill="none"
            stroke="url(#healthArcGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="-mt-9 text-center">
          <p className="text-3xl font-black text-slate-900 dark:text-white">{loading ? '--' : `${safeHealth}%`}</p>
          <p className="text-xs text-slate-400">Crop & Soil Health</p>
        </div>
      </div>

      {/* Soil & Environment Breakdown */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-farm-border text-xs">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-gray-400 flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5 text-emerald-600" /> Soil pH
          </span>
          <span className="font-bold text-slate-900 dark:text-white">{soilReading?.ph ?? '--'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-gray-400 flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-blue-500" /> Soil Moisture
          </span>
          <span className="font-bold text-slate-900 dark:text-white">{soilReading?.moisture !== undefined ? `${soilReading.moisture}%` : '--'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-gray-400 flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-amber-500" /> Temperature
          </span>
          <span className="font-bold text-slate-900 dark:text-white">{weatherToday?.temperature !== undefined ? `${weatherToday.temperature}°C` : (soilReading?.temperature ? `${soilReading.temperature}°C` : '--')}</span>
        </div>
      </div>

      <Link
        to="/soil"
        className="block text-center w-full py-2 rounded-xl bg-slate-50 dark:bg-farm-dark hover:bg-emerald-50 text-xs font-bold text-emerald-700 dark:text-farm-neon border border-slate-200 dark:border-farm-border transition-colors"
      >
        Open Soil Analytics →
      </Link>
    </div>
  );
}
