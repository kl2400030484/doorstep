import { api } from '../api';

const STATUS = { open: 'Open', in_progress: 'In progress', done: 'Done' };

export default function PostCard({ post, onChange, onDelete, onError }) {
  const run = async (fn) => { try { onError(''); await fn(); } catch (e) { onError(e.message); } };

  const setStatus = (e) => run(async () => onChange(await api.setStatus(post._id, e.target.value)));
  const help = () => run(async () => onChange(await api.help(post._id)));
  const del = () => window.confirm('Delete this post?') && run(async () => { await api.remove(post._id); onDelete(post._id); });

  return (
    <article className={`card ${post.type} ${post.status}`}>
      <div className="tags">
        <span className="tag kind">{post.type === 'request' ? 'Needs help' : 'Offering help'}</span>
        <span className="tag">{post.category}</span>
      </div>
      <h2>{post.title}</h2>
      <p>{post.description}</p>
      <p className="meta">{post.author} in {post.neighbourhood} · {new Date(post.createdAt).toLocaleDateString()}</p>
      <p className="contact">Reach out: <a href={post.contact.includes('@') ? `mailto:${post.contact}` : `tel:${post.contact.replace(/\s/g, '')}`}>{post.contact}</a></p>
      <div className="actions">
        <button className="btn" onClick={help} disabled={post.status === 'done'}>
          {post.type === 'request' ? 'I can help' : 'I need this'} ({post.helpers})
        </button>
        <select value={post.status} onChange={setStatus} aria-label="Status">
          {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="link danger" onClick={del}>Delete</button>
      </div>
    </article>
  );
}
