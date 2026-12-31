const LOCALES = ["en", "es", "ar", "fr", "pt"] as const;

export type AccountRole = "staff" | "tenant" | "consumer";

const issuer = (
  process.env.NEXT_PUBLIC_KEYCLOAK_ISSUER ?? "http://localhost:8080/realms/rutarent"
).replace(/\/$/, "");

const registerIssuer = (
  process.env.NEXT_PUBLIC_KEYCLOAK_REGISTER_ISSUER ?? issuer
).replace(/\/$/, "");

export const authConfig = {
  issuer,
  registerIssuer,
  clientId: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID ?? "rutarent-web",
  dealerUrl: (process.env.NEXT_PUBLIC_DEALER_URL ?? "http://localhost:5174").replace(
    /\/$/,
    "",
  ),
  internalUrl: (process.env.NEXT_PUBLIC_INTERNAL_URL ?? "http://localhost:5175").replace(
    /\/$/,
    "",
  ),
  authorizationEndpoint: `${issuer}/protocol/openid-connect/auth`,
  registrationEndpoint: `${registerIssuer}/protocol/openid-connect/registrations`,
  tokenEndpoint: `${issuer}/protocol/openid-connect/token`,
  logoutEndpoint: `${issuer}/protocol/openid-connect/logout`,
};

export function callbackUri(): string {
  return `${window.location.origin}/callback`;
}

export function currentLocale(): string {
  const language = document.documentElement.lang?.toLowerCase().slice(0, 2) ?? "en";
  return (LOCALES as readonly string[]).includes(language) ? language : "en";
}

export function localePath(path: string, locale = currentLocale()): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return locale === "en" ? normalized : `/${locale}${normalized === "/" ? "" : normalized}`;
}

export function homeForRole(role: AccountRole | null): string | null {
  const locale = currentLocale();
  if (role === "tenant") {
    const url = new URL(authConfig.dealerUrl);
    if (locale !== "en") url.searchParams.set("lang", locale);
    return url.toString();
  }
  if (role === "staff") {
    const url = new URL(authConfig.internalUrl);
    url.searchParams.set("lang", locale);
    return url.toString();
  }
  return null;
}

export function dealerSignInUrl(): string {
  return `${authConfig.dealerUrl}/signin`;
}
