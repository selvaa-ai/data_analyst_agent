const BASE = "http://127.0.0.1:8000/api";

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

function postJson(path, body) {
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function uploadFile(file) {
  const form = new FormData();
  form.append("file", file);
  return request("/upload", { method: "POST", body: form });
}

export function approveCleaning(sessionId, approved) {
  return postJson("/approve", { session_id: sessionId, approved });
}

export function askQuestion(sessionId, question) {
  return postJson("/chat", { session_id: sessionId, question });
}