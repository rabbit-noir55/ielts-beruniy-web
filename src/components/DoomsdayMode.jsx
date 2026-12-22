const EMBERS = [
  { left: "4%", size: 3, delay: "0s", duration: "11s" },
  { left: "11%", size: 2, delay: "2.4s", duration: "9s" },
  { left: "18%", size: 4, delay: "5.1s", duration: "13s" },
  { left: "27%", size: 2, delay: "1.2s", duration: "10s" },
  { left: "34%", size: 3, delay: "6.8s", duration: "12s" },
  { left: "43%", size: 2, delay: "3.3s", duration: "9.5s" },
  { left: "51%", size: 4, delay: "0.7s", duration: "14s" },
  { left: "58%", size: 2, delay: "4.6s", duration: "10.5s" },
  { left: "66%", size: 3, delay: "7.9s", duration: "12.5s" },
  { left: "73%", size: 2, delay: "2.1s", duration: "9s" },
  { left: "81%", size: 4, delay: "5.7s", duration: "13.5s" },
  { left: "87%", size: 2, delay: "1.6s", duration: "11s" },
  { left: "93%", size: 3, delay: "6.2s", duration: "12s" },
  { left: "97%", size: 2, delay: "3.9s", duration: "10s" },
];

const DOOMSDAY_CSS = `
  /* ══════════════════════════════════════════════════
     Fon qatlami — yengil, blur filterlarsiz (lag bo'lmasin)
     ══════════════════════════════════════════════════ */
  .doomsday-mode .dd-stage {
    position: fixed;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
    background:
      linear-gradient(180deg, rgba(2, 5, 3, 0.74) 0%, rgba(2, 5, 3, 0.64) 42%, rgba(1, 4, 2, 0.95) 100%),
      radial-gradient(120% 90% at 50% 118%, rgba(120, 190, 55, 0.26) 0%, rgba(55, 100, 20, 0.08) 34%, transparent 62%),
      url("/doomsday/bg.webp") center / cover no-repeat,
      #020503;
    animation: dd-veil-in 3.4s cubic-bezier(0.25, 0.1, 0.25, 1) 0.05s both;
  }

  /* Sigil — xira yonib-o'chadigan sehrli doira (filterlarsiz) */
  .doomsday-mode .dd-sigil {
    position: absolute;
    left: 50%;
    top: 42%;
    width: min(110vmin, 820px);
    height: auto;
    color: rgba(135, 195, 60, 0.12);
    transform: translate(-50%, -50%);
    will-change: transform, opacity;
    animation:
      dd-sigil-spin 95s linear infinite,
      dd-fade-in 3s ease-out 1.6s both,
      dd-sigil-flicker 7s ease-in-out 5s infinite;
  }

  /* Qora tutun — blur o'rniga yumshoq radial gradient */
  .doomsday-mode .dd-smoke {
    position: absolute;
    border-radius: 9999px;
    background: radial-gradient(closest-side, rgba(4, 10, 4, 0.58) 0%, rgba(2, 6, 3, 0.3) 45%, rgba(0, 0, 0, 0) 78%);
    animation:
      dd-smoke-drift 22s ease-in-out infinite alternate,
      dd-fade-in 3.2s ease-out 0.8s both;
  }
  .doomsday-mode .dd-smoke-a { left: -18%; bottom: -24%; width: 70vw; height: 70vw; }
  .doomsday-mode .dd-smoke-b { right: -22%; top: -20%; width: 62vw; height: 62vw; animation-delay: -7s, 1.2s; animation-duration: 26s, 3.6s; }
  .doomsday-mode .dd-smoke-c { left: 24%; top: 26%; width: 52vw; height: 52vw; animation-delay: -13s, 1.5s; animation-duration: 30s, 4s; }

  .doomsday-mode .dd-glow {
    position: absolute;
    left: 50%;
    bottom: -36%;
    width: 90vw;
    height: 68vh;
    transform: translateX(-50%);
    background: radial-gradient(closest-side, rgba(130, 200, 50, 0.22), rgba(60, 110, 25, 0.08) 45%, transparent 72%);
    animation: dd-glow-pulse 11s ease-in-out infinite;
  }

  .doomsday-mode .dd-embers {
    position: absolute;
    inset: 0;
  }
  .doomsday-mode .dd-embers span {
    position: absolute;
    bottom: -12px;
    border-radius: 9999px;
    background: #a6d86a;
    box-shadow: 0 0 7px 1px rgba(140, 210, 60, 0.65);
    opacity: 0;
    animation-name: dd-rise;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  .doomsday-mode .dd-vignette {
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.022) 0 1px, transparent 1px 4px),
      radial-gradient(100% 85% at 50% 42%, transparent 30%, rgba(0, 0, 0, 0.58) 74%, rgba(0, 0, 0, 0.93) 100%);
  }

  .doomsday-mode .dd-flash {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 0% 0%, rgba(175, 220, 150, 0.14), rgba(60, 110, 30, 0.05) 45%, transparent 75%);
    opacity: 0;
    animation: dd-flash 3s ease-out 0.15s forwards;
  }

  @keyframes dd-veil-in {
    0% { opacity: 0; clip-path: circle(0% at 0% 0%); }
    35% { opacity: 1; }
    100% { opacity: 1; clip-path: circle(165% at 0% 0%); }
  }
  @keyframes dd-sigil-spin {
    from { transform: translate(-50%, -50%) rotate(0deg); }
    to { transform: translate(-50%, -50%) rotate(360deg); }
  }
  @keyframes dd-sigil-flicker {
    0%, 100% { opacity: 1; }
    18% { opacity: 0.55; }
    26% { opacity: 0.9; }
    47% { opacity: 0.45; }
    58% { opacity: 0.85; }
    76% { opacity: 0.6; }
  }
  @keyframes dd-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes dd-smoke-drift {
    0% { transform: translate3d(0, 0, 0) scale(1); }
    100% { transform: translate3d(46px, -34px, 0) scale(1.18); }
  }
  @keyframes dd-glow-pulse {
    0%, 100% { opacity: 0.6; transform: translateX(-50%) scale(1); }
    48% { opacity: 0.95; transform: translateX(-50%) scale(1.05); }
    60% { opacity: 0.72; transform: translateX(-50%) scale(1.02); }
  }
  @keyframes dd-rise {
    0% { transform: translate3d(0, 0, 0) scale(0.6); opacity: 0; }
    14% { opacity: 0.7; }
    70% { opacity: 0.4; }
    100% { transform: translate3d(18px, -108vh, 0) scale(1); opacity: 0; }
  }
  @keyframes dd-flash {
    0% { opacity: 1; }
    100% { opacity: 0; }
  }
  @keyframes dd-countdown-in {
    0% { opacity: 0; transform: translateY(-6px); }
    100% { opacity: 1; transform: none; }
  }
  /* Har bir kartochka ustidan o'tadigan "qora sehr" to'lqini */
  @keyframes dd-card-wave {
    0% { transform: translateX(-180%) skewX(-16deg); opacity: 0; }
    18% { opacity: 1; }
    80% { opacity: 1; }
    100% { transform: translateX(360%) skewX(-16deg); opacity: 0; }
  }

  /* ── Header — Doomsday uslubi ── */
  .doomsday-header {
    --accent: #9be22d;
    --accent-contrast: #04120a;
    background-color: rgba(3, 8, 4, 0.9);
    border-bottom-color: rgba(140, 200, 60, 0.24);
    box-shadow: 0 14px 40px -20px rgba(0, 0, 0, 1), 0 1px 0 rgba(140, 200, 60, 0.1);
    transition: background-color 1.2s ease 0.05s, border-bottom-color 1.2s ease 0.05s, box-shadow 1.2s ease 0.05s;
  }
  .doomsday-header [data-tour="logo"] img,
  .doomsday-header [data-tour="mobile-logo"] img {
    animation: dd-logo-awaken 1.5s ease-out both;
  }
  @keyframes dd-logo-awaken {
    0% { opacity: 0.25; transform: scale(0.94); filter: brightness(2.4) drop-shadow(0 0 18px rgba(160, 240, 70, 0.8)); }
    45% { opacity: 1; filter: brightness(1.4) drop-shadow(0 0 14px rgba(150, 230, 60, 0.45)); }
    100% { opacity: 1; transform: none; filter: none; }
  }
  .doomsday-header nav div.absolute {
    background-color: rgba(4, 10, 6, 0.97);
    border-color: rgba(140, 200, 60, 0.2);
    box-shadow: 0 12px 30px -12px rgba(0, 0, 0, 0.9), 0 0 24px -14px rgba(120, 190, 50, 0.45);
  }
  .doomsday-header nav a:hover,
  .doomsday-header nav .group:hover > span {
    color: #dcf5bd;
  }

  .doomsday-nav {
    --accent: #9be22d;
    --accent-contrast: #04120a;
    background-color: rgba(3, 8, 4, 0.96);
    border-top-color: rgba(140, 200, 60, 0.22);
    transition: background-color 1.1s ease 1s, border-color 1.1s ease 1s;
  }

  .doomsday-countdown {
    background: linear-gradient(90deg, #020604 0%, #142c0e 50%, #020604 100%);
    border-bottom: 1px solid rgba(140, 200, 60, 0.22);
    box-shadow: 0 0 24px -12px rgba(110, 180, 45, 0.4);
    animation: dd-countdown-in 1.3s ease 0.05s both;
  }

  .doomsday-chip {
    background-color: rgba(140, 200, 60, 0.09);
    color: #9fd356;
    box-shadow: inset 0 0 0 1px rgba(140, 200, 60, 0.22), 0 0 18px -10px rgba(120, 190, 50, 0.5);
    transition: background-color 0.9s ease 0.1s, color 0.9s ease 0.1s, box-shadow 0.9s ease 0.1s;
  }
  .doomsday-chip-avatar {
    background-color: rgba(140, 200, 60, 0.15);
    color: #cfe8a8;
  }

  .doomsday-sheet {
    --accent: #9be22d;
    --accent-contrast: #04120a;
    background-color: rgba(4, 10, 6, 0.98);
    border-top-color: rgba(140, 200, 60, 0.22);
    animation: dd-fade-in 1s ease both;
  }

  /* ══════════════════════════════════════════════════
     Kartochkalar — eski ko'rinishdan Doomsday'ga shu joyida aylanadi
     ══════════════════════════════════════════════════ */
  .doomsday-mode .lib-book-open {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    color: #cfdcc9;
    background-color: #080d08;
    border-color: rgba(140, 200, 65, 0.22);
    box-shadow:
      0 24px 60px -24px rgba(0, 0, 0, 1),
      0 0 36px -18px rgba(115, 190, 45, 0.42),
      inset 0 0 0 1px rgba(140, 200, 65, 0.05),
      inset 0 0 42px rgba(0, 0, 0, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  /* Kartochka ichki "dark" qatlami — z-index:-1, matn ortida, xira yoyiladi */
  .doomsday-mode .lib-book-open::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    background:
      radial-gradient(120% 90% at 100% 0%, rgba(110, 170, 50, 0.09) 0%, transparent 55%),
      radial-gradient(90% 70% at 0% 100%, rgba(40, 80, 20, 0.12) 0%, transparent 60%),
      repeating-linear-gradient(115deg, rgba(255, 255, 255, 0.012) 0 2px, transparent 2px 7px),
      linear-gradient(155deg, #10170f 0%, #0a0e0a 48%, #050805 100%);
    animation: dd-fade-in 1.7s ease var(--dd-delay, 0s) both;
  }

  /* Har bir kartochka ustidan o'tadigan sehr to'lqini */
  .doomsday-mode .lib-book-open::after {
    content: "";
    position: absolute;
    top: -12%;
    bottom: -12%;
    left: 0;
    width: 42%;
    z-index: 2;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(170, 230, 100, 0.13) 40%,
      rgba(225, 255, 190, 0.2) 50%,
      rgba(170, 230, 100, 0.13) 60%,
      transparent 100%
    );
    transform: translateX(-180%) skewX(-16deg);
    opacity: 0;
    animation: dd-card-wave 1.5s ease-out var(--dd-delay, 0s) 1 both;
  }

  /* Kartochkalar birin-ketin (bo'lakma-bo'lak) o'zgaradi */
  .doomsday-mode .grid > div:nth-child(1) .lib-book-open { --dd-delay: 0.15s; }
  .doomsday-mode .grid > div:nth-child(2) .lib-book-open { --dd-delay: 0.47s; }
  .doomsday-mode .grid > div:nth-child(3) .lib-book-open { --dd-delay: 0.79s; }
  .doomsday-mode .grid > div:nth-child(4) .lib-book-open { --dd-delay: 1.11s; }
  .doomsday-mode .grid > div:nth-child(5) .lib-book-open { --dd-delay: 1.43s; }
  .doomsday-mode .grid > div:nth-child(6) .lib-book-open { --dd-delay: 1.75s; }
  .doomsday-mode .grid > div:nth-child(7) .lib-book-open { --dd-delay: 2.07s; }
  .doomsday-mode .grid > div:nth-child(8) .lib-book-open { --dd-delay: 2.39s; }
  .doomsday-mode .grid > div:nth-child(9) .lib-book-open { --dd-delay: 2.71s; }
  .doomsday-mode .grid > div:nth-child(10) .lib-book-open { --dd-delay: 3.03s; }
  .doomsday-mode .grid > div:nth-child(11) .lib-book-open { --dd-delay: 3.35s; }
  .doomsday-mode .grid > div:nth-child(12) .lib-book-open { --dd-delay: 3.67s; }

  .doomsday-mode .lib-book-open h2 {
    animation: none;
    color: #cfd8d3;
    letter-spacing: 0.06em;
    text-shadow:
      0 0 10px rgba(120, 190, 50, 0.28),
      0 1px 0 rgba(0, 0, 0, 0.9),
      0 -1px 0 rgba(255, 255, 255, 0.05);
  }
  .doomsday-mode .lib-book-open h2 span {
    color: #93cc4a;
    text-shadow: 0 0 9px rgba(130, 200, 55, 0.4);
  }

  /* Test bloklari — ichki gradientlar pseudo qatlamda, xira yoyiladi */
  .doomsday-mode .lib-book-open > div.grid > div {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    background-color: #060b06;
    border-color: rgba(140, 200, 65, 0.16);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 0 0 1px rgba(0, 0, 0, 0.55);
  }
  .doomsday-mode .lib-book-open > div.grid > div::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    background:
      linear-gradient(180deg, rgba(26, 40, 22, 0.6) 0%, rgba(6, 10, 6, 0.25) 42%, rgba(0, 0, 0, 0.35) 100%),
      radial-gradient(120% 100% at 50% 0%, rgba(120, 180, 55, 0.08), transparent 65%);
    animation: dd-fade-in 1.35s ease calc(var(--dd-delay, 0s) + 0.12s) both;
  }

  .doomsday-mode .lib-book-open a {
    color: #d3dfcd;
  }
  .doomsday-mode .lib-book-open a[href^="/results/"] {
    color: #e6efe1;
    letter-spacing: 0.02em;
    text-shadow: 0 0 9px rgba(130, 200, 55, 0.18);
  }
  .doomsday-mode .lib-book-open a.group > span.absolute {
    background-color: #86c63a;
    box-shadow: 0 0 8px rgba(130, 200, 55, 0.6);
  }
  .doomsday-mode .lib-book-open a.group svg {
    color: #7fbf3c;
  }
  .doomsday-mode .lib-book-open a.group > span.truncate {
    color: #c9d6c3;
  }
  .doomsday-mode .lib-book-open a.group:hover {
    background-color: rgba(130, 200, 55, 0.08);
  }
  .doomsday-mode .lib-book-open a.group:hover svg {
    color: #a6e05f;
  }
  .doomsday-mode .lib-book-open a.group:hover > span.truncate {
    color: #e7f5d8;
  }

  @media (hover: hover) {
    .doomsday-mode .lib-book-open > div.grid > div:hover {
      border-color: rgba(140, 200, 65, 0.38);
      box-shadow:
        0 0 22px -8px rgba(115, 190, 45, 0.35),
        inset 0 0 22px rgba(115, 190, 45, 0.05);
    }
  }

  /* ── Kirish paytida (6.5s): hamma narsa karta bilan birga, bir xil kechikishda aylanadi ── */
  .doomsday-entering .lib-book-open {
    transition:
      background-color 1.5s ease var(--dd-delay, 0s),
      border-color 1.5s ease var(--dd-delay, 0s),
      box-shadow 1.5s ease var(--dd-delay, 0s),
      color 1.5s ease var(--dd-delay, 0s),
      transform 0.4s ease;
  }
  .doomsday-entering .lib-book-open h2,
  .doomsday-entering .lib-book-open h2 span {
    transition:
      color 1.5s ease var(--dd-delay, 0s),
      text-shadow 1.5s ease var(--dd-delay, 0s);
  }
  .doomsday-entering .lib-book-open > div.grid > div {
    transition:
      background-color 1.3s ease calc(var(--dd-delay, 0s) + 0.12s),
      border-color 1.3s ease calc(var(--dd-delay, 0s) + 0.12s),
      box-shadow 1.3s ease calc(var(--dd-delay, 0s) + 0.12s);
  }
  .doomsday-entering .lib-book-open a,
  .doomsday-entering .lib-book-open a.group svg,
  .doomsday-entering .lib-book-open a.group > span.truncate {
    transition: color 0.9s ease calc(var(--dd-delay, 0s) + 0.12s);
  }
  .doomsday-entering .lib-book-open a.group {
    transition:
      color 0.9s ease calc(var(--dd-delay, 0s) + 0.12s),
      background-color 0.25s ease;
  }
  .doomsday-entering .lib-book-open a.group > span.absolute {
    transition:
      background-color 1.3s ease calc(var(--dd-delay, 0s) + 0.12s),
      box-shadow 1.3s ease calc(var(--dd-delay, 0s) + 0.12s);
  }

  @media (prefers-reduced-motion: reduce) {
    .doomsday-mode .dd-stage,
    .doomsday-mode .dd-sigil,
    .doomsday-mode .dd-smoke,
    .doomsday-mode .dd-glow,
    .doomsday-mode .dd-embers span,
    .doomsday-mode .dd-flash,
    .doomsday-mode .doomsday-countdown,
    .doomsday-mode .lib-book-open::before,
    .doomsday-mode .lib-book-open::after,
    .doomsday-mode .lib-book-open > div.grid > div::before,
    .doomsday-header [data-tour="logo"] img,
    .doomsday-header [data-tour="mobile-logo"] img {
      animation: none !important;
    }
    .doomsday-mode .dd-embers {
      display: none;
    }
  }
`;

