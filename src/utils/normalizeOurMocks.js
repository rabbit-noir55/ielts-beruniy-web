/**
 * ourMocks JSON formatini eski formatga normalize qilish.
 * Cambridge mocklarga hech qanday ta'sir qilmaydi.
 *
 * Our Mocks JSON'ida savol turlari Cambridge formatidan farq qiladi:
 *   input, single_choice, multiple_choice, true_false_not_given,
 *   yes_no_not_given, matching, summary, select, table
 * Quyidagi funksiyalar ularni Reading/Listening sahifalari tushunadigan
 * blok formatiga (input-note, option-abc, checkbox, matching,
 * input-summary, select-summary-given-list va h.k.) o'giradi.
 */

const ROMAN_SEQ = [
  "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x",
  "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx",
];

function rawOptions(q) {
  const opts = (Array.isArray(q?.options) ? q.options : [])
    .map((o) => String(o ?? "").trim())
    .filter(Boolean);
  if (opts.length > 0) return opts;
  if (
    Array.isArray(q?.context) &&
    ["single_choice", "multiple_choice", "matching", "summary"].includes(q?.type)
  ) {
    return q.context.map((o) => String(o ?? "").trim()).filter(Boolean);
  }
  return opts;
}

function prepareQuestion(q) {
  if (Array.isArray(q?.context)) {
    const items = q.context.map((c) => String(c ?? "").trim()).filter(Boolean);
    const hasOptions = Array.isArray(q.options) && q.options.length > 0;
    if (
      !hasOptions &&
      ["single_choice", "multiple_choice", "matching", "summary"].includes(q.type)
    ) {
      return { ...q, options: items, context: "" };
    }
    return { ...q, context: items.join("\n") };
  }
  return q;
}

function isBareOption(opt) {
  const s = String(opt ?? "").trim();
  if (!s) return false;
  if (/^[A-Z]$/.test(s)) return true;
  return ROMAN_SEQ.includes(s.toLowerCase());
}

