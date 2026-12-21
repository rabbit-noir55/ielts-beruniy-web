function BookSectionSkeleton({ isDark }) {
  return (
    <section
      className="ios-skeleton-card ios-enter-left w-full p-5 sm:p-6"
      aria-busy="true"
    >
      {/* Sarlavha o'rnini bosuvchi skeleton */}
      <div className="mb-5 flex justify-center">
        <div className="ios-skeleton h-6 w-56 rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((testNum) => (
          <div
            key={testNum}
            className={`rounded-2xl border p-3 ${
              isDark
                ? "border-white/10 bg-white/[0.03]"
                : "border-black/[0.06] bg-white/70"
            }`}
            style={{ animationDelay: `${testNum * 70}ms` }}
          >
            <div
              className={`mb-2 border-b pb-2 ${
                isDark ? "border-white/10" : "border-black/[0.08]"
              }`}
            >
              <div className="ios-skeleton h-4 w-14" />
            </div>

            <div className="flex flex-col gap-3 py-1">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="flex items-center gap-3 px-1">
                  <div className="ios-skeleton h-3.5 w-3.5 shrink-0 rounded-full" />
                  <div className="ios-skeleton h-3.5 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default BookSectionSkeleton;
