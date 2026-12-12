import { TrendingUp, MapPin, Search, Filter } from 'lucide-react';
import Card from '../components/Card';
import { useState, useEffect } from 'react';

export default function MandiPage() {
  const [mandiData, setMandiData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchMandi = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/mandi?city=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setMandiData(data.map(item => ({
          crop: item.crop_name,
          location: item.location || 'Unknown',
          price: `₹${item.price}/Q`,
          change: '+0.0%', // No change column in new schema
          up: true,
          msg: 'Stable',
          date: new Date(item.date || Date.now()).toLocaleDateString()
        })));
      } catch (err) {
        console.error('Error fetching API:', err);
      } finally {
        setLoading(false);
      }
    };
    
    // Debounce the search input
    const timer = setTimeout(() => fetchMandi(), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
      <div className="mb-8 flex flex-col md:flex-row justify-between md:items-end space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
            <TrendingUp className="w-8 h-8 mr-3 text-emerald-600 dark:text-farm-neon" />
            Live Mandi Prices
          </h1>
          <p className="text-slate-500 dark:text-gray-400 mt-2">Real-time commodity market rates across major APMCs.</p>
        </div>
        <div className="flex space-x-2">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search city / market..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-farm-dark/50 border border-slate-200 dark:border-farm-border rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 placeholder-gray-400 outline-none" 
            />
          </div>
          <button
            onClick={() => setSearchQuery('')}
            className="flex items-center px-4 py-2 bg-white dark:bg-farm-card/80 border border-slate-200 dark:border-farm-border rounded-lg text-slate-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-farm-neon/10 transition-all font-medium"
          >
            <Filter className="w-4 h-4 mr-2" /> Reset
          </button>
        </div>
      </div>

      <Card title="Market Rates Repository" icon={TrendingUp}>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-farm-border">
            <thead className="bg-slate-50 dark:bg-farm-dark/80">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Commodity</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Market Location</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Latest Price (per Quintal)</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Trend</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-transparent divide-y divide-slate-100 dark:divide-farm-border">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">Loading live prices...</td>
                </tr>
              ) : mandiData.length > 0 ? (
                mandiData.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900 dark:text-white">{item.crop}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-gray-300 flex items-center mt-1">
                      <MapPin className="w-4 h-4 mr-1 text-emerald-600 dark:text-farm-neon" /> {item.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base font-semibold text-slate-900 dark:text-farm-neon">{item.price}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-bold ${item.up ? 'text-emerald-600 dark:text-farm-neon' : 'text-red-500'}`}>
                        {item.change} {item.up ? '▲' : '▼'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${item.up ? 'bg-emerald-100 dark:bg-farm-neon/20 text-emerald-700 dark:text-farm-neon' : 'bg-red-100 text-red-700'}`}>
                        {item.msg}
                      </span>
                      <span className="block text-xs text-slate-400 dark:text-gray-400 mt-1">{item.date}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-400">No data available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
