import axios from 'axios';

// The auth cookie is httpOnly, so the browser must be told to send it.
const api = axios.create({ baseURL: '/api', withCredentials: true });

export const errMsg = (e) => e?.response?.data?.message || 'Something went wrong';

export default api;
