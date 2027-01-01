import { authConfig, callbackUri, homeForRole } from "@/lib/auth/config";
import {
  clearSession,
  discardTransaction,
  peekTransaction,
  saveSession,
} from "@/lib/auth/session";
import { safeReturnPath } from "@/lib/auth/start";
import { accountRole, tokenSet } from "@/lib/auth/token";

export async function finishSignIn(): Promise<{ stay: string } | { leave: true }> {
  const params = new URLSearchParams(window.location.search);
  const keycloakError = params.get("error");
  const code = params.get("code");
  const state = params.get("state");
  const issuer = params.get("iss");
  if (issuer && issuer.replace(/\/$/, "") !== authConfig.issuer) {
    throw new Error("Sign-in could not be verified");
  }
  if (keycloakError) {
    throw new Error(params.get("error_description") || keycloakError);
  }

  const transaction = peekTransaction(state);
  if (!code || !state || !transaction) {
    throw new Error("Sign-in could not be verified");
  }
  window.history.replaceState(null, "", window.location.pathname);

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: authConfig.clientId,
    code,
    redirect_uri: callbackUri(),
    code_verifier: transaction.verifier,
  });
  const response = await fetch(authConfig.tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    throw new Error("Keycloak rejected the authorization code");
  }

  const tokens = tokenSet((await response.json()) as Parameters<typeof tokenSet>[0]);
  discardTransaction(state);
  const leave = homeForRole(accountRole(tokens.accessToken));
  if (leave) {
    clearSession();
    window.location.replace(leave);
    return { leave: true };
  }

  saveSession(tokens);
  return { stay: safeReturnPath(transaction.returnTo) };
}
