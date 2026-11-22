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
