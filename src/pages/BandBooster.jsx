import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  Headphones,
  Loader2,
  Mic,
  PenLine,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  fetchBoost,
  fetchBoostAttempt,
  fetchBoostAttempts,
  generateBoostPlan,
  generateCoachReport,
  saveBoostProfile,
  startBoostDiagnostic,
  submitBoostDiagnostic,
  syncLocalBoostResults,
  toggleBoostTask,
} from "../utils/boostApi";
import { loadAllResults } from "../utils/ieltsBand";
import { questionTypeLabel } from "../utils/questionTypes";

const SKILLS = [
  { key: "listening", label: "Listening", icon: Headphones, color: "text-sky-500" },
  { key: "reading", label: "Reading", icon: BookOpen, color: "text-emerald-500" },
  { key: "writing", label: "Writing", icon: PenLine, color: "text-amber-500" },
  { key: "speaking", label: "Speaking", icon: Mic, color: "text-violet-500" },
];

const BANDS = Array.from({ length: 11 }, (_, i) => 4 + i * 0.5);

function bandText(value) {
  return value == null ? "—" : Number(value).toFixed(1);
}

function Card({ isDark, children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 ${
        isDark
          ? "border-white/10 bg-[#141416]"
          : "border-black/[0.08] bg-white"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, desc }) {
  return (
    <div className="mb-3 flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
        <Icon size={17} />
      </span>
      <div>
        <h2 className="text-base font-extrabold">{title}</h2>
        {desc && <p className="mt-0.5 text-xs opacity-50">{desc}</p>}
      </div>
    </div>
  );
}

function Sparkline({ values, isDark }) {
  if (!values?.length) return null;
  return (
    <div className="flex h-8 items-end gap-1">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className={`w-2 rounded-t ${isDark ? "bg-white/30" : "bg-black/25"}`}
          style={{ height: `${Math.max(10, (Number(value) / 9) * 100)}%` }}
          title={`Band ${bandText(value)}`}
        />
      ))}
    </div>
  );
}

