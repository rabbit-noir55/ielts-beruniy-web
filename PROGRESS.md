# PROGRESS

> Agent har ish birligidan keyin shu faylni yangilaydi.

## Hozirgi holat

- Bosqich: auth/PIN tuzatishlari (2026-11-19)
- Oxirgi run: qo'lda tuzatishlar (Claude Code, 2026-11-19)

## Bajarilgan

### 2026-11-21 — Onboarding faqat login qilgan foydalanuvchilarga

- [x] `OnboardingTour` endi `getUser().id` bo'lmaganda umuman ochilmaydi
      (avtomatik ko'rsatish ham, `ielts:onboarding` eventi ham)
- [x] Guest holatda tekshirildi: tour chiqmaydi; login qilgan foydalanuvchida
      1/8 qadam bilan chiqadi (Playwright)

### 2026-11-21 — Reading Challenge 1–3 materiallari

- [x] `Reading Challenge 1–3` PDFlari `public/books/`ga qo'shildi (Netlify statik:
      `https://ieltsberuniy.uz/books/reading-challenge-N.pdf`)
- [x] Round Up 3 guruhi uchun `GroupResource` yozuvlari (kind=pdf, order 10–12)
      production admin API orqali qo'shildi
- [x] Lessons → «PDF kitoblar» tabida 3 ta kitob ko'rinadi (desktop/mobil,
      gorizontal overflow yo'q); havolalar 200 + `application/pdf`
- [ ] Admin paneldagi fayl yuklash hozir Supabase `ee-images` bucket'ida 540
      (`PutObject`) xatosi beradi — storage alohida tuzatilishi kerak
- [x] Domen: `ieltsberuniy.uz` Netlify DNS'ga o'tdi, Let's Encrypt sertifikati
      chiqdi (2026-11-21); apex A `75.2.60.5`, www Netlify, MX/SPF/DKIM/DMARC saqlandi
- [ ] Lokal router DNS'i eski SERVFAIL'ni keshlagan — boshqa tarmoqda domen
      ishlayapti; router qayta ishga tushirilsa lokalda ham ochiladi

### 2026-11-21 — Telegram guruhi va bir qurilma bir hisob (UI)

- [x] `AdminTelegram` sahifasi: webhook holati, guruh qo'shish, bog'lash, sync,
      a'zolar modali (filtrlar, biriktirish/chiqarish); nav + route
- [x] `AdminGroups`: «Telegram guruhi» select, avto-biriktirish checkbox, kartada `TG:` badge
- [x] `src/utils/deviceIdentity.js`: `device_id`, fingerprint, platforma; barcha API
      so'rovlariga headerlar (`api.js`)
