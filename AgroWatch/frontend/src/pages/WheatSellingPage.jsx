import { useState, useEffect, useCallback } from 'react';
import { Wheat, Ticket, MapPin, Calendar, Clock, AlertTriangle, Printer, XCircle, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function WheatSellingPage() {
  const { t } = useLanguage();
  const [crops, setCrops] = useState([]);
  const [centers, setCenters] = useState([]);
  const [slotsData, setSlotsData] = useState({ daily_capacity: 40, daily_remaining: 40, slots: [] });
  const [tokens, setTokens] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    crop_cycle_id: '',
    quantity_qtl: '',
    quality_grade: 'Grade A (FAQ)',
    moisture_content_pct: '11.5',
    center_id: '',
    booking_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    time_slot: '10:00-12:00',
    vehicle_number: ''
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cycleRows, centerRows, tokenRows, regRows] = await Promise.all([
        apiFetch('/api/crop-cycles').catch(() => []),
        apiFetch('/api/gov/centers').catch(() => []),
        apiFetch('/api/gov/tokens').catch(() => []),
        apiFetch('/api/gov/registrations').catch(() => [])
      ]);

      const allCycles = Array.isArray(cycleRows) ? cycleRows : [];
      const wheatCycles = allCycles.filter(c => (c.crop_name || '').toLowerCase().includes('wheat'));
      const displayCycles = wheatCycles.length > 0 ? wheatCycles : allCycles;

      const cList = Array.isArray(centerRows) ? centerRows : [];
      setCrops(displayCycles);
      setCenters(cList);
      setTokens(Array.isArray(tokenRows) ? tokenRows : []);
      setRegistrations(Array.isArray(regRows) ? regRows : []);

      setForm(prev => ({
        ...prev,
        crop_cycle_id: prev.crop_cycle_id || (displayCycles[0] ? String(displayCycles[0].id) : ''),
        center_id: prev.center_id || (cList[0] ? String(cList[0].id) : '')
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!form.center_id || !form.booking_date) return;
    apiFetch(`/api/gov/slots?center_id=${form.center_id}&booking_date=${form.booking_date}`)
      .then(data => setSlotsData(data))
      .catch(() => {});
  }, [form.center_id, form.booking_date]);

  const selectedCrop = crops.find(c => String(c.id) === String(form.crop_cycle_id));
  const availableQtl = selectedCrop ? Number(selectedCrop.available_for_sale_qtl || 0) : 0;

  const handleBookWheatToken = async (e) => {
    e.preventDefault();
    const qty = Number(form.quantity_qtl);
    if (!selectedCrop) {
      alert('Please add a Wheat crop record in My Crops first.');
      return;
    }
    if (qty <= 0 || qty > availableQtl) {
      alert(`Invalid quantity. Available ${selectedCrop.crop_name} quantity is ${availableQtl} Qtl.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/gov/tokens', {
        method: 'POST',
        body: JSON.stringify({
          crop_cycle_id: selectedCrop.id,
          center_id: Number(form.center_id),
          crop_name: selectedCrop.crop_name,
          booking_date: form.booking_date,
          time_slot: form.time_slot,
          quantity_qtl: qty,
          quality_grade: form.quality_grade,
          vehicle_number: form.vehicle_number
        })
      });
      alert(`Procurement Token Booked (Demo Simulation)!\nToken: ${res.token_code}\nQueue #${res.queue_number}`);
      setForm(prev => ({ ...prev, quantity_qtl: '', vehicle_number: '' }));
      loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this token booking? Your reserved wheat quantity will be restored.')) return;
    try {
      await apiFetch(`/api/gov/tokens/${id}/cancel`, { method: 'PUT' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Wheat className="w-7 h-7 text-amber-600" />
              Wheat Selling & Procurement Token · गेहूं बिक्री
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
              Sell harvested wheat directly from your My Crops inventory and book a procurement center slot.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold self-start">
            Demo / Simulation Mode
          </span>
        </div>
        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{t('demo.notice')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Wheat Selling & Slot Booking Form */}
        <form onSubmit={handleBookWheatToken} className="lg:col-span-5 bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-4 h-fit">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Book Wheat Selling Token</h2>

          {crops.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <p className="text-xs text-slate-600">No wheat or crop production records found in My Crops.</p>
              <Link to="/crop-management" className="inline-block text-xs font-bold text-emerald-700 hover:underline">
                + Add Wheat in My Crops First →
              </Link>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">1. Select Wheat / Crop Lot *</label>
                <select
                  required
                  value={form.crop_cycle_id}
                  onChange={(e) => setForm({ ...form, crop_cycle_id: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                >
                  {crops.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.crop_name} {c.variety ? `(${c.variety})` : ''} · Avail: {c.available_for_sale_qtl ?? 0} Qtl
                    </option>
                  ))}
                </select>
                {selectedCrop && (
                  <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-farm-dark/50">
                      <span className="text-slate-400 block">Total Yield</span>
                      <strong className="text-slate-800 dark:text-white">{selectedCrop.actual_yield_qtl ?? selectedCrop.expected_yield_qtl ?? 0} Qtl</strong>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-farm-dark/50">
                      <span className="text-slate-400 block">Sold</span>
                      <strong className="text-slate-800 dark:text-white">{selectedCrop.sold_qtl ?? 0} Qtl</strong>
                    </div>
                    <div className="p-2 rounded-lg bg-emerald-50 dark:bg-farm-neon/10">
                      <span className="text-emerald-700 block">Available</span>
                      <strong className="text-emerald-800 dark:text-farm-neon">{availableQtl} Qtl</strong>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Quantity to Sell (Qtl) *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max={Math.max(0.5, availableQtl)}
                    required
                    value={form.quantity_qtl}
                    onChange={(e) => setForm({ ...form, quantity_qtl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Quality / Grade *</label>
                  <select
                    value={form.quality_grade}
                    onChange={(e) => setForm({ ...form, quality_grade: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Grade A (FAQ)">Grade A (FAQ)</option>
                    <option value="Sharbati Premium">Sharbati Premium</option>
                    <option value="Lokwan Standard">Lokwan Standard</option>
                    <option value="Grade B">Grade B</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">2. Procurement Center *</label>
                <select
                  required
                  value={form.center_id}
                  onChange={(e) => setForm({ ...form, center_id: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                >
                  {centers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.district})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={form.booking_date}
                    onChange={(e) => setForm({ ...form, booking_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Time Slot *</label>
                  <select
                    value={form.time_slot}
                    onChange={(e) => setForm({ ...form, time_slot: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                  >
                    {(slotsData.slots.length > 0 ? slotsData.slots : [{ time_slot: '10:00-12:00', remaining: 8 }]).map(s => (
                      <option key={s.time_slot} value={s.time_slot} disabled={s.remaining <= 0}>
                        {s.time_slot} ({s.remaining} left)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Vehicle / Tractor No. (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. MP-04-AG-4521"
                  value={form.vehicle_number}
                  onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || availableQtl <= 0}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-sm"
              >
                {submitting ? 'Booking Token...' : availableQtl <= 0 ? 'No Wheat Stock Available' : 'Generate Procurement Token'}
              </button>
            </>
          )}
        </form>

        {/* Token Receipts & Registration Status */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-emerald-600" /> My Procurement Tokens ({tokens.length})
            </h2>
            {loading ? (
              <div className="bg-white dark:bg-farm-card rounded-2xl p-10 text-center text-slate-400">Loading tokens...</div>
            ) : tokens.length === 0 ? (
              <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-10 text-center text-slate-400 text-sm">
                No procurement tokens booked yet.
              </div>
            ) : (
              tokens.map(tkn => (
                <div key={tkn.id} className="bg-white dark:bg-farm-card rounded-2xl border-2 border-dashed border-emerald-300 dark:border-farm-neon/40 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-black text-emerald-700 dark:text-farm-neon">{tkn.token_code}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-farm-dark text-slate-700 dark:text-gray-200">
                        Queue #{tkn.queue_number}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800">Demo</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 uppercase">{tkn.status}</span>
                    </div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-emerald-600" /> {tkn.center_name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-gray-400 flex flex-wrap gap-3">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(tkn.booking_date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {tkn.time_slot}</span>
                      <span>{tkn.crop_name} · {tkn.quantity_qtl} Qtl ({tkn.quality_grade || 'Grade A'})</span>
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-farm-dark text-slate-700 dark:text-gray-200 text-xs font-bold inline-flex items-center gap-1">
                      <Printer className="w-3.5 h-3.5" /> Print Receipt
                    </button>
                    {tkn.status === 'booked' && (
                      <button onClick={() => handleCancel(tkn.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold inline-flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {registrations.length > 0 && (
            <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Linked Crop Registrations
              </h3>
              <div className="space-y-2 text-xs">
                {registrations.map(r => (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-farm-dark/50 flex justify-between items-center">
                    <span><strong>{r.registration_code}</strong> · {r.crop_name} ({r.expected_quantity_qtl} Qtl)</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase text-[10px]">{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