const SIGIL_TICKS = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI * 2) / 24;
  return {
    x1: 300 + Math.cos(a) * 256,
    y1: 300 + Math.sin(a) * 256,
    x2: 300 + Math.cos(a) * 282,
    y2: 300 + Math.sin(a) * 282,
  };
});

function DoomsdayMode({ active }) {
  return (
    <>
      <style>{DOOMSDAY_CSS}</style>

      {active && (
        <div className="dd-stage" aria-hidden="true">
          <div className="dd-smoke dd-smoke-a" />
          <div className="dd-smoke dd-smoke-b" />
          <div className="dd-smoke dd-smoke-c" />

          <svg className="dd-sigil" viewBox="0 0 600 600" aria-hidden="true">
            <g fill="none" stroke="currentColor">
              <circle cx="300" cy="300" r="292" strokeWidth="2" strokeDasharray="6 10" />
              <circle cx="300" cy="300" r="252" strokeWidth="1.5" />
              <circle cx="300" cy="300" r="196" strokeWidth="2" strokeDasharray="30 12 4 12" />
              <polygon points="300,60 508,420 92,420" strokeWidth="1.5" />
              <polygon points="300,540 92,180 508,180" strokeWidth="1.5" />
              <circle cx="300" cy="300" r="112" strokeWidth="1.5" strokeDasharray="2 8" />
              {SIGIL_TICKS.map((t, i) => (
                <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth="2" />
              ))}
            </g>
          </svg>

          <div className="dd-glow" />
          <div className="dd-embers">
            {EMBERS.map((e, i) => (
              <span
                key={i}
                style={{
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  animationDelay: e.delay,
                  animationDuration: e.duration,
                }}
              />
            ))}
          </div>
          <div className="dd-vignette" />
          <div className="dd-flash" />
        </div>
      )}
    </>
  );
}

export default DoomsdayMode;
