import "server-only";

import { ApiClientError } from "@/server/http/envelope";
import { productLanguage } from "@/server/http/language";
import { serverEnv } from "@/lib/config/env";

const TIMEOUT_MS = 8_000;

type ApiEnvelope = {
  success?: boolean;
  data?: unknown;
  error?: string;
  message?: string | string[];
};

/**
 * Server-side client for the NestJS API.
 * The browser talks to `/api/v1` on this origin; this module is the only
 * place that knows the upstream base URL.
 */
export async function apiRequest(path: string, init?: RequestInit): Promise<unknown> {
  const baseUrl = serverEnv.API_BASE_URL;

  if (!baseUrl) {
    throw new ApiClientError("API base URL is not configured.", "API_NOT_CONFIGURED", {
      status: 501,
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const incoming = new Headers(init?.headers);
    const language = productLanguage(
      incoming.get("x-language") ?? incoming.get("accept-language"),
    );

    const response = await fetch(new URL(path, baseUrl), {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...init?.headers,
        "X-Language": language,
      },
      cache: "no-store",
    });

    if (response.status === 204) {
      return null;
    }

    const body = (await response.json().catch(() => null)) as ApiEnvelope | null;
    const message = Array.isArray(body?.message)
      ? body.message.filter((item) => typeof item === "string").join(" ")
      : body?.message;

    if (!response.ok || body?.success === false) {
      throw new ApiClientError(message || "The NestJS API request failed.", body?.error || "UPSTREAM_ERROR", {
        status: response.status || 502,
      });
    }

    return body?.success === true && "data" in body ? body.data : body;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiClientError("The NestJS API timed out.", "UPSTREAM_TIMEOUT", { status: 504 });
    }

    throw new ApiClientError("The NestJS API is unreachable.", "UPSTREAM_UNAVAILABLE", { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}
