import { Droplets, Settings, Power, Plus, X, Trash2 } from 'lucide-react';
import Card from '../components/Card';
import { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

export default function IrrigationPage() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ plot_name: 'Zone A', crop_name: 'Wheat', next_irrigation: '', duration_minutes: 45, water_liters: 500, auto_mode: true });

  const loadSchedules = async () => {
    try {
      const data = await apiFetch('/api/irrigation');
      setSchedules(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching irrigation schedules:', err);
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiFetch('/api/irrigation')
      .then(data => { if (active) setSchedules(Array.isArray(data) ? data : []); })
      .catch(err => {
        console.error('Error fetching irrigation schedules:', err);
        if (active) setSchedules([]);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/irrigation', { method: 'POST', body: JSON.stringify(form) });
      setShowModal(false);
      setForm({ plot_name: 'Zone A', crop_name: 'Wheat', next_irrigation: '', duration_minutes: 45, water_liters: 500, auto_mode: true });
      loadSchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleStatus = async (schedule, nextStatus) => {
    try {
      await apiFetch(`/api/irrigation/${schedule.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      loadSchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/api/irrigation/${id}`, { method: 'DELETE' });
      loadSchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  const activePump = schedules.find(s => s.status === 'active');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
            <Droplets className="w-8 h-8 mr-3 text-blue-500" />
            Smart Irrigation Control
          </h1>
          <p className="text-slate-500 dark:text-gray-400 mt-1">Manage water schedules based on AI recommendations and real-time soil moisture.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Schedule
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Current Status & Pump Control" icon={Droplets} className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/40 dark:to-farm-dark border-blue-200 dark:border-blue-500/20">
           <div className="flex flex-col h-full justify-center text-center p-6">
             <div className="mx-auto bg-blue-100 dark:bg-blue-500/20 rounded-full p-6 mb-4 relative">
               <Droplets className={`w-16 h-16 text-blue-500 ${activePump ? 'animate-bounce' : 'animate-pulse'}`} />
               <div className={`absolute top-2 right-2 w-4 h-4 rounded-full border-2 border-white dark:border-farm-dark ${activePump ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
             </div>
             <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
               {activePump ? `Irrigating: ${activePump.plot_name}` : 'Ready for Irrigation'}
             </h2>
             <p className="text-slate-600 dark:text-gray-300 mb-6 max-w-sm mx-auto text-sm">
               {activePump
                 ? `Pump active for ${activePump.crop_name} (${activePump.duration_minutes} mins target).`
                 : 'Trigger any scheduled zone pump or create a new smart irrigation schedule.'}
             </p>
             
             <div className="flex space-x-3 max-w-sm mx-auto w-full">
               {activePump ? (
                 <button
                   onClick={() => toggleStatus(activePump, 'completed')}
                   className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center"
                 >
                   <Power className="w-5 h-5 mr-2" /> Complete / Stop Pump
                 </button>
               ) : schedules[0] ? (
                 <button
                   onClick={() => toggleStatus(schedules[0], 'active')}
                   className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center"
                 >
                   <Power className="w-5 h-5 mr-2" /> Start {schedules[0].plot_name}
                 </button>
               ) : (
                 <button
                   onClick={() => setShowModal(true)}
                   className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center"
                 >
                   <Plus className="w-5 h-5 mr-2" /> Create First Schedule
                 </button>
               )}
             </div>
           </div>
        </Card>

        <Card title="Irrigation Schedules" icon={Settings}>
          <div className="space-y-3">
            {loading ? <p className="text-sm text-gray-400">Loading schedules...</p> : schedules.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-gray-400 py-4 text-center">No irrigation schedules yet.</p>
            ) : schedules.map((schedule) => (
              <div key={schedule.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-farm-dark/50 border border-slate-200 dark:border-farm-border rounded-xl gap-3">
                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-900 dark:text-gray-200 truncate">{schedule.plot_name} ({schedule.crop_name})</h4>
                  <p className="text-xs text-slate-500 dark:text-gray-400">
                    {new Date(schedule.next_irrigation).toLocaleString()} · {schedule.duration_minutes}m · {schedule.water_liters}L
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleStatus(schedule, schedule.status === 'active' ? 'completed' : 'active')}
                    className={`px-3 py-1 text-xs font-bold rounded-full ${
                      schedule.status === 'active'
                        ? 'bg-amber-100 text-amber-700'
                        : schedule.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {schedule.status.toUpperCase()}
                  </button>
                  <button onClick={() => handleDelete(schedule.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            
            <button
              onClick={() => setShowModal(true)}
              className="w-full flex justify-center items-center p-3.5 border border-dashed border-emerald-400 dark:border-farm-border rounded-xl text-sm font-bold text-emerald-700 dark:text-farm-neon hover:bg-emerald-50 dark:hover:bg-farm-neon/5 transition-all"
            >
              + Add New Schedule
            </button>
          </div>
        </Card>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-slate-200 dark:border-farm-border">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">New Irrigation Schedule</h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Plot / Zone Name *</label>
                <input type="text" required value={form.plot_name} onChange={e => setForm({...form, plot_name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop Name *</label>
                <input type="text" required value={form.crop_name} onChange={e => setForm({...form, crop_name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Schedule Date & Time *</label>
                <input type="datetime-local" required value={form.next_irrigation} onChange={e => setForm({...form, next_irrigation: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Duration (mins)</label>
                  <input type="number" value={form.duration_minutes} onChange={e => setForm({...form, duration_minutes: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Water (Liters)</label>
                  <input type="number" value={form.water_liters} onChange={e => setForm({...form, water_liters: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Save Schedule</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
