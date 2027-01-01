import { authConfig, currentLocale, localePath } from "@/lib/auth/config";
import { clearAuthTransaction, clearSession, readSession } from "@/lib/auth/session";

export function signOut(): void {
  const session = readSession();
  clearSession();
  clearAuthTransaction();

  const locale = currentLocale();
  const home = `${window.location.origin}${localePath("/", locale)}`;
  const url = new URL(authConfig.logoutEndpoint);
  url.searchParams.set("client_id", authConfig.clientId);
  url.searchParams.set("post_logout_redirect_uri", home);
  if (session?.idToken) url.searchParams.set("id_token_hint", session.idToken);
  window.location.assign(url.toString());
}
