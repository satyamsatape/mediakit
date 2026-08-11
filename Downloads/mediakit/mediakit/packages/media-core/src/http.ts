import { MediaError } from "./types";

export type FetchLike = (
  input: string,
  init?: { headers?: Record<string, string>; signal?: AbortSignal },
) => Promise<Response>;

export interface HttpClientOptions {
  baseUrl: string;
  /** Returns auth headers. The key itself never leaves this closure. */
  authHeaders: () => Record<string, string>;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
}

/**
 * Thin transport layer. Knows about HTTP + auth headers, nothing about Pexels
 * resources; that mapping lives in pexels.ts.
 */
export class HttpClient {
  constructor(private readonly options: HttpClientOptions) {}

  buildUrl(path: string, query: Record<string, string | number | undefined>): string {
    const url = new URL(path.replace(/^\//, ""), this.options.baseUrl);
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
    return url.toString();
  }

  async getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const fetchImpl = this.options.fetchImpl ?? (globalThis.fetch as FetchLike | undefined);
    if (!fetchImpl) {
      throw new MediaError(
        "network",
        "No fetch implementation available. Pass `fetchImpl` to configureMedia().",
      );
    }

    const controller = new AbortController();
    const timeoutMs = this.options.timeoutMs ?? 15_000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    let response: Response;
    try {
      response = await fetchImpl(url, {
        headers: { Accept: "application/json", ...this.options.authHeaders() },
        signal: controller.signal,
      });
    } catch (err) {
      throw MediaError.from(err);
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) throw await toMediaError(response);

    try {
      return (await response.json()) as T;
    } catch (err) {
      throw new MediaError("unknown", "Failed to parse response JSON", { cause: err });
    }
  }
}

async function toMediaError(response: Response): Promise<MediaError> {
  const body = await response.text().catch(() => "");
  const message = body.slice(0, 300) || response.statusText;
  switch (response.status) {
    case 401:
    case 403:
      return new MediaError("unauthorized", "Invalid or missing API key", {
        status: response.status,
      });
    case 404:
      return new MediaError("not_found", "Resource not found", { status: 404 });
    case 429:
      return new MediaError("rate_limited", "Rate limit exceeded", { status: 429 });
    case 400:
    case 422:
      return new MediaError("bad_request", message, { status: response.status });
    default:
      return new MediaError("unknown", message, { status: response.status });
  }
}
