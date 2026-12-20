import { useState } from "react";

export default function DictionaryDefinition({
  data,
  isDark,
  compact = false,
}) {
  const [expanded, setExpanded] = useState({});
  if (!data) return null;
  const muted = isDark ? "text-white/45" : "text-black/45";
  const body = isDark ? "text-white/75" : "text-black/70";

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-lg font-extrabold tracking-tight">{data.word}</span>
        {data.phonetic && (
          <span className={`text-xs font-medium ${muted}`}>{data.phonetic}</span>
        )}
      </div>

      <div className="mt-2 space-y-3">
        {data.meanings.map((meaning, mIdx) => {
          const limit = compact && !expanded[mIdx] ? 2 : meaning.definitions.length;
          const visible = meaning.definitions.slice(0, limit);
          const hidden = meaning.definitions.length - visible.length;
          return (
            <div key={`${meaning.partOfSpeech}-${mIdx}`}>
              {meaning.partOfSpeech && (
                <div className="mb-1 flex items-center gap-1.5">
                  <span className="rounded-md bg-[var(--accent)]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--accent)]">
                    {meaning.partOfSpeech}
                  </span>
                </div>
              )}
              <ol className="space-y-1.5">
                {visible.map((def, dIdx) => (
                  <li key={dIdx} className={`text-sm leading-relaxed ${body}`}>
                    <span className={`mr-1.5 text-xs tabular-nums ${muted}`}>
                      {dIdx + 1}.
                    </span>
                    {def.definition}
                    {def.example && (
                      <span className={`mt-0.5 block pl-4 text-xs italic ${muted}`}>
                        “{def.example}”
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              {hidden > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [mIdx]: true }))
                  }
                  className="mt-1.5 text-xs font-bold text-[var(--accent)] hover:underline"
                >
                  Yana {hidden} ta ma'no
                </button>
              )}
              {meaning.synonyms?.length > 0 && (
                <div className={`mt-1.5 text-xs ${muted}`}>
                  Sinonimlar: {meaning.synonyms.join(", ")}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