function allBare(options) {
  return options.length > 0 && options.every(isBareOption);
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Variant matnlaridagi "A. ", "A: ", "A - ", "A " kabi ketma-ket harf
 * prefikslarini olib tashlaydi. Faqat barcha variantlar A, B, C... tartibida
 * boshlanganda ishlaydi (oddiy matnning birinchi harfini o'chirib yubormaydi).
 */
function stripChoicePrefixes(options) {
  const arr = (options || []).map((o) => String(o ?? "").trim());
  if (arr.length === 0) return [];
  const ok = arr.every((opt, idx) => {
    const letter = String.fromCharCode(65 + idx);
    const re = new RegExp(
      `^${letter}(?:\\s*[.):\\-–]\\s*|\\s+)`,
      "i",
    );
    return re.test(opt);
  });
  if (!ok) return arr;
  return arr.map((opt, idx) => {
    const letter = String.fromCharCode(65 + idx);
    const re = new RegExp(`^${letter}(?:\\s*[.):\\-–]\\s*|\\s+)`, "i");
    return opt.replace(re, "").trim();
  });
}

/**
 * Matndagi "A. ...", "B. ..." yoki "i. ...", "ii. ..." ko'rinishidagi
 * variantlar ro'yxatini ajratib oladi. Qaytaradi: ["A. matn", ...] yoki null.
 */
function extractMarkedList(text, labels) {
  const src = String(text || "");
  if (!src || labels.length < 2) return null;
  const found = [];
  let searchFrom = 0;
  for (const label of labels) {
    const re = new RegExp(
      `(?:^|[\\s,;:()\\[\\]|])\\s*${escapeRegExp(label)}\\s*[.):\\-–]\\s+`,
      "i",
    );
    const slice = src.slice(searchFrom);
    const m = re.exec(slice);
    if (!m) break;
    const markerStart = searchFrom + m.index;
    const contentStart = searchFrom + m.index + m[0].length;
    found.push({ label, markerStart, contentStart });
    searchFrom = contentStart;
  }
  if (found.length < 2) return null;
  const out = [];
  for (let i = 0; i < found.length; i++) {
    const start = found[i].contentStart;
    const end = i + 1 < found.length ? found[i + 1].markerStart : src.length;
    const content = src
      .slice(start, end)
      .replace(/^[\s,;:]+/, "")
      .replace(/[\s,;]+$/, "")
      .trim();
    if (!content) return null;
    out.push(`${found[i].label}. ${content}`);
  }
  return out;
}

function legendLabelsFor(options) {
  const opts = (options || []).map((o) => String(o ?? "").trim());
  const isRoman =
    opts.length > 0 &&
    opts.every((o, i) => o.toLowerCase() === ROMAN_SEQ[i]);
  const labels = isRoman
    ? ROMAN_SEQ.slice(0, Math.max(opts.length, ROMAN_SEQ.length))
    : Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
  // "A-H" kabi maslahatdan uzunroq ro'yxat ham bo'lishi mumkin — 26 ta yetadi.
  return isRoman ? labels.slice(0, opts.length || labels.length) : labels;
}

function parseLegend(text, expectedOptions) {
  const options = expectedOptions || [];
  if (!text || options.length < 2) return null;
  const labels = legendLabelsFor(options);
  const parsed = extractMarkedList(text, labels);
  if (!parsed) return null;
  return parsed.length >= Math.min(2, options.length) ? parsed : null;
}

function legendTitle(text) {
  const t = String(text || "").trim();
  if (!t) return "";
  const m = t.match(
    /^((?:List of|Word bank|Word Bank|Sentence Endings|Endings|Types of Translation|Match with activities)[^:\n]{0,40})\s*:/i,
  );
  if (m) return m[1].trim();
  const short = t.match(/^(List of (?:Endings|Headings|Words|People|Statements|Subjects|Researchers))\b/i);
  if (short && t.length < 60) return short[1].trim();
  return "";
}

function isLegend(text) {
  const t = String(text || "").trim();
  if (!t) return false;
  if (legendTitle(t)) return true;
  if (/^(?:word bank|endings?)\b/i.test(t)) return true;
  return false;
}

function isGenericLabel(text) {
  const t = String(text || "").trim();
  if (!t) return false;
  return /^(?:paragraph matching|reading passage \d+(?:\s+has\b.*)?|reading passage \d*\s*paragraphs?\b)/i.test(t);
}

const INSTRUCTION_RE =
  /^(?:do the following|choose (?:the|two|three|one|correct)\b|select (?:the|two|three)\b|complete (?:the|each)\b|write (?:the correct|true|yes|no|one|no more than)\b|answer the questions|look at the following|label the diagram|which (?:paragraph|section)\b|reading passage \d|the reading passage has|match (?:each|the)\b|in boxes \d|classify\b|what opinion is expressed about each of the following)/i;

function isInstruction(text) {
  return INSTRUCTION_RE.test(String(text || "").trim());
}

function constraintOf(q) {
  const existing = String(q?.constraint || "").trim();
  if (existing) return existing;
  const text = `${q?.prompt || ""} ${q?.context || ""}`;
  const patterns = [
    /choose\s+from\s+[A-Z]\s*[-–]\s*[A-Z]/i,
    /(?:choose|select)\s+(?:ONE|TWO|THREE|FOUR)\b(?:\s+letters?)?/i,
    /write\s+the\s+correct\s+(?:letter|number)[^.]*/i,
    /no more than\s+[a-z]+\s+words?(?:\s+and\/or\s+a\s+number)?/i,
    /one word(?:\s+only)?(?:\s+and\/or\s+a\s+number)?/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return m[0].trim();
  }
  const which = text.match(/\bwhich\s+(ONE|TWO|THREE|FOUR)\b/i);
  if (which) return `Choose ${which[1].toUpperCase()} letters`;
  return "";
}

/**
 * Javoblar kalitini normallashtiradi:
 *  - "q1" kabi kalitlarni "1" ga o'giradi;
 *  - bir nechta to'g'ri javobni "|" bilan birlashtiradi.
 */
function parseAnswers(raw) {
  if (!raw) return {};
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "object") {
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const key = String(k).replace(/^q(?=\d)/i, "");
      out[key] = Array.isArray(v) ? v.join("|") : v;
    }
    return out;
  }
  return {};
}

/*
 * Passage'lar generator versiyasiga qarab oddiy string yoki
 * { heading, content } ko'rinishida keladi. UI sentence_raw uchun doim string
 * kutadi, shuning uchun ikkala formatni bitta ko'rinishga keltiramiz.
 */
function passageToText(passage) {
  if (typeof passage === "string") return passage.trim();
  if (!passage || typeof passage !== "object") return "";

  const heading = String(passage.heading || passage.title || "").trim();
  const content = String(
    passage.content || passage.text || passage.paragraph || passage.sentence_raw || "",
  ).trim();

  if (!heading) return content;
  if (!content || content.startsWith(heading)) return content || heading;
  return `${heading}\n${content}`;
}

