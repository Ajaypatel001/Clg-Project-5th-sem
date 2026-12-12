import { useState, useEffect, useCallback } from 'react';
import { FlaskConical, MapPin, Calendar, Clock, CheckCircle2, XCircle, AlertTriangle, Package } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const TIME_SLOTS = ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00'];

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800',
  Approved: 'bg-blue-100 text-blue-800',
  'Ready for Collection': 'bg-indigo-100 text-indigo-800',
  Collected: 'bg-emerald-100 text-emerald-800',
  Rejected: 'bg-red-100 text-red-700',
  Cancelled: 'bg-slate-200 text-slate-600'
};

export default function FertilizerBookingPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [centers, setCenters] = useState([]);
  const [crops, setCrops] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    crop_cycle_id: '',
    product_id: '',
    center_id: '',
    quantity: 2,
    collection_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    time_slot: '10:00-12:00'
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, ctrs, myCrops, myBookings] = await Promise.all([
        apiFetch('/api/fertilizers/products').catch(() => []),
        apiFetch('/api/fertilizers/centers').catch(() => []),
        apiFetch('/api/crop-cycles').catch(() => []),
        apiFetch('/api/fertilizers/bookings').catch(() => [])
      ]);
      const pList = Array.isArray(prods) ? prods : [];
      const cList = Array.isArray(ctrs) ? ctrs : [];
      setProducts(pList);
      setCenters(cList);
      setCrops(Array.isArray(myCrops) ? myCrops : []);
      setBookings(Array.isArray(myBookings) ? myBookings : []);

      setForm(prev => ({
        ...prev,
        product_id: prev.product_id || (pList[0] ? String(pList[0].id) : ''),
        center_id: prev.center_id || (cList[0] ? String(cList[0].id) : '')
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedCenter = centers.find(c => String(c.id) === String(form.center_id));
  const selectedProduct = products.find(p => String(p.id) === String(form.product_id));
  const stockEntry = selectedCenter?.stocks?.find(s => String(s.product_id) === String(form.product_id));
  const availableStock = stockEntry ? Number(stockEntry.stock_qty) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(form.quantity) > availableStock) {
      alert(`Only ${availableStock} units available at ${selectedCenter?.name || 'this center'}.`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/fertilizers/bookings', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      alert(`Fertilizer Booking Confirmed (Demo Mode)!\nReference: ${res.booking_ref}`);
      loadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this fertilizer booking and release reserved stock?')) return;
    try {
      await apiFetch(`/api/fertilizers/bookings/${id}/cancel`, { method: 'PUT' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header + Demo Disclaimer */}
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <FlaskConical className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
              Fertilizer Booking · खाद बुकिंग
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
              Reserve Urea, DAP, NPK, or Potash for your registered crops from nearby distribution centers.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold self-start">
            Demo / Local Simulation
          </span>
        </div>
        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{t('demo.notice')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-4 h-fit">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Book Fertilizer Stock</h2>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">1. Select Registered Crop (मेरी फसल)</label>
            <select
              value={form.crop_cycle_id}
              onChange={(e) => setForm({ ...form, crop_cycle_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
            >
              <option value="">General / All Crops</option>
              {crops.map(c => (
                <option key={c.id} value={c.id}>{c.crop_name} ({c.farm_name}) — {c.stage}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">2. Fertilizer Product (खाद चुनें) *</label>
            <select
              required
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.type}) — ₹{Number(p.price_per_unit).toFixed(0)}/{p.unit}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">3. Distribution Center (वितरण केंद्र) *</label>
            <select
              required
              value={form.center_id}
              onChange={(e) => setForm({ ...form, center_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
            >
              {centers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.district})</option>
              ))}
            </select>
            {selectedCenter && (
              <div className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/60 border border-slate-100 dark:border-farm-border flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1"><Package className="w-3.5 h-3.5 text-emerald-600" /> Center Stock</span>
                <span className={`font-bold ${availableStock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {availableStock} {selectedProduct?.unit || 'Units'} Available
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Quantity *</label>
              <input
                type="number"
                min={1}
                max={Math.max(1, availableStock)}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-farm-border bg-white dark:bg-farm-dark text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Collection Date *</label>
              <input
                type="date"
                required
                value={form.collection_date}
                onChange={(e) => setForm({ ...form, collection_date: e.target.value })}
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
                {TIME_SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </div>
          </div>

          {selectedProduct && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 border border-emerald-200 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700 dark:text-gray-200">Estimated Total (Demo)</span>
              <span className="font-black text-emerald-700 dark:text-farm-neon">
                ₹{(Number(selectedProduct.price_per_unit) * Number(form.quantity || 0)).toFixed(2)}
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || availableStock <= 0}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-sm transition-colors"
          >
            {submitting ? 'Reserving Stock...' : 'Submit Fertilizer Booking'}
          </button>
        </form>

        {/* Booking History & Status Tracker */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">My Fertilizer Bookings ({bookings.length})</h2>
          {loading ? (
            <div className="bg-white dark:bg-farm-card rounded-2xl p-10 text-center text-slate-400">Loading fertilizer bookings...</div>
          ) : bookings.length === 0 ? (
            <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-10 text-center text-slate-400 text-sm">
              No fertilizer bookings yet. Reserve urea, DAP, or NPK using the form.
            </div>
          ) : (
            bookings.map(b => {
              const canCancel = ['Pending', 'Approved', 'Ready for Collection'].includes(b.status);
              return (
                <div key={b.id} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-emerald-700 dark:text-farm-neon">{b.booking_ref}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE[b.status] || 'bg-slate-100 text-slate-700'}`}>
                        {b.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-semibold">Demo</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">₹{Number(b.total_amount).toFixed(2)}</span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {b.product_name} × {b.quantity} ({b.unit}) {b.crop_name ? `· For ${b.crop_name}` : ''}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-gray-400">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {b.center_name} ({b.district})</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(b.collection_date).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {b.time_slot}</span>
                  </div>
                  {b.admin_remarks && <p className="text-xs text-slate-500 italic">Center Note: {b.admin_remarks}</p>}

                  <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-farm-border">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Booked {new Date(b.created_at).toLocaleDateString()}
                    </span>
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
