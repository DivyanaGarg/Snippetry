// All communication with the backend lives here.
const BASE = import.meta.env.VITE_API_URL || "";

// Each browser gets a random id, stored locally. The server uses it to
// keep every visitor's snippets separate. (It is not a password.)
function getOwnerId() {
  try {
    let id = localStorage.getItem("snippetry-owner");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("snippetry-owner", id);
    }
    return id;
  } catch {
    return "anonymous-session-" + Math.random().toString(36).slice(2, 12);
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api/snippets${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-owner-id": getOwnerId(),
      },
    });
  } catch {
    throw new Error("Can't reach the server. If it was idle, wait about a minute and try again.");
  }
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Request failed");
  return body;
}

export const listSnippets = () => request("");
export const createSnippet = (data) => request("", { method: "POST", body: JSON.stringify(data) });
export const updateSnippet = (id, data) => request(`/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const setStarred = (id, starred) => request(`/${id}/star`, { method: "PATCH", body: JSON.stringify({ starred }) });
export const deleteSnippet = (id) => request(`/${id}`, { method: "DELETE" });