function splitParagraphs(text, title) {
  const titleNorm = String(title || "").trim().toLowerCase();
  return String(text || "")
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !titleNorm || line.toLowerCase() !== titleNorm);
}

function normalizePassages(passages, title) {
  const out = [];
  (Array.isArray(passages) ? passages : []).forEach((entry) => {
    const text = passageToText(entry);
    if (!text) return;
    out.push(...splitParagraphs(text, title));
  });
  return out;
}

/* Savolning raqam oralig'i: number_range, "q21-22" id yoki number */
function questionRange(q) {
  if (Array.isArray(q.number_range) && q.number_range.length === 2) {
    const a = Number(q.number_range[0]);
    const b = Number(q.number_range[1]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      return [Math.min(a, b), Math.max(a, b)];
    }
  }
  const idMatch = String(q.id || "").match(/q(\d+)\s*[-–]\s*(\d+)/i);
  if (idMatch) {
    const a = Number(idMatch[1]);
    const b = Number(idMatch[2]);
    return [Math.min(a, b), Math.max(a, b)];
  }
  const n = Number(q.number ?? q.answer_key_ref);
  return Number.isFinite(n) ? [n, n] : [null, null];
}

function questionNumber(q, fallback) {
  const [a] = questionRange(q);
  return a ?? fallback;
}

function numberSafeFallback(start, offset) {
  return Number.isFinite(Number(start)) ? Number(start) + offset : offset + 1;
}

/* Matndagi [7] kabi raqamlangan bo'shliqlarni aniq qidli input'ga aylantiradi */
function toQzoneInputs(text, number) {
  let t = String(text ?? "")
    .replace(/\[input\s*:?\s*(\d+)\]/gi, "[qzone-input-$1]")
    .replace(/\[(\d+)\]/g, "[qzone-input-$1]");
  if (number != null) {
    t = t.replace(/\[input\]/gi, `[qzone-input-${number}]`);
  }
  return t;
}

function ensureOwnInput(text, number) {
  const t = toQzoneInputs(text, number);
  const token = `[qzone-input-${number}]`;
  if (t.includes(token)) return t;
  return `${t} ${token}`.trim();
}

function hasPlaceholder(text) {
  return /\[(?:select|blank|input(?:\s*:?\s*\d+)?|\d+)\]/i.test(String(text ?? ""));
}

/* Note/table/summary kabi bo'shliqli savollar uchun matn tanlash */
function inputSentence(q) {
  const prompt = String(q.prompt || "").trim();
  const context = String(q.context || "").trim();
  const own = questionNumber(q);
  const ownRe = own != null ? new RegExp(`\\[${own}\\]`) : null;

  if (prompt && hasPlaceholder(prompt)) return prompt;
  if (context && hasPlaceholder(context)) return context;
  if (ownRe && ownRe.test(prompt)) return prompt;
  if (prompt && context) return `${context}: ${prompt}`;
  return prompt || context;
}

function headingTitleForInput(questions) {
  const first = questions[0] || {};
  const ctx = String(first.context || "").trim();
  if (!ctx || ctx.length > 90) return "";
  if (hasPlaceholder(ctx)) return "";
  if (isInstruction(ctx)) return "";
  if (/^(?:complete|choose|write|answer|do the following|label)\b/i.test(ctx)) return "";
  const same = questions.every((q) => String(q.context || "").trim() === ctx);
  if (!same) return "";
  if (questions.length > 1 || /summary|notes|table|form|flow/i.test(`${first.type} ${ctx}`)) {
    return ctx;
  }
  return "";
}

function makeInputBlock(questions, start, end) {
  const seen = new Set();
  const items = [];
  let qi = 0;
  while (qi < questions.length) {
    const q = questions[qi];
    const number = questionNumber(q, numberSafeFallback(start, qi));
    let text = inputSentence(q);
    // Raqamsiz [blank] / [input] belgilari: bitta gapda bir nechta bo'shliq
    // bo'lsa (masalan bir xil matnli 24- va 25-savollar), ularni ketma-ket
    // savol raqamlariga bog'laymiz va takroriy savollarni o'tkazib yuboramiz.
    const blankRe = /\[(?:blank|input)\]/gi;
    const blanks = text.match(blankRe);
    if (blanks && blanks.length > 0) {
      const nums = [number];
      let extra = 1;
      while (nums.length < blanks.length && qi + extra < questions.length) {
        nums.push(
          questionNumber(
            questions[qi + extra],
            numberSafeFallback(start, qi + extra),
          ),
        );
        extra++;
      }
      let bi = 0;
      text = text.replace(blankRe, () => {
        const n = nums[bi++];
        return n != null ? `[qzone-input-${n}]` : "______";
      });
      qi += extra;
    } else {
      qi += 1;
    }
    const item = ensureOwnInput(text, number);
    if (seen.has(item)) continue;
    seen.add(item);
    items.push(item);
  }
  const constraint = constraintOf(questions[0]);
  return {
    type: "input-note",
    start,
    end,
    prompt: questions[0].prompt,
    context: questions[0].context || "",
    constraint,
    desc: { constraint },
    body: { title: headingTitleForInput(questions), items },
  };
}

