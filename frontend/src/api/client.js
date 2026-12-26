import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(new Error(err.response?.data?.detail || err.message))
);

export function uploadFile(file, onProgress) {
  const form = new FormData();
  form.append("file", file);
  return api.post("/upload", form, {
    onUploadProgress: (e) =>
      e.total && onProgress?.(Math.round((e.loaded * 100) / e.total)),
  });
}

export const approveCleaning = (sessionId, approved) =>
  api.post("/approve", { session_id: sessionId, approved });

export const getReview = (sessionId) => api.get(`/review/${sessionId}`);

export const askQuestion = (sessionId, question) =>
  api.post("/chat", { session_id: sessionId, question });