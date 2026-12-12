import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, AlertTriangle, MessageCircle, ShoppingBag, FileCheck, UserPlus } from 'lucide-react';
import { apiFetch, getToken } from '../../services/api';

const iconByType = {
  message: MessageCircle,
  order: ShoppingBag,
  gov: FileCheck,
  token: FileCheck,
  follow: UserPlus,
  alert: AlertTriangle
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);

  const loadNotifications = async () => {
    if (!getToken()) return;
    try {
      const [notifs, alerts] = await Promise.all([
        apiFetch('/api/notifications').catch(() => []),
        apiFetch('/api/alerts').catch(() => [])
      ]);
      const combined = [
        ...(Array.isArray(notifs) ? notifs.map(n => ({ ...n, source: 'notification' })) : []),
        ...(Array.isArray(alerts) ? alerts.slice(0, 5).map(a => ({
          id: `alert-${a.id}`,
          type: 'alert',
          title: a.title,
          message: a.message,
          link: '/alerts',
          is_read: Boolean(a.is_read),
          created_at: a.created_at,
          source: 'alert'
        })) : [])
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setItems(combined.slice(0, 10));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      loadNotifications();
    }, 30000);
    const initial = setTimeout(() => {
      loadNotifications();
    }, 0);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const unreadCount = items.filter(i => !i.is_read).length;

  const markAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'PUT' });
      setItems(prev => prev.map(i => (i.source === 'notification' ? { ...i, is_read: true } : i)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          setOpen(!open);
          if (!open) loadNotifications();
        }}
        className="relative p-2 rounded-full bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-farm-neon transition-colors shadow-sm"
        title="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 dark:bg-farm-neon text-white dark:text-farm-dark text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-farm-border flex items-center justify-between">
            <span className="font-bold text-sm text-slate-900 dark:text-white">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs font-semibold text-emerald-700 dark:text-farm-neon flex items-center gap-1 hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-farm-border">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 dark:text-gray-500">
                No notifications yet.
              </div>
            ) : (
              items.map(item => {
                const Icon = iconByType[item.type] || Bell;
                return (
                  <Link
                    key={`${item.source}-${item.id}`}
                    to={item.link || '/notifications'}
                    onClick={() => setOpen(false)}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${
                      !item.is_read ? 'bg-emerald-50/50 dark:bg-farm-neon/5' : ''
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-emerald-100/70 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 mt-0.5">{item.message}</p>
                    </div>
                    {!item.is_read && <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-farm-neon mt-1.5 shrink-0" />}
                  </Link>
                );
              })
            )}
          </div>
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block text-center py-2.5 text-xs font-bold text-emerald-700 dark:text-farm-neon bg-slate-50 dark:bg-farm-dark/50 border-t border-slate-100 dark:border-farm-border hover:underline"
          >
            View All Notifications & Alerts
          </Link>
        </div>
      )}
    </div>
  );
}
