import { io } from 'socket.io-client';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Socket.io connection
export const socket = io(API_URL);

// API helper
const api = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};

// Player API
export const playerAPI = {
  getAll: () => api('/api/players'),
  create: (data) => api('/api/players', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => api(`/api/players/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => api(`/api/players/${id}`, { method: 'DELETE' }),
  getStats: (id) => api(`/api/players/${id}/stats`),
};

// Game API
export const gameAPI = {
  getAll: () => api('/api/games'),
  create: (data) => api('/api/games', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => api(`/api/games/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateResult: (id, data) => api(`/api/games/${id}/result`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => api(`/api/games/${id}`, { method: 'DELETE' }),
};

// Leaderboard API
export const leaderboardAPI = {
  get: () => api('/api/leaderboard'),
};