/* Option-abc/checkbox uchun matnlar: komponent harfni o'zi qo'shadi,
 * shuning uchun prefiksni olib tashlaymiz. */
function choiceOptionTexts(q) {
  const raw = rawOptions(q);
  if (raw.length === 0) return [];
  let source = raw;
  if (raw.every(isBareOption)) {
    for (const text of [q.context, q.prompt]) {
      const legend = parseLegend(text, raw);
      if (legend && legend.length === raw.length) {
        source = legend;
        break;
      }
    }
  }
  return stripChoicePrefixes(source).map((opt, idx) => {
    const letter = String.fromCharCode(65 + idx);
    if (!opt || opt.toUpperCase() === letter) return "";
    return opt;
  });
}

function choiceStatement(q) {
  const prompt = String(q.prompt || "").trim();
  const context = String(q.context || "").trim();
  if (isInstruction(prompt)) {
    if (context && !isLegend(context)) return { text: context, instruction: prompt };
    return { text: context || "", instruction: prompt };
  }
  if (isInstruction(context) && prompt) return { text: prompt, instruction: context };
  if (prompt) return { text: prompt, instruction: "" };
  if (context && !isLegend(context)) return { text: context, instruction: "" };
  return { text: "", instruction: "" };
}

function makeChoiceBlock(questions, start, end) {
  const opts = choiceOptionTexts(questions[0]);
  const items = questions.map((g, idx) => {
    const { text, instruction } = choiceStatement(g);
    return {
      question_num: questionNumber(g, start + idx),
      title: text,
      instruction,
    };
  });
  const instruction = items.find((it) => it.instruction)?.instruction || "";
  const constraint = String(questions[0].constraint || "").trim() || instruction;
  return {
    type: "option-abc",
    start,
    end,
    prompt: questions[0].prompt,
    constraint,
    desc: { constraint },
    body: {
      items: items.map((it) => ({
        question_num: it.question_num,
        title: it.title,
        options: opts,
      })),
    },
  };
}

const NUMBER_WORDS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };

function checkboxAnswerCount(q, group, answers) {
  if (Number.isFinite(Number(q.answer_count)) && Number(q.answer_count) > 0) {
    return Number(q.answer_count);
  }
  const constraint = String(q.constraint || "");
  const prompt = String(q.prompt || "");
  const m = constraint.match(/\b(ONE|TWO|THREE|FOUR|FIVE)\b/i) ||
    prompt.match(/\b(ONE|TWO|THREE|FOUR|FIVE)\b/i) ||
    String(q.context || "").match(/\b(ONE|TWO|THREE|FOUR|FIVE)\b/i);
  if (m) return NUMBER_WORDS[m[1].toUpperCase()];
  let maxLen = 0;
  group.forEach((g) => {
    const v = answers?.[String(questionNumber(g))];
    if (v == null) return;
    const parts = String(v).split("|").map((s) => s.trim()).filter(Boolean);
    maxLen = Math.max(maxLen, parts.length);
  });
  if (maxLen > 1) return maxLen;
  return Math.max(1, group.length);
}

/* "Choose TWO/THREE letters" — bir nechta to'g'ri javobli checkbox blok */
function makeCheckboxBlock(questions, start, end, answers) {
  const count = checkboxAnswerCount(questions[0], questions, answers);
  const constraint = constraintOf(questions[0]);
  return {
    type: "checkbox",
    start,
    end,
    prompt: questions[0].prompt,
    constraint,
    desc: { constraint },
    body: {
      title: questions[0].prompt || "",
      options: choiceOptionTexts(questions[0]),
      answerCount: count,
    },
  };
}

/* TF / Yes-No savollarida qaysi maydon ko'rsatma, qaysi biri gap
 * ekanini aniqlaydi (ma'lumotlarda ikkala tartib ham uchraydi). */
