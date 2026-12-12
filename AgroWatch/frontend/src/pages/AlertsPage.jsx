import { useState, useEffect } from 'react';
import { Bell, AlertTriangle, CloudRain, Bug, TrendingUp, Droplets, CheckCircle } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` };
      const res = await fetch('/api/alerts', { headers });
      const data = await res.json();
      setAlerts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await fetch(`/api/alerts/${id}/read`, { 
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
    } catch (err) {
      console.error('Error marking alert as read:', err);
    }
  };

  const typeIcons = {
    weather: CloudRain,
    pest: Bug,
    market: TrendingUp,
    irrigation: Droplets,
    general: Bell
  };

  const severityColors = {
    low: 'border-blue-500/30 bg-blue-500/10',
    medium: 'border-yellow-500/30 bg-yellow-500/10',
    high: 'border-orange-500/30 bg-orange-500/10',
    critical: 'border-red-500/30 bg-red-500/10'
  };

  const severityBadge = {
    low: 'bg-blue-500/20 text-blue-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    high: 'bg-orange-500/20 text-orange-400',
    critical: 'bg-red-500/20 text-red-400'
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white glow-text flex items-center gap-3">
            <div className="p-2 bg-farm-neon/10 rounded-xl border border-farm-neon/30 hover:shadow-[0_0_15px_rgba(44,253,154,0.2)] transition-shadow">
              <Bell className="w-7 h-7 text-farm-neon" />
            </div>
            Alerts & Notifications
          </h1>
          <p className="text-gray-400 mt-1">
            {unreadCount > 0 ? `You have ${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400"><p className="font-medium">Loading alerts...</p></div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No alerts right now</p>
          <p className="text-sm mt-1">We'll notify you when something needs your attention</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map(alert => {
            const Icon = typeIcons[alert.type] || Bell;
            return (
              <div key={alert.id}
                className={`p-5 rounded-2xl border transition-all ${alert.is_read ? 'bg-farm-card/50 border-farm-border opacity-70' : severityColors[alert.severity] || 'bg-farm-card/80 border-farm-border'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${alert.is_read ? 'bg-farm-dark/50' : 'bg-farm-card border border-farm-border'}`}>
                    <Icon className={`w-5 h-5 ${alert.is_read ? 'text-gray-500' : 'text-farm-neon'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-bold ${alert.is_read ? 'text-gray-400' : 'text-white'}`}>{alert.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${severityBadge[alert.severity] || 'bg-gray-800 text-gray-300'}`}>
                        {alert.severity}
                      </span>
                      {!alert.is_read && <span className="w-2 h-2 bg-farm-neon glow-box rounded-full"></span>}
                    </div>
                    <p className={`text-sm ${alert.is_read ? 'text-gray-500' : 'text-gray-300'}`}>{alert.message}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-400">{new Date(alert.created_at).toLocaleString()}</span>
                      {!alert.is_read && (
                        <button onClick={() => markAsRead(alert.id)}
                          className="flex items-center gap-1 text-xs font-medium text-farm-neon hover:glow-text transition-all">
                          <CheckCircle className="w-3.5 h-3.5" /> Mark as read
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
