// Service worker de JuCa: guarda la app para que abra sin internet.
const CACHE = 'juca-v1'
const BASE = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png']

// Al instalar se guarda la app completa: el HTML, sus archivos y las tipografías
async function guardarTodo() {
  const c = await caches.open(CACHE)
  await c.addAll(BASE)
  const html = await (await fetch('/index.html', { cache: 'reload' })).text()
  const archivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
  for (const css of archivos.filter((a) => a.endsWith('.css'))) {
    const texto = await (await fetch(css)).text()
    for (const m of texto.matchAll(/url\(([^)]+)\)/g)) {
      const u = m[1].replace(/["']/g, '')
      if (!u.startsWith('data:')) archivos.push(new URL(u, new URL(css, self.location.origin)).pathname)
    }
  }
  await c.addAll([...new Set(archivos)])
}

self.addEventListener('install', (e) => {
  e.waitUntil(guardarTodo().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  )
})

// Primero la red (para recibir versiones nuevas); si no hay internet, lo guardado
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copia = res.clone()
        caches.open(CACHE).then((c) => c.put(req, copia))
        return res
      })
      .catch(() => caches.match(req.url).then((r) => r || (req.mode === 'navigate' ? caches.match('/index.html') : Response.error())))
  )
})
