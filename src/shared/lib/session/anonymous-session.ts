const ANONYMOUS_SESSION_KEY = "forma:anonymous-session:v1";

export function readAnonymousSessionId() {
  try {
    const current = sessionStorage.getItem(ANONYMOUS_SESSION_KEY);

    if (current) {
      return current;
    }

    const created = crypto.randomUUID();
    sessionStorage.setItem(ANONYMOUS_SESSION_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}
