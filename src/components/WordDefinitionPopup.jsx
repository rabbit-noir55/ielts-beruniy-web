import { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { fetchDefinition } from "../utils/dictionary";
import DictionaryDefinition from "./DictionaryDefinition";

const WordDefinitionPopup = ({ word, position, onClose, isDark }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const popupRef = useRef(null);

  useEffect(() => {
    if (!word) return;
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setData(null);

    fetchDefinition(word, controller.signal)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled || err?.name === "AbortError") return;
        setError("No definition found");
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [word]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const popupWidth = Math.min(360, Math.max(260, window.innerWidth - 16));
  const left = Math.max(
    8,
    Math.min(position.x - popupWidth / 2, window.innerWidth - popupWidth - 8),
  );
  const popupTop = Math.max(
    8,
    Math.min(position.y + 16, window.innerHeight - 320),
  );

  return (
    <div
      ref={popupRef}
      className={`fixed z-[200] flex max-h-[min(380px,70vh)] flex-col overflow-hidden rounded-2xl border shadow-2xl qz-anim-pop-in ${
        isDark ? "border-white/15 bg-[#1a1a1f]" : "border-black/10 bg-white"
      }`}
      style={{ left, top: popupTop, width: popupWidth }}
    >
      <div
        className="flex shrink-0 items-center justify-between border-b px-4 py-2.5"
        style={{
          borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
        }}
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
          Dictionary
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg p-1 hover:bg-black/10 dark:hover:bg-white/10"
        >
          <FontAwesomeIcon icon={faXmark} className="text-xs" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {loading && (
          <div className="flex items-center justify-center py-5">
            <FontAwesomeIcon icon={faSpinner} spin className="text-[var(--accent)]" />
          </div>
        )}
        {error && (
          <p className={`text-sm ${isDark ? "text-white/50" : "text-black/50"}`}>
            {error}
          </p>
        )}
        {data && (
          <DictionaryDefinition data={data} isDark={isDark} compact />
        )}
      </div>
    </div>
  );
};

export default WordDefinitionPopup;
