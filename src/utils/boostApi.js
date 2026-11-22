import { request } from "./api";

/** Band Booster tool API. */
export function fetchBoost() {
  return request("/tools/boost/");
}

export function saveBoostProfile(payload) {
  return request("/tools/boost/profile/", { method: "POST", body: payload });
}

export function toggleBoostTask(taskId, done) {
  return request("/tools/boost/tasks/", {
    method: "POST",
    body: { task_id: taskId, done },
  });
}

export function startBoostDiagnostic(skill) {
  return request(`/tools/boost/diagnostic/?skill=${encodeURIComponent(skill)}`);
}

export function submitBoostDiagnostic(payload) {
  return request("/tools/boost/diagnostic/", { method: "POST", body: payload });
}

export function generateBoostPlan() {
  return request("/tools/boost/plan/", { method: "POST", body: {} });
}

export function fetchBoostAttempts() {
  return request("/tools/boost/attempts/");
}

export function fetchBoostAttempt(skill, series, test) {
  return request(
    `/tools/boost/attempt/?skill=${encodeURIComponent(skill)}&series=${series}&test=${test}`
  );
}

export function generateCoachReport({ skill, series, test, force = false }) {
  return request("/tools/boost/attempt/coach/", {
    method: "POST",
    body: { skill, series, test, force },
  });
}

export function syncLocalBoostResults(items) {
  return request("/tools/boost/sync-local/", {
    method: "POST",
    body: { items },
  });
}