- [x] 409 `device_linked` → `ielts:device-conflict` event; `DeviceConflictModal` (App'da)
- [x] `DeviceLinkNotice` Login va Register sahifalarida (bog'langan hisob + uzish tasdiqi)
- [x] Settings: «Qurilma» kartasi (platforma, qisqa ID, bog'langan hisob, almashtirish)
- [x] `npm run lint` — 0 error; `npm run build` — OK
- [x] Playwright: login (desktop/mobil), conflict modal, Settings kartasi,
      admin Telegram (desktop/mobil), a'zolar modali, AdminGroups TG —
      gorizontal overflow yo'q; screenshotlar `screenshots/`da
- [x] Backend `0040`/`0041`/`0042` migratsiyalari Neon bazasiga qo'llandi;
      device endpointlari ishlayapti

### 2026-11-21 — TG ism-familiya majburiy qadami

- [x] `RequireAuth` `needs_name` bo'lsa `/complete-profile`ga yo'naltiradi
- [x] `CompleteProfile` sahifasi: ism/familiya (kamida 2 harf, raqamsiz), Telegram
      username ko'rsatiladi, saqlashdan keyin kerakli sahifaga qaytadi
- [x] Login/Google javobida `needs_name` bo'lsa to'g'ridan-to'g'ri shu sahifaga
- [x] Admin Telegram a'zolarida «ISM KUTILMOQDA» badge va «Telegram hisobi» yozuvi
- [x] Sinxron natijasida «N yangi hisob yaratildi» ko'rsatiladi
- [x] Playwright: `/` → `/complete-profile` gate, saqlash → `/`, mobil 390 overflow yo'q
- [x] `npm run lint` 0 error, `npm run build` OK

### 2026-11-20 — onlayn darslar, yangi admin va qurilma filtri

- [x] Lessons: guruhga mos pleylistlar, mocklar/PDF tablari, Cambridge va materiallar
- [x] `/lessons/playlist/:id`, `/lessons/video/:id`: pleyer (MP4 + YouTube), layk, izohlar
- [x] Admin shell: guruhlangan navigatsiya, yangi primitivlar (PageHeader, Tabs, StatCard, Modal)
- [x] AdminLessons: pleylist/video CRUD, izoh moderatsiyasi, muqova/thumbnail yuklash
- [x] AdminResources: PDF/mock/havola, fayl yuklash, guruh filtri
- [x] AdminGames/AdminTools: qurilma tanlash + badge; AdminMocks: Our/Cambridge tablari
- [x] Games/Tools: `?device=mobile|desktop` filtri (`utils/device.js`)
- [x] Settings: yon navigatsiya, profil kartasi, bo'lim anchorlari (mobil: chip nav)
- [x] Playwright: Lessons, playlist, video (layk/izoh), admin, qurilma filtri, Settings — overflow yo'q
- [x] Lessons qoidalari: video darslar hamma uchun; IELTS → Mock, Round Up → PDF,
      guruhsiz → ikkisi ham; Cambridge bo'limi Lessons'dan olib tashlandi
- [x] Home: ustoz yuklagan Cambridge mocklar bo'limi; Reading/Listening avval yuklangan
      Cambridge payloadini oladi (`source=cambridge&test=N`), keyin statik fayl
- [x] Cambridge **kitoblar**: Home'da "IELTS 21 2026" kartasi; Reading/Listening
      `/cambridge-books/<series>/<skill>/` ni birinchi so'raydi, 404 bo'lsa statik JSON
- [x] Admin: yangi «Cambridge kitoblar» sahifasi (bitta JSON = butun kitob),
      Lessons'dan mock tabi olib tashlandi

### 2026-11-20 — birinchi kirish uchun qo'llanma (onboarding)

- [x] `OnboardingTour`: spotlight, 8 qadam, Keyingi/Orqaga/O'tkazish, progress dots
- [x] Klaviatura: ← →, Escape, Tab focus trap; 44px tugmalar; reduced-motion
- [x] Desktop va mobil targetlar (`data-tour`); target yo'q bo'lsa markazlashgan qadam
- [x] Settings → Yordam: «Qo'llanmani ko'rish» (qayta ochish)
- [x] Playwright: desktop spotlight aniq mos, mobil bottom-nav ustida karta, overflow yo'q

### 2026-11-20 — o'yinlar: dvigatel va 14 ta ichki o'yin

- [x] `src/games/`: canvas dvigateli, sprite'lar (vektor), WebAudio ovozlar, lug'at (book.js)
- [x] Canvas o'yinlar: Word Shooter, Falling Words, Word Snake, Bubble Pop
- [x] React o'yinlar: Memory Match, Spell Rush, Word Scramble, Quiz Rush, Word Chain,
      Hangman, Missing Letter, Typing Race, Word Ladder, Word Search
- [x] `/games/builtin/:key` route; Games hub'da Typing bilan jami 15 ta karta
- [x] HTML o'yinlar (ustoz qo'shgan) o'zgartirilmasdan ishlayveradi
- [x] Playwright: barcha o'yinlar ochiladi, canvas chiziladi, mobil overflow yo'q

### 2026-11-20 — biometrik tasdiqlash UI

- [x] `src/utils/webauthn.js`: base64url, platforma autentifikatori, 60 soniyalik proof cache
- [x] Settings: "Biometrik tasdiqlash" kartasi (yoqish / qayta ulash / o'chirish, qo'llab-quvvatlash tekshiruvi)
- [x] Competition: avval biometrik, qurilma qo'llamasa yoki xato bo'lsa PIN modaliga fallback
- [x] Playwright: Settings kartasi va PIN fallback tekshirildi (`screenshots/ui-check/`)

### 2026-11-19 — auth/PIN tuzatishlari

- [x] `Settings`: PIN mavjud bo'lsa `Joriy PIN` maydoni; `setPin(pin, oldPin)`
- [x] `Settings`: joriy parolni bilmasa Google bilan tasdiqlash (GSI) → `changePassword(..., credential)`
- [x] `Competition`: noto'g'ri PIN xatosi endi modal ichida ko'rinadi
- [x] Tekshiruv: lint 0 error, build ✓, Playwright mobil 390x844 — `screenshots/ui-check/`

### Sayt (public)
- [x] `Scan.jsx`, `Attendance.jsx`, `attendanceApi.js` **o'chirildi**
- [x] `App.jsx` dan `/scan`, `/attendance` routelari olib tashlandi
- [x] `MainLayout` dan menyu va pastki tab olib tashlandi
- [x] `telegram.js` ga `isInApp()` + `canUseGoogleLogin()` qo'shildi
- [x] Login/Register: ilova ichida Google tugmasi yashiriladi
- [x] Settings: parol kartasi faqat `role === "student"` uchun
- [x] Settings: Telegram kartasi ilova ichida ham yashiriladi

### App (React skaner)
- [x] `app/` — alohida Vite build (`npm run build:app`)
- [x] Kamera (jsQR) + GPS + qo'lda kod
- [x] Xato kodlari backend bilan bir xil
- [x] Build → `android/app/src/main/assets/scanner/`

### Android
- [x] `WebChromeClient` — kamera (`onPermissionRequest`) + GPS (`onGeolocationPermissionsShowPrompt`)
- [x] Runtime ruxsatlar (`MainActivity`)
- [x] `WebViewAssetLoader` — `https://appassets.androidplatform.net` (fetch ishlaydi)
- [x] 2 tab: Sayt / Davomat
- [x] Token ko'prigi: sayt WebView `localStorage` → `TokenStore` → `AndroidBridge.getToken()`
- [x] Sayt UA'siga `IELTSApp/1.0` qo'shiladi

## Keyingi qadam

- Haqiqiy telefonda sinash: login → Davomat tabi → QR skanerlash
- Netlify'ni repo'ga ulash

## Ma'lum muammolar

- `/attendance` (o'quvchi tarixi) hozircha yo'q — kerak bo'lsa appga qo'shiladi
- Bot hozircha faqat Mini App'da saytni ochadi

### 2026-11-22 — Band Booster (frontend)

- [x] `BandBooster` sahifasi: target/profil, 4 skill kartasi, zaif nuqtalar,
      Reading/Listening diagnostikasi, AI haftalik reja va task progress
- [x] `/tools/boost` route + Tools kartasi (`hideForRoundUp`) + RequireGroup `boost`
- [x] `boostApi.js`, `ToolPlay` `og:context:get` bridge, recentTools/icon
- [x] Playwright: IELTS o'quvchi (desktop/mobile), plan/task/diagnostika, Round Up lock —
      overflow yo'q
- [x] lint 0 error, build OK

### 2026-11-22 — Band Booster 2.0 (frontend)

- [x] Reading/Listening `answers` payload + duration + savol metadata; local
      `details` deep merge; `questionTypes.js`
- [x] Band Booster «Xatolarim»: attempts, klasterlar, savol review, to'g'ri javob,
      AI coach report, eski natijalarni sync
- [x] Diagnostika natijasida xato savollar va to'g'ri javoblar
- [x] TestResults nested details fix + Band Booster havolasi
- [x] ToolPlay `og:ai` bridge, AdminTools AI darajasi, AdminAI model tier
- [x] Playwright: mistakes/coach desktop+mobile, overflow yo'q; lint 0 error, build OK

### 2026-11-22 — Tool Store: yangi drill tool'lari

- [x] Admin HTML tool sifatida 5 ta yangi tool qo'shildi (kodga hardcode qilinmadi):
      Reading Speed & Pacing, Shadowing Lab, Dictation Trainer, Paraphrase Gym (AI),
      Cue Card Coach
- [x] Tool source'lari `tools/*.html`; metadata `category`, `tags`, `ai_tier`
- [x] Tools page: kategoriya chiplari, AI tier badge, category/tag qidiruvi
- [x] Playwright: 5 tool ochildi, Reading Speed timer/quiz, Paraphrase AI (schema),
      Cue Card timer; desktop/mobile overflow yo'q
- [ ] Keyingi bosqich: Tool Store manifest/versioning/permissions/ratings va
      AI Examiner/adaptive item bank

### 2026-12-22 — Cambridge sahifa: Doomsday rejimi (Alt+D / D×2)

- [x] `src/components/DoomsdayMode.jsx`: Alt+D yoki **D ni ikki marta bosish**
      (Alt+D ba'zi brauzerlarda manzil satrini ochadi) — Cambridge sahifasi
      Doomsday uslubiga o'tadi: `public/doomsday/bg.webp` fon, metall/green glow
      kartochkalar, uchqunlar (banner/exit tugmasi o'rtadagi logo va matn bilan
      birga olib tashlangan)
- [x] Ritual: `public/doomsday/doom.m4a` bir marta chalinadi (loop yo'q), 9 soniyadan
      keyin bitta umumiy to'lqin: **START nuqta — sahifaning chap-yuqori burchagi**
      (header logotipi). 0s header/countdown/chip bir vaqtda boshlaydi, fon
      `clip-path` bilan 0% 0% dan yoyiladi (3.4s), 0.15s dan kartochkalar har
      0.32s da birin-ketin (IELTS 20 → ...) shu joyida Doomsday uslubiga aylanadi
      (`doomsday-entering` 6.5s: barcha ichki matn/ikonka/test bloklari karta bilan
      bir xil kechikishda o'tadi + karta ustidan sehr to'lqini, ichki tekstura
      qatlamlari); qora fon/tuman/sigil — og'ir blur/filter olib tashlangan (lag
      kamaydi); keyin `doom` bosqichida hoverlar odatdagidek
- [x] Doomsday'da qolgan barcha elementlar ham qora-yashil: `app-mobile-shell` foni,
      page container, countdown bar (`.doomsday-countdown`), guruh chipi
      (`.doomsday-chip`), mobil bottom nav va sheet'lar (`.doomsday-sheet`), OnboardingTour
- [x] `src/utils/doomsdayMode.js`: umumiy holat (`off` → `charging` → `doom`,
      Home ↔ MainLayout, useSyncExternalStore)
- [x] `src/pages/Home.jsx`: klaviatura handler (Alt+D, D×2, repeat/ctrl/meta/input filtri),
      sahifadan chiqilganda audio to'xtaydi, rejim o'chadi
- [x] `MainLayout`: header, countdown, guruh chipi, shell, mobil pastki nav Doomsday
      uslubida (`--accent: #9be22d`), sayt logotipi `logo.webp`ga almashadi
- [x] Playwright: desktop 1920×900 + mobil 390×844 — toggle/exit, header logo swap,
      audio bir marta chalinishi, 9.5s transformatsiya, countdown/chip/shell ranglari,
      overflow yo'q; screenshotlar `screenshots/doomsday/`
- [x] `npm run lint` 0 error, `npm run build` OK
