/* Fotos de productos de BEBIDRIAN.
   La base solo manda «foto_v» (versión) en cada producto; las fotos se piden aparte con bdr_fotos
   y se guardan en el celular por versión, así no se descargan en cada actualización.
   Uso: Fotos.img(p, 'clase') → <img> listo · Fotos.traer(productos) · Fotos.preparar(archivo) → data URL JPEG chica. */
(function () {
  'use strict';
  const M = new Map();
  const clave = id => 'bdr_f_' + id;
  function src(id, v) {
    if (!v) return null;
    const m = M.get(id); if (m && m.v === v) return m.src;
    try { const x = JSON.parse(localStorage.getItem(clave(id)) || 'null'); if (x && x.v === v) { M.set(id, x); return x.src; } } catch { }
    return null;
  }
  function img(p, clase) {
    if (!p || !p.foto_v) return '';
    const s = src(p.id, p.foto_v);
    return `<img class="${clase || ''}" data-foto="${p.id}:${p.foto_v}" alt=""${s ? ` src="${s}"` : ''} loading="lazy">`;
  }
  function poner() {
    document.querySelectorAll('img[data-foto]').forEach(el => {
      const [id, v] = el.dataset.foto.split(':').map(Number), s = src(id, v);
      if (s && el.getAttribute('src') !== s) el.src = s;
    });
  }
  let trayendo = false;
  async function traer(ps) {
    const faltan = (ps || []).filter(p => p.foto_v && !src(p.id, p.foto_v)).map(p => p.id).slice(0, 60);
    if (!faltan.length || trayendo || typeof rpc !== 'function') return;
    trayendo = true;
    try {
      const r = await rpc('bdr_fotos', { p_ids: faltan });
      for (const [id, x] of Object.entries(r || {})) {
        const o = { v: x.v, src: x.foto }; M.set(+id, o);
        try { localStorage.setItem(clave(id), JSON.stringify(o)); }
        catch { try { Object.keys(localStorage).filter(k => k.startsWith('bdr_f_')).slice(0, 10).forEach(k => localStorage.removeItem(k)); } catch { } }
      }
      poner();
    } catch { } finally { trayendo = false; }
  }
  function guardar(id, v, s) { if (!s) { M.delete(id); try { localStorage.removeItem(clave(id)); } catch { } return; } const o = { v, src: s }; M.set(id, o); try { localStorage.setItem(clave(id), JSON.stringify(o)); } catch { } }
  async function preparar(file) {
    if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Eso no es una foto.');
    let im;
    try { im = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch {
      im = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('No se pudo leer la foto. Toma otra.')); i.src = URL.createObjectURL(file); });
    }
    const w0 = im.width, h0 = im.height;
    for (const [lado, q] of [[600, .72], [480, .66], [360, .6]]) {
      const k = Math.min(1, lado / Math.max(w0, h0)), c = document.createElement('canvas');
      c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      const d = c.toDataURL('image/jpeg', q);
      if (d.length < 300000) return d;
    }
    throw new Error('La foto es muy pesada. Toma otra.');
  }
  // «Mejorar foto»: corrige el tono de la luz, ajusta brillo y contraste, aclara si está oscura, da un poco más de color y nitidez.
  async function mejorar(dataUrl) {
    const im = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('No se pudo mejorar la foto.')); i.src = dataUrl; });
    const W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, W, H), px = d.data, n = W * H;
    // 1) balance de blancos suave (mundo gris): quita el tono amarillo o azul de la luz
    let mr = 0, mg = 0, mb = 0;
    for (let i = 0; i < px.length; i += 4) { mr += px[i]; mg += px[i + 1]; mb += px[i + 2]; }
    mr /= n; mg /= n; mb /= n; const gris = (mr + mg + mb) / 3;
    const ganancia = m => 1 + (Math.min(1.25, Math.max(.8, gris / Math.max(1, m))) - 1) * .7;
    const GR = ganancia(mr), GG = ganancia(mg), GB = ganancia(mb);
    // 2) niveles por brillo (1 % y 99 %), iguales para los tres colores para no teñir
    const h = new Uint32Array(256);
    for (let i = 0; i < px.length; i += 4) {
      px[i] = px[i] * GR; px[i + 1] = px[i + 1] * GG; px[i + 2] = px[i + 2] * GB;
      h[Math.round(.299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2])]++;
    }
    let a = 0, lo = 0; while (lo < 255 && a + h[lo] < n * .01) a += h[lo++];
    a = 0; let hi = 255; while (hi > 0 && a + h[hi] < n * .01) a += h[hi--];
    if (hi - lo < 40) { lo = 0; hi = 255; }
    const esc = Math.min(2, 255 / Math.max(1, hi - lo)), L = new Uint8ClampedArray(256);
    for (let v = 0; v < 256; v++) L[v] = (v - lo) * esc;
    let suma = 0;
    for (let i = 0; i < px.length; i += 4) { px[i] = L[px[i]]; px[i + 1] = L[px[i + 1]]; px[i + 2] = L[px[i + 2]]; suma += .299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2]; }
    // si sigue oscura, aclara los medios tonos
    const media = Math.max(1, suma / n), gam = media >= 140 ? 1 : Math.max(.55, Math.log(140 / 255) / Math.log(media / 255));   // lleva el brillo medio a ~140
    const G = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) G[v] = 255 * Math.pow(v / 255, gam);
    const SAT = 1.15;
    for (let i = 0; i < px.length; i += 4) {
      let r = G[px[i]], gg = G[px[i + 1]], b = G[px[i + 2]]; const y = .299 * r + .587 * gg + .114 * b;
      px[i] = y + (r - y) * SAT; px[i + 1] = y + (gg - y) * SAT; px[i + 2] = y + (b - y) * SAT;
    }
    // nitidez suave (máscara de enfoque 3×3)
    const o = new Uint8ClampedArray(px), F = .45;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = (y * W + x) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const j = i + ch, bl = (o[j - 4] + o[j + 4] + o[j - W * 4] + o[j + W * 4]) / 4;
        px[j] = o[j] + (o[j] - bl) * F;
      }
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL('image/jpeg', .74);
  }
  window.Fotos = { src, img, poner, traer, guardar, preparar, mejorar };
})();
