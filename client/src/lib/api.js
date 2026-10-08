import fallback from '../data/content.json';

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, { token, ...opts } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.fields = data.fields;
    throw err;
  }
  return data;
}

/** Site content from MongoDB, falling back to the bundled copy if the API is unreachable. */
export async function getContent() {
  try {
    const data = await request('/content');
    if (!data.projects?.length && !data.profile?.name) return { ...fallback, source: 'fallback' };
    return { ...data, source: 'api' };
  } catch {
    return { ...fallback, source: 'fallback' };
  }
}

export const fallbackContent = fallback;

export const sendMessage = (body) => request('/messages', { method: 'POST', body: JSON.stringify(body) });

export const admin = {
  login: (password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ password }) }),
  stats: (token) => request('/admin/stats', { token }),
  projects: (token) => request('/admin/projects', { token }),
  createProject: (token, p) => request('/admin/projects', { token, method: 'POST', body: JSON.stringify(p) }),
  updateProject: (token, id, p) => request(`/admin/projects/${id}`, { token, method: 'PUT', body: JSON.stringify(p) }),
  deleteProject: (token, id) => request(`/admin/projects/${id}`, { token, method: 'DELETE' }),
  messages: (token) => request('/admin/messages', { token }),
  markMessage: (token, id, read) => request(`/admin/messages/${id}`, { token, method: 'PATCH', body: JSON.stringify({ read }) }),
  deleteMessage: (token, id) => request(`/admin/messages/${id}`, { token, method: 'DELETE' }),
  profile: (token) => request('/admin/profile', { token }),
  saveProfile: (token, body) => request('/admin/profile', { token, method: 'PUT', body: JSON.stringify(body) }),
};
