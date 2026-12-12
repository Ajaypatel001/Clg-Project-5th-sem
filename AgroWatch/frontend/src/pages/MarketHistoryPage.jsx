import { useState, useEffect } from 'react';
import { TrendingUp, Search, MapPin } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MarketHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commodity, setCommodity] = useState('');
  const [market, setMarket] = useState('');

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      let url = '/api/market-history';
      const params = [];
      if (commodity) params.push(`commodity=${encodeURIComponent(commodity)}`);
      if (market) params.push(`market=${encodeURIComponent(market)}`);
      if (params.length > 0) url += '?' + params.join('&');

      const res = await fetch(url);
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('Error fetching market history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  // Group data by commodity for charting

  const chartData = history
    .sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at))
    .map(h => ({
      date: new Date(h.recorded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      price: parseFloat(h.price),
      commodity: h.commodity
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <div className="p-2 bg-emerald-50 dark:bg-farm-neon/10 rounded-xl border border-emerald-200 dark:border-farm-neon/30">
            <TrendingUp className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
          </div>
          Market Price History
        </h1>
        <p className="text-slate-500 dark:text-gray-400 mt-1">Track commodity price trends over time</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search by commodity (e.g. Wheat)..." value={commodity}
            onChange={e => setCommodity(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-farm-dark/50 border border-slate-200 dark:border-farm-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-gray-400" />
        </div>
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search by market (e.g. Bhopal)..." value={market}
            onChange={e => setMarket(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-farm-dark/50 border border-slate-200 dark:border-farm-border rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-gray-400" />
        </div>
        <button type="submit" className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 dark:bg-farm-neon/90 dark:hover:bg-farm-neon text-white dark:text-farm-dark rounded-xl font-bold shadow-sm transition-all">
          Search
        </button>
      </form>

      {loading ? (
        <div className="text-center py-16 text-gray-400"><p className="font-medium">Loading price history...</p></div>
      ) : history.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No price history found</p>
          <p className="text-sm mt-1">Try a different search term</p>
        </div>
      ) : (
        <>
          {/* Chart */}
          {chartData.length > 1 && (
            <div className="bg-white dark:bg-farm-card/80 backdrop-blur-md p-6 rounded-2xl border border-slate-200 dark:border-farm-border shadow-sm mb-8">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Price Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.3} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #153424', backgroundColor: '#0a1a12', color: '#fff' }} />
                    <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={3} dot={{ r: 5, fill: '#16a34a' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-white dark:bg-farm-card/80 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-farm-border shadow-sm overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-farm-border">
              <thead className="bg-slate-50 dark:bg-farm-dark/80">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Commodity</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Market</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Price (₹)</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Unit</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="bg-transparent divide-y divide-slate-100 dark:divide-farm-border">
                {history.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-farm-neon/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-gray-200">{item.commodity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-gray-400">{item.market}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-700 dark:text-farm-neon">₹{parseFloat(item.price).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-gray-400">{item.unit}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-gray-400">{new Date(item.recorded_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
