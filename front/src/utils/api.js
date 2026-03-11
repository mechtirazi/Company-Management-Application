// Minimal utils/api.js
// Add request helpers or base URL here when ready

export const api = {
  // placeholder for API helpers
};
// Use VITE_API_URL for both development and production if provided.
// Do NOT put backend secrets (JWT_SECRET, MONGO_URI, API keys) in frontend env files.
// Only expose the backend base URL to the frontend as VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL || "";

export async function apiRequest(
  path,
  method = "GET",
  body = null,
  token,
  signal = null
) {
  const headers = { "Content-Type": "application/json" };
  // Allow callers to pass an explicit token, but fall back to the
  // token stored in localStorage so different parts of the app
  // (direct axios calls, older callers, etc.) work consistently.
  const authToken = token || localStorage.getItem("token");
  if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
  // (debug removed)

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal, // Add AbortController signal
  });

  const text = await res.text();
  try {
    const data = text ? JSON.parse(text) : null;
    // If backend returns a `token` field on non-auth endpoints, warn —
    // backend should only return tokens on auth endpoints (login/register/refresh).

    if (!res.ok) {
      const err = new Error(data?.message || res.statusText || "API error");
      err.response = { status: res.status, data };
      throw err;
    }
    return data;
  } catch {
    // If parse failed, still throw for non-ok
    if (!res.ok) {
      const err = new Error(text || res.statusText || "API error");
      err.response = { status: res.status, data: text };
      throw err;
    }
    // return raw text for ok responses that are not JSON
    return text;
  }
}

export default api;
