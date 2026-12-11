import { useState } from 'react';
import { api } from '../api';

const empty = { type: 'request', category: 'other', title: '', description: '', neighbourhood: '', author: '', contact: '' };

export default function PostForm({ categories, onCreated }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true); setErrors({}); setMessage('');
    try {
      await api.create(form);
      setForm(empty);
      onCreated();
    } catch (err) {
      setErrors(err.details || {});
      setMessage(err.details ? 'Fix the highlighted fields.' : err.message);
    } finally { setSaving(false); }
  }

  const field = (k, label, props = {}) => (
    <label className={errors[k] ? 'field bad' : 'field'}>
      <span>{label}</span>
      <input value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <small>{errors[k]}</small>}
    </label>
  );

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <div className="row">
        <label className="field"><span>I want to</span>
          <select value={form.type} onChange={set('type')}>
            <option value="request">Ask for help</option><option value="offer">Offer help</option>
          </select>
        </label>
        <label className="field"><span>Category</span>
          <select value={form.category} onChange={set('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
      </div>
      {field('title', 'Title', { maxLength: 80, placeholder: 'Need a ladder for an hour' })}
      <label className={errors.description ? 'field bad' : 'field'}>
        <span>Details</span>
        <textarea rows="3" maxLength="500" value={form.description} onChange={set('description')} />
        {errors.description && <small>{errors.description}</small>}
      </label>
      <div className="row">
        {field('neighbourhood', 'Neighbourhood')}
        {field('author', 'Your name')}
      </div>
      {field('contact', 'Email or phone', { placeholder: 'you@example.com or 98480 12345' })}
      {message && <p className="form-msg" role="alert">{message}</p>}
      <button className="btn primary" disabled={saving}>{saving ? 'Posting…' : 'Post to the board'}</button>
    </form>
  );
}
