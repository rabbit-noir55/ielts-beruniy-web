const cache = new Map();

const POS_MAP = {
  n: "noun",
  v: "verb",
  adj: "adjective",
  adv: "adverb",
  prep: "preposition",
  conj: "conjunction",
  pron: "pronoun",
  det: "determiner",
  num: "number",
  intj: "interjection",
  aux: "auxiliary verb",
};

function formatPos(pos) {
  const raw = String(pos || "").trim();
  if (!raw) return "";
  return POS_MAP[raw.toLowerCase()] || raw;
}

function parseDictionaryApi(json, fallbackWord) {
  if (!Array.isArray(json) || json.length === 0) throw new Error("empty");
  const entry = json[0];
  if (!entry || !Array.isArray(entry.meanings) || entry.meanings.length === 0) {
    throw new Error("empty");
  }
  const phonetic =
    entry.phonetic ||
    (Array.isArray(entry.phonetics)
      ? entry.phonetics.find((p) => p?.text)?.text || ""
      : "");
  const meanings = entry.meanings.slice(0, 5).map((m) => ({
    partOfSpeech: formatPos(m.partOfSpeech),
    definitions: (m.definitions || []).slice(0, 4).map((d) => ({
      definition: String(d.definition || "").trim(),
      example: String(d.example || "").trim(),
    })).filter((d) => d.definition),
    synonyms: (m.synonyms || []).slice(0, 5),
  })).filter((m) => m.definitions.length > 0);
  if (!meanings.length) throw new Error("empty");
  return {
    word: entry.word || fallbackWord,
    phonetic,
    meanings,
    source: "dictionaryapi",
  };
}

function parseDatamuse(json, fallbackWord) {
  if (!Array.isArray(json) || json.length === 0 || !Array.isArray(json[0]?.defs)) {
    throw new Error("empty");
  }
  const item = json[0];
  const grouped = new Map();
  for (const raw of item.defs || []) {
    const [posRaw, ...rest] = String(raw).split("\t");
    let pos = posRaw;
    let text = rest.join("\t").trim();
    // Ba'zi yozuvlarda POS va matn bitta bo'lakda bo'ladi.
    if (!text) {
      text = posRaw || "";
      pos = "";
    }
    if (!text) continue;
    const key = formatPos(pos);
    if (!grouped.has(key)) grouped.set(key, []);
    const list = grouped.get(key);
    if (list.length < 3) list.push({ definition: text, example: "" });
  }
  const meanings = [...grouped.entries()]
    .filter(([, defs]) => defs.length > 0)
    .map(([partOfSpeech, definitions]) => ({
      partOfSpeech,
      definitions,
      synonyms: [],
    }));
  if (!meanings.length) throw new Error("empty");
  return {
    word: item.word || fallbackWord,
    phonetic: "",
    meanings,
    source: "datamuse",
  };
}

export async function fetchDefinition(word, signal) {
  const clean = String(word || "").trim().replace(/[.,!?;:'"()[\]]/g, "");
  if (!clean) throw new Error("no-word");
  const key = clean.toLowerCase();
  if (cache.has(key)) return cache.get(key);

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
      { signal },
    );
    if (res.ok) {
      const json = await res.json();
      const parsed = parseDictionaryApi(json, clean);
      cache.set(key, parsed);
      return parsed;
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    // Keyingi manbaga o'tamiz.
  }

  try {
    const res = await fetch(
      `/dict?sp=${encodeURIComponent(clean)}&md=d&max=1`,
      { signal },
    );
    if (res.ok) {
      const json = await res.json();
      const parsed = parseDatamuse(json, clean);
      cache.set(key, parsed);
      return parsed;
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }
  throw new Error("not-found");
}
