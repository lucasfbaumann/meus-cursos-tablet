// Meus Cursos (tablet): service worker.
// O <video> não consegue mandar o login do Google junto com o pedido do vídeo. Este arquivo
// fica no meio: quando o app pede "video/<id do arquivo>", ele busca o vídeo no Google Drive
// com o login e devolve os pedaços pedidos (assim dá para pular para qualquer ponto do vídeo).
// Também guarda a página para o app abrir mais rápido.

const CACHE = 'meus-cursos-v5';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// A página pede para o service worker assumir quando ele ainda não a controla (ex.: depois de Ctrl+F5).
self.addEventListener('message', e => { if (e.data === 'assumir') self.clients.claim(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const m = url.pathname.match(/\/video\/([\w-]+)$/);
  if (m) return e.respondWith(video(m[1], url.searchParams, e.request.headers.get('Range')));
  // A página: tenta a versão mais nova pela internet; sem internet, usa a guardada.
  if (e.request.method === 'GET' && ARQUIVOS.some(a => url.pathname.endsWith(a.slice(1)) || url.pathname.endsWith('/'))) {
    e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request)));
  }
});

async function video(id, p, range) {
  const token = p.get('t'), tamanho = Number(p.get('s')) || 0, tipo = p.get('m') || 'video/mp4';
  const cab = { Authorization: 'Bearer ' + token };
  let ini = 0, fim = tamanho - 1;
  const r = range && /bytes=(\d*)-(\d*)/.exec(range);
  if (r && tamanho) {
    if (r[1] === '') { ini = Math.max(0, tamanho - Number(r[2])); }       // "bytes=-500": os últimos 500
    else { ini = Number(r[1]); if (r[2] !== '') fim = Math.min(Number(r[2]), tamanho - 1); }
    cab.Range = `bytes=${ini}-${fim}`;
  }
  let resp;
  try {
    resp = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&acknowledgeAbuse=true`, { headers: cab });
  } catch {
    return new Response('sem internet', { status: 504 });
  }
  if (!resp.ok) return new Response(resp.status === 401 ? 'login expirou' : 'erro ' + resp.status, { status: resp.status });
  // O Google não deixa o navegador ler alguns cabeçalhos; montamos de novo com o tamanho que já sabemos.
  const h = { 'Content-Type': tipo, 'Accept-Ranges': 'bytes' };
  if (cab.Range && resp.status === 206) {
    h['Content-Range'] = `bytes ${ini}-${fim}/${tamanho}`;
    h['Content-Length'] = String(fim - ini + 1);
    return new Response(resp.body, { status: 206, headers: h });
  }
  if (tamanho) h['Content-Length'] = String(tamanho);
  return new Response(resp.body, { status: 200, headers: h });
}
