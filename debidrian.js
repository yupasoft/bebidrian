/* Debidrian: la mascota pingüino de BEBIDRIAN.
   Vive en una esquina, respira y parpadea. Gestos: saluda, toma, fresco (refrescante), guino (coqueteo), celebra.
   Uso: Debidrian.iniciar({ frases: [[gesto, texto], ...] })  ·  Debidrian.gesto('toma', '¡Glu glu!')  ·  Debidrian.abajo(px)
   Tocarlo hace un gesto al azar con su frase. Se puede ocultar; queda una pestañita para volver a llamarlo. */
(function () {
  'use strict';
  const CSS = `
.dbd{position:fixed;right:10px;bottom:var(--dbd-abajo,16px);z-index:40;width:var(--dbd-t,74px);transition:bottom .25s ease;user-select:none;-webkit-tap-highlight-color:transparent}
.dbd button.dbd-yo{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer}
.dbd svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 4px 8px rgba(6,40,70,.3))}
.dbd *{transform-box:fill-box}
.dbd .cuerpoG{transform-origin:50% 100%;animation:dbdRespira 2.6s ease-in-out infinite}
.dbd .abiertos{transform-origin:50% 50%;animation:dbdParpadea 4.2s infinite}
.dbd .felices,.dbd .guinho,.dbd .copos,.dbd .corazon,.dbd .gotas{opacity:0}
.dbd .alaI{transform-origin:90% 15%}
.dbd .vaso{transform-origin:50% 50%;transition:transform .35s ease}
.dbd .cachetes{transform-origin:50% 50%}
@keyframes dbdRespira{50%{transform:translateY(-2px) scaleY(1.015)}}
@keyframes dbdParpadea{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}
/* saludo */
.dbd.saluda .alaI{animation:dbdSaluda .5s ease-in-out 4 alternate}
@keyframes dbdSaluda{from{transform:rotate(25deg)}to{transform:rotate(125deg)}}
/* tomar */
.dbd.toma .vaso{transform:translate(-36px,-16px) rotate(-18deg)}
.dbd.toma .abiertos{opacity:0;animation:none}.dbd.toma .felices{opacity:1}
.dbd.toma .cachetes{animation:dbdSorbe .4s ease-in-out 5 alternate}
@keyframes dbdSorbe{to{transform:scale(1.45)}}
/* refrescante */
.dbd.fresco .cuerpoG{animation:dbdTiembla .09s linear 18 alternate}
.dbd.fresco .abiertos{opacity:0;animation:none}.dbd.fresco .felices{opacity:1}
.dbd.fresco .copos{animation:dbdCopos 1.8s ease-out forwards}
@keyframes dbdTiembla{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes dbdCopos{0%{opacity:0;transform:translateY(6px) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translateY(-14px) scale(1.15)}}
/* coqueteo */
.dbd.guino svg{animation:dbdLadea 1.8s ease-in-out}
.dbd.guino .ojoD{opacity:0}.dbd.guino .guinho{opacity:1}
.dbd.guino .cachetes{transform:scale(1.5);opacity:1}
.dbd.guino .corazon{animation:dbdCorazon 1.8s ease-out forwards}
@keyframes dbdLadea{20%,80%{transform:rotate(8deg)}}
@keyframes dbdCorazon{0%{opacity:0;transform:translate(0,4px) scale(.4)}30%{opacity:1;transform:translate(2px,-4px) scale(1.1)}100%{opacity:0;transform:translate(8px,-22px) scale(1)}}
/* celebrar */
.dbd.celebra svg{animation:dbdSalta .45s ease-in-out 3}
.dbd.celebra .alaI{animation:dbdSaluda .3s ease-in-out 6 alternate}
.dbd.celebra .abiertos{opacity:0;animation:none}.dbd.celebra .felices{opacity:1}
.dbd.celebra .gotas{animation:dbdCopos 1.4s ease-out forwards}
@keyframes dbdSalta{50%{transform:translateY(-14px)}}
/* nube */
.dbd-nube{position:absolute;right:calc(100% + 4px);bottom:58%;width:max-content;max-width:min(230px,62vw);background:#fff;color:#0B2233;border:2px solid #12B5D6;border-radius:16px 16px 4px 16px;padding:8px 12px;font:600 14.5px/1.3 Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(6,40,70,.22);opacity:0;transform:translateY(6px) scale(.95);transform-origin:100% 100%;transition:.2s;pointer-events:none}
.dbd-nube.ver{opacity:1;transform:none;pointer-events:auto}
.dbd-nube b{color:#063B5C}
.dbd-nube .ocultar{display:block;margin-top:6px;border:0;background:none;padding:0;color:#4A6275;font:600 12.5px Inter,sans-serif;text-decoration:underline;cursor:pointer}
.dbd-tab{position:fixed;right:0;bottom:var(--dbd-abajo,16px);z-index:40;border:0;border-radius:14px 0 0 14px;background:#063B5C;color:#fff;font-size:22px;padding:6px 8px 6px 10px;box-shadow:0 4px 12px rgba(0,0,0,.25);cursor:pointer}
@media (min-width:1000px){.dbd{--dbd-t:112px;right:22px}.dbd-nube{font-size:15.5px}}
@media (prefers-reduced-motion:reduce){.dbd *,.dbd svg{animation:none!important;transition:none!important}}
`;
  const SVG = `<svg viewBox="0 0 120 140" role="img" aria-label="Debidrian, el pingüino de BEBIDRIAN">
<defs><linearGradient id="dbdC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B4776"/><stop offset="1" stop-color="#0A2440"/></linearGradient></defs>
<ellipse cx="60" cy="135" rx="30" ry="4.5" fill="#06314F" opacity=".22"/>
<g class="cuerpoG">
  <path d="M60 22c26 0 40 24 40 56 0 30-18 52-40 52S20 108 20 78c0-32 14-56 40-56z" fill="url(#dbdC)" stroke="#06182B" stroke-width="2.6"/>
  <path d="M60 50c17 0 26 16 26 38 0 22-12 38-26 38S34 110 34 88c0-22 9-38 26-38z" fill="#fff"/>
  <path d="M38 52c0-12 10-18 22-18s22 6 22 18c0 5-4 8-8 8-5 0-8-4-14-4s-9 4-14 4c-4 0-8-3-8-8z" fill="#fff"/>
  <path d="M42 34c4-4 9-6 14-7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>
  <g class="abiertos"><g><ellipse cx="49" cy="47" rx="6" ry="7" fill="#0A2440"/><circle cx="51.5" cy="44" r="2.4" fill="#fff"/></g>
    <g class="ojoD"><ellipse cx="71" cy="47" rx="6" ry="7" fill="#0A2440"/><circle cx="73.5" cy="44" r="2.4" fill="#fff"/></g></g>
  <g class="felices" stroke="#0A2440" stroke-width="2.8" stroke-linecap="round" fill="none"><path d="M43 48q6-7 12 0"/><path d="M65 48q6-7 12 0"/></g>
  <path class="guinho" d="M65 48q6-6 12 0" stroke="#0A2440" stroke-width="2.8" stroke-linecap="round" fill="none"/>
  <g class="cachetes" opacity=".75"><ellipse cx="41" cy="57" rx="5" ry="3" fill="#FF8FB0"/><ellipse cx="79" cy="57" rx="5" ry="3" fill="#FF8FB0"/></g>
  <path d="M54 56c3-3 9-3 12 0-3 6-9 6-12 0z" fill="#FF9A1A" stroke="#B85A00" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M32 66c18 8 38 8 56 0l1 8c-19 8-39 8-58 0z" fill="#9BE33B" stroke="#3F7A0C" stroke-width="2" stroke-linejoin="round"/>
  <path d="M75 72l6 17-8 2-4-17z" fill="#86D12A" stroke="#3F7A0C" stroke-width="2" stroke-linejoin="round"/>
  <path class="alaI" d="M26 72c-11 3-16 15-12 24 7-2 13-9 15-15z" fill="url(#dbdC)" stroke="#06182B" stroke-width="2.2"/>
  <path d="M94 72c11 3 16 15 12 24-7-2-13-9-15-15z" fill="url(#dbdC)" stroke="#06182B" stroke-width="2.2"/>
  <path d="M44 126c-8 0-12 5-8 8h18c1-4-4-8-10-8zM76 126c8 0 12 5 8 8H66c-1-4 4-8 10-8z" fill="#FF9A1A" stroke="#B85A00" stroke-width="1.6"/>
  <g class="vaso">
    <path d="M100 84l8-18" stroke="#2ED3B7" stroke-width="3" stroke-linecap="round"/>
    <path d="M90 84h20l-2 22a3 3 0 0 1-3 3h-10a3 3 0 0 1-3-3z" fill="#C9F4FF" fill-opacity=".9" stroke="#0B6E9E" stroke-width="2"/>
    <path d="M91 92h18l-1.3 14a2.5 2.5 0 0 1-2.5 2h-10.4a2.5 2.5 0 0 1-2.5-2z" fill="#FF8A3D"/>
    <rect x="93" y="88" width="6" height="6" rx="1.5" fill="#fff" opacity=".9"/><rect x="100" y="90" width="5" height="5" rx="1.5" fill="#fff" opacity=".8"/>
    <path d="M104 106c-4 0-6-3-5-6" stroke="#0B6E9E" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  </g>
</g>
<g class="copos" fill="#7FE3FF" stroke="#fff" stroke-width="1"><path d="M14 30l3 6 6 1-6 2-3 6-2-6-6-2 6-1z"/><path d="M100 22l2 4 4 1-4 1-2 4-1-4-4-1 4-1z"/><path d="M108 50l2 4 4 1-4 1-2 4-1-4-4-1 4-1z"/><circle cx="20" cy="58" r="2.5"/><circle cx="96" cy="40" r="2"/></g>
<path class="corazon" d="M92 20c-3-5-11-3-10 3 1 5 10 10 10 10s9-5 10-10c1-6-7-8-10-3z" fill="#FF3D7F" stroke="#fff" stroke-width="1.5"/>
<g class="gotas"><circle cx="16" cy="40" r="3" fill="#FF9A1A"/><circle cx="104" cy="30" r="3" fill="#9BE33B"/><circle cx="28" cy="18" r="2.5" fill="#12B5D6"/><circle cx="92" cy="12" r="2.5" fill="#FF3D7F"/><circle cx="60" cy="8" r="2.5" fill="#FFB21E"/></g>
</svg>`;
  let raiz, nube, tab, tGesto = 0, tNube = 0, frases = [], ultimo = -1;
  const oculto = () => localStorage.getItem('dbd_oculto') === '1';
  function iniciar(op = {}) {
    if (raiz) return;
    frases = op.frases || [];
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    raiz = document.createElement('div'); raiz.className = 'dbd';
    raiz.innerHTML = `<div class="dbd-nube" role="status"></div><button type="button" class="dbd-yo" aria-label="Debidrian, toca para que haga un gesto">${SVG}</button>`;
    nube = raiz.querySelector('.dbd-nube');
    tab = document.createElement('button'); tab.type = 'button'; tab.className = 'dbd-tab'; tab.textContent = '🐧'; tab.title = 'Llamar a Debidrian'; tab.setAttribute('aria-label', 'Llamar a Debidrian');
    document.body.appendChild(raiz); document.body.appendChild(tab);
    raiz.querySelector('.dbd-yo').addEventListener('click', alAzar);
    nube.addEventListener('click', e => { if (e.target.closest('.ocultar')) ocultar(true); });
    tab.addEventListener('click', () => { ocultar(false); gesto('saluda', '¡Aquí estoy! 🐧'); });
    ocultar(oculto());
  }
  function ocultar(si) {
    localStorage.setItem('dbd_oculto', si ? '1' : '0');
    raiz.style.display = si ? 'none' : ''; tab.style.display = si ? '' : 'none';
    if (si) nube.classList.remove('ver');
  }
  function gesto(nombre, texto, conOcultar) {
    if (!raiz || oculto()) return;
    clearTimeout(tGesto); raiz.classList.remove('saluda', 'toma', 'fresco', 'guino', 'celebra');
    void raiz.offsetWidth;   // reinicia la animación si se repite el mismo gesto
    raiz.classList.add(nombre);
    tGesto = setTimeout(() => raiz.classList.remove(nombre), 2400);
    if (texto) decir(texto, conOcultar);
  }
  function decir(texto, conOcultar) {
    nube.innerHTML = texto + (conOcultar ? '<button type="button" class="ocultar">Esconder a Debidrian</button>' : '');
    nube.classList.add('ver'); clearTimeout(tNube);
    tNube = setTimeout(() => nube.classList.remove('ver'), conOcultar ? 4200 : 3200);
  }
  function alAzar() {
    if (!frases.length) { gesto('saluda'); return; }
    let i; do { i = Math.floor(Math.random() * frases.length); } while (frases.length > 1 && i === ultimo);
    ultimo = i; gesto(frases[i][0], frases[i][1], true);
  }
  function abajo(px) { document.documentElement.style.setProperty('--dbd-abajo', px + 'px'); }
  window.Debidrian = { iniciar, gesto, decir, abajo, frases: f => { frases = f; } };
})();
