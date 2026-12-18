/* Service worker do Abstergo Finance (gerado no build a partir de frontend/sw/sw.js).
 * Guarda o app para abrir sem conexão com o PC. Nunca guarda respostas da API:
 * os últimos números ficam no aparelho pela própria tela (lib/cache.ts). */
const VERSAO = 'noxfin-c2ba093f6d45';
const ARQUIVOS = ["./","./assets/aparelho-E8xDmPje.js","./assets/index-CNo5gS1X.js","./assets/index-DdRaWTcI.css","./assets/sql-wasm-browser-Bu87Kycj.wasm","./icones/apple-touch-icon.png","./icones/favicon.png","./icones/icone-192.png","./icones/icone-512.png","./icones/marca.png","./manifest.webmanifest"];
const NO_APARELHO = true; // versão do iPhone, sem servidor

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSAO).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate' && NO_APARELHO) {
    // Abre na hora a cópia guardada; versão nova chega quando este arquivo muda e vale na próxima abertura.
    evento.respondWith(caches.match('./').then((r) => r || fetch(req)));
    return;
  }
  if (req.mode === 'navigate') {
    // Tela: tenta o PC primeiro; sem conexão, abre a cópia guardada.
    evento.respondWith(
      fetch(req)
        .then((resp) => {
          const copia = resp.clone();
          caches.open(VERSAO).then((c) => c.put('./', copia));
          return resp;
        })
        .catch(() => caches.match('./').then((r) => r || Response.error())),
    );
    return;
  }
  evento.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
