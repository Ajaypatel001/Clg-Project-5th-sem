import { useState, useEffect, useCallback } from 'react';
import { Sprout, Droplets, MapPin, Plus, CheckCircle2, AlertTriangle, Activity, X, Sliders } from 'lucide-react';
import { apiFetch } from '../services/api';
import { Link } from 'react-router-dom';

const STAGES = ['sowing', 'germination', 'vegetative', 'flowering', 'ripening', 'harvested'];

export default function CropManagementPage() {
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [soilLogs, setSoilLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showZoneModal, setShowZoneModal] = useState(false);
  const [zoneForm, setZoneForm] = useState({ name: 'Zone A', crop_name: 'Wheat', area_acres: 1.5, health_index: 92, moisture_pct: 60, status: 'healthy' });

  const [showCycleModal, setShowCycleModal] = useState(false);
  const [cycleForm, setCycleForm] = useState({
    crop_name: 'Wheat',
    variety: 'HD-3226',
    season: 'Rabi',
    cultivated_area_acres: '2.5',
    sowing_date: new Date().toISOString().slice(0, 10),
    expected_harvest_date: '',
    actual_harvest_date: '',
    seed_qty_kg: '100',
    fertilizer_qty_kg: '150',
    irrigation_history: '3 cycles completed (Drip/Canal)',
    health_status: 'healthy',
    expected_yield_qtl: '30',
    actual_yield_qtl: '',
    image_url: '',
    notes: ''
  });

  const [sellTarget, setSellTarget] = useState(null);
  const [sellForm, setSellForm] = useState({ quantity_qtl: '', price_per_qtl: '2275', buyer_note: 'Local Mandi Sale' });

  const [harvestTarget, setHarvestTarget] = useState(null);
  const [harvestForm, setHarvestForm] = useState({ actual_yield_qtl: '', actual_harvest_date: new Date().toISOString().slice(0, 10) });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [farmList, cycleList, soilList] = await Promise.all([
        apiFetch('/api/farms').catch(() => []),
        apiFetch('/api/crop-cycles').catch(() => []),
        apiFetch('/api/soil').catch(() => [])
      ]);
      const validFarms = Array.isArray(farmList) ? farmList : [];
      setFarms(validFarms);
      setCycles(Array.isArray(cycleList) ? cycleList : []);
      setSoilLogs(Array.isArray(soilList) ? soilList : []);

      if (validFarms.length > 0 && !selectedFarmId) {
        setSelectedFarmId(String(validFarms[0].id));
      }
    } finally {
      setLoading(false);
    }
  }, [selectedFarmId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selectedFarmId) {
      setZones([]);
      return;
    }
    apiFetch(`/api/farms/${selectedFarmId}/zones`)
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        setZones(list);
        if (list.length > 0) setSelectedZone(list[0]);
      })
      .catch(() => setZones([]));
  }, [selectedFarmId]);

  const handleAddZone = async (e) => {
    e.preventDefault();
    if (!selectedFarmId) return alert('Create or select a farm first');
    try {
      await apiFetch(`/api/farms/${selectedFarmId}/zones`, { method: 'POST', body: JSON.stringify(zoneForm) });
      setShowZoneModal(false);
      const data = await apiFetch(`/api/farms/${selectedFarmId}/zones`);
      setZones(Array.isArray(data) ? data : []);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleStartIrrigation = async (zone) => {
    if (!selectedFarmId) return;
    try {
      const newMoisture = Math.min(85, Math.round(Number(zone.moisture_pct || 30) + 25));
      await apiFetch(`/api/farms/${selectedFarmId}/zones/${zone.id}`, {
        method: 'PUT',
        body: JSON.stringify({ moisture_pct: newMoisture, status: 'healthy', health_index: Math.min(98, Number(zone.health_index || 75) + 10) })
      });
      const data = await apiFetch(`/api/farms/${selectedFarmId}/zones`);
      const list = Array.isArray(data) ? data : [];
      setZones(list);
      const updated = list.find(z => z.id === zone.id);
      if (updated) setSelectedZone(updated);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateCycle = async (e) => {
    e.preventDefault();
    if (!selectedFarmId) return alert('Please create or select a farm first');
    try {
      await apiFetch('/api/crop-cycles', {
        method: 'POST',
        body: JSON.stringify({ ...cycleForm, farm_id: Number(selectedFarmId), zone_id: selectedZone?.id || null })
      });
      setShowCycleModal(false);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const advanceStage = async (cycle) => {
    const idx = STAGES.indexOf(cycle.stage);
    const next = STAGES[Math.min(STAGES.length - 1, idx + 1)];
    try {
      await apiFetch(`/api/crop-cycles/${cycle.id}`, {
        method: 'PUT',
        body: JSON.stringify({ stage: next, status: next === 'harvested' ? 'completed' : 'active' })
      });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRecordSale = async (e) => {
    e.preventDefault();
    if (!sellTarget) return;
    try {
      const res = await apiFetch(`/api/crop-cycles/${sellTarget.id}/sell`, {
        method: 'POST',
        body: JSON.stringify(sellForm)
      });
      alert(`Sale recorded! Remaining stock: ${res.available_for_sale_qtl} Qtl (Ref: ${res.payment_ref})`);
      setSellTarget(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateHarvest = async (e) => {
    e.preventDefault();
    if (!harvestTarget) return;
    try {
      await apiFetch(`/api/crop-cycles/${harvestTarget.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          actual_yield_qtl: harvestForm.actual_yield_qtl,
          actual_harvest_date: harvestForm.actual_harvest_date,
          stage: 'harvested',
          status: 'completed'
        })
      });
      setHarvestTarget(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const selectedFarm = farms.find(f => String(f.id) === String(selectedFarmId));
  const avgHealth = zones.length > 0
    ? Math.round(zones.reduce((sum, z) => sum + Number(z.health_index || 80), 0) / zones.length)
    : 90;
  const avgMoisture = zones.length > 0
    ? Math.round(zones.reduce((sum, z) => sum + Number(z.moisture_pct || 55), 0) / zones.length)
    : Math.round(Number(soilLogs[0]?.moisture || 60));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Farm Context Bar (AgriVision Reference Style) */}
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Soil, Zones & Crop Management</h1>
            <p className="text-xs text-slate-500 dark:text-gray-400 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {selectedFarm ? `${selectedFarm.name} · ${selectedFarm.location || 'India'}` : 'Select or create a farm'}
            </p>
          </div>
          <select
            value={selectedFarmId}
            onChange={(e) => setSelectedFarmId(e.target.value)}
            className="ml-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-sm font-semibold text-slate-800 dark:text-white outline-none"
          >
            {farms.length === 0 ? <option value="">No Farms Yet</option> : farms.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowZoneModal(true)}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-farm-dark hover:bg-slate-200 text-slate-800 dark:text-white text-xs font-bold"
          >
            + Add Zone
          </button>
          <button
            onClick={() => setShowCycleModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
          >
            + Log Crop Cycle
          </button>
        </div>
      </div>

      {/* Main 3-Column AgriVision Monitoring Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Zone Status List + AI Insight */}
        <div className="lg:col-span-3 space-y-4">
          {zones.length === 0 ? (
            <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-gray-200">No Farm Zones Configured</p>
              <p className="text-xs text-slate-400 mt-1 mb-3">Split your farm into Zone A, B, C to monitor crop health and moisture individually.</p>
              <button onClick={() => setShowZoneModal(true)} className="px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold">
                + Create Zone A
              </button>
            </div>
          ) : (
            zones.map(zone => {
              const isSelected = selectedZone?.id === zone.id;
              const badgeColor = zone.status === 'healthy'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : zone.status === 'needs_attention'
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-red-50 text-red-700 border-red-200';
              return (
                <button
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all bg-white dark:bg-farm-card ${
                    isSelected ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm' : 'border-slate-200 dark:border-farm-border hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {zone.name}
                      {zone.status === 'healthy' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${badgeColor}`}>
                      {zone.health_index}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-gray-400">{zone.crop_name || 'Mixed Crop'} · Moisture {zone.moisture_pct}%</p>
                </button>
              );
            })
          )}

          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 space-y-3 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">AI Insight</h3>
            <p className="text-xs text-slate-600 dark:text-gray-300 leading-relaxed">
              {avgMoisture < 40
                ? '“Irrigation today can restore moisture balance across dry zones within 48h.”'
                : '“Soil moisture and crop health index are well-balanced for steady vegetative growth.”'}
            </p>
            <Link
              to="/weather"
              className="inline-flex items-center justify-center w-full py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              View Advisory →
            </Link>
          </div>
        </div>

        {/* Center: Visual Plot Showcase & Active Zone Control */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-farm-border shadow-md h-80 bg-slate-900">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80"
              alt="Farm Zone View"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

            {selectedZone && (
              <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-72 bg-black/70 backdrop-blur-xl text-white p-4 rounded-2xl border border-white/15">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm">{selectedZone.name}</span>
                  <span className="text-sm font-black text-emerald-400">{selectedZone.moisture_pct}%</span>
                </div>
                <p className="text-xs text-gray-300 mb-3">
                  {selectedZone.crop_name || 'Crop'} · Status: {selectedZone.status.replace('_', ' ')}
                </p>
                <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-emerald-400" style={{ width: `${selectedZone.moisture_pct}%` }} />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStartIrrigation(selectedZone)}
                    className="flex-1 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Start Irrigation
                  </button>
                  <Link
                    to="/soil"
                    className="px-3 py-2 rounded-full bg-white text-slate-900 text-xs font-bold"
                  >
                    Soil Logs
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Active Crop Cycles List */}
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" /> Crop Lifecycle Tracker
              </h3>
              <button onClick={() => setShowCycleModal(true)} className="text-xs font-bold text-emerald-700 dark:text-farm-neon hover:underline">
                + New Cycle
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400">Loading crop cycles...</p>
            ) : cycles.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No active crop cycles. Log your sowing date to track stages to harvest.</p>
            ) : (
              <div className="space-y-3">
                {cycles.map(cycle => {
                  const stageIdx = Math.max(0, STAGES.indexOf(cycle.stage));
                  const pct = Math.round(((stageIdx + 1) / STAGES.length) * 100);
                  const avail = Number(cycle.available_for_sale_qtl ?? 0);
                  return (
                    <div key={cycle.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-farm-dark/60 border border-slate-200/80 dark:border-farm-border space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          {cycle.image_url && (
                            <img src={cycle.image_url} alt={cycle.crop_name} className="w-11 h-11 rounded-xl object-cover border border-slate-200" />
                          )}
                          <div>
                            <span className="font-bold text-sm text-slate-900 dark:text-white">{cycle.crop_name}</span>
                            {cycle.variety && <span className="text-xs text-slate-500 ml-1.5">({cycle.variety})</span>}
                            <p className="text-[11px] text-slate-400">
                              {cycle.farm_name} · {cycle.cultivated_area_acres || '--'} ac · Sown {new Date(cycle.sowing_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-emerald-100 dark:bg-farm-neon/20 text-emerald-700 dark:text-farm-neon">
                            {cycle.stage}
                          </span>
                          {cycle.stage !== 'harvested' && (
                            <button
                              onClick={() => advanceStage(cycle)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                            >
                              Advance →
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                        <div className="p-2 rounded-lg bg-white dark:bg-farm-card border border-slate-100 dark:border-farm-border">
                          <span className="text-slate-400 block">Inputs Used</span>
                          <strong className="text-slate-800 dark:text-white">Seed {cycle.seed_qty_kg || 0}kg · Fert {cycle.fertilizer_qty_kg || 0}kg</strong>
                        </div>
                        <div className="p-2 rounded-lg bg-white dark:bg-farm-card border border-slate-100 dark:border-farm-border">
                          <span className="text-slate-400 block">Production (Qtl)</span>
                          <strong className="text-slate-800 dark:text-white">
                            {cycle.actual_yield_qtl !== null && cycle.actual_yield_qtl !== undefined
                              ? `${cycle.actual_yield_qtl} Qtl (Actual)`
                              : `${cycle.expected_yield_qtl || 0} Qtl (Est.)`}
                          </strong>
                        </div>
                        <div className="p-2 rounded-lg bg-white dark:bg-farm-card border border-slate-100 dark:border-farm-border">
                          <span className="text-slate-400 block">Sold</span>
                          <strong className="text-slate-800 dark:text-white">{cycle.sold_qtl || 0} Qtl</strong>
                        </div>
                        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-farm-neon/10 border border-emerald-200 dark:border-farm-neon/30">
                          <span className="text-emerald-700 block">Available for Sale</span>
                          <strong className="text-emerald-800 dark:text-farm-neon">{avail} Qtl</strong>
                        </div>
                      </div>

                      {(cycle.irrigation_history || cycle.notes) && (
                        <p className="text-[11px] text-slate-500 dark:text-gray-400">
                          {cycle.irrigation_history ? `Irrigation: ${cycle.irrigation_history}. ` : ''}
                          {cycle.notes || ''}
                        </p>
                      )}

                      <div className="w-full h-1.5 bg-slate-200 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 dark:bg-farm-neon transition-all" style={{ width: `${pct}%` }} />
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          onClick={() => {
                            setHarvestTarget(cycle);
                            setHarvestForm({ actual_yield_qtl: cycle.actual_yield_qtl || cycle.expected_yield_qtl || '', actual_harvest_date: new Date().toISOString().slice(0, 10) });
                          }}
                          className="px-3 py-1 rounded-lg bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-[11px] font-bold text-slate-700 dark:text-gray-200 hover:border-emerald-400"
                        >
                          Update Harvest
                        </button>
                        {avail > 0 && (
                          <button
                            onClick={() => {
                              setSellTarget(cycle);
                              setSellForm({ quantity_qtl: String(avail), price_per_qtl: '2275', buyer_note: 'Direct Mandi Sale' });
                            }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                          >
                            Record Sale
                          </button>
                        )}
                        {(cycle.crop_name || '').toLowerCase().includes('wheat') && avail > 0 && (
                          <Link
                            to="/wheat-selling"
                            className="px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold"
                          >
                            Sell Wheat via Token →
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Summary Health Index Gauge + Water Status */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-3">Summary Health Index</h3>
            <div className="flex flex-col items-center py-3">
              <div className="relative w-36 h-20 overflow-hidden">
                <div className="w-36 h-36 rounded-full border-[14px] border-slate-100 dark:border-farm-border border-t-emerald-500 border-r-emerald-500 rotate-[-45deg]" />
              </div>
              <p className="text-3xl font-black text-slate-900 dark:text-white -mt-6">{avgHealth}%</p>
              <p className="text-xs text-slate-400 mt-1">Overall Farm Health</p>
            </div>
            <div className="space-y-2.5 mt-4 text-xs border-t border-slate-100 dark:border-farm-border pt-3">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Latest Soil pH</span>
                <span className="font-bold text-slate-900 dark:text-white">{soilLogs[0]?.ph ?? '6.8'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Soil Temp</span>
                <span className="font-bold text-slate-900 dark:text-white">{soilLogs[0]?.temperature ?? '26'}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-gray-400">Nitrogen (N)</span>
                <span className="font-bold text-slate-900 dark:text-white">{soilLogs[0]?.nitrogen ?? '140'} kg/ha</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-blue-500" /> Water Status
            </h3>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-farm-dark/60">
              <span className="text-[11px] text-slate-400 block">Soil Moisture Avg</span>
              <span className="text-2xl font-black text-emerald-600 dark:text-farm-neon">{avgMoisture}%</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/irrigation" className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-center text-xs font-bold text-blue-700 dark:text-blue-400">
                Schedules
              </Link>
              <Link to="/soil" className="p-2.5 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 text-center text-xs font-bold text-emerald-700 dark:text-farm-neon flex items-center justify-center gap-1">
                <Sliders className="w-3.5 h-3.5" /> NPK Logs
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Add Zone Modal */}
      {showZoneModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-slate-200 dark:border-farm-border">
            <button onClick={() => setShowZoneModal(false)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Add Monitoring Zone</h2>
            <form onSubmit={handleAddZone} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Zone Name *</label>
                <input type="text" required value={zoneForm.name} onChange={e => setZoneForm({...zoneForm, name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop</label>
                  <input type="text" value={zoneForm.crop_name} onChange={e => setZoneForm({...zoneForm, crop_name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Area (Acres)</label>
                  <input type="number" step="0.1" value={zoneForm.area_acres} onChange={e => setZoneForm({...zoneForm, area_acres: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Health %</label>
                  <input type="number" value={zoneForm.health_index} onChange={e => setZoneForm({...zoneForm, health_index: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Moisture %</label>
                  <input type="number" value={zoneForm.moisture_pct} onChange={e => setZoneForm({...zoneForm, moisture_pct: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Create Zone</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Crop Cycle Modal */}
      {showCycleModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-lg p-6 relative border border-slate-200 dark:border-farm-border max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowCycleModal(false)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Add Crop Production Record</h2>
            <form onSubmit={handleCreateCycle} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop Name *</label>
                  <input type="text" required value={cycleForm.crop_name} onChange={e => setCycleForm({...cycleForm, crop_name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Variety</label>
                  <input type="text" value={cycleForm.variety} onChange={e => setCycleForm({...cycleForm, variety: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Cultivated Land (Acres)</label>
                  <input type="number" step="0.1" value={cycleForm.cultivated_area_acres} onChange={e => setCycleForm({...cycleForm, cultivated_area_acres: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Sowing Date *</label>
                  <input type="date" required value={cycleForm.sowing_date} onChange={e => setCycleForm({...cycleForm, sowing_date: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Seed Used (kg)</label>
                  <input type="number" step="0.1" value={cycleForm.seed_qty_kg} onChange={e => setCycleForm({...cycleForm, seed_qty_kg: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Fertilizer Used (kg)</label>
                  <input type="number" step="0.1" value={cycleForm.fertilizer_qty_kg} onChange={e => setCycleForm({...cycleForm, fertilizer_qty_kg: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Expected Production (Qtl)</label>
                  <input type="number" step="0.1" value={cycleForm.expected_yield_qtl} onChange={e => setCycleForm({...cycleForm, expected_yield_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Actual Harvest (Qtl)</label>
                  <input type="number" step="0.1" placeholder="Optional" value={cycleForm.actual_yield_qtl} onChange={e => setCycleForm({...cycleForm, actual_yield_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Expected Harvest Date</label>
                  <input type="date" value={cycleForm.expected_harvest_date} onChange={e => setCycleForm({...cycleForm, expected_harvest_date: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop Health</label>
                  <select value={cycleForm.health_status} onChange={e => setCycleForm({...cycleForm, health_status: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                    <option value="healthy">Healthy</option>
                    <option value="needs_attention">Needs Attention</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Irrigation History</label>
                <input type="text" value={cycleForm.irrigation_history} onChange={e => setCycleForm({...cycleForm, irrigation_history: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop Photo URL & Notes</label>
                <input type="text" placeholder="Image URL (optional)" value={cycleForm.image_url} onChange={e => setCycleForm({...cycleForm, image_url: e.target.value})} className="w-full mb-2 px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                <textarea rows={2} placeholder="Field notes..." value={cycleForm.notes} onChange={e => setCycleForm({...cycleForm, notes: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Save Production Record</button>
            </form>
          </div>
        </div>
      )}

      {/* Record Sale Modal */}
      {sellTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-slate-200 dark:border-farm-border">
            <button onClick={() => setSellTarget(null)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Record Sale — {sellTarget.crop_name}</h2>
            <p className="text-xs text-slate-500 mb-4">Available for Sale: <strong>{sellTarget.available_for_sale_qtl} Qtl</strong></p>
            <form onSubmit={handleRecordSale} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Quantity Sold (Qtl) *</label>
                <input type="number" step="0.1" max={sellTarget.available_for_sale_qtl} required value={sellForm.quantity_qtl} onChange={e => setSellForm({...sellForm, quantity_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Rate (₹ / Qtl)</label>
                <input type="number" required value={sellForm.price_per_qtl} onChange={e => setSellForm({...sellForm, price_per_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Buyer / Mandi Note</label>
                <input type="text" value={sellForm.buyer_note} onChange={e => setSellForm({...sellForm, buyer_note: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Confirm Sale & Update Stock</button>
            </form>
          </div>
        </div>
      )}

      {/* Update Harvest Modal */}
      {harvestTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-slate-200 dark:border-farm-border">
            <button onClick={() => setHarvestTarget(null)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Update Harvest — {harvestTarget.crop_name}</h2>
            <form onSubmit={handleUpdateHarvest} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Actual Harvested Yield (Qtl) *</label>
                <input type="number" step="0.1" required value={harvestForm.actual_yield_qtl} onChange={e => setHarvestForm({...harvestForm, actual_yield_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Harvest Date *</label>
                <input type="date" required value={harvestForm.actual_harvest_date} onChange={e => setHarvestForm({...harvestForm, actual_harvest_date: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Save Harvest Record</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
