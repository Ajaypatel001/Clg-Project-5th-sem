import { Link } from 'react-router-dom';
import { Leaf, Globe, MessageCircle, Camera, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white/90 dark:bg-farm-dark/95 border-t border-slate-200 dark:border-farm-border mt-auto relative overflow-hidden z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Brand Info */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4 group inline-flex">
              <div className="p-2 bg-emerald-50 dark:bg-farm-neon/10 rounded-lg group-hover:bg-emerald-600 dark:group-hover:bg-farm-neon transition-all duration-300">
                <Leaf className="w-6 h-6 text-emerald-600 dark:text-farm-neon group-hover:text-white dark:group-hover:text-farm-dark" />
              </div>
              <span className="font-bold text-2xl text-slate-900 dark:text-white tracking-tight">Agro<span className="text-emerald-600 dark:text-farm-neon">Watch</span></span>
            </Link>
            <p className="text-slate-500 dark:text-gray-400 text-sm leading-relaxed max-w-md">
              Empowering farmers with smart AI solutions, precision soil & crop tracking, seed marketplace, government token booking, and a connected farming network.
            </p>
            <div className="flex space-x-4 mt-3">
              <a href="#" className="text-gray-400 hover:text-farm-green-600 transition-colors">
                <span className="sr-only">Facebook</span>
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-farm-green-600 transition-colors">
                <span className="sr-only">Instagram</span>
                <Camera className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-farm-green-600 transition-colors">
                <span className="sr-only">Twitter</span>
                <Globe className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-farm-green-600 transition-colors">
                <span className="sr-only">Email</span>
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white tracking-wider uppercase mb-4">Features</h3>
            <ul className="space-y-2.5 text-sm text-slate-500 dark:text-gray-400">
              <li><Link to="/dashboard" className="hover:text-emerald-600 dark:hover:text-farm-neon transition-all">Dashboard</Link></li>
              <li><Link to="/feed" className="hover:text-emerald-600 dark:hover:text-farm-neon transition-all">Farmer Feed</Link></li>
              <li><Link to="/marketplace" className="hover:text-emerald-600 dark:hover:text-farm-neon transition-all">Seeds Marketplace</Link></li>
              <li><Link to="/gov-portal" className="hover:text-emerald-600 dark:hover:text-farm-neon transition-all">Gov Token Portal</Link></li>
              <li><Link to="/crop-management" className="hover:text-emerald-600 dark:hover:text-farm-neon transition-all">Soil & Crops</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white tracking-wider uppercase mb-4">Contact</h3>
            <ul className="space-y-2.5 text-sm text-slate-500 dark:text-gray-400">
              <li className="flex items-center space-x-2"><span className="w-1.5 h-1.5 bg-farm-neon rounded-full"></span><span>1800-AGRO-WATCH</span></li>
              <li className="flex items-center space-x-2"><span className="w-1.5 h-1.5 bg-farm-neon rounded-full"></span><span>support@agrowatch.in</span></li>
              <li className="flex items-center space-x-2"><span className="w-1.5 h-1.5 bg-farm-neon rounded-full"></span><span>New Delhi, India</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-farm-border mt-10 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500 py-6">
          <p>&copy; {new Date().getFullYear()} AgroWatch. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
