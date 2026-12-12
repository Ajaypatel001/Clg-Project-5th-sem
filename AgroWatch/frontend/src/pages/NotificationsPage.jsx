import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, AlertTriangle, MessageCircle, ShoppingBag, FileCheck, UserPlus, CheckCircle } from 'lucide-react';
import { apiFetch } from '../services/api';

const typeIcon = {
  message: MessageCircle,
  order: ShoppingBag,
  gov: FileCheck,
  token: FileCheck,
  follow: UserPlus,
  alert: AlertTriangle
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [n, a] = await Promise.all([
        apiFetch('/api/notifications').catch(() => []),
        apiFetch('/api/alerts').catch(() => [])
      ]);
      setNotifications(Array.isArray(n) ? n : []);
      setAlerts(Array.isArray(a) ? a : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const markAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'PUT' });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const markAlertRead = async (id) => {
    try {
      await apiFetch(`/api/alerts/${id}/read`, { method: 'PUT' });
      setAlerts(prev => prev.map(a => (a.id === id ? { ...a, is_read: true } : a)));
    } catch (err) {
      console.error(err);
    }
  };

  const markNotifRead = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PUT' });
      setNotifications(prev => prev.map(n => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (err) {
      console.error(err);
    }
  };

  const combined = [
    ...notifications.map(n => ({ ...n, kind: 'notification' })),
    ...alerts.map(a => ({ ...a, type: 'alert', kind: 'alert' }))
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const displayed = tab === 'all' ? combined : tab === 'activity' ? combined.filter(i => i.kind === 'notification') : combined.filter(i => i.kind === 'alert');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
            Communication & Notifications
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Order updates, social interactions, government tokens, and farm alerts
          </p>
        </div>
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
        >
          <CheckCheck className="w-4 h-4" /> Mark Activity Read
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { id: 'all', label: `All (${combined.length})` },
          { id: 'activity', label: `Activity (${notifications.length})` },
          { id: 'alerts', label: `Farm Alerts (${alerts.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-emerald-600 text-white'
                : 'bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl p-12 text-center text-slate-400">Loading notifications...</div>
      ) : displayed.length === 0 ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-12 text-center text-slate-400">
          <Bell className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="font-medium">No notifications found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map(item => {
            const Icon = typeIcon[item.type] || Bell;
            return (
              <div
                key={`${item.kind}-${item.id}`}
                className={`p-4 rounded-2xl border transition-all bg-white dark:bg-farm-card ${
                  item.is_read
                    ? 'border-slate-200/70 dark:border-farm-border opacity-75'
                    : 'border-emerald-300 dark:border-farm-neon/40 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</h3>
                      <span className="text-[11px] text-slate-400">{new Date(item.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-gray-300 mt-1">{item.message}</p>
                    <div className="flex items-center gap-4 mt-2">
                      {item.link && (
                        <Link to={item.link} className="text-xs font-bold text-emerald-700 dark:text-farm-neon hover:underline">
                          Open →
                        </Link>
                      )}
                      {!item.is_read && (
                        <button
                          onClick={() => (item.kind === 'alert' ? markAlertRead(item.id) : markNotifRead(item.id))}
                          className="text-xs font-semibold text-slate-500 hover:text-emerald-700 flex items-center gap-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
