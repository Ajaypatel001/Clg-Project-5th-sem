import { LineChart, Leaf, Plus, X } from 'lucide-react';
import Card from '../components/Card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export default function SoilPage() {
  const [soilData, setSoilData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);
  const [form, setForm] = useState({ location: 'Bhopal', moisture: 45, ph: 6.8, temperature: 26, nitrogen: 140, phosphorus: 42, potassium: 185 });

  const mapSoil = (data) => (Array.isArray(data) ? data : []).map(item => ({
    ...item,
    time: item.time || new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    moisture: parseFloat(item.moisture || 0),
    ph: parseFloat(item.ph || 0),
    temperature: parseFloat(item.temperature || 0)
  }));

  const loadSoil = () => {
    apiFetch('/api/soil')
      .then(data => setSoilData(mapSoil(data)))
      .catch(err => console.error('Error fetching soil data:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    apiFetch('/api/soil')
      .then(data => { if (active) setSoilData(mapSoil(data)); })
      .catch(err => console.error('Error fetching soil data:', err))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleLogSoil = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/soil', { method: 'POST', body: JSON.stringify(form) });
      setShowLogModal(false);
      loadSoil();
    } catch (err) {
      alert(err.message);
    }
  };

  const latestReading = soilData.length > 0 ? soilData[0] : { moisture: 0, temperature: 0, ph: 0, nitrogen: '--', phosphorus: '--', potassium: '--' };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
            <LineChart className="w-8 h-8 mr-3 text-emerald-600 dark:text-farm-neon" />
            Soil Data Analysis
          </h1>
          <p className="text-slate-500 dark:text-gray-400 mt-1">Real-time metrics on your plot's moisture, pH, NPK, and temperature.</p>
        </div>
        <button
          onClick={() => setShowLogModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Log Soil Test
        </button>
      </div>
      
      <Card title="Soil Moisture Trends" icon={Leaf}>
        <div className="h-80 w-full mb-8">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[...soilData].reverse()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.3} />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #153424', backgroundColor: '#0a1a12', color: '#fff' }} />
              <Area type="monotone" dataKey="moisture" stroke="#16a34a" strokeWidth={3} fillOpacity={1} fill="url(#colorMoisture)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-emerald-50 dark:bg-farm-neon/10 p-6 rounded-2xl text-center border border-emerald-200 dark:border-farm-neon/20">
            <p className="text-slate-500 dark:text-gray-400 text-sm mb-1 uppercase tracking-wider font-semibold">Moisture</p>
            <p className="text-4xl font-bold text-emerald-700 dark:text-farm-neon">{loading ? '-' : `${latestReading.moisture}%`}</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-500/10 p-6 rounded-2xl text-center border border-blue-200 dark:border-blue-500/20">
            <p className="text-slate-500 dark:text-gray-400 text-sm mb-1 uppercase tracking-wider font-semibold">Temperature (Depth)</p>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">{loading ? '-' : `${latestReading.temperature}°C`}</p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-500/10 p-6 rounded-2xl text-center border border-purple-200 dark:border-purple-500/20">
            <p className="text-slate-500 dark:text-gray-400 text-sm mb-1 uppercase tracking-wider font-semibold">Soil pH</p>
            <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">{loading ? '-' : latestReading.ph}</p>
          </div>
        </div>
      </Card>

      {showLogModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-slate-200 dark:border-farm-border">
            <button onClick={() => setShowLogModal(false)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Log Soil Reading</h2>
            <form onSubmit={handleLogSoil} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Location</label>
                  <input type="text" value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Moisture (%)</label>
                  <input type="number" step="0.1" required value={form.moisture} onChange={e => setForm({...form, moisture: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Soil pH</label>
                  <input type="number" step="0.1" required value={form.ph} onChange={e => setForm({...form, ph: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Temp (°C)</label>
                  <input type="number" step="0.1" value={form.temperature} onChange={e => setForm({...form, temperature: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Nitrogen (kg/ha)</label>
                  <input type="number" value={form.nitrogen} onChange={e => setForm({...form, nitrogen: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Phosphorus</label>
                  <input type="number" value={form.phosphorus} onChange={e => setForm({...form, phosphorus: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Save Soil Reading</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
