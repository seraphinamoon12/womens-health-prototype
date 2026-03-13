const runtimeEnv = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};

const DEFAULT_API_BASE_URL = "http://localhost:8000";
const DEFAULT_TIMEOUT_MS = 8000;

function normalizeBaseUrl(url) {
  return String(url || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}

export const API_BASE_URL = normalizeBaseUrl(runtimeEnv.VITE_API_BASE_URL);
export const API_TIMEOUT_MS = Number(runtimeEnv.VITE_API_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.url = options.url ?? "";
    this.detail = options.detail ?? "";
  }
}

async function parseErrorDetail(response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      const payload = await response.json();
      if (typeof payload?.detail === "string" && payload.detail.trim()) {
        return payload.detail.trim();
      }
      if (typeof payload?.message === "string" && payload.message.trim()) {
        return payload.message.trim();
      }
    } catch {
      return "";
    }
  }

  try {
    const text = await response.text();
    return text.trim();
  } catch {
    return "";
  }
}

export async function requestJson(path, init = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const url = `${API_BASE_URL}${path}`;

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await parseErrorDetail(response);
      throw new ApiError(
        detail || `API request failed with status ${response.status}.`,
        {
          status: response.status,
          url,
          detail,
        },
      );
    }

    return response.json();
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new ApiError(`API request timed out after ${API_TIMEOUT_MS}ms.`, {
        url,
      });
    }

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("Unable to reach the backend service.", {
      url,
      detail: error instanceof Error ? error.message : "",
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
