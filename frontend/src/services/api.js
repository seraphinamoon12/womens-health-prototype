import { API_BASE_URL, requestJson } from "../config/api.config";

function withCacheBust(path, cacheBust) {
  if (!cacheBust) {
    return path;
  }

  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}refresh=${encodeURIComponent(cacheBust)}`;
}

export async function fetchHealth() {
  return requestJson("/health");
}

export async function fetchCases(options = {}) {
  return requestJson(withCacheBust("/cases", options.cacheBust));
}

export async function fetchCaseDetail(caseId, options = {}) {
  return requestJson(withCacheBust(`/cases/${caseId}`, options.cacheBust));
}

export async function reloadDemoData() {
  return requestJson("/cases/reload", {
    method: "POST",
  });
}

export { API_BASE_URL };
