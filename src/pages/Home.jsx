import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import BookSection from "../components/BookSection";
import BookSectionSkeleton from "../components/BookSectionSkeleton";
import LibraryAnimations from "../components/LibraryAnimations";
import DoomsdayMode from "../components/DoomsdayMode";
import { fetchCambridgeBooks } from "../utils/lessonsApi";
import { isRoundUpGroup } from "../utils/api";
import { getDoomsdayPhase, setDoomsdayPhase, useDoomsday, useDoomsdayPhase } from "../utils/doomsdayMode";

const DOOM_COUNTDOWN_MS = 9000;
const DOOM_ENTERING_MS = 6500;

function Home({ theme = "dark" }) {
  const isDark = theme === "dark";
  const [baseBooks, setBaseBooks] = useState(null);
  const [uploadedBooks, setUploadedBooks] = useState([]);
  const phase = useDoomsdayPhase();
  const doomsday = useDoomsday();
  const lastDRef = useRef(0);
  const doomAudioRef = useRef(null);
  const doomTimerRef = useRef(null);

  const stopDoomAudio = useCallback(() => {
    if (doomTimerRef.current) {
      clearTimeout(doomTimerRef.current);
      doomTimerRef.current = null;
    }
    if (doomAudioRef.current) {
      const audio = doomAudioRef.current;
      doomAudioRef.current = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        /* ignore */
      }
    }
  }, []);

  const startDoomRitual = useCallback(() => {
    stopDoomAudio();
    setDoomsdayPhase("charging");

    // 1) Doom treki bir marta chala boshlaydi
    const audio = new Audio("/doomsday/doom.m4a");
    audio.volume = 0.8;
    doomAudioRef.current = audio;

    // 2) Audio 9 soniya chalib bo'lgach — kartalar Doomsday uslubiga o'tadi
    const armTransform = () => {
      if (doomAudioRef.current !== audio || doomTimerRef.current) return;
      doomTimerRef.current = window.setTimeout(() => {
        doomTimerRef.current = null;
        if (doomAudioRef.current !== audio) return;
        // Kartalar birin-ketin aylanadigan kirish bosqichi
        setDoomsdayPhase("doom-entering");
        doomTimerRef.current = window.setTimeout(() => {
          doomTimerRef.current = null;
          if (doomAudioRef.current !== audio) return;
          // Kirish tugadi — endi hover/transitionlar odatdagidek
          setDoomsdayPhase("doom");
        }, DOOM_ENTERING_MS);
      }, DOOM_COUNTDOWN_MS);
    };

    audio.addEventListener("playing", armTransform, { once: true });
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      // Audio bloklangan bo'lsa ham 9 soniyadan keyin transformatsiya bo'ladi
      playPromise.then(armTransform, armTransform);
    } else {
      armTransform();
    }
  }, [stopDoomAudio]);

  const toggleDoom = useCallback(() => {
    if (getDoomsdayPhase() === "off") {
      startDoomRitual();
    } else {
      stopDoomAudio();
      setDoomsdayPhase("off");
    }
  }, [startDoomRitual, stopDoomAudio]);

  // Doomsday rejimi: Alt+D (brauzer ruxsat bersa) yoki D ni ikki marta bosish.
  // Ba'zi brauzerlarda Alt+D manzil satrini ochadi — shuning uchun D×2 fallback bor.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== "KeyD" || e.ctrlKey || e.metaKey || e.repeat) return;

      if (e.altKey) {
        e.preventDefault();
        toggleDoom();
        return;
      }
      if (e.shiftKey) return;

      const t = e.target;
      const typing =
        t instanceof HTMLElement &&
        (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (typing) return;

      const now = performance.now();
      if (now - lastDRef.current < 450) {
        lastDRef.current = 0;
        toggleDoom();
      } else {
        lastDRef.current = now;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleDoom]);

  // Sahifadan chiqilsa audio to'xtaydi, rejim o'chadi
  useEffect(
    () => () => {
      stopDoomAudio();
      setDoomsdayPhase("off");
    },
    [stopDoomAudio]
  );

  // charging → off bo'lsa (masalan, tashqaridan) audio qolib ketmasin
  useEffect(() => {
    if (phase === "off") stopDoomAudio();
  }, [phase, stopDoomAudio]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const all = [];
      for (let id = 20; id >= 10; id--) {
        all.push({ id, year: 2005 + id });
      }
      setBaseBooks(all);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchCambridgeBooks()
      .then((response) => {
        if (alive) setUploadedBooks(Array.isArray(response?.items) ? response.items : []);
      })
      .catch(() => {
        if (alive) setUploadedBooks([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const books = useMemo(() => {
    if (baseBooks === null) return null;
    const map = new Map(baseBooks.map((book) => [book.id, { ...book }]));
    uploadedBooks.forEach((item) => {
      const id = Number(item.series);
      if (!id) return;
      const year = Number(item.year) || 2005 + id;
      if (map.has(id)) {
        map.set(id, { ...map.get(id), year, title: item.title });
      } else {
        map.set(id, { id, year, title: item.title, uploaded: true });
      }
    });
    return [...map.values()].sort((a, b) => b.id - a.id);
  }, [baseBooks, uploadedBooks]);

  const isLoading = books === null;

  if (isRoundUpGroup()) {
    return <Navigate to="/lessons" replace />;
  }

  return (
    <>
      <div
        data-ai="home-page"
        data-ai-label="Cambridge Mock Tests sahifasi"
        className={`mx-auto flex max-w-7xl flex-col gap-4 sm:gap-6 px-3 py-4 sm:px-6 sm:py-10 ${
          doomsday ? "doomsday-mode relative isolate" : ""
        } ${phase === "doom-entering" ? "doomsday-entering" : ""}`}
      >
        <LibraryAnimations />
        <DoomsdayMode active={doomsday} />

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <BookSectionSkeleton key={n} isDark={isDark} />
            ))}
          </div>
        ) : books.length > 0 ? (
          <>
            {/* Mobile: simple list, no 3D scene. Desktop: scene-3d with perspective */}
            <div className="grid grid-cols-1 gap-4 sm:scene-3d sm:grid-cols-2 sm:gap-6">
              {books.map((book, index) => (
                <div key={book.id}>
                  <BookSection book={book} isDark={isDark} baseDelay={index * 120} />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-10 text-center">{"No data found."}</div>
        )}
      </div>
    </>
  );
}

export default Home;
