// Service worker: האפליקציה נטענת גם בלי רשת אחרי ביקור מוצלח אחד.
// עדכונים: דפי HTML (ניווט) נטענים קודם מהרשת, כך שגרסה חדשה נקלטת בפתיחה הבאה בלי להיתקע על גרסה ישנה;
// נכסים עם גיבוב בשם (assets/*) הם בלתי משתנים ולכן cache-first. שם המטמון נושא את מזהה הבנייה ומטמונים ישנים נמחקים.
// נמחקים רק מטמונים של ASA STUDIO (הקידומת asa-studio-): אם שתי האפליקציות על אותו מקור (origin), המטמון של אחרת לא נפגע.
// ההתקדמות של התלמידה נשמרת ב-IndexedDB/localStorage, לא במטמון הזה, ולכן עדכון לא מוחק אותה.
const CACHE = 'asa-studio-mxyy42ha';
const PRECACHE = ["./assets/index-C2W_pAGf.css","./assets/index-DLeeqTcl.js"];   // נטען מרשימת הנכסים בזמן הבנייה
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png', ...PRECACHE];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('asa-studio-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isPage) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try { const res = await withTimeout(fetch(req), 4000); if (res.ok) c.put('./index.html', res.clone()); return res; }
      catch { return (await c.match(req)) || (await c.match('./index.html')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE); const hit = await c.match(req);
    if (hit) return hit;
    try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; } catch { return Response.error(); }
  })());
});
