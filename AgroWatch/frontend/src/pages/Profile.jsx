import { useState, useEffect } from 'react';
import { User, MapPin, Maximize, Wheat, Edit2, Trash2, Camera, ShieldCheck, Mail, Lock, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { refreshUser, logout } = useAuth();

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', mobile: '', location: '',
    farmSize: '', crop: '', image_url: '', isPublic: true, hideLocation: false,
    bio: '', experience_years: '', farming_type: 'Mixed Farming', languages: 'Hindi, English',
    secondary_crops: '', soil_type: 'Black Soil', irrigation_method: 'Drip', kisan_id: ''
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    // Fetch fresh data from /api/auth/me
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      const me = await res.json();
      
      let farmer = {};
      const res2 = await fetch(`/api/farmers/${me.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res2.ok) {
        farmer = await res2.json();
      }
      
      const crop = me.primary_crop || farmer.primary_crop || '';
      const fetchedProfile = {
        id: me.id,
        name: me.name || '',
        email: me.email || '',
        mobile: me.mobile || '',
        location: me.location || '',
        farmSize: me.farm_size || farmer.farm_size || '',
        crop,
        image_url: me.image_url || farmer.image_url || '',
        isPublic: me.is_public !== undefined ? Boolean(me.is_public) : true,
        hideLocation: me.hide_location !== undefined ? Boolean(me.hide_location) : false,
        bio: me.bio || farmer.bio || '',
        experience_years: me.experience_years ?? farmer.experience_years ?? '',
        farming_type: me.farming_type || farmer.farming_type || 'Mixed Farming',
        languages: me.languages || farmer.languages || 'Hindi, English',
        secondary_crops: me.secondary_crops || farmer.secondary_crops || '',
        soil_type: me.soil_type || farmer.soil_type || 'Black Soil',
        irrigation_method: me.irrigation_method || farmer.irrigation_method || 'Drip',
        kisan_id: me.kisan_id || farmer.kisan_id || ''
      };
      
      if (crop || me.role === 'admin') {
        setProfile(fetchedProfile);
        setFormData(prev => ({ ...prev, ...fetchedProfile }));
        localStorage.setItem('profileData', JSON.stringify(fetchedProfile));
      } else {
        setProfile(null);
        setIsEditing(true);
        setFormData(prev => ({ ...prev, ...fetchedProfile }));
      }
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('profileData');
    }
    setIsLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'Login failed');
        return;
      }
      localStorage.setItem('token', data.token);
      await refreshUser();
      
      const fRes = await fetch(`/api/farmers/${data.user.id}`, {
        headers: { 'Authorization': `Bearer ${data.token}` }
      });
      const fData = fRes.ok ? await fRes.json() : {};
      
      if (fData.primary_crop || data.user.role === 'admin') {
        navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        setProfile(null);
        setIsEditing(true);
        setFormData(prev => ({...prev, name: data.user.name, email: data.user.email}));
      }
    } catch (err) {
      console.error(err);
      alert('Login error');
    }
  };

  const handleRegisterOrUpdate = async (e) => {
    e.preventDefault();
    let token = localStorage.getItem('token');
    
    try {
      if (!token) {
        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name, email: formData.email, password: formData.password,
            mobile: formData.mobile, location: formData.location
          })
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          alert(regData.message || 'Registration failed');
          return;
        }
        token = regData.token;
        localStorage.setItem('token', token);
      }

      await fetch('/api/farmers/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          mobile: formData.mobile,
          location: formData.location,
          farm_size: formData.farmSize,
          primary_crop: formData.crop,
          image_url: formData.image_url,
          is_public: formData.isPublic ? 1 : 0,
          hide_location: formData.hideLocation ? 1 : 0,
          bio: formData.bio,
          experience_years: formData.experience_years,
          farming_type: formData.farming_type,
          languages: formData.languages,
          secondary_crops: formData.secondary_crops,
          soil_type: formData.soil_type,
          irrigation_method: formData.irrigation_method,
          kisan_id: formData.kisan_id
        })
      });
      await refreshUser();
      
      const fullProfile = { ...formData };
      localStorage.setItem('profileData', JSON.stringify(fullProfile));
      
      setProfile(fullProfile);
      setIsEditing(false);
      navigate('/dashboard');
    } catch(err) {
      console.error(err);
      alert('Error saving profile');
    }
  };

  const handleDelete = async () => {
    if(confirm('Are you sure you want to delete your profile?')) {
      try {
        await fetch('/api/farmers/profile', { 
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
        });
        localStorage.removeItem('token');
        localStorage.removeItem('profileData');
        setProfile(null);
        setAuthMode('login');
        setFormData({ name: '', email: '', password: '', mobile: '', location: '', farmSize: '', crop: '', image_url: '', isPublic: true, hideLocation: false });
        alert('Profile deleted successfully');
        navigate('/');
      } catch (err) {
        console.error('Error deleting profile:', err);
      }
    }
  };

  const handleLogout = () => {
    logout();
    setProfile(null);
    setAuthMode('login');
    navigate('/');
  };

  if (isLoading) {
    return <div className="text-center py-20 text-gray-500">Loading your profile...</div>;
  }

  const renderAuthForms = () => {
    if (authMode === 'login') {
      return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-md mx-auto mt-8 animate-fade-in text-left">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
            <p className="text-gray-500 mt-2">Login to your AgroWatch account</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-transparent outline-none transition-shadow" placeholder="your@email.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="password" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 focus:border-transparent outline-none transition-shadow" placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="w-full bg-farm-green-600 hover:bg-farm-green-700 text-white py-3 rounded-lg font-medium transition-colors shadow-sm mt-4">
              Login to AgroWatch
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <button onClick={() => setAuthMode('register')} className="text-farm-green-600 font-bold hover:underline">
              Create Profile Now
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-2xl mx-auto mt-8 animate-fade-in text-left">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Create Farmer Profile</h2>
          <p className="text-gray-500 mt-2">Set up your farming parameters to unlock personalized AI features</p>
        </div>
        <form onSubmit={handleRegisterOrUpdate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="e.g. Ramesh Kumar" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="farm@email.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="password" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="+91 9876543210" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
              </div>
            </div>
          </div>
          
          <hr className="border-gray-100" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Location / Village <span className="text-red-500">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="e.g. Punjab, India" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Farm Size (Acres) <span className="text-red-500">*</span></label>
              <div className="relative">
                <Maximize className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="number" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="e.g. 5" value={formData.farmSize} onChange={e => setFormData({...formData, farmSize: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Primary Crop <span className="text-red-500">*</span></label>
              <div className="relative">
                <Wheat className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" required className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="e.g. Wheat" value={formData.crop} onChange={e => setFormData({...formData, crop: e.target.value})} />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Profile Image URL</label>
              <div className="relative">
                <Camera className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500 outline-none" placeholder="https://example.com/avatar.jpg" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} />
              </div>
            </div>
          </div>
          
          <button type="submit" className="w-full bg-farm-green-600 hover:bg-farm-green-700 text-white py-3.5 rounded-xl font-bold transition-all shadow-md shadow-farm-green-500/30 mt-4 text-lg">
            Create Profile & Enter App
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <button onClick={() => setAuthMode('login')} className="text-farm-green-600 font-bold hover:underline">
            Login Here
          </button>
        </div>
      </div>
    );
  };

  const renderEditForm = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-2xl mx-auto mt-8 text-left">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Complete / Edit Profile</h2>
        <p className="text-gray-500 mt-2">Finish setting up your farming parameters</p>
      </div>

      <form onSubmit={handleRegisterOrUpdate} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
          <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Ramesh Kumar" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Location / Village *</label>
            <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Punjab, India" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Farm Size (Acres) *</label>
            <input type="number" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. 5" value={formData.farmSize} onChange={e => setFormData({...formData, farmSize: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Crop *</label>
            <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Wheat" value={formData.crop} onChange={e => setFormData({...formData, crop: e.target.value})} />
          </div>
          <div className="md:col-span-2">
             <label className="block text-sm font-medium text-gray-700 mb-1">Profile Image URL</label>
             <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="https://..." value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} />
          </div>
          <div className="md:col-span-2">
             <label className="block text-sm font-medium text-gray-700 mb-1">Farming Bio / About</label>
             <textarea rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="Share your farming experience and specialties..." value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years)</label>
             <input type="number" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. 10" value={formData.experience_years} onChange={e => setFormData({...formData, experience_years: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Farming Practice</label>
             <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" value={formData.farming_type} onChange={e => setFormData({...formData, farming_type: e.target.value})}>
               <option value="Mixed Farming">Mixed Farming</option>
               <option value="Organic Farming">Organic Farming</option>
               <option value="Precision Agriculture">Precision Agriculture</option>
               <option value="Traditional">Traditional</option>
             </select>
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Soil Type</label>
             <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Black Soil" value={formData.soil_type} onChange={e => setFormData({...formData, soil_type: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Irrigation Method</label>
             <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Drip / Canal" value={formData.irrigation_method} onChange={e => setFormData({...formData, irrigation_method: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Crops</label>
             <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Soybean, Gram" value={formData.secondary_crops} onChange={e => setFormData({...formData, secondary_crops: e.target.value})} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Languages / Kisan ID</label>
             <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-farm-green-500" placeholder="e.g. Hindi, English" value={formData.languages} onChange={e => setFormData({...formData, languages: e.target.value})} />
          </div>
        </div>
        
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mt-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
             <ShieldCheck className="w-5 h-5 mr-2 text-farm-green-600" />
             Privacy Settings
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">Public Profile</p>
                <p className="text-xs text-gray-500">Allow other farmers to see your profile in the community</p>
              </div>
              <button type="button" onClick={() => setFormData({...formData, isPublic: !formData.isPublic})} className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 ${formData.isPublic ? 'bg-farm-green-600' : 'bg-gray-300'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData.isPublic ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">Show My Location</p>
                <p className="text-xs text-gray-500">Display your village/location on your public profile</p>
              </div>
              <button type="button" onClick={() => setFormData({...formData, hideLocation: !formData.hideLocation})} className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 ${!formData.hideLocation ? 'bg-farm-green-600' : 'bg-gray-300'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${!formData.hideLocation ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex space-x-4 pt-4">
          <button type="submit" className="flex-1 bg-farm-green-600 hover:bg-farm-green-700 text-white py-3 rounded-lg font-medium transition-colors">
            Save Profile Details
          </button>
          {profile && (
            <button type="button" onClick={() => setIsEditing(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-lg font-medium transition-colors">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );

  const renderProfile = () => (
    <div className="max-w-3xl mx-auto mt-8 animate-fade-in text-left">
      <div className="flex justify-end mb-4">
        <button onClick={handleLogout} className="text-gray-500 hover:text-gray-900 border border-gray-200 px-4 py-2 rounded-lg bg-white shadow-sm font-medium transition-all">
          Log Out
        </button>
      </div>
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden relative">
        <div className="h-32 bg-farm-green-600 w-full relative">
           <img src="https://images.unsplash.com/photo-1592982537447-6f23f1b46571?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Farm Cover" className="w-full h-full object-cover opacity-60 mix-blend-overlay" />
        </div>
        
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="relative rounded-full p-1 bg-white inline-block">
              <img 
                src={profile.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=16a34a&color=fff&size=128`} 
                alt="Profile" 
                className="w-24 h-24 rounded-full object-cover shadow-sm bg-white"
              />
            </div>
            
            <div className="flex space-x-3 mb-2">
              <button onClick={() => setIsEditing(true)} className="flex items-center space-x-1 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg font-medium transition-colors">
                <Edit2 className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button onClick={handleDelete} className="flex items-center space-x-1 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-medium transition-colors">
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">{profile.name}</h1>
            <p className="text-gray-500 flex items-center mt-1">
              <MapPin className="w-4 h-4 mr-1 pb-[1px]" />
              {profile.hideLocation ? 'Location Hidden' : profile.location}
            </p>
            {profile.bio && <p className="text-sm text-gray-600 mt-3 leading-relaxed">{profile.bio}</p>}
            {!profile.isPublic && (
               <span className="mt-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Private Profile
               </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="flex items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="p-3 bg-farm-green-100 text-farm-green-600 rounded-lg mr-4">
                <Maximize className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Farm Size</p>
                <p className="text-lg font-semibold text-gray-900">{profile.farmSize || '--'} Acres</p>
              </div>
            </div>
            <div className="flex items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg mr-4">
                <Wheat className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Primary Crop</p>
                <p className="text-lg font-semibold text-gray-900">{profile.crop || '--'}</p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs text-gray-500 font-medium">Practice & Experience</p>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">{profile.farming_type || 'Mixed Farming'} · {profile.experience_years || 0} yrs</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs text-gray-500 font-medium">Soil, Irrigation & Secondary Crops</p>
              <p className="text-sm font-semibold text-gray-900 mt-0.5">{profile.soil_type || 'Mixed'} · {profile.irrigation_method || 'Drip'} {profile.secondary_crops ? `(${profile.secondary_crops})` : ''}</p>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
      {(!profile && !isEditing) && renderAuthForms()}
      {isEditing && renderEditForm()}
      {(profile && !isEditing) && renderProfile()}
    </div>
  );
}
