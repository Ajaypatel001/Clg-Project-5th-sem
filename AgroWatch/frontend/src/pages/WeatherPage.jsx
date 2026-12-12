import { CloudSun, CloudRain, Wind, Thermometer, Sunrise, Sunset, Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Card from '../components/Card';
import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export default function WeatherPage() {
  const [forecasts, setForecasts] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [crop, setCrop] = useState('');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    apiFetch('/api/auth/me')
      .then(data => {
        if (data?.location) setSearchQuery(data.location);
        else setSearchQuery('Bhopal');
        if (data?.primary_crop) setCrop(data.primary_crop);
      })
      .catch(() => setSearchQuery('Bhopal'))
      .finally(() => setIsReady(true));
  }, []);

  useEffect(() => {
    if (!isReady) return;
    const fetchWeather = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/weather/advisory?location=${encodeURIComponent(searchQuery)}&crop=${encodeURIComponent(crop)}`);
        if (!res.ok) throw new Error('Location not found');
        const data = await res.json();
        setForecasts(Array.isArray(data.forecasts) ? data.forecasts : []);
        setAdvisories(Array.isArray(data.advisories) ? data.advisories : []);
      } catch (err) {
        console.error('Error fetching weather data:', err);
        setForecasts([]);
        setAdvisories([]);
      } finally {
        setLoading(false);
      }
    };
    
    const timer = setTimeout(() => fetchWeather(), 400);
    return () => clearTimeout(timer);
  }, [searchQuery, crop, isReady]);
  const current = forecasts.length > 0 ? forecasts[0] : null;

  const formatTime = (iso) => {
    if (!iso) return '--';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '--' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
            <CloudSun className="w-8 h-8 mr-3 text-blue-500" />
            Weather & Agricultural Advisory
          </h1>
          <p className="text-slate-500 dark:text-gray-400 mt-1">Hyper-local 7-day forecast with spraying, frost, and irrigation guidance.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search your city..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-farm-dark/50 border border-slate-200 dark:border-farm-border rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 placeholder-gray-400 outline-none" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Current Conditions" icon={CloudSun}>
            <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-gradient-to-br from-blue-50 to-emerald-50/40 dark:from-blue-900/40 dark:to-farm-dark border border-blue-200/70 dark:border-blue-500/20 rounded-2xl">
              <div className="flex items-center space-x-6 mb-6 md:mb-0">
                <CloudSun className="w-20 h-20 text-blue-500" />
                <div>
                  <h4 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">{loading ? '--' : current?.temperature ?? '--'}°C</h4>
                  <p className="text-lg font-semibold text-slate-800 dark:text-gray-200 mt-1">{loading ? 'Loading...' : current?.location ? `Weather in ${current.location}` : 'Location Not Found'}</p>
                  <p className="text-slate-500 dark:text-gray-400 text-sm">{loading ? '--' : current?.condition_text || 'Please search another city'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                <div className="flex flex-col">
                  <span className="text-xs flex items-center text-slate-500 dark:text-gray-400 mb-1"><Thermometer className="w-3.5 h-3.5 mr-1"/> Humidity</span>
                  <span className="font-semibold text-base text-slate-900 dark:text-white">{loading ? '--' : `${current?.humidity ?? '--'}%`}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs flex items-center text-slate-500 dark:text-gray-400 mb-1"><Wind className="w-3.5 h-3.5 mr-1"/> Wind</span>
                  <span className="font-semibold text-base text-slate-900 dark:text-white">{loading ? '--' : `${current?.wind_speed ?? '--'} km/h`}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs flex items-center text-slate-500 dark:text-gray-400 mb-1"><Sunrise className="w-3.5 h-3.5 mr-1"/> Sunrise</span>
                  <span className="font-semibold text-base text-slate-900 dark:text-white">{formatTime(current?.sunrise)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs flex items-center text-slate-500 dark:text-gray-400 mb-1"><Sunset className="w-3.5 h-3.5 mr-1"/> Sunset</span>
                  <span className="font-semibold text-base text-slate-900 dark:text-white">{formatTime(current?.sunset)}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Actionable Crop & Field Advisories" icon={AlertTriangle}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {advisories.map(adv => (
                <div
                  key={adv.id}
                  className={`p-4 rounded-xl border ${
                    adv.severity === 'high'
                      ? 'bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/30'
                      : adv.severity === 'medium'
                      ? 'bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/30'
                      : 'bg-emerald-50 dark:bg-farm-neon/10 border-emerald-200 dark:border-farm-neon/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">{adv.category}</span>
                    {adv.severity === 'low' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-orange-500" />}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{adv.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-gray-300 mt-1 leading-relaxed">{adv.message}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card title="7-Day Precipitation & Forecast" icon={CloudRain}>
             <div className="space-y-4">
               {loading ? <p className="text-sm text-gray-400">Loading forecast...</p> : forecasts.map((item, i) => (
                 <div key={i} className="flex justify-between items-center gap-2">
                   <div className="w-24">
                     <span className="font-medium text-slate-800 dark:text-gray-200 text-sm block">{item.day}</span>
                     <span className="text-[11px] text-slate-400">{item.temperature}°C</span>
                   </div>
                   <div className="flex-1 h-2 bg-slate-200 dark:bg-gray-800 rounded-full overflow-hidden">
                     <div className={`h-full ${item.precip_prob > 50 ? 'bg-blue-500' : 'bg-emerald-500/60'}`} style={{ width: `${item.precip_prob || 0}%` }}></div>
                   </div>
                   <span className="text-xs font-bold text-slate-500 dark:text-gray-400 w-9 text-right">{item.precip_prob ?? 0}%</span>
                 </div>
               ))}
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
