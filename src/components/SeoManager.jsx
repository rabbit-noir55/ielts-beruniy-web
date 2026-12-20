import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE = "https://ieltsberuniy.uz";

const ROUTES = {
  "/": {
    title: "IELTS Beruniy — Onlayn IELTS mock test, Reading, Listening, Writing va Speaking",
    description:
      "IELTS Beruniy — onlayn IELTS mock testlar (Cambridge va Our Mock), Reading, Listening, Writing va Speaking mashqlari, lug'at, typing testi, o'yinlar hamda guruh ligasi.",
  },
  "/intro": {
    title: "IELTS Beruniy — Onlayn IELTS tayyorgarlik kurslari va mock testlar",
    description:
      "IELTS Beruniy bilan uydan turib imtihonga tayyorlaning: mock testlar, jonli darslar, sertifikatlar va English Learning League.",
  },
  "/about-us": {
    title: "Biz haqimizda — IELTS Beruniy o'quv markazi",
    description:
      "IELTS Beruniy haqida: onlayn va oflayn IELTS tayyorgarlik, ustozlar jamoasi, natijalar va o'quvchilar imkoniyatlari.",
  },
  "/login": {
    title: "Kirish — IELTS Beruniy platformasi",
    description:
      "IELTS Beruniy hisobingizga kirib mock testlar, mashqlar va natijalaringizni davom ettiring.",
  },
  "/register": {
    title: "Ro'yxatdan o'tish — IELTS Beruniy",
    description:
      "IELTS Beruniy platformasida ro'yxatdan o'ting va onlayn IELTS mock testlar hamda mashqlardan foydalaning.",
  },
  "/mocks": {
    title: "Onlayn IELTS mock testlar — Cambridge va Our Mock | IELTS Beruniy",
    description:
      "Cambridge IELTS kitoblari va Our Mock testlari: Reading, Listening bo'limlari, avtomatik ballash va natijalar tahlili.",
  },
  "/tools": {
    title: "IELTS asboblar — lug'at, band kalkulyator, typing va AI | IELTS Beruniy",
    description:
      "IELTS uchun foydali asboblar: Band Calculator, ingilizcha lug'at, Word Counter, Vocabulary Quiz, typing testi va AI yordamchi.",
  },
  "/tools/dictionary": {
    title: "Inglizcha lug'at — qisqa va aniq ta'riflar | IELTS Beruniy",
    description:
      "Inglizcha so'zlarning talaffuzi, so'z turkumi va qisqa ta'riflari bilan tezkor lug'at. Reading paytida so'zni belgilab tarjimasini ko'ring.",
  },
  "/tools/band": {
    title: "IELTS Band Calculator — ballni bandga aylantirish | IELTS Beruniy",
    description:
      "IELTS Listening, Reading, Writing va Speaking natijalaridan Overall bandni hisoblab beruvchi bepul kalkulyator.",
  },
  "/tools/words": {
    title: "Word Counter — so'z va belgilar hisoblagichi | IELTS Beruniy",
    description:
      "Matndagi so'zlar, belgilar va bo'sh joysiz belgilar sonini tez hisoblang — IELTS Writing uchun foydali.",
  },
  "/tools/vocabulary": {
    title: "IELTS Vocabulary Quiz — lug'at mashqlari | IELTS Beruniy",
    description:
      "Essential 4000 va IELTS lug'atini interaktiv viktorina orqali yod oling: 7 soniyalik savollar va natijalar.",
  },
  "/typing": {
    title: "Typing test — inglizcha tez yozish mashqi | IELTS Beruniy",
    description:
      "Inglizcha so'zlar, IELTS lug'ati va gaplar bo'yicha yozish tezligini oshiring: 15, 30, 60 yoki 120 soniyalik testlar.",
  },
  "/games": {
    title: "Ingliz tili o'yinlari — lug'atni o'yinda o'rganing | IELTS Beruniy",
    description:
      "15 ta interaktiv ingliz tili o'yini: Falling Words, Bubble Pop, Word Snake, Hangman va boshqalar.",
  },
  "/lessons": {
    title: "Onlayn darslar va materiallar — IELTS Beruniy",
    description:
      "Onlayn video darslar, grammatika materiallari, PDF kitoblar va guruhingiz uchun foydali resurslar.",
  },
  "/competition": {
    title: "English Learning League — guruh ligasi jadvali | IELTS Beruniy",
    description:
      "Guruhingizning English Learning League jadvali: haftalik natijalar, Writing, Vocabulary, Reading, Speaking va Random speaking ballari.",
  },
};

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
    const meta = ROUTES[cleanPath] || ROUTES["/"];
    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", `${SITE}${cleanPath === "/" ? "/" : cleanPath}`);
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${SITE}${cleanPath === "/" ? "/" : cleanPath}`);
  }, [pathname]);

  return null;
}
