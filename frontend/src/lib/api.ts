// Shared helpers for calling the MarketScout backend.
//
// The backend runs on Render's free tier, which puts the service to sleep
// after ~15 minutes without traffic. The first request after that can take
// up to about a minute while the instance wakes up, and during that time
// Render answers with 502/503/504 or a loading page instead of JSON. These
// helpers retry those responses so the dashboard does not show
// "API unavailable" just because the server was asleep.

const DEFAULT_API_URL = "https://marketscout-saas.onrender.com";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();

  return (configured || DEFAULT_API_URL).replace(/\/+$/, "");
}

export function apiUrl(path: string): string {
  return `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

const RETRYABLE_STATUS = new Set([502, 503, 504]);

type ApiFetchOptions = RequestInit & {
  // Total time to keep retrying while the backend wakes up.
  wakeTimeoutMs?: number;
  // Time allowed for a single attempt.
  attemptTimeoutMs?: number;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isWakingResponse(response: Response): boolean {
  if (RETRYABLE_STATUS.has(response.status)) {
    return true;
  }

  // Render's wake-up page is HTML served with 200.
  const type = response.headers.get("content-type") ?? "";

  return response.ok && type.includes("text/html");
}

export async function apiFetch(
  path: string,
  options: ApiFetchOptions = {}
): Promise<Response> {
  const {
    wakeTimeoutMs = 75_000,
    attemptTimeoutMs = 20_000,
    ...init
  } = options;

  const deadline = Date.now() + wakeTimeoutMs;
  let delay = 1_500;
  let lastError: unknown = null;

  while (true) {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      attemptTimeoutMs
    );

    try {
      const response = await fetch(apiUrl(path), {
        cache: "no-store",
        ...init,
        signal: controller.signal,
      });

      if (!isWakingResponse(response) || Date.now() + delay > deadline) {
        return response;
      }

      lastError = new Error(
        `Backend returned ${response.status} while starting up`
      );
    } catch (err) {
      lastError = err;

      if (Date.now() + delay > deadline) {
        break;
      }
    } finally {
      clearTimeout(timer);
    }

    await sleep(delay);
    delay = Math.min(delay * 2, 8_000);
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Backend is unreachable");
}
