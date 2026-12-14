// Calls to /chancellery/api. Every answer is JSON; a failure carries a
// sentence that can be shown to the player as it is.

async function request(path, options) {
  let res;
  try {
    res = await fetch('/chancellery/api/' + path, { credentials: 'same-origin', ...options });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok || !data) {
    const err = new Error((data && data.error) || 'Something went wrong. Try again.');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const get = (path) => request(path);
export const post = (path, body) => request(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
