import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudSun,
  Droplets,
  MapPin,
  Sprout,
  Cpu,
  TrendingUp,
  Bell,
  Ticket,
  Landmark,
  AlertTriangle,
  CheckCircle2,
  Layers,
  User,
  ArrowRight,
  Activity,
  ShoppingBag
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { apiFetch } from '../services/api';
import DashboardStatsBar from '../components/dashboard/DashboardStatsBar';
import FarmerMenuGrid from '../components/dashboard/FarmerMenuGrid';
import HealthGaugeCard from '../components/dashboard/HealthGaugeCard';
import QuickActionsGrid from '../components/dashboard/QuickActionsGrid';
import NetworkMarketplacePreview from '../components/dashboard/NetworkMarketplacePreview';

export default function Dashboard() {
  const [userData, setUserData] = useState(null);
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);

  const [soilRecords, setSoilRecords] = useState([]);
  const [cropCycles, setCropCycles] = useState([]);
  const [irrigationList, setIrrigationList] = useState([]);
  const [weatherForecasts, setWeatherForecasts] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [aiAdvice, setAiAdvice] = useState('');

  const [listings, setListings] = useState([]);
  const [seedCatalogCount, setSeedCatalogCount] = useState(0);
  const [registrations, setRegistrations] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [posts, setPosts] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [mandiPrices, setMandiPrices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const me = await apiFetch('/api/auth/me');
      setUserData(me);

      const locationQuery = me?.location || 'Bhopal';
      const cropQuery = me?.primary_crop || '';

      const [
        farmRows,
        soilRows,
        cycleRows,
        irrigationRows,
        weatherData,
        chatbotRes,
        listingRows,
        seedCatalog,
        regRows,
        tokenRows,
        schemeRows,
        notifRows,
        alertRows,
        postRows,
        farmerRows,
        mandiRows
      ] = await Promise.all([
        apiFetch('/api/farms').catch(() => []),
        apiFetch('/api/soil?limit=10').catch(() => []),
        apiFetch('/api/crop-cycles').catch(() => []),
        apiFetch('/api/irrigation').catch(() => []),
        apiFetch(`/api/weather/advisory?location=${encodeURIComponent(locationQuery)}&crop=${encodeURIComponent(cropQuery)}`).catch(() => ({ forecasts: [], advisories: [] })),
        apiFetch('/api/chatbot', {
          method: 'POST',
          body: JSON.stringify({ message: 'Give me an actionable summary for my farm today.' })
        }).catch(() => ({ botReply: '' })),
        apiFetch('/api/marketplace/listings').catch(() => []),
        apiFetch('/api/seeds').catch(() => []),
        apiFetch('/api/gov/registrations').catch(() => []),
        apiFetch('/api/gov/tokens').catch(() => []),
        apiFetch('/api/gov/schemes').catch(() => []),
        apiFetch('/api/notifications').catch(() => []),
        apiFetch('/api/alerts').catch(() => []),
        apiFetch('/api/posts').catch(() => []),
        apiFetch('/api/farmers').catch(() => []),
        apiFetch('/api/mandi').catch(() => [])
      ]);

      const safeFarms = Array.isArray(farmRows) ? farmRows : [];
      setFarms(safeFarms);
      setSelectedFarmId(prev => prev || (safeFarms[0] ? String(safeFarms[0].id) : ''));

      setSoilRecords(Array.isArray(soilRows) ? soilRows : []);
      setCropCycles(Array.isArray(cycleRows) ? cycleRows : []);
      setIrrigationList(Array.isArray(irrigationRows) ? irrigationRows : []);
      setWeatherForecasts(Array.isArray(weatherData?.forecasts) ? weatherData.forecasts : []);
      setAdvisories(Array.isArray(weatherData?.advisories) ? weatherData.advisories : []);
      setAiAdvice(chatbotRes?.botReply || '');

      setListings(Array.isArray(listingRows) ? listingRows : []);
      setSeedCatalogCount(Array.isArray(seedCatalog) ? seedCatalog.length : 0);
      setRegistrations(Array.isArray(regRows) ? regRows : []);
      setTokens(Array.isArray(tokenRows) ? tokenRows : []);
      setSchemes(Array.isArray(schemeRows) ? schemeRows : []);

      const combinedNotifs = [
        ...(Array.isArray(notifRows) ? notifRows.map(n => ({ ...n, source: 'notification' })) : []),
        ...(Array.isArray(alertRows) ? alertRows.map(a => ({
          id: `alert-${a.id}`,
          type: a.type || 'alert',
          title: a.title,
          message: a.message,
          is_read: Boolean(a.is_read),
          created_at: a.created_at,
          link: '/alerts',
          source: 'alert'
        })) : [])
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setNotifications(combinedNotifs);

      setPosts(Array.isArray(postRows) ? postRows : []);
      setFarmers(Array.isArray(farmerRows) ? farmerRows : []);
      setMandiPrices(Array.isArray(mandiRows) ? mandiRows.slice(0, 4) : []);
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError(err.message || 'Unable to load farmer dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!selectedFarmId) {
      setZones([]);
      setSelectedZone(null);
      return;
    }
    apiFetch(`/api/farms/${selectedFarmId}/zones`)
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        setZones(list);
        setSelectedZone(list[0] || null);
      })
      .catch(() => {
        setZones([]);
        setSelectedZone(null);
      });
  }, [selectedFarmId]);

  const handleQuickIrrigate = async (zone) => {
    if (!selectedFarmId || !zone) return;
    try {
      const nextMoisture = Math.min(85, Math.round(Number(zone.moisture_pct || 30) + 20));
      await apiFetch(`/api/farms/${selectedFarmId}/zones/${zone.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          moisture_pct: nextMoisture,
          status: 'healthy',
          health_index: Math.min(98, Number(zone.health_index || 75) + 8)
        })
      });
      const updated = await apiFetch(`/api/farms/${selectedFarmId}/zones`);
      const list = Array.isArray(updated) ? updated : [];
      setZones(list);
      setSelectedZone(list.find(z => z.id === zone.id) || list[0] || null);
    } catch (err) {
      alert(err.message);
    }
  };

  // Real calculated KPIs from DB records
  const farmsTotalArea = farms.reduce((sum, f) => sum + Number(f.area_acres || 0), 0);
  const parsedProfileSize = parseFloat(String(userData?.farm_size || '').replace(/[^0-9.]/g, '')) || 0;
  const totalLandArea = farmsTotalArea > 0 ? farmsTotalArea.toFixed(1) : parsedProfileSize.toFixed(1);

  const activeCropCycles = cropCycles.filter(c => c.status === 'active');
  const activeCropsCount = activeCropCycles.length > 0
    ? activeCropCycles.length
    : farms.filter(f => f.status === 'active' && f.crop_type).length;

  const myListings = listings.filter(l => userData && Number(l.seller_id) === Number(userData.id));
  const pendingGovApps = registrations.filter(r => r.status === 'submitted' || r.status === 'under_review');
  const bookedTokens = tokens.filter(t => t.status === 'booked' || t.status === 'checked_in');
  const unreadNotifications = notifications.filter(n => !n.is_read);

  const latestSoil = soilRecords[0] || null;
  const weatherToday = weatherForecasts[0] || null;
  const soilChartData = [...soilRecords].reverse().map(item => ({
    time: item.time || new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    moisture: parseFloat(item.moisture || 0),
    ph: parseFloat(item.ph || 0)
  }));

  const healthIndex = zones.length > 0
    ? Math.round(zones.reduce((s, z) => s + Number(z.health_index || 0), 0) / zones.length)
    : latestSoil
    ? Math.min(98, Math.max(45, Math.round(Number(latestSoil.moisture || 45) + (Number(latestSoil.ph) >= 6 && Number(latestSoil.ph) <= 7.5 ? 35 : 15))))
    : 85;

  const selectedFarm = farms.find(f => String(f.id) === String(selectedFarmId));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl flex items-center justify-between text-sm">
          <span>{error}</span>
          <button onClick={loadDashboard} className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold">Retry</button>
        </div>
      )}

      {/* Personalized Welcome + 7 Real DB KPIs */}
      <DashboardStatsBar
        user={userData}
        farms={farms}
        selectedFarmId={selectedFarmId}
        onSelectFarm={setSelectedFarmId}
        loading={loading}
        onRefresh={loadDashboard}
        stats={{
          totalLandArea,
          activeCrops: activeCropsCount,
          availableSeeds: listings.length > 0 ? listings.length : seedCatalogCount,
          myListings: myListings.length,
          pendingGovApps: pendingGovApps.length,
          bookedTokens: bookedTokens.length,
          unreadNotifications: unreadNotifications.length
        }}
      />

      {/* Simple Farmer-Friendly Hindi & English Service Tiles */}
      <FarmerMenuGrid />

      {/* Main 3-Column AgriVision Layout (3 cols | 6 cols | 3 cols on Desktop, 2 cols on Tablet, 1 col on Mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
        
        {/* LEFT SECTION (3 cols): Profile Summary, Farm Zones, Crop Health, Soil Info, Quick Nav */}
        <div className="lg:col-span-3 space-y-5 order-2 lg:order-1">
          {/* Farmer Profile Summary */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" /> Farmer Summary
              </h2>
              <Link to="/profile" className="text-xs font-bold text-emerald-700 dark:text-farm-neon hover:underline">Edit</Link>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Practice</span>
                <span className="font-semibold text-slate-800 dark:text-gray-200">{userData?.farming_type || 'Mixed Farming'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Registered Farms</span>
                <span className="font-semibold text-slate-800 dark:text-gray-200">{farms.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Soil Type</span>
                <span className="font-semibold text-slate-800 dark:text-gray-200">{selectedFarm?.soil_type || userData?.soil_type || 'Not specified'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Irrigation</span>
                <span className="font-semibold text-slate-800 dark:text-gray-200">{selectedFarm?.irrigation_type || userData?.irrigation_method || 'Not specified'}</span>
              </div>
            </div>
          </div>

          {/* My Farm Zones & Crop Health Status */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600" /> My Farm Zones
              </h2>
              <Link to="/crop-management" className="text-xs font-bold text-emerald-700 hover:underline">Manage</Link>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400">Loading farm zones...</p>
            ) : zones.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-farm-dark/50 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  {farms.length === 0 ? 'Add a farm plot first to monitor zones.' : 'No zones configured for this farm yet.'}
                </p>
                <Link to={farms.length === 0 ? '/farms' : '/crop-management'} className="inline-block text-xs font-bold text-emerald-700 hover:underline">
                  {farms.length === 0 ? '+ Add Farm' : '+ Add Zone'}
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {zones.map(z => {
                  const isActive = selectedZone?.id === z.id;
                  const badgeStyle = z.status === 'healthy'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : z.status === 'needs_attention'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-red-50 text-red-700 border-red-200';
                  return (
                    <button
                      key={z.id}
                      onClick={() => setSelectedZone(z)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        isActive
                          ? 'border-emerald-500 bg-emerald-50/40 dark:bg-farm-neon/10'
                          : 'border-slate-200/80 dark:border-farm-border bg-slate-50/50 dark:bg-farm-dark/40 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                          {z.name}
                          {z.status === 'healthy' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeStyle}`}>
                          {z.health_index}%
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-gray-400">
                        {z.crop_name || 'Crop'} · Moisture {z.moisture_pct}%
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Soil Information */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Soil Information</h2>
              <Link to="/soil" className="text-xs font-bold text-emerald-700 hover:underline">Log Test</Link>
            </div>
            {latestSoil ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-farm-dark/60">
                  <span className="text-slate-500 block">Moisture</span>
                  <span className="font-bold text-emerald-700 dark:text-farm-neon text-sm">{latestSoil.moisture}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-50/70 dark:bg-farm-dark/60">
                  <span className="text-slate-500 block">Soil pH</span>
                  <span className="font-bold text-purple-700 dark:text-purple-400 text-sm">{latestSoil.ph}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-farm-dark/60">
                  <span className="text-slate-500 block">Nitrogen (N)</span>
                  <span className="font-bold text-slate-800 dark:text-white">{latestSoil.nitrogen ?? '--'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-farm-dark/60">
                  <span className="text-slate-500 block">P / K</span>
                  <span className="font-bold text-slate-800 dark:text-white">{latestSoil.phosphorus ?? '--'} / {latestSoil.potassium ?? '--'}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">No soil test readings recorded yet.</p>
            )}
          </div>

          {/* Quick Navigation */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-4 shadow-sm space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">Quick Navigation</p>
            {[
              { name: 'My Farms & Land', to: '/farms' },
              { name: 'Crop Disease Guide', to: '/crop-diseases' },
              { name: 'Smart Irrigation', to: '/irrigation' },
              { name: 'Live Mandi Prices', to: '/mandi' },
              { name: 'Market Price History', to: '/market-history' },
              { name: 'Farmer Groups', to: '/groups' }
            ].map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-white/5 hover:text-emerald-700 transition-colors"
              >
                <span>{link.name}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Link>
            ))}
          </div>
        </div>

        {/* CENTER SECTION (6 cols): Farm Overview with Crop Imagery, Moisture/Health, Activity, Weather & AI Recommendations */}
        <div className="md:col-span-2 lg:col-span-6 space-y-6 order-1 lg:order-2">
          {/* AgriVision Hero Farm & Zone Visual Card */}
          <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-farm-border shadow-md h-72 sm:h-80 bg-emerald-950">
            <img
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
              alt="Farm Crop Overview"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-white/90 text-slate-900 text-xs font-bold shadow-sm">
                {selectedFarm ? selectedFarm.name : (userData?.primary_crop ? `${userData.primary_crop} Farm` : 'AgroWatch Precision View')}
              </span>
              {selectedFarm?.area_acres && (
                <span className="px-3 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-bold">
                  {selectedFarm.area_acres} Acres
                </span>
              )}
            </div>

            {selectedZone ? (
              <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-black/70 backdrop-blur-xl text-white p-4 rounded-2xl border border-white/15 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{selectedZone.name} · {selectedZone.crop_name || 'Active Crop'}</span>
                  <span className="text-sm font-black text-emerald-400">{selectedZone.moisture_pct}% Moisture</span>
                </div>
                <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 transition-all" style={{ width: `${selectedZone.moisture_pct}%` }} />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => handleQuickIrrigate(selectedZone)}
                    className="flex-1 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                  >
                    Start Irrigation
                  </button>
                  <Link
                    to="/crop-management"
                    className="px-3.5 py-2 rounded-full bg-white text-slate-900 text-xs font-bold"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ) : (
              <div className="absolute bottom-4 left-4 right-4 bg-black/65 backdrop-blur-md text-white p-4 rounded-2xl border border-white/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">
                    {selectedFarm ? `${selectedFarm.crop_type || userData?.primary_crop || 'Crop'} Monitoring` : 'Register Your Farm & Zones'}
                  </p>
                  <p className="text-xs text-gray-300">
                    {latestSoil ? `Latest Soil Moisture: ${latestSoil.moisture}% · pH ${latestSoil.ph}` : 'Add zones or log soil readings for live field indicators.'}
                  </p>
                </div>
                <Link
                  to="/crop-management"
                  className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 text-center"
                >
                  Open Crop Manager
                </Link>
              </div>
            )}
          </div>

          {/* Soil Moisture & pH Trends Chart */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Soil Moisture & pH Trends</h2>
                <p className="text-xs text-slate-500 dark:text-gray-400">Real-time readings from your soil logs</p>
              </div>
              <Link to="/soil" className="text-xs font-bold text-emerald-700 hover:underline">Full Chart →</Link>
            </div>

            {soilChartData.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center bg-slate-50 dark:bg-farm-dark/40 rounded-xl text-center p-4">
                <p className="text-xs text-slate-500 dark:text-gray-400">No soil sensor or manual test logs found.</p>
                <Link to="/soil" className="text-xs font-bold text-emerald-700 mt-1 hover:underline">+ Log Soil Reading</Link>
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={soilChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="dashMoisture" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#0f172a', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#16a34a" strokeWidth={2.5} fill="url(#dashMoisture)" />
                    <Area type="monotone" dataKey="ph" name="Soil pH" stroke="#8b5cf6" strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Recent Farming Activity + AI Farming Recommendations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Recent Farming Activity */}
            <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" /> Recent Farming Activity
                </h3>
                <Link to="/crop-management" className="text-xs font-bold text-emerald-700 hover:underline">All</Link>
              </div>
              {cropCycles.length === 0 && irrigationList.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">No active crop cycles or irrigation schedules logged yet.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {cropCycles.slice(0, 3).map(c => (
                    <div key={`cycle-${c.id}`} className="p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{c.crop_name} ({c.farm_name})</p>
                        <p className="text-slate-500">Sown {new Date(c.sowing_date).toLocaleDateString()}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold uppercase text-[10px]">
                        {c.stage}
                      </span>
                    </div>
                  ))}
                  {irrigationList.slice(0, 2).map(irr => (
                    <div key={`irr-${irr.id}`} className="p-2.5 rounded-xl bg-blue-50/60 dark:bg-farm-dark/50 border border-blue-100 dark:border-farm-border flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">Irrigation: {irr.plot_name}</p>
                        <p className="text-slate-500">{new Date(irr.next_irrigation).toLocaleString()}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold uppercase text-[10px]">
                        {irr.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Farming Recommendations */}
            <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm flex flex-col justify-between space-y-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-emerald-600" /> AI Farming Recommendations
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 border border-emerald-200/70 dark:border-farm-neon/20 text-xs text-slate-700 dark:text-gray-200 leading-relaxed">
                  {aiAdvice || 'Ask AgroBot for tailored crop, irrigation, or fertilizer advice.'}
                </div>
                {advisories[0] && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 text-xs">
                    <p className="font-bold text-amber-800 dark:text-amber-300">{advisories[0].title}</p>
                    <p className="text-slate-600 dark:text-gray-300 mt-0.5">{advisories[0].message}</p>
                  </div>
                )}
              </div>
              <Link
                to="/chatbot"
                className="w-full py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold text-center transition-colors"
              >
                Ask AgroBot AI →
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION (3 cols): Health Gauge, Weather Forecast, Notifications, Upcoming Tokens, Marketplace & Gov Updates */}
        <div className="lg:col-span-3 space-y-5 order-3">
          <HealthGaugeCard
            healthIndex={healthIndex}
            soilReading={latestSoil}
            weatherToday={weatherToday}
            loading={loading}
          />

          {/* Weather Forecast Card */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-blue-500" /> Weather Forecast
              </h3>
              <Link to="/weather" className="text-xs font-bold text-emerald-700 hover:underline">7-Day →</Link>
            </div>
            {weatherToday ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{weatherToday.temperature}°C</p>
                    <p className="text-xs text-slate-500">{weatherToday.location} · {weatherToday.condition_text}</p>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <p>Humidity: {weatherToday.humidity}%</p>
                    <p>Wind: {weatherToday.wind_speed} km/h</p>
                  </div>
                </div>
                <div className="h-20 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weatherForecasts.slice(0, 7)}>
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="temperature" stroke="#2563eb" strokeWidth={2} dot={{ r: 2.5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400">Weather forecast unavailable.</p>
            )}
          </div>

          {/* Notifications Card */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-600" /> Recent Notifications
              </h3>
              <Link to="/notifications" className="text-xs font-bold text-emerald-700 hover:underline">View All</Link>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400">No recent notifications or alerts.</p>
            ) : (
              <div className="space-y-2">
                {notifications.slice(0, 3).map(n => (
                  <Link
                    key={`${n.source}-${n.id}`}
                    to={n.link || '/notifications'}
                    className="block p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border hover:border-emerald-300 transition-colors"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{n.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400 line-clamp-1">{n.message}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Token Appointments */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-blue-600" /> Upcoming Tokens
              </h3>
              <Link to="/gov-portal" className="text-xs font-bold text-emerald-700 hover:underline">Book →</Link>
            </div>
            {bookedTokens.length === 0 ? (
              <p className="text-xs text-slate-400">No upcoming mandi procurement tokens booked.</p>
            ) : (
              <div className="space-y-2">
                {bookedTokens.slice(0, 2).map(t => (
                  <div key={t.id} className="p-2.5 rounded-xl bg-blue-50/60 dark:bg-farm-dark/50 border border-blue-100 dark:border-farm-border text-xs">
                    <p className="font-bold text-blue-800 dark:text-farm-neon">{t.token_code} · Queue #{t.queue_number}</p>
                    <p className="text-slate-600 dark:text-gray-300 truncate">{t.center_name}</p>
                    <p className="text-[11px] text-slate-400">{new Date(t.booking_date).toLocaleDateString()} ({t.time_slot})</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Government Schemes & Mandi Updates */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Landmark className="w-4 h-4 text-emerald-600" /> Gov & Market Updates
              </h3>
            </div>
            <div className="space-y-2 text-xs">
              {schemes.slice(0, 2).map(s => (
                <Link key={s.id} to="/gov-portal" className="block p-2.5 rounded-xl bg-emerald-50/60 dark:bg-farm-dark/50 border border-emerald-100 dark:border-farm-border">
                  <p className="font-bold text-emerald-800 dark:text-farm-neon truncate">{s.title}</p>
                  <p className="text-[11px] text-slate-500">{s.season} · {s.status.toUpperCase()}</p>
                </Link>
              ))}
              {mandiPrices.slice(0, 2).map((m, i) => (
                <Link key={i} to="/mandi" className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-farm-dark/40">
                  <span className="font-semibold text-slate-700 dark:text-gray-200 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> {m.crop_name} ({m.location})
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">₹{m.price}/Q</span>
                </Link>
              ))}
              {listings[0] && (
                <Link to="/marketplace" className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-farm-dark/40">
                  <span className="font-semibold text-slate-700 dark:text-gray-200 flex items-center gap-1 truncate">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {listings[0].title}
                  </span>
                  <span className="font-bold text-emerald-700 shrink-0">₹{Number(listings[0].price_per_unit).toFixed(0)}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <QuickActionsGrid />

      {/* Farmer Network & Seed Marketplace Preview */}
      <NetworkMarketplacePreview
        posts={posts}
        farmers={farmers}
        listings={listings}
        currentUserId={userData?.id}
        loading={loading}
      />
    </div>
  );
}