const TF_INSTRUCTION_RE =
  /do the following|agree with the (information|claims|views|writer)|write\s+(true|false|yes|no)|choose\s+(true|false|yes|no)|decide if|are the following statements/i;

function pickTFStatement(q) {
  const prompt = String(q.prompt || "").trim();
  const context = String(q.context || "").trim();
  const promptIsInstruction = TF_INSTRUCTION_RE.test(prompt);
  const contextIsInstruction = TF_INSTRUCTION_RE.test(context);

  if (promptIsInstruction && !contextIsInstruction) {
    return { text: context, instruction: prompt };
  }
  if (contextIsInstruction && !promptIsInstruction) {
    return { text: prompt, instruction: context };
  }
  return { text: prompt || context, instruction: "" };
}

function tfBlockType(q) {
  if (q.type === "yes_no_not_given") return "option-yes-no";
  const opts = rawOptions(q).map((o) => o.toUpperCase());
  const text = `${q.prompt || ""} ${q.context || ""}`;
  if (opts.includes("YES") || opts.includes("NO")) return "option-yes-no";
  if (/claims of the writer|views of the writer/i.test(text)) return "option-yes-no";
  return "option-true-false";
}

function makeTFBlock(questions, start, end, type = "option-true-false") {
  const picked = questions.map(pickTFStatement);
  const instruction = picked.find((p) => p.instruction)?.instruction || "";
  return {
    type,
    start,
    end,
    prompt: questions[0].prompt,
    constraint: constraintOf(questions[0]),
    desc: { constraint: constraintOf(questions[0]) },
    body: { title: instruction, items: picked.map((p) => p.text) },
  };
}

function matchingStatement(q) {
  const prompt = String(q.prompt || "").trim();
  const context = String(q.context || "").trim();
  if (isInstruction(prompt)) {
    if (context && !isLegend(context) && !isGenericLabel(context)) {
      return { text: context, instruction: prompt };
    }
    if (isGenericLabel(context) && context) {
      return { text: prompt, instruction: "" };
    }
    return { text: "", instruction: prompt };
  }
  if (isInstruction(context) && prompt) return { text: prompt, instruction: context };
  if (prompt) return { text: prompt, instruction: "" };
  if (context && !isLegend(context)) return { text: context, instruction: "" };
  return { text: "", instruction: "" };
}

function formatMatchingText(text) {
  return String(text || "")
    .replace(/\[blank\]/gi, "______")
    .replace(/\[(\d+)\]/g, "______");
}

/* Matching uchun variantlar: yalang'och "i/ii/A/B" bo'lsa, matndagi
 * "List of Headings"/"Endings"/"Word bank" kabi ro'yxatdan to'liq
 * variantlarni tiklaymiz. Matnli variantlar (masalan "A. Spector")
 * harflarini saqlab qolish uchun o'zgartirilmaydi. */
function hasSequentialLabels(options) {
  if (options.length < 2) return false;
  return options.every((opt, idx) => {
    const str = String(opt).trim();
    const letter = String.fromCharCode(65 + idx);
    const re = new RegExp(`^${letter}(?:\\s*[.):\\-–]\\s*|\\s+)`, "i");
    if (!re.test(str)) return false;
    const rest = str.replace(re, "").trim();
    return Boolean(rest) && rest.toUpperCase() !== letter;
  });
}

function groupKeenLetterKeys(questions, answers, optionCount) {
  if (!answers) return false;
  let seen = false;
  for (const q of questions) {
    const [a, b] = questionRange(q);
    if (a == null) continue;
    for (let n = a; n <= (b ?? a); n++) {
      const raw = answers[String(n)];
      if (raw == null) continue;
      const parts = String(raw)
        .split("|")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (parts.length === 0) continue;
      seen = true;
      for (const p of parts) {
        if (!/^[A-Z]$/.test(p)) return false;
        if (p.charCodeAt(0) - 65 >= optionCount) return false;
      }
    }
  }
  return seen;
}

