import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, ShoppingBag, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '../services/api';

export default function MyOrdersPage() {
  const [data, setData] = useState({ buying: [], selling: [] });
  const [tab, setTab] = useState('buying');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/marketplace/orders/my');
      setData({ buying: res.buying || [], selling: res.selling || [] });
    } catch (err) {
      console.error('Error loading orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await apiFetch(`/api/marketplace/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      loadOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const orders = tab === 'buying' ? data.buying : data.selling;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <PackageCheck className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
            Seed Orders & Fulfillment
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Track your seed purchases and manage incoming buyer orders</p>
        </div>
        <Link to="/marketplace" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold">
          <ShoppingBag className="w-4 h-4" /> Browse Marketplace
        </Link>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab('buying')}
          className={`px-4 py-2 rounded-full text-xs font-bold ${
            tab === 'buying' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300'
          }`}
        >
          My Purchases ({data.buying.length})
        </button>
        <button
          onClick={() => setTab('selling')}
          className={`px-4 py-2 rounded-full text-xs font-bold ${
            tab === 'selling' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300'
          }`}
        >
          Orders Received ({data.selling.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl p-12 text-center text-slate-400">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-12 text-center text-slate-400">
          No orders in this tab yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">{order.order_number}</span>
                  <span className="text-xs text-slate-400 ml-2">{new Date(order.created_at).toLocaleDateString()}</span>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                    {tab === 'buying' ? `Seller: ${order.seller_name}` : `Buyer: ${order.buyer_name} (${order.contact_phone})`} · {order.delivery_address}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-700 dark:text-farm-neon">₹{Number(order.total_amount).toFixed(2)}</span>
                  <span className="block text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon mt-1">
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-farm-border pt-2 space-y-1">
                {(order.items || []).map(item => (
                  <div key={item.id} className="flex justify-between text-xs text-slate-600 dark:text-gray-300">
                    <span>{item.title} × {item.quantity} {item.unit}</span>
                    <span>₹{(Number(item.unit_price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {tab === 'selling' && order.status === 'pending' && (
                  <button onClick={() => updateStatus(order.id, 'confirmed')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
                  </button>
                )}
                {tab === 'selling' && order.status === 'confirmed' && (
                  <button onClick={() => updateStatus(order.id, 'dispatched')} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Dispatch
                  </button>
                )}
                {tab === 'selling' && order.status === 'dispatched' && (
                  <button onClick={() => updateStatus(order.id, 'delivered')} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold">
                    Mark Delivered
                  </button>
                )}
                {order.status === 'pending' && (
                  <button onClick={() => updateStatus(order.id, 'cancelled')} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold inline-flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
