export const API = 'http://localhost:8000';
export const WS = 'ws://localhost:8000';

export const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

export const getUser = () => {
  const user = localStorage.getItem('user') || sessionStorage.getItem('user');
  try {
    return user ? JSON.parse(user) : null;
  } catch { return null; }
};

export const authFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const url = endpoint.startsWith('http') ? endpoint : `${API}${endpoint}`;
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/login';
    return null;
  }
  return res;
};

export const authWS = (endpoint) => {
  const token = getToken();
  const tokenQuery = token ? `?token=${token}` : '';
  return new WebSocket(`${WS}${endpoint}${tokenQuery}`);
};