function matchingOptions(questions, answers) {
  const raw = rawOptions(questions[0]);
  if (raw.length === 0) return [];
  if (!allBare(raw)) {
    if (!hasSequentialLabels(raw) && groupKeenLetterKeys(questions, answers, raw.length)) {
      return raw.map(
        (opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`,
      );
    }
    return raw;
  }
  for (const q of questions) {
    for (const text of [q.context, q.prompt]) {
      const legend = parseLegend(text, raw);
      if (legend && legend.length === raw.length) return legend;
    }
  }
  return raw;
}

function matchingTitle(questions) {
  for (const q of questions) {
    const title =
      legendTitle(q.context) ||
      legendTitle(q.prompt) ||
      (String(q.context || "").trim().match(/^List of [A-Za-z ]+$/i)?.[0] || "") ||
      (String(q.prompt || "").trim().match(/^List of [A-Za-z ]+$/i)?.[0] || "");
    if (title) return title;
  }
  if (questions.some((q) => /heading/i.test(q.prompt || ""))) return "List of Headings";
  return "";
}

function makeMatchingBlock(questions, start, end, answers) {
  const statements = questions.map((g) => ({
    question_num: questionNumber(g),
    question: formatMatchingText(matchingStatement(g).text),
  }));
  const instructions = questions.map((g) => matchingStatement(g).instruction);
  const firstInstruction = instructions.find(Boolean) || "";
  const commonInstruction =
    firstInstruction &&
    instructions.every((x) => x === firstInstruction) &&
    !instructions.some((x) => x && x !== firstInstruction)
      ? firstInstruction
      : "";
  const constraint = constraintOf(questions[0]);
  const bodyItems = statements;
  bodyItems.push({ options: matchingOptions(questions, answers) });
  return {
    type: "matching",
    start,
    end,
    prompt: questions[0].prompt,
    constraint,
    desc: { constraint },
    body: {
      title: matchingTitle(questions) || commonInstruction || "",
      items: bodyItems,
    },
  };
}

function selectOptions(questions) {
  const qWith = questions.find((q) => rawOptions(q).length > 0);
  if (!qWith) return [];
  const raw = rawOptions(qWith);
  if (allBare(raw)) {
    for (const q of questions) {
      for (const text of [q.context, q.prompt]) {
        const legend = parseLegend(text, raw);
        if (legend && legend.length === raw.length) {
          return stripChoicePrefixes(legend);
        }
      }
    }
    return raw;
  }
  return stripChoicePrefixes(raw);
}

/* summary/select savoli uchun gap matni */
function summarySentence(q) {
  const prompt = String(q.prompt || "").trim();
  const context = String(q.context || "").trim();
  if (hasPlaceholder(prompt)) return prompt;
  if (hasPlaceholder(context)) return context;
  return prompt || context;
}

function summaryTitle(q) {
  const sentence = summarySentence(q);
  const other = sentence === String(q.prompt || "").trim() ? q.context : q.prompt;
  const title = String(other || "").trim();
  if (!title || /^word bank/i.test(title) || isLegend(title) || hasPlaceholder(title)) {
    return undefined;
  }
  if (isInstruction(title)) return undefined;
  return title;
}

function makeSelectSummaryBlock(questions, start, end) {
  const options = selectOptions(questions);
  const seen = new Set();
  const items = [];
  questions.forEach((q, idx) => {
    const number = questionNumber(q, start + idx);
    let text = summarySentence(q).replace(
      /\[select\]/gi,
      `[qzone-input-${number}]`,
    );
    text = ensureOwnInput(text, number);
    if (seen.has(text)) return;
    seen.add(text);
    items.push(text);
  });

  const constraint = constraintOf(questions[0]);
  return {
    type: "select-summary-given-list",
    start,
    end,
    prompt: questions[0].prompt,
    constraint,
    desc: { constraint },
    body: {
      title: summaryTitle(questions[0]),
      list: options,
      items,
    },
  };
}

function makeInputSummaryBlock(questions, start, end) {
  const items = [];
  const seen = new Set();
  questions.forEach((q, idx) => {
    const number = questionNumber(q, start + idx);
    let text = summarySentence(q);

    const inputNumbers = (q.inputs || [])
      .map((inp) => Number(inp?.number))
      .filter((n) => Number.isFinite(n));
    if (!hasPlaceholder(text) && inputNumbers.length > 1) {
      text = `${text} ${inputNumbers
        .map((n) => `[qzone-input-${n}]`)
        .join(" ")}`;
    }
    text = ensureOwnInput(text, number);
    if (seen.has(text)) return;
    seen.add(text);
    items.push(text);
  });

  const constraint = constraintOf(questions[0]);
  return {
    type: "input-summary",
    start,
    end,
    prompt: questions[0].prompt,
    constraint,
    desc: { constraint },
    body: {
      title: summaryTitle(questions[0]),
      items,
    },
  };
}

const isInputLike = (q) => q.type === "input" || q.type === "table";

function optionsKey(q) {
  return JSON.stringify(rawOptions(q));
}

function groupQuestions(rawQuestions, answers = {}) {
  const questions = (rawQuestions || []).map(prepareQuestion);
  const result = [];
  let i = 0;

  while (i < questions.length) {
    const q = questions[i];

    // input / table, lekin variantlar ro'yxati (word bank) berilgan bo'lsa —
    // ro'yxatdan tanlash bloki sifatida ko'rsatiladi.
    if (isInputLike(q) && rawOptions(q).length > 0) {
      const key = optionsKey(q);
      const group = [];
      while (
        i < questions.length &&
        isInputLike(questions[i]) &&
        rawOptions(questions[i]).length > 0 &&
        optionsKey(questions[i]) === key
      ) {
        group.push(questions[i++]);
      }
      const start = Math.min(
        ...group.map((g, idx) => questionNumber(g, idx + 1)),
      );
      const end = Math.max(
        ...group.map((g, idx) => {
          const [, b] = questionRange(g);
          return Number.isFinite(b) ? b : questionNumber(g, idx + 1);
        }),
      );
      result.push(makeSelectSummaryBlock(group, start, end));
      continue;
    }

    // input / table — matn ichidagi [n] belgilari bilan birga
    if (isInputLike(q)) {
      const group = [];
      while (i < questions.length && isInputLike(questions[i])) {
        group.push(questions[i++]);
      }
      const start = Math.min(
        ...group.map((g, idx) => questionNumber(g, idx + 1)),
      );
      const end = Math.max(
        ...group.map((g, idx) => {
          const [, b] = questionRange(g);
          return Number.isFinite(b) ? b : questionNumber(g, idx + 1);
        }),
      );
      result.push(makeInputBlock(group, start, end));
      continue;
    }

    // bir nechta javobli savol (Choose TWO / THREE letters)
    if (q.type === "multiple_choice") {
      const key = `${optionsKey(q)}|${q.prompt || ""}`;
      const group = [];
      while (
        i < questions.length &&
        questions[i].type === "multiple_choice" &&
        `${optionsKey(questions[i])}|${questions[i].prompt || ""}` === key
      ) {
        group.push(questions[i++]);
      }
      const start = Math.min(
        ...group.map((g, idx) => questionNumber(g, idx + 1)),
      );
      const end = Math.max(
        ...group.map((g, idx) => {
          const [, b] = questionRange(g);
          return Number.isFinite(b) ? b : questionNumber(g, idx + 1);
        }),
      );
      result.push(makeCheckboxBlock(group, start, end, answers));
      continue;
    }

    if (q.type === "single_choice") {
      const key = `${optionsKey(q)}|${q.prompt || ""}`;
      const group = [];
      while (
        i < questions.length &&
        questions[i].type === "single_choice" &&
        `${optionsKey(questions[i])}|${questions[i].prompt || ""}` === key
      ) {
        group.push(questions[i++]);
      }
      result.push(
        makeChoiceBlock(group, questionNumber(group[0]), questionNumber(group[group.length - 1])),
      );
      continue;
    }

    if (q.type === "true_false_not_given" || q.type === "yes_no_not_given") {
      const blockType = tfBlockType(q);
      const key = `${optionsKey(q)}|${blockType}`;
      const group = [];
      while (
        i < questions.length &&
        (questions[i].type === "true_false_not_given" ||
          questions[i].type === "yes_no_not_given") &&
        `${optionsKey(questions[i])}|${tfBlockType(questions[i])}` === key
      ) {
        group.push(questions[i++]);
      }
      result.push(
        makeTFBlock(
          group,
          questionNumber(group[0]),
          questionNumber(group[group.length - 1]),
          blockType,
        ),
      );
      continue;
    }

    if (q.type === "matching") {
      const key = optionsKey(q);
      const group = [];
      while (
        i < questions.length &&
        questions[i].type === "matching" &&
        optionsKey(questions[i]) === key
      ) {
        group.push(questions[i++]);
      }
      result.push(
        makeMatchingBlock(
          group,
          questionNumber(group[0]),
          questionNumber(group[group.length - 1]),
          answers,
        ),
      );
      continue;
    }

    // summary: variantlar bo'lsa — ro'yxatdan tanlash, bo'lmasa — matn kiritish
    if (q.type === "summary") {
      if (rawOptions(q).length > 0) {
        const key = optionsKey(q);
        const group = [];
        while (
          i < questions.length &&
          questions[i].type === "summary" &&
          rawOptions(questions[i]).length > 0 &&
          optionsKey(questions[i]) === key
        ) {
          group.push(questions[i++]);
        }
        const start = Math.min(...group.map((g) => questionNumber(g)));
        const end = Math.max(
          ...group.map((g, idx) => {
            const [, b] = questionRange(g);
            return Number.isFinite(b) ? b : questionNumber(g, idx + 1);
          }),
        );
        result.push(makeSelectSummaryBlock(group, start, end));
      } else {
        const group = [];
        while (
          i < questions.length &&
          questions[i].type === "summary" &&
          rawOptions(questions[i]).length === 0
        ) {
          group.push(questions[i++]);
        }
        const start = Math.min(...group.map((g) => questionNumber(g)));
        const end = Math.max(
          ...group.flatMap((g) => {
            const numbers = [];
            const text = `${g.prompt || ""} ${g.context || ""}`;
            for (const m of text.matchAll(/\[(\d+)\]/g)) {
              numbers.push(Number(m[1]));
            }
            for (const inp of g.inputs || []) {
              if (Number.isFinite(Number(inp?.number))) {
                numbers.push(Number(inp.number));
              }
            }
            const [a, b] = questionRange(g);
            if (a != null) numbers.push(a, b ?? a);
            return numbers;
          }),
        );
        result.push(makeInputSummaryBlock(group, start, end));
      }
      continue;
    }

    // select — word bank / variantlar ro'yxatidan tanlash
    if (q.type === "select") {
      const key = optionsKey(q);
      const group = [];
      while (
        i < questions.length &&
        questions[i].type === "select" &&
        optionsKey(questions[i]) === key
      ) {
        group.push(questions[i++]);
      }
      const start = Math.min(...group.map((g) => questionNumber(g)));
      const end = Math.max(
        ...group.map((g, idx) => {
          const [, b] = questionRange(g);
          return Number.isFinite(b) ? b : questionNumber(g, idx + 1);
        }),
      );
      result.push(makeSelectSummaryBlock(group, start, end));
      continue;
    }

    result.push(q);
    i++;
  }

  return result;
}

function normalizePart(part, answers) {
  if (!part || !Array.isArray(part.questions)) return part;
  return {
    ...part,
    question: { test_question: groupQuestions(part.questions, answers) },
  };
}

export function normalizeOurMocksListening(data, testNum) {
  if (!data || !data.parts) return data;

  const answers = parseAnswers(data.answer_key || {});
  const mediaAudio = Array.isArray(data.media?.audio_urls) ? data.media.audio_urls : [];
  const partsObj = {};

  data.parts.forEach((part, index) => {
    const key = String(part.part);
    const normalized = normalizePart(part, answers);
    partsObj[key] = normalized;

    // Audio: part.audio_url ustun, bo'lmasa media.audio_urls (part tartibida)
    const audio = part.audio_url || mediaAudio[index] || mediaAudio[0] || "";
    if (audio) partsObj[key].audio_src = audio;

    // Transcript (ixtiyoriy): {start,end,speaker,text} -> start_time/end_time
    const transcript = Array.isArray(part.transcript) ? part.transcript : [];
    if (transcript.length > 0) {
      const audioscript = transcript.map((line) => ({
        speaker: line.speaker || "",
        text: line.text || "",
        start_time: line.start ?? null,
        end_time: line.end ?? null,
      }));
      normalized.text = {
        ...(normalized.text || {}),
        test_text: { ...(normalized.text?.test_text || {}), audioscript },
      };
    }
  });

  return {
    tests: {
      [testNum]: {
        parts: partsObj,
        answers,
      },
    },
  };
}

export function normalizeOurMocksReading(data, testNum) {
  if (!data || !data.parts) return data;

  const answers = parseAnswers(data.answer_key || {});
  const partsObj = {};
  data.parts.forEach((part) => {
    const key = String(part.part);
    partsObj[key] = normalizePart(part, answers);
    const paragraphs = normalizePassages(part.passages, part.title);

    if (paragraphs.length > 0) {
      partsObj[key].text = {
        test_text: {
          article: {
            sections: paragraphs.map((paragraph) => ({
              items: [
                {
                  items: [{ sentence_raw: paragraph, items: [] }],
                },
              ],
            })),
            subtitles: [part.title || ""],
          },
        },
      };
    }
  });

  return {
    tests: {
      [testNum]: {
        parts: partsObj,
        answers,
        passages: data.parts.map((part) => ({
          part: part.part,
          paragraphs: normalizePassages(part.passages, part.title),
        })),
      },
    },
  };
}
