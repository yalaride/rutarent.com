import { authConfig } from "@/lib/auth/config";
import { tokenSet, type TokenSet } from "@/lib/auth/token";

const SESSION_KEY = "rutarent.web.auth.session";
const TRANSACTION_KEY = "rutarent.web.auth.transaction";
const TRANSACTION_MAX_AGE_MS = 15 * 60 * 1000;

export type AuthTransaction = {
  state: string;
  verifier: string;
  returnTo: string;
  createdAt?: number;
};

export function saveTransaction(transaction: AuthTransaction): void {
  localStorage.setItem(
    TRANSACTION_KEY,
    JSON.stringify({ ...transaction, createdAt: Date.now() }),
  );
}

export function peekTransaction(state: string | null): AuthTransaction | null {
  const raw = localStorage.getItem(TRANSACTION_KEY);
  if (!raw || !state) return null;
  try {
    const parsed = JSON.parse(raw) as AuthTransaction;
    if (parsed.state !== state || !parsed.verifier) return null;
    if (parsed.createdAt && Date.now() - parsed.createdAt > TRANSACTION_MAX_AGE_MS) {
      localStorage.removeItem(TRANSACTION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function discardTransaction(state: string): void {
  const parsed = peekTransaction(state);
  if (parsed?.state === state) localStorage.removeItem(TRANSACTION_KEY);
}

export function readSession(): TokenSet | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as TokenSet;
    if (!session.accessToken || !session.idToken || !session.expiresAt) return null;
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session: TokenSet): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function clearAuthTransaction(): void {
  localStorage.removeItem(TRANSACTION_KEY);
}

async function refresh(refreshToken: string): Promise<TokenSet> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: authConfig.clientId,
    refresh_token: refreshToken,
  });
  const response = await fetch(authConfig.tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) throw new Error("Refresh failed");
  return tokenSet((await response.json()) as Parameters<typeof tokenSet>[0]);
}

let refreshInFlight: Promise<TokenSet | null> | null = null;

export function loadSession(): Promise<TokenSet | null> {
  const session = readSession();
  if (!session) return Promise.resolve(null);
  if (session.expiresAt > Date.now() + 15_000) return Promise.resolve(session);
  if (!session.refreshToken) {
    clearSession();
    return Promise.resolve(null);
  }
  if (!refreshInFlight) {
    const current = session.refreshToken;
    refreshInFlight = refresh(current)
      .then((next) => {
        saveSession(next);
        return next;
      })
      .catch(() => {
        const latest = readSession();
        if (latest?.refreshToken === current) clearSession();
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}
