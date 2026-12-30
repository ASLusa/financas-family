/* Service worker mínimo: permite instalar o app no celular.
   Busca sempre a versão nova na rede. Usa a cópia guardada se estiver sem internet
   ou se a rede não responder em 5 segundos, para a tela nunca ficar vazia.
   Não guarda dados financeiros: Firebase e outros sites passam direto. */
const CACHE = "financas-v2", ESPERA = 5000;
const BASICO = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICO.map(u => new Request(u, {cache:"reload"})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("financas-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  let guardar = null;
  const pagina = req.mode === "navigate";
  // A página sempre confere com o servidor se há versão nova.
  const rede = fetch(pagina ? new Request(req.url, {cache:"no-cache", credentials:"same-origin"}) : req).then(res => {
    if (res.ok) { const copia = res.clone(); guardar = caches.open(CACHE).then(c => c.put(pagina ? "./index.html" : req, copia)); }
    return res;
  });
  e.waitUntil(rede.then(() => guardar).catch(() => {}));   // guarda a versão nova mesmo se a tela já abriu com a antiga
  const guardada = () => caches.open(CACHE).then(c => pagina ? c.match("./index.html") : c.match(req));
  e.respondWith(new Promise((ok, erro) => {
    const t = pagina ? setTimeout(() => guardada().then(r => r && ok(r)), ESPERA) : 0;
    rede.then(async res => { clearTimeout(t); ok(pagina && !res.ok ? (await guardada()) || res : res); })
      .catch(async x => { clearTimeout(t); const r = await guardada(); r ? ok(r) : erro(x); });
  }));
});