export default function BandBooster({ theme = "light" }) {
  const isDark = theme === "dark";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [target, setTarget] = useState("");
  const [examDate, setExamDate] = useState("");
  const [hours, setHours] = useState("5");
  const [focus, setFocus] = useState([]);
  const [diag, setDiag] = useState(null);
  const [openWeeks, setOpenWeeks] = useState({});
  const [attempts, setAttempts] = useState([]);
  const [attempt, setAttempt] = useState(null);
  const [attemptBusy, setAttemptBusy] = useState(false);
  const [coachBusy, setCoachBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [snapshot, attemptsResult] = await Promise.all([
        fetchBoost(),
        fetchBoostAttempts().catch(() => ({ attempts: [] })),
      ]);
      setData(snapshot);
      setAttempts(attemptsResult.attempts || []);
      const profile = snapshot.profile || {};
      setTarget(profile.target_band ?? "");
      setExamDate(profile.exam_date || "");
      setHours(String(profile.weekly_hours || 5));
      setFocus(Array.isArray(profile.focus_skills) ? profile.focus_skills : []);
      setOpenWeeks({ 1: true });
    } catch (err) {
      setError(err.message || "Ma'lumotlarni yuklab bo'lmadi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const skills = data?.skills || {};
  const weak = data?.weak || [];
  const plan = data?.plan || {};
  const weeks = Array.isArray(plan.weeks) ? plan.weeks : [];
  const totalTasks = useMemo(
    () => weeks.reduce((sum, week) => sum + (week.tasks?.length || 0), 0),
    [weeks]
  );
  const doneTasks = data?.task_state
    ? Object.values(data.task_state).filter(Boolean).length
    : 0;

  const saveProfile = async () => {
    setBusy("profile");
    setError("");
    try {
      const result = await saveBoostProfile({
        target_band: target === "" ? null : Number(target),
        exam_date: examDate || null,
        weekly_hours: Number(hours) || 5,
        focus_skills: focus,
      });
      setData((prev) => ({ ...prev, profile: result.profile }));
    } catch (err) {
      setError(err.message || "Profilni saqlab bo'lmadi.");
    } finally {
      setBusy("");
    }
  };

  const toggleFocus = (skill) => {
    setFocus((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill]
    );
  };

  const startDiagnostic = async (skill) => {
    setDiag({ skill, busy: true, error: "" });
    try {
      const result = await startBoostDiagnostic(skill);
      setDiag({
        skill,
        session: result.session,
        part: result.part,
        total: result.total,
        answers: {},
        result: null,
        busy: false,
      });
    } catch (err) {
      setDiag({ skill, error: err.message || "Diagnostika ochilmadi.", busy: false });
    }
  };

  const setAnswer = (number, value) => {
    setDiag((prev) => ({
      ...prev,
      answers: { ...prev.answers, [String(number)]: value },
    }));
  };

  const toggleMultiAnswer = (number, option) => {
    const key = String(number);
    const current = diag?.answers?.[key];
    const list = Array.isArray(current) ? current : [];
    const next = list.includes(option)
      ? list.filter((item) => item !== option)
      : [...list, option];
    setAnswer(number, next);
  };

  const submitDiagnostic = async () => {
    if (!diag?.session) return;
    setDiag((prev) => ({ ...prev, busy: true, error: "" }));
    try {
      const result = await submitBoostDiagnostic({
        ...diag.session,
        answers: diag.answers,
      });
      setDiag((prev) => ({ ...prev, result, busy: false }));
      await load();
    } catch (err) {
      setDiag((prev) => ({ ...prev, error: err.message || "Yuborib bo'lmadi.", busy: false }));
    }
  };

  const generatePlan = async () => {
    setBusy("plan");
    setError("");
    try {
      const result = await generateBoostPlan();
      setData((prev) => ({
        ...prev,
        plan: result.plan,
        task_state: {},
        progress: 0,
        profile: { ...prev.profile, has_plan: true, plan_generated_at: result.generated_at },
      }));
      setOpenWeeks({ 1: true });
    } catch (err) {
      setError(err.message || "Reja yaratib bo'lmadi.");
    } finally {
      setBusy("");
    }
  };

  const toggleTask = async (taskId) => {
    const done = !data?.task_state?.[taskId];
    try {
      const result = await toggleBoostTask(taskId, done);
      setData((prev) => ({
        ...prev,
        task_state: result.task_state,
        progress: result.progress,
      }));
    } catch (err) {
      setError(err.message || "Vazifani saqlab bo'lmadi.");
    }
  };

  const openAttempt = async (item) => {
    setAttemptBusy(true);
    setError("");
    try {
      const result = await fetchBoostAttempt(
        item.skill, item.series_id, item.test_num
      );
      setAttempt(result);
    } catch (err) {
      setError(err.message || "Attempt tahlilini yuklab bo'lmadi.");
    } finally {
      setAttemptBusy(false);
    }
  };

  const runCoach = async () => {
    if (!attempt) return;
    setCoachBusy(true);
    setError("");
    try {
      const result = await generateCoachReport({
        skill: attempt.skill,
        series: attempt.series_id,
        test: attempt.test_num,
      });
      setAttempt((prev) => ({
        ...prev,
        report: result.report,
        report_generated_at: result.generated_at,
      }));
    } catch (err) {
      setError(err.message || "AI tahlil yaratilmadi.");
    } finally {
      setCoachBusy(false);
    }
  };

  const syncLocal = async () => {
    setSyncing(true);
    setError("");
    try {
      const items = [];
      loadAllResults().forEach((result) => {
        ["reading", "listening"].forEach((skill) => {
          const parts = result.details?.[skill] || {};
          Object.entries(parts).forEach(([partKey, rows]) => {
            const partNum = Number(String(partKey).replace("part", ""));
            const questions = Object.entries(rows || {})
              .map(([qid, row]) => ({
                qid: String(qid),
                number: Number(qid),
                type: row?.type || "unknown",
                prompt: row?.prompt || "",
                context: row?.context || "",
                options: row?.options || [],
                userAns: row?.userAns || "",
                correctAns: String(row?.correctAns ?? ""),
                isCorrect: Boolean(row?.isCorrect),
              }))
              .filter((item) => item.number > 0);
            if (questions.length) {
              items.push({
                skill,
                series_id: result.series,
                test_num: result.testNum,
                part_num: partNum,
                answers: {
                  v: 1,
                  source: "unknown",
                  duration_seconds: 0,
                  part: partNum,
                  questions,
                },
              });
            }
          });
        });
      });
      if (!items.length) {
        setError("Brauzerda yuboriladigan eski natija topilmadi.");
        return;
      }
      await syncLocalBoostResults(items.slice(0, 50));
      await load();
    } catch (err) {
      setError(err.message || "Eski natijalarni yuborib bo'lmadi.");
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--accent)]" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <AlertTriangle className="mx-auto text-red-500" size={32} />
        <h1 className="mt-3 text-lg font-bold">Band Booster ochilmadi</h1>
        <p className="mt-1 text-sm opacity-55">{error}</p>
      </div>
    );
  }

  const muted = isDark ? "text-white/45" : "text-black/45";
  const inputCls = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:ring-2 ${
    isDark
      ? "border-white/15 bg-white/5 text-white focus:ring-white/30"
      : "border-black/10 bg-white text-[#17171A] focus:ring-[var(--accent)]/30"
  }`;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-1 py-4 sm:px-2 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--accent)]">
            <Sparkles size={11} /> Shaxsiy tahlil
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Band Booster</h1>
          <p className={`mt-1 max-w-2xl text-sm ${muted}`}>
            Mock natijalaringizni tahlil qilib, zaif joylarni topamiz va shu hafta
            nima qilish kerakligini rejalashtiramiz.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 px-4 py-3 text-center">
          <div className="text-[10px] font-bold uppercase tracking-wide opacity-50">
            Maqsad
          </div>
          <div className="text-2xl font-black text-[var(--accent)]">
            {bandText(data.profile?.target_band)}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-500">
          {error}
        </div>
      )}

      <Card isDark={isDark}>
        <SectionTitle
          icon={Target}
          title="Maqsad va imtihon"
          desc="Reja shu ma'lumotlarga moslashadi."
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold">
            Target band
            <select
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              className={`${inputCls} mt-1`}
            >
              <option value="">—</option>
              {BANDS.map((band) => (
                <option key={band} value={band}>
                  {band.toFixed(1)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Imtihon sanasi
            <input
              type="date"
              value={examDate}
              onChange={(event) => setExamDate(event.target.value)}
              className={`${inputCls} mt-1`}
            />
          </label>
          <label className="text-xs font-semibold">
            Haftalik soat
            <input
              type="number"
              min="1"
              max="40"
              value={hours}
              onChange={(event) => setHours(event.target.value)}
              className={`${inputCls} mt-1`}
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {SKILLS.map((skill) => (
            <button
              key={skill.key}
              type="button"
              onClick={() => toggleFocus(skill.key)}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition ${
                focus.includes(skill.key)
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                  : "border-black/15 text-black/55 dark:border-white/15 dark:text-white/55"
              }`}
            >
              <skill.icon size={13} /> {skill.label}
            </button>
          ))}
          <button
            type="button"
            onClick={saveProfile}
            disabled={busy === "profile"}
            className="ml-auto inline-flex min-h-9 items-center rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-contrast)] disabled:opacity-50"
          >
            {busy === "profile" ? "Saqlanmoqda…" : "Saqlash"}
          </button>
        </div>
      </Card>

      <div>
        <SectionTitle
          icon={BarChart3}
          title="Skill holati"
          desc="Natijalaringiz va maqsad orasidagi farq."
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map(({ key, label, icon: Icon, color }) => {
            const stat = skills[key] || {};
            const value = stat.latest_band ?? stat.avg_band;
            return (
              <div
                key={key}
                className={`rounded-2xl border p-4 ${
                  isDark ? "border-white/10 bg-white/[0.02]" : "border-black/[0.08] bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${color}`}>
                    <Icon size={14} /> {label}
                  </span>
                  <span className="text-[10px] font-semibold opacity-40">
                    {stat.attempts || 0} test
                  </span>
                </div>
                <div className="mt-2 text-3xl font-black">{bandText(value)}</div>
                <div className={`mt-0.5 text-[11px] ${muted}`}>
                  avg {bandText(stat.avg_band)} · best {bandText(stat.best_band)}
                </div>
                <div className="mt-2">
                  <Sparkline values={stat.trend || []} isDark={isDark} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <span className={muted}>
            Writing/Speaking rubrika bo‘yicha tahlil:
          </span>
          <Link to="/tools/ai" className="font-bold text-[var(--accent)] underline">
            AI tekshiruvchi
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card isDark={isDark}>
          <SectionTitle
            icon={TrendingUp}
            title="Zaif nuqtalar"
            desc="Avval shu joylardan boshlang."
          />
          {weak.length ? (
            <ul className="space-y-2.5">
              {weak.map((item, index) => (
                <li
                  key={`${item.kind}-${item.label}-${index}`}
                  className={`rounded-xl border p-3 ${
                    item.severity === "high"
                      ? "border-red-500/25 bg-red-500/5"
                      : "border-amber-500/25 bg-amber-500/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{item.label}</span>
                    <span className={`text-xs font-bold ${item.severity === "high" ? "text-red-500" : "text-amber-500"}`}>
                      {item.kind === "question_type" ? `${item.value}%` : bandText(item.value)}
                    </span>
                  </div>
                  <p className={`mt-1 text-[11px] leading-relaxed ${muted}`}>{item.advice}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`text-sm ${muted}`}>
              Hozircha yetarli natija yo'q. Diagnostika yoki mock ishlang.
            </p>
          )}
        </Card>

        <Card isDark={isDark}>
          <SectionTitle
            icon={Play}
            title="Tezkor diagnostika"
            desc="Bitta part orqali zaif savol turlarini aniqlang."
          />
          {!diag ? (
            <div className="flex flex-wrap gap-2">
              {["reading", "listening"].map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => startDiagnostic(skill)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 px-4 text-sm font-bold dark:border-white/15"
                >
                  {skill === "reading" ? <BookOpen size={15} /> : <Headphones size={15} />}
                  {skill === "reading" ? "Reading" : "Listening"} diagnostikasi
                </button>
              ))}
            </div>
          ) : diag.busy && !diag.part ? (
            <div className="flex items-center gap-2 text-sm">
              <Loader2 size={16} className="animate-spin" /> Yuklanmoqda…
            </div>
          ) : diag.error ? (
            <div className="text-sm text-red-500">{diag.error}</div>
          ) : diag.result ? (
            <div>
              <div className="flex items-end gap-3">
                <div className="text-4xl font-black text-[var(--accent)]">
                  {diag.result.percent}%
                </div>
                <div className={`pb-1 text-xs ${muted}`}>
                  {diag.result.score}/{diag.result.total} to'g'ri
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {Object.entries(diag.result.by_type || {}).map(([type, stats]) => (
                  <div key={type}>
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span>{questionTypeLabel(type)}</span>
                      <span>{stats.percent}%</span>
                    </div>
                    <div className={`mt-1 h-1.5 overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-black/10"}`}>
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${stats.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {(diag.result.wrong || []).length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {(diag.result.wrong || []).map((item) => (
                    <div key={item.number} className="rounded-lg border border-red-500/20 bg-red-500/[0.03] p-2 text-[11px]">
                      <div className="font-bold">
                        #{item.number} · {questionTypeLabel(item.type)}
                      </div>
                      {item.prompt && <div className="opacity-70">{item.prompt}</div>}
                      <div className="mt-1 flex flex-wrap gap-x-3">
                        <span>Siz: <b>{Array.isArray(item.user) ? item.user.join(", ") : item.user || "—"}</b></span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          To'g'ri: <b>{Array.isArray(item.correct) ? item.correct.join(", ") : item.correct || "—"}</b>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setDiag(null)}
                className="mt-3 text-xs font-bold underline opacity-60"
              >
                Yana diagnostika
              </button>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide opacity-55">
                  {diag.skill} · part {diag.part?.part}
                </span>
                <button
                  type="button"
                  onClick={() => setDiag(null)}
                  className="text-xs font-bold underline opacity-50"
                >
                  Bekor qilish
                </button>
              </div>
              {diag.part?.audio_url && (
                <audio controls src={diag.part.audio_url} className="mb-3 w-full" />
              )}
              {(diag.part?.passages || []).map((passage, index) => (
                <div key={index} className={`mb-3 max-h-52 overflow-y-auto rounded-xl p-3 text-xs leading-relaxed ${isDark ? "bg-white/5" : "bg-black/[0.03]"}`}>
                  {typeof passage === "string" ? passage : JSON.stringify(passage)}
                </div>
              ))}
              <div className="space-y-3">
                {(diag.part?.questions || []).map((question) => {
                  const number = question.number;
                  const options = Array.isArray(question.options) ? question.options : [];
                  const multiple = String(question.type || "").includes("multiple");
                  const selected = diag.answers?.[String(number)];
                  return (
                    <div key={number} className={`rounded-xl border p-3 ${isDark ? "border-white/10" : "border-black/[0.08]"}`}>
                      <div className="text-xs font-semibold">
                        <span className="mr-1.5 text-[var(--accent)]">{number}.</span>
                        {question.prompt || ""}
                      </div>
                      {question.context && (
                        <div className={`mt-1 text-[11px] ${muted}`}>{question.context}</div>
                      )}
                      {options.length ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {options.map((option, index) => {
                            const value = typeof option === "string" ? option : option?.label || String(option);
                            const active = multiple
                              ? Array.isArray(selected) && selected.includes(value)
                              : selected === value;
                            return (
                              <button
                                key={`${value}-${index}`}
                                type="button"
                                onClick={() =>
                                  multiple
                                    ? toggleMultiAnswer(number, value)
                                    : setAnswer(number, value)
                                }
                                className={`min-h-9 rounded-full border px-3 text-xs font-semibold ${
                                  active
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                                    : "border-black/15 dark:border-white/15"
                                }`}
                              >
                                {value}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          value={typeof selected === "string" ? selected : ""}
                          onChange={(event) => setAnswer(number, event.target.value)}
                          placeholder="Javobingiz"
                          className={`${inputCls} mt-2`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={submitDiagnostic}
                disabled={diag.busy}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-contrast)] disabled:opacity-50"
              >
                {diag.busy ? "Tekshirilmoqda…" : "Javoblarni tekshirish"}
              </button>
            </div>
          )}
        </Card>
      </div>

      <Card isDark={isDark}>
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <SectionTitle
            icon={TrendingUp}
            title="Xatolarim"
            desc="Har bir noto'g'ri savol, sababi va tuzatish mashqi."
          />
          <button
            type="button"
            onClick={syncLocal}
            disabled={syncing}
            className="inline-flex min-h-9 items-center rounded-full border border-black/15 px-3 text-[11px] font-bold opacity-70 disabled:opacity-40 dark:border-white/15"
          >
            {syncing ? "Yuborilmoqda…" : "Eski natijalarni yuborish"}
          </button>
        </div>

        {!attempts.length ? (
          <p className={`text-sm ${muted}`}>
            Hozircha natija yo'q. Mock ishlagach, bu yerda savol darajasidagi
            tahlil paydo bo'ladi.
          </p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div className="space-y-1.5">
              {attempts.map((item) => {
                const active = attempt?.key === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => openAttempt(item)}
                    disabled={attemptBusy}
                    className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left transition ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)]/10"
                        : isDark
                          ? "border-white/10 hover:bg-white/5"
                          : "border-black/[0.08] hover:bg-black/[0.03]"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-bold">
                        {item.skill_label} · {item.series_id}/{item.test_num}
                      </span>
                      <span className={`block text-[10px] ${muted}`}>
                        {item.band != null ? `Band ${bandText(item.band)}` : "Band —"}
                        {item.has_details
                          ? ` · ${item.wrong_count}/${item.total} xato`
                          : " · batafsil yo'q"}
                      </span>
                    </span>
                    {item.has_details && item.wrong_count > 0 && (
                      <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-bold text-red-500">
                        {item.wrong_count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className={`min-w-0 rounded-xl border p-3 ${isDark ? "border-white/10" : "border-black/[0.08]"}`}>
              {attemptBusy && !attempt ? (
                <div className="flex items-center gap-2 text-sm">
                  <Loader2 size={15} className="animate-spin" /> Yuklanmoqda…
                </div>
              ) : !attempt ? (
                <p className={`text-sm ${muted}`}>
                  Tahlil uchun chapdan bitta testni tanlang.
                </p>
              ) : !attempt.has_details ? (
                <div>
                  <div className="text-sm font-bold">
                    {attempt.skill_label} · {attempt.series_id}/{attempt.test_num}
                  </div>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Bu test uchun savol darajasidagi ma'lumot saqlanmagan.
                    Keyingi mockdan boshlab har bir xato shu yerda ko'rinadi.
                  </p>
                  {attempt.band != null && (
                    <div className="mt-2 text-xs font-bold">
                      Band: {bandText(attempt.band)}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="text-sm font-extrabold">
                      {attempt.skill_label} · {attempt.series_id}/{attempt.test_num}
                    </span>
                    <span className={`text-xs ${muted}`}>
                      {attempt.summary.correct}/{attempt.summary.total} to'g'ri ·{" "}
                      {attempt.summary.accuracy}%
                    </span>
                    {attempt.band != null && (
                      <span className="text-xs font-bold text-[var(--accent)]">
                        Band {bandText(attempt.band)}
                      </span>
                    )}
                  </div>

                  {attempt.summary.clusters?.length > 0 && (
                    <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-600 dark:text-amber-400">
                      {attempt.summary.clusters.map((cluster, index) => (
                        <div key={index}>
                          {cluster.from}–{cluster.to}: ketma-ket {cluster.count} xato
                          — shu yerda nazorat yo'qolgan.
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.entries(attempt.summary.by_type || {}).map(([type, stats]) => (
                      <div key={type}>
                        <div className="flex justify-between text-[10px] font-semibold">
                          <span>{questionTypeLabel(type)}</span>
                          <span>{stats.percent}%</span>
                        </div>
                        <div className={`mt-1 h-1.5 overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-black/10"}`}>
                          <div
                            className="h-full rounded-full bg-[var(--accent)]"
                            style={{ width: `${stats.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {attempt.report ? (
                    <div className="space-y-2 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-3">
                      <div className="text-sm font-extrabold">
                        {attempt.report.headline}
                      </div>
                      <p className="text-xs leading-relaxed opacity-70">
                        {attempt.report.verdict}
                      </p>
                      {(attempt.report.patterns || []).map((pattern, index) => (
                        <div key={index} className="rounded-lg bg-black/[0.03] p-2 dark:bg-white/[0.04]">
                          <div className="text-[11px] font-bold">{pattern.title}</div>
                          <div className="text-[11px] opacity-60">{pattern.evidence}</div>
                          <div className="mt-0.5 text-[11px]">{pattern.advice}</div>
                        </div>
                      ))}
                      {(attempt.report.lost_control || []).map((item, index) => (
                        <div key={index} className="text-[11px] text-amber-600 dark:text-amber-400">
                          {item.from && `${item.from}–${item.to}: `}
                          {item.reason}
                        </div>
                      ))}
                      {(attempt.report.next_actions || []).length > 0 && (
                        <div>
                          <div className="text-[11px] font-bold">Keyingi mashqlar</div>
                          <ul className="mt-1 space-y-1 text-[11px] opacity-70">
                            {attempt.report.next_actions.map((action, index) => (
                              <li key={index}>
                                • {action.title} — {action.how}
                                {action.minutes ? ` (${action.minutes} daq.)` : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={runCoach}
                      disabled={coachBusy}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-contrast)] disabled:opacity-50"
                    >
                      {coachBusy ? (
                        <><Loader2 size={13} className="animate-spin" /> AI tahlil qilmoqda…</>
                      ) : (
                        <><Sparkles size={13} /> AI chuqur tahlil</>
                      )}
                    </button>
                  )}

                  <div className="space-y-2">
                    {attempt.wrong.map((question) => {
                      const aiMistake = (attempt.report?.mistakes || []).find(
                        (item) => String(item.qid) === String(question.qid)
                      );
                      return (
                        <div
                          key={question.qid}
                          className="rounded-xl border border-red-500/20 bg-red-500/[0.03] p-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-red-500">
                              #{question.number}
                            </span>
                            <span className="opacity-55">
                              {questionTypeLabel(question.type)}
                            </span>
                            {question.part && (
                              <span className="opacity-40">· Part {question.part}</span>
                            )}
                          </div>
                          {question.prompt && (
                            <p className="mt-1 text-[11px] leading-relaxed">
                              {question.prompt}
                            </p>
                          )}
                          <div className="mt-1.5 grid gap-1 text-[11px] sm:grid-cols-2">
                            <div className="rounded-md bg-black/[0.03] px-2 py-1 dark:bg-white/[0.04]">
                              Sizning javob:{" "}
                              <b>{question.userAns || "—"}</b>
                            </div>
                            <div className="rounded-md bg-emerald-500/10 px-2 py-1 text-emerald-600 dark:text-emerald-400">
                              To'g'ri javob: <b>{question.correctAns || "—"}</b>
                            </div>
                          </div>
                          {aiMistake && (
                            <div className="mt-1.5 text-[11px] leading-relaxed">
                              <span className="font-bold">{aiMistake.category}:</span>{" "}
                              {aiMistake.why}
                              <div className="opacity-65">Tuzatish: {aiMistake.fix}</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>

      <Card isDark={isDark}>
        <SectionTitle
          icon={Sparkles}
          title="Haftalik AI reja"
          desc="Zaif joylaringizga mos individual mashqlar."
        />
        {plan?.summary && (
          <p className={`mb-3 text-sm leading-relaxed ${muted}`}>{plan.summary}</p>
        )}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={generatePlan}
            disabled={busy === "plan"}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-contrast)] disabled:opacity-50"
          >
            {busy === "plan" ? (
              <><Loader2 size={15} className="animate-spin" /> Reja tuzilmoqda…</>
            ) : (
              <><Sparkles size={15} /> {plan?.weeks?.length ? "Rejani yangilash" : "AI reja tuzish"}</>
            )}
          </button>
          {totalTasks > 0 && (
            <span className={`text-xs ${muted}`}>
              {doneTasks}/{totalTasks} vazifa · {data.progress}%
            </span>
          )}
        </div>
        {totalTasks > 0 && (
          <div className={`mb-4 h-2 overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-black/10"}`}>
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${data.progress}%` }}
            />
          </div>
        )}
        {weeks.length ? (
          <div className="space-y-2">
            {weeks.map((week, index) => {
              const weekNumber = week.week || index + 1;
              const open = openWeeks[weekNumber] ?? index === 0;
              return (
                <div key={weekNumber} className={`rounded-xl border ${isDark ? "border-white/10" : "border-black/[0.08]"}`}>
                  <button
                    type="button"
                    onClick={() => setOpenWeeks((prev) => ({ ...prev, [weekNumber]: !open }))}
                    className="flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left"
                  >
                    <span className="text-xs font-extrabold">
                      {weekNumber}-hafta · {week.goal || ""}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <div className={`space-y-2 border-t px-3 py-3 ${isDark ? "border-white/10" : "border-black/[0.06]"}`}>
                      {(week.tasks || []).map((task) => {
                        const done = Boolean(data.task_state?.[task.id]);
                        return (
                          <label key={task.id} className="flex cursor-pointer items-start gap-2.5">
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                done
                                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                                  : isDark ? "border-white/20" : "border-black/20"
                              }`}
                            >
                              {done && <Check size={12} />}
                            </span>
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleTask(task.id)}
                              className="sr-only"
                            />
                            <span className="min-w-0">
                              <span className={`block text-xs font-bold ${done ? "line-through opacity-45" : ""}`}>
                                {task.day ? `${task.day} · ` : ""}{task.title}
                              </span>
                              {task.description && (
                                <span className={`mt-0.5 block text-[11px] ${muted}`}>
                                  {task.description}
                                </span>
                              )}
                              {task.minutes ? (
                                <span className="mt-0.5 block text-[10px] font-semibold opacity-40">
                                  {task.minutes} daqiqa
                                </span>
                              ) : null}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className={`text-sm ${muted}`}>
            Reja hali tuzilmagan. Target band va haftalik soatni kiritib, «AI reja tuzish»ni bosing.
          </p>
        )}
        {Array.isArray(plan.tips) && plan.tips.length > 0 && (
          <ul className={`mt-4 space-y-1.5 text-xs ${muted}`}>
            {plan.tips.map((tip, index) => (
              <li key={index}>• {tip}</li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
