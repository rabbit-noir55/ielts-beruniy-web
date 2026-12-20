import { parseTextWithInputs } from "../../utils/questionParser";

const hasInput = (str) =>
  typeof str === "string" &&
  (str.includes("<input>") ||
    str.includes("[qzone-input-") ||
    str.includes("<input="));

const TableGroupBlock = ({
  body,
  start,
  userAnswers,
  handleAnswerChange,
  showResults,
  getCorrectAnswer,
  isDark,
}) => {
  if (!body || !Array.isArray(body.items) || body.items.length === 0) {
    return (
      <div className="text-black/40 dark:text-white/40">No table data</div>
    );
  }

  // Ba'zi Cambridge jadvallarida qatorlar {type:"td", items:[...]} ko'rinishida
  // yoki birinchi qator sarlavha emas, oddiy ma'lumot qatori bo'ladi.
  const rawRows = body.items.map((row) => {
    if (Array.isArray(row)) return row;
    if (row && typeof row === "object" && Array.isArray(row.items)) {
      return row.items;
    }
    return [row];
  });
  const firstRow = rawRows[0] || [];
  const firstIsHeader =
    rawRows.length > 1 &&
    Array.isArray(firstRow) &&
    firstRow.length > 0 &&
    firstRow.every(
      (cell) =>
        typeof cell === "string" &&
        !cell.includes("<input") &&
        !cell.includes("[qzone-input-"),
    );
  const headers = firstIsHeader ? firstRow : null;
  const rows = firstIsHeader ? rawRows.slice(1) : rawRows;

  const idCounter = { current: start };

  // Matching-type jadval: sarlavha qatori ["", "A", "B", ...] va qatorlarda
  // birinchi katak savol matni, qolganlari bo'sh.
  const isMatchingTable =
    headers &&
    headers.length > 1 &&
    headers[0] === "" &&
    headers
      .slice(1)
      .every((h) => typeof h === "string" && /^[A-Z]$/.test(h.trim())) &&
    rows.length > 0 &&
    rows.every(
      (row) =>
        Array.isArray(row) &&
        row.length === headers.length &&
        row.slice(1).every((cell) => cell === ""),
    );

  if (isMatchingTable) {
    const options = headers.slice(1);
    return (
      <div className="space-y-4">
        {rows.map((row, rowIdx) => {
          const questionText = row[0];
          const questionId = start + rowIdx;
          const currentAnswer = userAnswers[questionId] || "";
          const correctAnswer = getCorrectAnswer
            ? getCorrectAnswer(questionId)
            : null;
          const isCorrect =
            showResults &&
            correctAnswer &&
            currentAnswer.toUpperCase() === correctAnswer.toUpperCase();
          const isWrong =
            showResults &&
            correctAnswer &&
            currentAnswer &&
            currentAnswer.toUpperCase() !== correctAnswer.toUpperCase();

          return (
            <div
              key={`matching-q-${questionId}`}
              data-qid={String(questionId)}
              className={`p-4 rounded-lg border ${
                showResults
                  ? isCorrect
                    ? "bg-green-50 border-green-500 dark:bg-green-950 dark:border-green-500"
                    : isWrong
                      ? "bg-red-50 border-red-500 dark:bg-red-950 dark:border-red-500"
                      : "border-black/[0.12] dark:border-white/10"
                  : "border-black/[0.12] dark:border-white/10"
              }`}
            >
              <div className="text-sm font-medium text-[#17171A] dark:text-[#F5F5F5] mb-3">
                {questionText}
              </div>
              <div className="flex flex-wrap gap-2">
                {options.map((option) => {
                  const isSelected =
                    currentAnswer.toUpperCase() === option.toUpperCase();
                  return (
                    <button
                      key={`opt-${questionId}-${option}`}
                      type="button"
                      onClick={() =>
                        !showResults && handleAnswerChange(questionId, option)
                      }
                      disabled={showResults}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        isSelected
                          ? showResults && isCorrect
                            ? "bg-green-500 text-white border-green-500"
                            : showResults && isWrong
                              ? "bg-red-500 text-white border-red-500"
                              : "bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]"
                          : "bg-white dark:bg-[#141416] text-[#17171A] dark:text-[#F5F5F5] border-black/[0.12] dark:border-white/15 hover:bg-black/[0.04] dark:hover:bg-white/5"
                      } border ${showResults ? "cursor-default" : "cursor-pointer"}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {showResults &&
                correctAnswer &&
                currentAnswer &&
                currentAnswer.toUpperCase() !== correctAnswer.toUpperCase() && (
                  <div className="mt-2 text-xs text-green-600 dark:text-green-400">
                    Correct answer: {correctAnswer.toUpperCase()}
                  </div>
                )}
            </div>
          );
        })}
      </div>
    );
  }

  const renderInline = (text, key) => {
    if (hasInput(text)) {
      return parseTextWithInputs(
        text,
        key,
        userAnswers,
        handleAnswerChange,
        showResults,
        getCorrectAnswer,
        isDark,
        idCounter,
      );
    }
    return String(text ?? "");
  };

  const renderNode = (node, key, depth = 0) => {
    if (node === null || node === undefined) return null;
    if (typeof node === "string") {
      return <span key={key}>{renderInline(node, key)}</span>;
    }
    if (Array.isArray(node)) {
      return (
        <ul key={key} className="list-disc pl-4 space-y-1">
          {node.map((item, idx) => (
            <li key={`${key}-${idx}`}>{renderNode(item, `${key}-${idx}`, depth + 1)}</li>
          ))}
        </ul>
      );
    }
    if (typeof node === "object") {
      const title = node.title || "";
      const prefix = node.prefix || "";
      const text = node.text || node.content || "";
      return (
        <div key={key} className="space-y-1">
          {title && (
            <div className="font-semibold text-[#17171A] dark:text-[#F5F5F5]">
              {renderInline(String(title), `${key}-title`)}
            </div>
          )}
          {prefix && (
            <div className="font-medium text-[#17171A] dark:text-[#F5F5F5]">
              {renderInline(String(prefix), `${key}-prefix`)}
            </div>
          )}
          {text && <div>{renderInline(String(text), `${key}-text`)}</div>}
          {Array.isArray(node.items) &&
            renderNode(node.items, `${key}-items`, depth + 1)}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-3">
      {body.title && (
        <h3 className="text-base font-bold text-[#17171A] dark:text-white">
          {body.title}
        </h3>
      )}
      <div className="overflow-x-auto rounded-md border border-black/[0.12] dark:border-white/10">
        <table className="min-w-full border-collapse">
          {headers && (
            <thead>
              <tr className="bg-black/[0.02] dark:bg-slate-800">
                {headers.map((header, idx) => (
                  <th
                    key={`header-${idx}`}
                    className="px-4 py-3 text-left text-sm font-bold text-[#17171A] dark:text-[#F5F5F5] border border-black/[0.12] dark:border-white/10"
                  >
                    {renderNode(header, `h-${idx}`)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={`row-${rowIdx}`} className="bg-white dark:bg-slate-900">
                {(Array.isArray(row) ? row : [row]).map((cell, cellIdx) => (
                  <td
                    key={`cell-${rowIdx}-${cellIdx}`}
                    className="px-4 py-3 text-sm text-[#17171A] dark:text-[#F5F5F5] border border-black/[0.12] dark:border-white/10 align-top"
                  >
                    {renderNode(cell, `c-${rowIdx}-${cellIdx}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableGroupBlock;
