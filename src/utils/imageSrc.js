/**
 * Rasm manzilini to'liq URL ko'rinishiga keltiradi.
 * - tashqi URL / data URL / allaqachon "/..." bilan boshlangan yo'l — o'z holicha
 * - oddiy fayl nomi (masalan "a11t1r2.jpg") — "/images/..." ga aylantiriladi
 */
export function resolveImageSrc(src) {
  const value = String(src || "").trim();
  if (!value) return "";
  if (/^(?:data:|blob:|https?:|\/)/i.test(value)) return value;
  return `/images/${value}`;
}
