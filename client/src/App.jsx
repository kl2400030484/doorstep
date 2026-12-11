import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import PostForm from './components/PostForm.jsx';
import PostCard from './components/PostCard.jsx';

const CATEGORIES = ['groceries', 'tools', 'tutoring', 'transport', 'repairs', 'pets', 'other'];

export default function App() {
  const [filters, setFilters] = useState({ type: '', category: '', status: '', q: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setData(await api.list({ ...filters, page })); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (key) => (e) => { setPage(1); setFilters((f) => ({ ...f, [key]: e.target.value })); };

  const update = (post) => setData((d) => ({ ...d, items: d.items.map((p) => (p._id === post._id ? post : p)) }));
  const remove = (id) => setData((d) => ({ ...d, items: d.items.filter((p) => p._id !== id), total: d.total - 1 }));

  return (
    <div className="shell">
      <header className="masthead">
        <h1>Doorstep</h1>
        <p>Ask for a hand. Offer one. Your neighbours are closer than you think.</p>
        <button className="btn primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Close form' : 'Post to the board'}
        </button>
      </header>

      {showForm && <PostForm categories={CATEGORIES} onCreated={() => { setShowForm(false); setPage(1); load(); }} />}

      <section className="filters" aria-label="Filter posts">
        <input type="search" placeholder="Search title, details or neighbourhood" value={filters.q} onChange={setFilter('q')} />
        <select value={filters.type} onChange={setFilter('type')} aria-label="Type">
          <option value="">Requests & offers</option><option value="request">Requests</option><option value="offer">Offers</option>
        </select>
        <select value={filters.category} onChange={setFilter('category')} aria-label="Category">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={filters.status} onChange={setFilter('status')} aria-label="Status">
          <option value="">Any status</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="done">Done</option>
        </select>
      </section>

      {error && <div className="alert" role="alert">{error} <button className="link" onClick={load}>Try again</button></div>}
      {loading && <p className="muted">Loading posts…</p>}
      {!loading && !error && data.items.length === 0 && (
        <p className="empty">Nothing here yet. Be the first neighbour to post.</p>
      )}

      <main className="grid">
        {data.items.map((p) => <PostCard key={p._id} post={p} onChange={update} onDelete={remove} onError={setError} />)}
      </main>

      {data.pages > 1 && (
        <nav className="pager" aria-label="Pagination">
          <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      )}
    </div>
  );
}
