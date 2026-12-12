import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const [status, setStatus] = useState('loading'); // 'loading', 'authorized', 'incomplete', 'forbidden'
  const location = useLocation();

  useEffect(() => {
    const checkProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          setStatus('incomplete');
          return;
        }

        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!res.ok) {
          setStatus('incomplete');
          return;
        }

        const data = await res.json();

        if (requireAdmin && data.role !== 'admin') {
          setStatus('forbidden');
          return;
        }

        if (data.role === 'admin') {
          setStatus('authorized');
          return;
        }

        if (data && data.primary_crop && data.primary_crop.trim() !== '') {
          setStatus('authorized');
          return;
        }
        
        const saved = localStorage.getItem('profileData');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.email === data.email && parsed.crop && parsed.crop.trim() !== '') {
            setStatus('authorized');
            return;
          }
        }

        if (data && data.id) {
          const fRes = await fetch(`/api/farmers/${data.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (fRes.ok) {
            const fData = await fRes.json();
            if (fData.primary_crop && fData.primary_crop.trim() !== '') {
              setStatus('authorized');
              return;
            }
          }
        }
        
        setStatus('incomplete');
      } catch (err) {
        console.error('Profile check error:', err);
        setStatus('incomplete');
      }
    };

    checkProfile();
  }, [location.pathname, requireAdmin]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f3f6f4] dark:bg-farm-dark pt-16">
        <div className="text-center">
           <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-100 border-t-emerald-600 mb-2"></div>
           <p className="text-slate-500 dark:text-gray-400 font-medium">Verifying profile...</p>
        </div>
      </div>
    );
  }

  if (status === 'forbidden') {
    return <Navigate to="/dashboard" replace />;
  }

  if (status === 'incomplete') {
    return <Navigate to="/profile" state={{ from: location, message: 'Please complete your profile to access all features.' }} replace />;
  }

  return children;
}
