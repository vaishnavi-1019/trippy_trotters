const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { 'content-type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}`, ...options.headers } });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data?.message || 'Request failed.');
  return data;
}

export const aiService = {
  chat: (payload) => request('/ai/chat', { method: 'POST', body: JSON.stringify(payload) }),
  conversations: () => request('/ai/conversations'),
  messages: (id) => request(`/ai/conversations/${id}/messages`),
  clear: () => request('/ai/clear', { method: 'POST' })
};
