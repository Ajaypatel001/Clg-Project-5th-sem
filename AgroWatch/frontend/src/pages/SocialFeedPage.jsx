import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Send, Image as ImageIcon, MapPin, Tag, Users, Trash2, Sprout, UserPlus, UserCheck } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { id: 'all', label: 'All Updates' },
  { id: 'update', label: 'Farm Updates' },
  { id: 'tip', label: 'Tips & Tricks' },
  { id: 'question', label: 'Ask Community' },
  { id: 'harvest', label: 'Harvest Wins' },
  { id: 'disease_help', label: 'Disease Help' }
];

export default function SocialFeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const [composer, setComposer] = useState({ content: '', category: 'update', crop_tag: '', location: '', image_url: '' });
  const [publishing, setPublishing] = useState(false);

  const [openComments, setOpenComments] = useState({});
  const [commentsMap, setCommentsMap] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const [postList, farmerList] = await Promise.all([
        apiFetch(`/api/posts?category=${encodeURIComponent(category)}`).catch(() => []),
        apiFetch('/api/farmers').catch(() => [])
      ]);
      setPosts(Array.isArray(postList) ? postList : []);
      setFarmers(Array.isArray(farmerList) ? farmerList : []);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!composer.content.trim()) return;
    setPublishing(true);
    try {
      const res = await apiFetch('/api/posts', {
        method: 'POST',
        body: JSON.stringify({
          ...composer,
          location: composer.location || user?.location || '',
          crop_tag: composer.crop_tag || user?.primary_crop || ''
        })
      });
      if (res.post) {
        setPosts(prev => [res.post, ...prev]);
      } else {
        loadFeed();
      }
      setComposer({ content: '', category: 'update', crop_tag: '', location: '', image_url: '' });
    } catch (err) {
      alert(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const toggleLike = async (postId) => {
    try {
      const data = await apiFetch(`/api/posts/${postId}/like`, { method: 'POST' });
      setPosts(prev => prev.map(p => (p.id === postId ? { ...p, isLiked: data.liked, likes_count: data.likes_count } : p)));
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleComments = async (postId) => {
    const nextOpen = !openComments[postId];
    setOpenComments(prev => ({ ...prev, [postId]: nextOpen }));
    if (nextOpen && !commentsMap[postId]) {
      try {
        const rows = await apiFetch(`/api/posts/${postId}/comments`);
        setCommentsMap(prev => ({ ...prev, [postId]: Array.isArray(rows) ? rows : [] }));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    try {
      const created = await apiFetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ comment: text })
      });
      setCommentsMap(prev => ({ ...prev, [postId]: [...(prev[postId] || []), created] }));
      setPosts(prev => prev.map(p => (p.id === postId ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p)));
      setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm('Delete this post?')) return;
    try {
      await apiFetch(`/api/posts/${postId}`, { method: 'DELETE' });
      setPosts(prev => prev.filter(p => p.id !== postId));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleFollow = async (farmerId) => {
    try {
      const data = await apiFetch(`/api/farmers/${farmerId}/follow`, { method: 'POST' });
      setFarmers(prev => prev.map(f => (f.id === farmerId ? { ...f, isFollowing: data.isFollowing } : f)));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Profile Summary */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border overflow-hidden shadow-sm">
            <div className="h-16 bg-gradient-to-r from-emerald-600 to-teal-600" />
            <div className="px-5 pb-5 -mt-8 text-center">
              <img
                src={user?.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Farmer')}&background=16a34a&color=fff&size=128`}
                alt={user?.name || 'Farmer'}
                className="w-16 h-16 rounded-full border-4 border-white dark:border-farm-card mx-auto object-cover"
              />
              <h2 className="font-bold text-slate-900 dark:text-white mt-2">{user?.name || 'AgroWatch Farmer'}</h2>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                {user?.primary_crop ? `${user.primary_crop} Grower` : 'Smart Farmer'} · {user?.location || 'India'}
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-farm-border flex justify-around text-xs">
                <Link to="/profile" className="font-semibold text-emerald-700 dark:text-farm-neon hover:underline">My Profile</Link>
                <Link to="/farms" className="font-semibold text-slate-600 dark:text-gray-300 hover:underline">My Farms</Link>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-4 shadow-sm space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Shortcuts</h3>
            <Link to="/community" className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-gray-300 hover:text-emerald-600 py-1">
              <Users className="w-4 h-4 text-emerald-600" /> Farmers Directory
            </Link>
            <Link to="/groups" className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-gray-300 hover:text-emerald-600 py-1">
              <Sprout className="w-4 h-4 text-emerald-600" /> Farmer Groups
            </Link>
          </div>
        </aside>

        {/* Center: Composer + Posts Stream */}
        <section className="lg:col-span-6 space-y-5">
          {/* Post Composer */}
          <form onSubmit={handlePublish} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-3">
            <textarea
              rows={3}
              required
              value={composer.content}
              onChange={(e) => setComposer({ ...composer, content: e.target.value })}
              placeholder="Share a crop update, yield milestone, soil tip, or ask fellow farmers a question..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={composer.category}
                onChange={(e) => setComposer({ ...composer, category: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-xs font-semibold text-slate-700 dark:text-gray-200"
              >
                {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              <div className="relative">
                <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Crop tag (e.g. Wheat)"
                  value={composer.crop_tag}
                  onChange={(e) => setComposer({ ...composer, crop_tag: e.target.value })}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-xs text-slate-800 dark:text-white"
                />
              </div>
              <div className="relative">
                <ImageIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Photo URL (optional)"
                  value={composer.image_url}
                  onChange={(e) => setComposer({ ...composer, image_url: e.target.value })}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-xs text-slate-800 dark:text-white"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={publishing}
                className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> {publishing ? 'Posting...' : 'Publish Post'}
              </button>
            </div>
          </form>

          {/* Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  category === c.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-farm-card border border-slate-200 dark:border-farm-border text-slate-600 dark:text-gray-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Posts */}
          {loading ? (
            <div className="bg-white dark:bg-farm-card rounded-2xl p-10 text-center text-slate-400">Loading farmer feed...</div>
          ) : posts.length === 0 ? (
            <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-10 text-center text-slate-400">
              No posts in this category yet. Start the conversation above!
            </div>
          ) : (
            posts.map(post => (
              <article key={post.id} className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/farmer/${post.user_id}`} className="flex items-center gap-3 group">
                    <img
                      src={post.author_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author_name || 'F')}&background=random&color=fff`}
                      alt={post.author_name}
                      className="w-11 h-11 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600">{post.author_name}</h4>
                      <p className="text-xs text-slate-500 dark:text-gray-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {post.location || post.author_location || 'India'} · {new Date(post.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon capitalize">
                      {post.category.replace('_', ' ')}
                    </span>
                    {user && Number(user.id) === Number(post.user_id) && (
                      <button onClick={() => handleDeletePost(post.id)} className="text-slate-400 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-gray-200 whitespace-pre-line leading-relaxed">{post.content}</p>

                {post.crop_tag && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-farm-dark text-xs font-medium text-slate-600 dark:text-gray-300">
                    #{post.crop_tag}
                  </span>
                )}

                {post.image_url && (
                  <img src={post.image_url} alt="Post attachment" className="w-full max-h-80 object-cover rounded-xl border border-slate-100 dark:border-farm-border" />
                )}

                <div className="pt-3 border-t border-slate-100 dark:border-farm-border flex items-center gap-6 text-xs font-semibold">
                  <button
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-1.5 transition-colors ${
                      post.isLiked ? 'text-rose-600' : 'text-slate-500 dark:text-gray-400 hover:text-rose-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-600' : ''}`} />
                    <span>{post.likes_count || 0} Appreciate</span>
                  </button>
                  <button
                    onClick={() => toggleComments(post.id)}
                    className="flex items-center gap-1.5 text-slate-500 dark:text-gray-400 hover:text-emerald-600"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.comments_count || 0} Comments</span>
                  </button>
                  <Link
                    to={`/chat?user=${post.user_id}`}
                    className="ml-auto text-emerald-700 dark:text-farm-neon hover:underline"
                  >
                    Message Farmer
                  </Link>
                </div>

                {openComments[post.id] && (
                  <div className="pt-3 border-t border-slate-100 dark:border-farm-border space-y-3">
                    {(commentsMap[post.id] || []).map(c => (
                      <div key={c.id} className="flex gap-2.5 text-xs">
                        <img
                          src={c.author_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.author_name || 'F')}&background=random&color=fff`}
                          alt={c.author_name}
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />
                        <div className="bg-slate-50 dark:bg-farm-dark rounded-xl px-3 py-2 flex-1">
                          <span className="font-bold text-slate-900 dark:text-white mr-2">{c.author_name}</span>
                          <span className="text-slate-600 dark:text-gray-300">{c.comment}</span>
                        </div>
                      </div>
                    ))}
                    <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write a helpful comment..."
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                        className="flex-1 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-farm-dark border border-slate-200 dark:border-farm-border text-xs text-slate-800 dark:text-white outline-none"
                      />
                      <button type="submit" className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                        Reply
                      </button>
                    </form>
                  </div>
                )}
              </article>
            ))
          )}
        </section>

        {/* Right Sidebar: Farmers to Connect With */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-farm-card rounded-2xl border border-slate-200 dark:border-farm-border p-4 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Farmers in Your Network</h3>
            <div className="space-y-3">
              {farmers.filter(f => !user || Number(f.id) !== Number(user.id)).slice(0, 5).map(farmer => (
                <div key={farmer.id} className="flex items-center justify-between gap-2">
                  <Link to={`/farmer/${farmer.id}`} className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={farmer.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.name || 'F')}&background=random&color=fff`}
                      alt={farmer.name}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{farmer.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-gray-400 truncate">{farmer.primary_crop || 'Farmer'} · {farmer.location || 'India'}</p>
                    </div>
                  </Link>
                  <button
                    onClick={() => handleFollow(farmer.id)}
                    className={`p-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                      farmer.isFollowing
                        ? 'bg-slate-100 dark:bg-farm-dark text-slate-600 dark:text-gray-300'
                        : 'bg-emerald-50 dark:bg-farm-neon/10 text-emerald-700 dark:text-farm-neon'
                    }`}
                    title={farmer.isFollowing ? 'Following' : 'Follow'}
                  >
                    {farmer.isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>
            <Link to="/community" className="block text-center text-xs font-bold text-emerald-700 dark:text-farm-neon pt-2 border-t border-slate-100 dark:border-farm-border hover:underline">
              Browse All Farmers →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
