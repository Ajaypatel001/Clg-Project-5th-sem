import { useState, useEffect } from 'react';
import { Wallet, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function PaymentsPage() {
  const { t } = useLanguage();
  const [data, setData] = useState({ payments: [], seedOrders: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/payments/my')
      .then(res => setData({ payments: res.payments || [], seedOrders: res.seedOrders || [] }))
      .catch(err => console.error('Error loading payments:', err))
      .finally(() => setLoading(false));
  }, []);

  const totalCredited = data.payments
    .filter(p => p.status === 'credited')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  const totalPending = data.payments
    .filter(p => p.status === 'pending')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-6 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Wallet className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
              My Payments & Receipts · मेरे भुगतान
            </h1>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
              Track fertilizer bookings, seed marketplace orders, and wheat procurement payouts.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold self-start">
            Demo Ledger
          </span>
        </div>
        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{t('demo.notice')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Credited / Received (Demo)</p>
          <p className="text-3xl font-black text-emerald-700 dark:text-farm-neon mt-1">₹{totalCredited.toLocaleString()}</p>
        </div>
        <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"><Clock className="w-4 h-4 text-amber-500" /> Pending Settlements (Demo)</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">₹{totalPending.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-base text-slate-900 dark:text-white">Transactions Ledger</h2>
        {loading ? (
          <p className="text-sm text-slate-400 py-8 text-center">Loading payment records...</p>
        ) : data.payments.length === 0 && data.seedOrders.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">No payments or payouts recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {data.payments.map(p => (
              <div key={p.id} className="p-4 rounded-xl bg-slate-50 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{p.payment_ref}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">{p.category.replace('_', ' ')}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800">Demo</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">{p.notes || p.reference_code}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-black text-slate-900 dark:text-white">₹{Number(p.amount).toLocaleString()}</p>
                  <span className="text-[11px] font-bold uppercase text-emerald-700">{p.status}</span>
                </div>
              </div>
            ))}
            {data.seedOrders.map(o => (
              <div key={`ord-${o.id}`} className="p-4 rounded-xl bg-slate-50 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{o.order_number}</span>
                  <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 uppercase">Seed {o.role_type}</span>
                  <p className="text-xs text-slate-500 mt-0.5">Method: {o.payment_method}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-black text-slate-900 dark:text-white">₹{Number(o.total_amount).toLocaleString()}</p>
                  <span className="text-[11px] font-bold uppercase text-slate-600">{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
