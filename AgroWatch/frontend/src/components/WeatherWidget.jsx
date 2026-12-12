import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CloudSun, Wind, Droplets, ArrowRight, MapPin } from 'lucide-react';

export default function WeatherWidget() {
  const [today, setToday] = useState(null);

  useEffect(() => {
    fetch('/api/weather?location=Bhopal')
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setToday(data[0]);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Link to="/weather" className="block group">
        <div className="bg-white/95 dark:bg-farm-card/80 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-farm-border shadow-sm hover:shadow-md hover:border-emerald-400 dark:hover:border-farm-neon/40 transition-all px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 dark:bg-blue-500/20 p-2.5 rounded-xl">
              <CloudSun className="w-8 h-8 text-blue-500 dark:text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {today ? `${today.temperature}°C` : '28°C'}
                </span>
                <span className="text-sm text-slate-600 dark:text-gray-300">
                  {today?.condition_text || 'Clear Sky'}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                <span className="flex items-center gap-1 text-emerald-700 dark:text-farm-neon font-medium">
                  <MapPin className="w-3 h-3" />{today?.location || 'Bhopal'}
                </span>
                <span className="flex items-center gap-1">
                  <Wind className="w-3 h-3" />{today?.wind_speed ?? 12} km/h
                </span>
                <span className="flex items-center gap-1">
                  <Droplets className="w-3 h-3" />{today?.humidity ?? 60}%
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs font-semibold text-emerald-700 dark:text-farm-neon group-hover:underline flex items-center gap-1 shrink-0">
            7-Day Forecast <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </Link>
    </div>
  );
}
