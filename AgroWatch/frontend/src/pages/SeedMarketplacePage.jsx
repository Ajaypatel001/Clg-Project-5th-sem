import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Search, Plus, ShoppingCart, Star, MapPin, Sprout, CheckCircle2, X, PackageCheck, Trash2 } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SeedMarketplacePage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [season, setSeason] = useState('all');
  const [organicOnly, setOrganicOnly] = useState(false);

  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [checkout, setCheckout] = useState({ delivery_address: '', contact_phone: '', payment_method: 'cod', notes: '' });

  const [showSellModal, setShowSellModal] = useState(false);
  const [sellForm, setSellForm] = useState({
    title: '', company: '', crop_type: 'Wheat', variety: '', season: 'Rabi',
    price_per_unit: '', unit: 'kg', pack_size: '10 kg Bag', stock_qty: 100,
    germination_rate: 92, yield_per_acre: '22 Qtl/Acre', is_organic: false, location: '', description: ''
  });

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (season !== 'all') params.set('season', season);
      if (organicOnly) params.set('organic', 'true');
      const data = await apiFetch(`/api/marketplace/listings?${params.toString()}`);
      setListings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading marketplace:', err);
    } finally {
      setLoading(false);
    }
  }, [search, season, organicOnly]);

  useEffect(() => {
    const t = setTimeout(loadListings, 250);
    return () => clearTimeout(t);
  }, [loadListings]);

  const addToCart = (listing) => {
    setCart(prev => {
      const existing = prev.find(i => i.listing.id === listing.id);
      if (existing) {
        return prev.map(i => (i.listing.id === listing.id ? { ...i, quantity: Math.min(listing.stock_qty, i.quantity + 1) } : i));
      }
      return [...prev, { listing, quantity: 1 }];
    });
    setShowCart(true);
  };

  const updateCartQty = (listingId, qty) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(i => i.listing.id !== listingId));
    } else {
      setCart(prev => prev.map(i => (i.listing.id === listingId ? { ...i, quantity: qty } : i)));
    }
  };

  const cartTotal = cart.reduce((sum, i) => sum + Number(i.listing.price_per_unit) * i.quantity, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/marketplace/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map(i => ({ listing_id: i.listing.id, quantity: i.quantity })),
          delivery_address: checkout.delivery_address || user?.location || '',
          contact_phone: checkout.contact_phone || user?.mobile || '',
          payment_method: checkout.payment_method,
          notes: checkout.notes
        })
      });
      alert(`Order placed! Reference: ${res.orders.map(o => o.order_number).join(', ')}`);
      setCart([]);
      setShowCart(false);
      loadListings();
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePublishSeed = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/marketplace/listings', {
        method: 'POST',
        body: JSON.stringify({
          ...sellForm,
          location: sellForm.location || user?.location || 'India'
        })
      });
      setShowSellModal(false);
      setSellForm({
        title: '', company: '', crop_type: 'Wheat', variety: '', season: 'Rabi',
        price_per_unit: '', unit: 'kg', pack_size: '10 kg Bag', stock_qty: 100,
        germination_rate: 92, yield_per_acre: '22 Qtl/Acre', is_organic: false, location: '', description: ''
      });
      loadListings();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <ShoppingBag className="w-7 h-7 text-emerald-600 dark:text-farm-neon" />
            Agriculture Seeds Marketplace
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Buy certified & organic seeds directly from trusted farmers and seed cooperatives, or sell your own stock.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 dark:bg-farm-dark text-slate-800 dark:text-gray-200 text-xs font-bold hover:bg-slate-200"
          >
            <PackageCheck className="w-4 h-4" /> My Orders
          </Link>
          <button
            onClick={() => setShowSellModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" /> Sell Seeds
          </button>
          <button
            onClick={() => setShowCart(true)}
            className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 dark:bg-farm-neon text-white dark:text-farm-dark text-xs font-bold"
          >
            <ShoppingCart className="w-4 h-4" /> Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search seed variety, crop, company, or district..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <select
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-sm font-semibold text-slate-700 dark:text-gray-200"
        >
          <option value="all">All Seasons</option>
          <option value="Rabi">Rabi</option>
          <option value="Kharif">Kharif</option>
          <option value="Zaid">Zaid</option>
          <option value="All Season">All Season</option>
        </select>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-sm font-semibold text-slate-700 dark:text-gray-200 cursor-pointer">
          <input type="checkbox" checked={organicOnly} onChange={(e) => setOrganicOnly(e.target.checked)} className="accent-emerald-600" />
          Organic Only
        </label>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl p-12 text-center text-slate-400">Loading seeds marketplace...</div>
      ) : listings.length === 0 ? (
        <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-12 text-center text-slate-400">
          <Sprout className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="font-medium">No seed listings matched your filters.</p>
          <Link to="/seed" className="text-xs font-bold text-emerald-700 mt-2 inline-block hover:underline">View Classic Seed Recommendations →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(item => (
            <div key={item.id} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
              <div className="h-36 bg-gradient-to-br from-emerald-600/90 to-teal-700 p-5 flex flex-col justify-between text-white relative">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">{item.season} · {item.crop_type}</span>
                  <div className="flex gap-1.5">
                    {Boolean(item.is_organic) && <span className="px-2 py-0.5 rounded-full bg-lime-400 text-slate-900 text-[10px] font-extrabold">ORGANIC</span>}
                    {Boolean(item.is_certified) && <span className="px-2 py-0.5 rounded-full bg-white text-emerald-800 text-[10px] font-extrabold flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" /> Certified</span>}
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-snug line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-emerald-100">{item.company || item.seller_name} · {item.pack_size}</p>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-600 dark:text-gray-300 line-clamp-2">{item.description || 'High germination quality seeds ready for sowing.'}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-farm-dark/60">
                      <span className="text-slate-400 block">Germination</span>
                      <span className="font-bold text-slate-900 dark:text-white">{item.germination_rate || 90}%</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-farm-dark/60">
                      <span className="text-slate-400 block">Available Stock</span>
                      <span className="font-bold text-slate-900 dark:text-white">{item.stock_qty} {item.unit}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-gray-400">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {item.location || item.seller_location || 'India'}</span>
                    <span className="flex items-center gap-1 font-semibold text-amber-500"><Star className="w-3.5 h-3.5 fill-amber-400" /> {Number(item.avg_rating || 4.8).toFixed(1)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-farm-border flex items-center justify-between">
                  <div>
                    <span className="text-xl font-black text-slate-900 dark:text-white">₹{Number(item.price_per_unit).toFixed(0)}</span>
                    <span className="text-xs text-slate-400"> / {item.unit}</span>
                  </div>
                  <button
                    disabled={item.stock_qty <= 0}
                    onClick={() => addToCart(item)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      item.stock_qty > 0
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {item.stock_qty > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sell Seeds Modal */}
      {showSellModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl shadow-xl w-full max-w-lg p-6 relative border border-slate-200 dark:border-farm-border max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowSellModal(false)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">List Seeds for Sale</h2>
            <form onSubmit={handlePublishSeed} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Listing Title *</label>
                <input type="text" required placeholder="e.g. Certified Lokwan Wheat Seeds" value={sellForm.title} onChange={e => setSellForm({...sellForm, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Crop Type *</label>
                  <input type="text" required value={sellForm.crop_type} onChange={e => setSellForm({...sellForm, crop_type: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Season</label>
                  <select value={sellForm.season} onChange={e => setSellForm({...sellForm, season: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white">
                    <option value="Rabi">Rabi</option>
                    <option value="Kharif">Kharif</option>
                    <option value="Zaid">Zaid</option>
                    <option value="All Season">All Season</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Price (₹) *</label>
                  <input type="number" required value={sellForm.price_per_unit} onChange={e => setSellForm({...sellForm, price_per_unit: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Stock Qty *</label>
                  <input type="number" required value={sellForm.stock_qty} onChange={e => setSellForm({...sellForm, stock_qty: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Unit</label>
                  <input type="text" value={sellForm.unit} onChange={e => setSellForm({...sellForm, unit: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Germination %</label>
                  <input type="number" value={sellForm.germination_rate} onChange={e => setSellForm({...sellForm, germination_rate: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-gray-300 mb-1">Description</label>
                <textarea rows={2} value={sellForm.description} onChange={e => setSellForm({...sellForm, description: e.target.value})} className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white" />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-gray-200">
                <input type="checkbox" checked={sellForm.is_organic} onChange={e => setSellForm({...sellForm, is_organic: e.target.checked})} className="accent-emerald-600" />
                Organic / Chemical-Free Seed Lot
              </label>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm">Publish Seed Listing</button>
            </form>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full max-w-md bg-white dark:bg-farm-card h-full p-6 flex flex-col justify-between overflow-y-auto border-l border-slate-200 dark:border-farm-border">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-farm-border">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-emerald-600" /> Seed Cart
                </h2>
                <button onClick={() => setShowCart(false)} className="text-gray-400"><X className="w-5 h-5" /></button>
              </div>

              {cart.length === 0 ? (
                <p className="text-sm text-slate-400 py-12 text-center">Your cart is empty.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-farm-border my-4">
                  {cart.map(({ listing, quantity }) => (
                    <div key={listing.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{listing.title}</p>
                        <p className="text-xs text-slate-400">₹{listing.price_per_unit}/{listing.unit}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={listing.stock_qty}
                          value={quantity}
                          onChange={(e) => updateCartQty(listing.id, parseInt(e.target.value) || 1)}
                          className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-farm-border text-xs text-center bg-white dark:bg-farm-dark text-slate-900 dark:text-white"
                        />
                        <button onClick={() => updateCartQty(listing.id, 0)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handlePlaceOrder} className="space-y-3 pt-4 border-t border-slate-100 dark:border-farm-border">
                <div className="flex justify-between font-bold text-base text-slate-900 dark:text-white">
                  <span>Total Amount</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Delivery Address / Village *"
                  value={checkout.delivery_address}
                  onChange={(e) => setCheckout({ ...checkout, delivery_address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Contact Phone *"
                  value={checkout.contact_phone}
                  onChange={(e) => setCheckout({ ...checkout, contact_phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white"
                />
                <select
                  value={checkout.payment_method}
                  onChange={(e) => setCheckout({ ...checkout, payment_method: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-farm-border rounded-xl text-sm bg-white dark:bg-farm-dark text-slate-900 dark:text-white"
                >
                  <option value="cod">Cash on Delivery</option>
                  <option value="mandi_pickup">Mandi / Seller Pickup</option>
                  <option value="upi_pending">UPI on Delivery</option>
                </select>
                <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
                  Confirm Seed Order
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
