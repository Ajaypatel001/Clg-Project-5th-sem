import { useState, useEffect } from 'react';
import { Landmark, FileCheck, Ticket, Calendar, Clock, MapPin, CheckCircle2, XCircle, Printer } from 'lucide-react';
import { apiFetch } from '../services/api';

const TIME_SLOTS = ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00'];

export default function GovPortalPage() {
  const [tab, setTab] = useState('schemes');
  const [schemes, setSchemes] = useState([]);
  const [centers, setCenters] = useState([]);
  const [farms, setFarms] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  const [regForm, setRegForm] = useState({
    farm_id: '', scheme_id: '', crop_name: 'Wheat', variety: '', season: 'Rabi 2026',
    survey_number: '', village_tehsil: '', area_acres: '', expected_quantity_qtl: '', bank_last4: ''
  });

  const [tokenForm, setTokenForm] = useState({
    registration_id: '', center_id: '', crop_name: 'Wheat',
    booking_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    time_slot: '10:00-12:00', quantity_qtl: '', vehicle_number: ''
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, c, f, r, t] = await Promise.all([
        apiFetch('/api/gov/schemes').catch(() => []),
        apiFetch('/api/gov/centers').catch(() => []),
        apiFetch('/api/farms').catch(() => []),
        apiFetch('/api/gov/registrations').catch(() => []),
        apiFetch('/api/gov/tokens').catch(() => [])
      ]);
      setSchemes(Array.isArray(s) ? s : []);
      setCenters(Array.isArray(c) ? c : []);
      setFarms(Array.isArray(f) ? f : []);
      setRegistrations(Array.isArray(r) ? r : []);
      setTokens(Array.isArray(t) ? t : []);

      if (Array.isArray(s) && s[0] && !regForm.scheme_id) {
        setRegForm(prev => ({ ...prev, scheme_id: String(s[0].id) }));
      }
      if (Array.isArray(c) && c[0] && !tokenForm.center_id) {
        setTokenForm(prev => ({ ...prev, center_id: String(c[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitRegistration = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/gov/registrations', { method: 'POST', body: JSON.stringify(regForm) });
      alert(`Registration submitted! Code: ${res.registration_code}`);
      setRegForm(prev => ({ ...prev, survey_number: '', area_acres: '', expected_quantity_qtl: '', bank_last4: '' }));
      loadAll();
      setTab('registrations');
    } catch (err) {
      alert(err.message);
    }
  };

  const submitToken = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/gov/tokens', { method: 'POST', body: JSON.stringify(tokenForm) });
      alert(`Token confirmed! Token: ${res.token_code} (Queue #${res.queue_number})`);
      setTokenForm(prev => ({ ...prev, quantity_qtl: '', vehicle_number: '' }));
      loadAll();
      setTab('tokens');
    } catch (err) {
      alert(err.message);
    }
  };

  const cancelToken = async (id) => {
    if (!confirm('Cancel this procurement token?')) return;
    try {
      await apiFetch(`/api/gov/tokens/${id}/cancel`, { method: 'PUT' });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Landmark className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
              Government Crop Registration & Mandi Token Portal
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
              Register planted crops for MSP procurement / crop insurance and book digital mandi queue tokens.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'schemes', label: 'Schemes' },
              { id: 'registrations', label: `Crop Registration (${registrations.length})` },
              { id: 'tokens', label: `Token Booking (${tokens.length})` }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  tab === t.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-farm-dark text-slate-700 dark:text-gray-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl p-12 text-center text-slate-400">Loading government portal...</div>
      ) : tab === 'schemes' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {schemes.map(s => (
            <div key={s.id} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon">
                    {s.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 uppercase">{s.status}</span>
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-xs text-emerald-700 dark:text-farm-neon mt-0.5">{s.department}</p>
                <p className="text-sm text-slate-600 dark:text-gray-300 mt-3">{s.benefits}</p>
                <p className="text-xs text-slate-400 mt-2">Eligibility: {s.eligibility}</p>
              </div>
              <button
                onClick={() => {
                  setRegForm(prev => ({ ...prev, scheme_id: String(s.id), season: s.season || 'Rabi 2026' }));
                  setTab('registrations');
                }}
                className="w-full py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Register Crop Under Scheme →
              </button>
            </div>
          ))}
        </div>
      ) : tab === 'registrations' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={submitRegistration} className="lg:col-span-5 bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-3 h-fit">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-600" /> New Crop Registration
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Government Scheme</label>
              <select value={regForm.scheme_id} onChange={e => setRegForm({...regForm, scheme_id: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                {schemes.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Linked Farm</label>
                <select value={regForm.farm_id} onChange={e => setRegForm({...regForm, farm_id: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                  <option value="">Select Farm (Optional)</option>
                  {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop Name *</label>
                <input type="text" required value={regForm.crop_name} onChange={e => setRegForm({...regForm, crop_name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Variety</label>
                <input type="text" placeholder="e.g. HD-3226" value={regForm.variety} onChange={e => setRegForm({...regForm, variety: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Season *</label>
                <input type="text" required value={regForm.season} onChange={e => setRegForm({...regForm, season: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Khasra / Survey No. *</label>
                <input type="text" required placeholder="e.g. 142/2B" value={regForm.survey_number} onChange={e => setRegForm({...regForm, survey_number: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Village / Tehsil *</label>
                <input type="text" required placeholder="e.g. Sehore, MP" value={regForm.village_tehsil} onChange={e => setRegForm({...regForm, village_tehsil: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Area (Acres) *</label>
                <input type="number" step="0.1" required value={regForm.area_acres} onChange={e => setRegForm({...regForm, area_acres: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Est. Qty (Qtl) *</label>
                <input type="number" step="0.1" required value={regForm.expected_quantity_qtl} onChange={e => setRegForm({...regForm, expected_quantity_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Linked Bank Account (Last 4 digits)</label>
              <input type="text" maxLength={4} placeholder="e.g. 4821" value={regForm.bank_last4} onChange={e => setRegForm({...regForm, bank_last4: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
              Submit Registration
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">My Submitted Registrations</h2>
            {registrations.length === 0 ? (
              <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-10 text-center text-slate-400 text-sm">
                No crop registrations submitted yet.
              </div>
            ) : registrations.map(reg => (
              <div key={reg.id} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{reg.registration_code}</span>
                    <span className="text-xs text-slate-400 ml-2">{reg.scheme_title || 'Gov Scheme'}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    reg.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                    reg.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {reg.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-gray-200">
                  <strong>{reg.crop_name}</strong> ({reg.area_acres} Acres · Est. {reg.expected_quantity_qtl} Qtl) · Survey #{reg.survey_number} ({reg.village_tehsil})
                </p>
                {reg.admin_remarks && <p className="text-xs text-slate-500 italic">Officer Note: {reg.admin_remarks}</p>}
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setTokenForm(prev => ({
                        ...prev,
                        registration_id: String(reg.id),
                        crop_name: reg.crop_name,
                        quantity_qtl: reg.expected_quantity_qtl
                      }));
                      setTab('tokens');
                    }}
                    className="text-xs font-bold text-emerald-700 dark:text-farm-neon hover:underline"
                  >
                    Book Procurement Token for this Registration →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={submitToken} className="lg:col-span-5 bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-3 h-fit">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-5 h-5 text-emerald-600" /> Book Mandi Token
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Procurement Center *</label>
              <select required value={tokenForm.center_id} onChange={e => setTokenForm({...tokenForm, center_id: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                {centers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.district})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Link Crop Registration (Optional)</label>
              <select value={tokenForm.registration_id} onChange={e => setTokenForm({...tokenForm, registration_id: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                <option value="">Direct Token</option>
                {registrations.map(r => <option key={r.id} value={r.id}>{r.registration_code} — {r.crop_name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop *</label>
                <input type="text" required value={tokenForm.crop_name} onChange={e => setTokenForm({...tokenForm, crop_name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Quantity (Qtl) *</label>
                <input type="number" step="0.1" required value={tokenForm.quantity_qtl} onChange={e => setTokenForm({...tokenForm, quantity_qtl: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Booking Date *</label>
                <input type="date" required value={tokenForm.booking_date} onChange={e => setTokenForm({...tokenForm, booking_date: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Time Slot *</label>
                <select value={tokenForm.time_slot} onChange={e => setTokenForm({...tokenForm, time_slot: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                  {TIME_SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Vehicle / Tractor No. (Optional)</label>
              <input type="text" placeholder="e.g. MP-04-AB-1234" value={tokenForm.vehicle_number} onChange={e => setTokenForm({...tokenForm, vehicle_number: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
              Generate Mandi Token
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">My Digital Procurement Tokens</h2>
            {tokens.length === 0 ? (
              <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-10 text-center text-slate-400 text-sm">
                No mandi tokens booked yet.
              </div>
            ) : tokens.map(t => (
              <div key={t.id} className="bg-white dark:bg-farm-card rounded-2xl border-2 border-dashed border-emerald-300 dark:border-farm-neon/40 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-emerald-700 dark:text-farm-neon">{t.token_code}</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-farm-dark text-slate-700 dark:text-gray-300">
                      Queue #{t.queue_number}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                      t.status === 'booked' ? 'bg-blue-100 text-blue-700' :
                      t.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                      t.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-emerald-600" /> {t.center_name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-gray-400 flex flex-wrap gap-3">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(t.booking_date).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t.time_slot}</span>
                    <span>{t.crop_name} · {t.quantity_qtl} Qtl</span>
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-farm-dark text-slate-700 dark:text-gray-200 text-xs font-bold inline-flex items-center gap-1">
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  {t.status === 'booked' && (
                    <button onClick={() => cancelToken(t.id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold inline-flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
