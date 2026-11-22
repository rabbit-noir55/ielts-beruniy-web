import { request } from "./api";
import { buildSandboxDoc } from "./gamesApi";

/** Ustoz qo'shgan tools (vositalar). */
export function fetchTools(device) {
  return request(`/tools/${device ? `?device=${encodeURIComponent(device)}` : ""}`);
}

export function fetchTool(toolId) {
  return request(`/tools/${toolId}/`);
}

export function getToolState(toolId, key) {
  const q = key ? `?key=${encodeURIComponent(key)}` : "";
  return request(`/tools/${toolId}/state/${q}`);
}

export function setToolState(toolId, key, value) {
  return request(`/tools/${toolId}/state/`, {
    method: "POST",
    body: { key, value },
  });
}

/** Tool sandbox uchun o'quvchining sanitized IELTS konteksti. */
export function fetchToolContext() {
  return request("/tools/context/");
}

/** Tool sandbox uchun AI chaqiruvi (tier backendda tekshiriladi). */
export function runToolAi(payload) {
  return request("/tools/ai/", { method: "POST", body: payload });
}

export function rateGame(gameId, starred) {
  return request(`/games/${gameId}/rating/`, {
    method: "POST",
    body: { starred },
  });
}

export { buildSandboxDoc };
