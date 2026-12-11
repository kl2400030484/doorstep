const BASE = '/api/posts';

async function request(path = '', options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  list: (params) => request('?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v))),
  create: (body) => request('', { method: 'POST', body: JSON.stringify(body) }),
  setStatus: (id, status) => request(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  help: (id) => request(`/${id}/help`, { method: 'POST' }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' })
};
