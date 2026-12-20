import { request } from "./api";

/** Guruhning Competition Excel/Google Sheet jadvali. */
export function getLeagueTable(groupId) {
  const qs = groupId ? `?group=${encodeURIComponent(groupId)}` : "";
  return request(`/competition/table/${qs}`);
}

/** Admin: guruh liga jadvali havolasini oldindan tekshirish. */
export function previewLeagueUrl(url) {
  return request(`/admin/groups/league-preview/?url=${encodeURIComponent(url || "")}`);
}
