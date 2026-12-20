import { useCallback, useEffect, useState } from "react";
import { getLeagueTable } from "../utils/competitionApi";
import { useLang } from "../utils/LanguageContext";

function valueTone(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "empty";
  const num = Number(raw.replace(",", ".").replace("%", ""));
  if (!Number.isFinite(num)) return "plain";
  if (num <= 0) return "zero";
  if (num >= 20) return "full";
  return "partial";
}

const TONE_CLASS = {
  empty: "text-black/25 dark:text-white/20",
  zero: "text-rose-500/80 dark:text-rose-400/75",
  full: "text-emerald-600 dark:text-emerald-400 font-bold",
  partial: "text-amber-600 dark:text-amber-400 font-semibold",
  plain: "text-[#17171A] dark:text-[#F5F5F5]",
};

export default function Competition({ theme }) {
  const isDark = theme === "dark";
  const { lang } = useLang();
  const t = (uz, en) => (lang === "uz" ? uz : en);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [groupId, setGroupId] = useState("");

  const load = useCallback(async (gid = "") => {
    setLoading(true);
    setError("");
    try {
      const res = await getLeagueTable(gid || undefined);
      setData(res);
    } catch (err) {
      setError(err.message || "Jadvalni yuklab bo'lmadi.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(groupId);
  }, [load, groupId]);

  const card = `rounded-2xl border ${
    isDark ? "border-white/10 bg-[#141416]" : "border-black/[0.08] bg-white"
  }`;
  const muted = isDark ? "text-white/45" : "text-black/45";
  const weeks = data?.weeks || [];
  const columns = data?.columns || [];
  const rows = data?.rows || [];
  const hasOverall =
    Boolean(data?.overall_label) || rows.some((r) => String(r.overall ?? "").trim() !== "");

  return (
    <div
      data-ai="competition-page"
      data-ai-label="English Learning League sahifasi"
      className="min-h-screen px-3 pb-16 pt-5 sm:px-4 sm:pt-8 md:pt-10"
    >
      <div className="mx-auto max-w-5xl">
        <span
          className={`mb-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
            isDark ? "border-white/15 text-white/50" : "border-black/10 text-black/50"
          }`}
        >
          League
        </span>

        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {data?.title || "English Learning League"}
        </h1>
        <p className={`mt-1 text-sm ${muted}`}>
          {data?.subtitle
            ? `${data.subtitle}${data?.group?.name ? ` · ${data.group.name}` : ""}`
            : data?.group?.name || ""}
        </p>

        {Array.isArray(data?.groups) && data.groups.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {data.groups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroupId(String(g.id))}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  String(data?.group?.id) === String(g.id)
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : isDark
                      ? "border border-white/10 text-white/60 hover:bg-white/5"
                      : "border border-black/10 text-black/60 hover:bg-black/[0.03]"
                }`}
              >
                {g.name}
                {!g.has_table && (
                  <span className="ml-1 font-normal opacity-60">·</span>
                )}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {loading ? (
          <div className={`mt-4 overflow-hidden ${card}`} aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 border-b px-4 py-3 last:border-0 ${
                  isDark ? "border-white/5" : "border-black/5"
                }`}
              >
                <div className={`h-3 w-5 animate-pulse rounded ${isDark ? "bg-white/[0.07]" : "bg-black/[0.06]"}`} />
                <div className={`h-3 flex-1 max-w-[180px] animate-pulse rounded ${isDark ? "bg-white/[0.07]" : "bg-black/[0.06]"}`} />
              </div>
            ))}
          </div>
        ) : data?.error ? (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400">
            <p className="font-semibold">{t("Jadval yuklanmadi", "Table could not be loaded")}</p>
            <p className="mt-1 opacity-90">{data.error}</p>
          </div>
        ) : data && data.configured === false ? (
          <div className={`mt-4 ${card} p-8 text-center text-sm ${muted}`}>
            {data.message || t("Bu guruh uchun jadval kiritilmagan.", "No table configured for this group.")}
          </div>
        ) : !rows.length ? (
          <div className={`mt-4 ${card} p-8 text-center text-sm ${muted}`}>
            {t("Ma'lumot yo'q.", "No data.")}
          </div>
        ) : (
          <div className={`mt-4 overflow-hidden ${card}`}>
            <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className={`text-[10px] uppercase tracking-wider ${isDark ? "text-white/45" : "text-black/45"}`}>
                    <th rowSpan={2} className="w-10 px-2 py-2.5 text-center sm:px-3">
                      #
                    </th>
                    <th rowSpan={2} className="sticky left-0 z-10 min-w-[150px] px-2 py-2.5 sm:px-3">
                      {t("O'quvchi", "Student")}
                    </th>
                    {weeks.map((week) => (
                      <th
                        key={week.label}
                        colSpan={week.columns.length}
                        className={`border-l px-2 py-2 text-center font-bold ${
                          isDark ? "border-white/10" : "border-black/[0.08]"
                        }`}
                      >
                        {week.label}
                      </th>
                    ))}
                    {hasOverall && (
                      <th
                        rowSpan={2}
                        className={`border-l px-2 py-2.5 text-center font-extrabold sm:px-3 ${
                          isDark ? "border-white/10 text-white/70" : "border-black/10 text-black/65"
                        }`}
                      >
                        {data.overall_label || "OVERALL"}
                      </th>
                    )}
                  </tr>
                  <tr className={`text-[10px] uppercase tracking-wider ${isDark ? "text-white/35" : "text-black/35"}`}>
                    {columns.map((col, idx) => (
                      <th
                        key={col.key}
                        className={`w-9 border-l px-1 py-2 text-center font-bold sm:w-10 ${
                          idx === 0 || columns[idx - 1]?.week !== col.week
                            ? isDark
                              ? "border-white/10"
                              : "border-black/[0.08]"
                            : ""
                        }`}
                        title={col.skill}
                      >
                        {col.skill || "·"}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => {
                    const rankNum = Number(row.rank);
                    const medal =
                      rankNum === 1
                        ? "bg-amber-400/25 text-amber-700 dark:text-amber-400"
                        : rankNum === 2
                          ? "bg-slate-300/40 text-slate-600 dark:text-slate-300"
                          : rankNum === 3
                            ? "bg-orange-400/25 text-orange-700 dark:text-orange-400"
                            : "";
                    const rowBg = idx % 2 === 1
                      ? isDark
                        ? "bg-white/[0.02]"
                        : "bg-black/[0.015]"
                      : "";
                    const stickyBg = isDark
                      ? idx % 2 === 1
                        ? "bg-[#18181b]"
                        : "bg-[#141416]"
                      : idx % 2 === 1
                        ? "bg-[#fafafa]"
                        : "bg-white";
                    return (
                      <tr
                        key={`${row.rank}-${row.name}-${idx}`}
                        className={`border-t ${isDark ? "border-white/[0.06]" : "border-black/[0.05]"} ${rowBg}`}
                      >
                        <td className="px-2 py-2 text-center sm:px-3">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                              medal || (isDark ? "text-white/35" : "text-black/35")
                            }`}
                          >
                            {row.rank}
                          </span>
                        </td>
                        <td className={`sticky left-0 z-10 px-2 py-2 font-semibold sm:px-3 ${stickyBg}`}>
                          <span className="line-clamp-2">{row.name}</span>
                        </td>
                        {columns.map((col, cIdx) => {
                          const tone = valueTone(row.values?.[cIdx]);
                          const groupStart =
                            cIdx === 0 || columns[cIdx - 1]?.week !== col.week;
                          return (
                            <td
                              key={col.key}
                              className={`px-1 py-2 text-center tabular-nums ${TONE_CLASS[tone]} ${
                                groupStart
                                  ? isDark
                                    ? "border-l border-white/10"
                                    : "border-l border-black/[0.08]"
                                  : ""
                              }`}
                            >
                              {String(row.values?.[cIdx] ?? "").trim() || "–"}
                            </td>
                          );
                        })}
                        {hasOverall && (
                          <td
                            className={`border-l px-2 py-2 text-center font-extrabold tabular-nums sm:px-3 ${
                              isDark ? "border-white/10" : "border-black/10"
                            }`}
                          >
                            {String(row.overall ?? "").trim() || "–"}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className={`border-t px-3 py-2 text-[11px] sm:hidden ${isDark ? "border-white/5 text-white/35" : "border-black/5 text-black/35"}`}>
              {t("Jadvalni yon tomonga suring →", "Swipe the table sideways →")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
