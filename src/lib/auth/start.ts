import {
  authConfig,
  callbackUri,
  currentLocale,
  localePath,
} from "@/lib/auth/config";
import { codeChallenge, randomUrlSafe } from "@/lib/auth/pkce";
import { saveTransaction } from "@/lib/auth/session";

export function safeReturnPath(path: string | null | undefined): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return localePath("/profile");
  }
  try {
    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin) return localePath("/profile");
    if (url.pathname === "/callback" || url.pathname.startsWith("/callback/")) {
      return localePath("/profile");
    }
    if (url.pathname === "/signin" || url.pathname.endsWith("/signin")) {
      return localePath("/profile");
    }
    return `${url.pathname}${url.search}`;
  } catch {
    return localePath("/profile");
  }
}

let startInFlight: Promise<void> | null = null;

export function startSignIn(returnTo?: string): Promise<void> {
  return beginAuth(authConfig.authorizationEndpoint, returnTo);
}

export function startDealerSignup(returnTo?: string): Promise<void> {
  return beginAuth(authConfig.registrationEndpoint, returnTo, { site: "dealer" });
}

function beginAuth(
  endpoint: string,
  returnTo?: string,
  extra?: Record<string, string>,
): Promise<void> {
  if (startInFlight) return startInFlight;
  startInFlight = redirectToKeycloak(endpoint, returnTo, extra).finally(() => {
    startInFlight = null;
  });
  return startInFlight;
}

async function redirectToKeycloak(
  endpoint: string,
  returnTo?: string,
  extra?: Record<string, string>,
): Promise<void> {
  const state = randomUrlSafe(16);
  const verifier = randomUrlSafe(32);
  const challenge = await codeChallenge(verifier);
  saveTransaction({
    state,
    verifier,
    returnTo: safeReturnPath(
      returnTo ?? `${window.location.pathname}${window.location.search}`,
    ),
  });

  const url = new URL(endpoint);
  url.searchParams.set("client_id", authConfig.clientId);
  url.searchParams.set("redirect_uri", callbackUri());
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid profile email roles");
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("state", state);
  const locale = currentLocale();
  url.searchParams.set("ui_locales", locale);
  url.searchParams.set("kc_locale", locale);
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      url.searchParams.set(key, value);
    }
  }
  window.location.assign(url.toString());
}
