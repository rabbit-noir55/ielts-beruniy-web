import { request } from "./api";

/** Guruhning Competition Excel/Google Sheet jadvali. */
export function getLeagueTable(groupId) {
  const qs = groupId ? `?group=${encodeURIComponent(groupId)}` : "";
  return request(`/competition/table/${qs}`);
}
