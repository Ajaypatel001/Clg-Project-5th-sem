import { Link } from 'react-router-dom';
import { Users, ShoppingBag, MapPin, Heart, MessageSquare, ArrowRight, Sprout } from 'lucide-react';

const SEED_FALLBACK_IMAGES = {
  wheat: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
  rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
  cotton: 'https://images.unsplash.com/photo-1595841696677-6489ff3b7456?auto=format&fit=crop&w=600&q=80',
  default: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=600&q=80'
};

function getSeedImage(listing) {
  if (listing?.image_url) return listing.image_url;
  const crop = (listing?.crop_type || '').toLowerCase();
  if (crop.includes('wheat')) return SEED_FALLBACK_IMAGES.wheat;
  if (crop.includes('rice') || crop.includes('paddy')) return SEED_FALLBACK_IMAGES.rice;
  if (crop.includes('cotton')) return SEED_FALLBACK_IMAGES.cotton;
  return SEED_FALLBACK_IMAGES.default;
}

export default function NetworkMarketplacePreview({ posts = [], farmers = [], listings = [], currentUserId, loading }) {
  const suggestedFarmers = farmers.filter(f => !currentUserId || Number(f.id) !== Number(currentUserId)).slice(0, 4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Farmer Network Preview (5 cols) */}
      <section className="lg:col-span-5 bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Farmer Network Preview</h2>
              <p className="text-xs text-slate-500 dark:text-gray-400">Recent posts & nearby farmers</p>
            </div>
          </div>
          <Link to="/feed" className="text-xs font-bold text-emerald-700 dark:text-farm-neon hover:underline flex items-center gap-1">
            Open Feed <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Recent Farmer Posts */}
        <div className="space-y-2.5">
          {loading ? (
            <p className="text-xs text-slate-400 py-4">Loading community updates...</p>
          ) : posts.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border text-center">
              <p className="text-xs text-slate-500 dark:text-gray-400">No community posts yet.</p>
              <Link to="/feed" className="text-xs font-bold text-emerald-700 hover:underline mt-1 inline-block">
                Share the first crop update →
              </Link>
            </div>
          ) : (
            posts.slice(0, 2).map(post => (
              <Link
                key={post.id}
                to="/feed"
                className="block p-3.5 rounded-xl bg-slate-50/80 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{post.author_name}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 capitalize">
                    {(post.category || 'update').replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-gray-300 line-clamp-2">{post.content}</p>
                <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes_count || 0}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.comments_count || 0}</span>
                  {post.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {post.location}</span>}
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Suggested Farmers */}
        <div className="pt-3 border-t border-slate-100 dark:border-farm-border">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-bold text-slate-700 dark:text-gray-200">Suggested & Nearby Farmers</span>
            <Link to="/community" className="text-[11px] font-semibold text-emerald-700 hover:underline">Directory →</Link>
          </div>
          {suggestedFarmers.length === 0 ? (
            <p className="text-xs text-slate-400">No other public farmers registered yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {suggestedFarmers.map(f => (
                <Link
                  key={f.id}
                  to={`/farmer/${f.id}`}
                  className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-farm-dark/40 hover:bg-emerald-50/60 border border-slate-100 dark:border-farm-border transition-colors"
                >
                  <img
                    src={f.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(f.name || 'F')}&background=16a34a&color=fff`}
                    alt={f.name}
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{f.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate">{f.primary_crop || 'Farmer'} · {f.location || 'India'}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Seed Marketplace Preview (7 cols) */}
      <section className="lg:col-span-7 bg-white dark:bg-farm-card rounded-2xl border border-slate-200/80 dark:border-farm-border p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Seed Marketplace Preview</h2>
              <p className="text-xs text-slate-500 dark:text-gray-400">Recently listed seeds from verified sellers & farmers</p>
            </div>
          </div>
          <Link to="/marketplace" className="text-xs font-bold text-emerald-700 dark:text-farm-neon hover:underline flex items-center gap-1">
            Browse All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-slate-400 py-8 text-center">Loading seed listings...</p>
        ) : listings.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-50 dark:bg-farm-dark/50 border border-slate-100 dark:border-farm-border text-center">
            <Sprout className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 dark:text-gray-400">No marketplace seed listings available yet.</p>
            <Link to="/marketplace" className="text-xs font-bold text-emerald-700 hover:underline mt-1 inline-block">
              List your seeds for sale →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.slice(0, 3).map(item => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/80 dark:border-farm-border bg-slate-50/40 dark:bg-farm-dark/40 overflow-hidden flex flex-col justify-between hover:border-emerald-400 transition-all"
              >
                <div>
                  <div className="h-28 w-full relative overflow-hidden bg-emerald-900">
                    <img
                      src={getSeedImage(item)}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-emerald-800 text-[10px] font-bold">
                      {item.crop_type} · {item.season}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{item.title}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400 truncate">
                      Seller: <span className="font-semibold text-slate-700 dark:text-gray-200">{item.seller_name || item.company || 'Farmer'}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-emerald-600 shrink-0" /> {item.location || item.seller_location || 'India'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400">
                      Available: <strong className="text-slate-800 dark:text-white">{item.stock_qty} {item.unit}</strong>
                    </p>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-farm-border flex items-center justify-between">
                  <div>
                    <span className="text-base font-black text-emerald-700 dark:text-farm-neon">₹{Number(item.price_per_unit).toFixed(0)}</span>
                    <span className="text-[10px] text-slate-400">/{item.unit}</span>
                  </div>
                  <Link
                    to="/marketplace"
                    className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
