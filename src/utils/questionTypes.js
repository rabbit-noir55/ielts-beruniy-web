/** UI savol turini backend canonical turiga keltirish. */
export function canonicalQuestionType(raw, q = {}) {
  const type = String(raw || "").toLowerCase();
  if (type.includes("checkbox")) return "multiple_choice";
  if (type.includes("multiple")) return "multiple_choice";
  if (type === "mcq") {
    return Number(q?.answer_count || 0) > 1 ? "multiple_choice" : "single_choice";
  }
  if (type.includes("option-abc") || type.includes("single")) return "single_choice";
  if (type.includes("true") || type.includes("tf")) return "true_false_not_given";
  if (type.includes("yes") || type.includes("yn")) return "yes_no_not_given";
  if (type.includes("matching") || type.includes("heading")) return "matching";
  if (type.includes("summary")) return "summary";
  if (type.includes("select")) return "select";
  if (type.includes("table")) return "table";
  if (type.includes("input") || type.includes("note") || type.includes("sentence") || type.includes("form") || type.includes("flow")) {
    return "input";
  }
  return "unknown";
}

export const QUESTION_TYPE_LABELS = {
  input: "Gap to‘ldirish",
  single_choice: "Bitta variant",
  multiple_choice: "Bir nechta variant",
  true_false_not_given: "True/False/Not Given",
  yes_no_not_given: "Yes/No/Not Given",
  matching: "Matching",
  summary: "Summary",
  select: "Word bank",
  table: "Jadval",
  unknown: "Savol",
};

export function questionTypeLabel(type) {
  return QUESTION_TYPE_LABELS[type] || type || "Savol";
}

export function questionMeta(q) {
  const prompt =
    q?.prompt || q?.title || q?.instruction || q?.body?.title || "";
  const options =
    q?.body?.options || q?.options || q?.body_smart?.options || [];
  return {
    type: canonicalQuestionType(q?.type, q),
    prompt: String(prompt || "").slice(0, 600),
    context: String(q?.context || "").slice(0, 400),
    options: Array.isArray(options)
      ? options.slice(0, 8).map((option) => String(option).slice(0, 120))
      : [],
  };
}
