import { useState, useEffect } from 'react';
import { MapPin, Maximize, Wheat, Droplets, Plus, Edit2, Trash2, X, Layers } from 'lucide-react';
import Card from '../components/Card';
import { apiFetch } from '../services/api';

export default function FarmsPage() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [formData, setFormData] = useState({
    name: '', location: '', area_acres: '', soil_type: 'Black Soil', crop_type: '', irrigation_type: 'Drip', status: 'active'
  });

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/farms');
      setFarms(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching farms:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingFarm ? `/api/farms/${editingFarm.id}` : '/api/farms';
      const method = editingFarm ? 'PUT' : 'POST';
      await apiFetch(url, {
        method,
        body: JSON.stringify(formData)
      });
      setShowForm(false);
      setEditingFarm(null);
      setFormData({ name: '', location: '', area_acres: '', soil_type: 'Black Soil', crop_type: '', irrigation_type: 'Drip', status: 'active' });
      fetchFarms();
    } catch (err) {
      console.error('Error saving farm:', err);
    }
  };

  const handleEdit = (farm) => {
    setEditingFarm(farm);
    setFormData({
      name: farm.name || '',
      location: farm.location || '',
      area_acres: farm.area_acres || '',
      soil_type: farm.soil_type || 'Black Soil',
      crop_type: farm.crop_type || '',
      irrigation_type: farm.irrigation_type || 'Drip',
      status: farm.status || 'active'
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this farm?')) return;
    try {
      await apiFetch(`/api/farms/${id}`, { method: 'DELETE' });
      fetchFarms();
    } catch (err) {
      console.error('Error deleting farm:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Farms & Land Plots</h1>
          <p className="text-slate-500 dark:text-gray-400 mt-1">Manage land area, soil classification, irrigation setup, and active crops</p>
        </div>
        <button
          onClick={() => {
            setEditingFarm(null);
            setFormData({ name: '', location: '', area_acres: '', soil_type: 'Black Soil', crop_type: '', irrigation_type: 'Drip', status: 'active' });
            setShowForm(true);
          }}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full font-semibold transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Farm
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-lg p-6 relative border border-slate-200 dark:border-farm-border">
            <button onClick={() => { setShowForm(false); setEditingFarm(null); }} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{editingFarm ? 'Edit Farm' : 'Add New Farm'}</h2>
            <p className="text-slate-500 dark:text-gray-400 text-sm mb-5">Fill in your land plot details</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Farm Name *</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Riverbend Farm" className="w-full px-3 py-2 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Location</label>
                  <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                    placeholder="e.g. Bhopal, MP" className="w-full px-3 py-2 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Area (Acres)</label>
                  <input type="number" step="0.1" value={formData.area_acres} onChange={e => setFormData({...formData, area_acres: e.target.value})}
                    placeholder="e.g. 5.5" className="w-full px-3 py-2 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Primary Crop</label>
                  <input type="text" value={formData.crop_type} onChange={e => setFormData({...formData, crop_type: e.target.value})}
                    placeholder="e.g. Wheat" className="w-full px-3 py-2 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Soil Type</label>
                  <select value={formData.soil_type} onChange={e => setFormData({...formData, soil_type: e.target.value})}
                    className="w-full px-3 py-2 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="Black Soil">Black Soil (Regur)</option>
                    <option value="Alluvial">Alluvial Soil</option>
                    <option value="Red Soil">Red Soil</option>
                    <option value="Loamy">Loamy Soil</option>
                    <option value="Clay">Clay Soil</option>
                    <option value="Sandy">Sandy Soil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Irrigation Type</label>
                  <select value={formData.irrigation_type} onChange={e => setFormData({...formData, irrigation_type: e.target.value})}
                    className="w-full px-3 py-2 bg-white dark:bg-farm-dark border border-slate-200 dark:border-farm-border rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="Drip">Drip</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Canal">Canal</option>
                    <option value="Tube Well">Tube Well</option>
                    <option value="Rainfed">Rainfed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setEditingFarm(null); }}
                  className="px-5 py-2 border border-slate-200 dark:border-farm-border rounded-full text-sm font-medium text-slate-600 dark:text-gray-300">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-semibold">
                  {editingFarm ? 'Save Changes' : 'Add Farm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Farms Grid */}
      {loading ? (
        <div className="text-center py-16 text-gray-400"><p className="font-medium">Loading farms...</p></div>
      ) : farms.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Maximize className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No farms added yet</p>
          <p className="text-sm mt-1">Click "Add Farm" to register your first plot</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farms.map(farm => (
            <Card key={farm.id} title={farm.name} icon={Wheat}>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-slate-600 dark:text-gray-300">
                  <MapPin className="w-4 h-4 mr-1.5 text-emerald-600 dark:text-farm-neon" /> {farm.location || 'No location'}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/60 border border-slate-100 dark:border-farm-border">
                    <span className="text-slate-400 block">Area</span>
                    <span className="font-bold text-slate-800 dark:text-white">{farm.area_acres ? `${farm.area_acres} Acres` : '--'}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/60 border border-slate-100 dark:border-farm-border">
                    <span className="text-slate-400 block">Crop</span>
                    <span className="font-bold text-slate-800 dark:text-white">{farm.crop_type || '--'}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/60 border border-slate-100 dark:border-farm-border flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-500" />
                    <span className="font-semibold text-slate-700 dark:text-gray-200 truncate">{farm.soil_type || 'Soil N/A'}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-farm-dark/60 border border-slate-100 dark:border-farm-border flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-blue-500" />
                    <span className="font-semibold text-slate-700 dark:text-gray-200 truncate">{farm.irrigation_type || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-farm-border">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-farm-neon/20 text-emerald-800 dark:text-farm-neon capitalize">
                    {farm.status || 'active'}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(farm)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-white/10 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(farm.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-white/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
