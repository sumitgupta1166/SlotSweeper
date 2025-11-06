import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";

const instance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

const api = {
  setToken: (token) => {
    if (token) instance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    else delete instance.defaults.headers.common["Authorization"];
  },
  get: (url, opts) => instance.get(url, opts).then((r) => r.data),
  post: (url, data, opts) => instance.post(url, data, opts).then((r) => r.data),
  patch: (url, data, opts) => instance.patch(url, data, opts).then((r) => r.data),
  delete: (url, opts) => instance.delete(url, opts).then((r) => r.data),
};

export default api;
