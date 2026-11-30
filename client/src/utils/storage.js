// Small localStorage helpers (wrapped: storage can be unavailable in private modes).
export function load(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

// Claim tokens: proof that this browser submitted a request, used to attach it to an account.
const CLAIMS = 'billy-claims';
export const claimTokens = () => load(CLAIMS, []);
export const addClaimToken = (t) => t && save(CLAIMS, [...new Set([...claimTokens(), t])].slice(-20));
export const clearClaimTokens = () => remove(CLAIMS);
