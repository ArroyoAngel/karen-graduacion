/* ====== Base común de las 4 versiones de Karen ======
   Cada página define window.TEMA antes de cargar este archivo:
   TEMA = { confeti:[colores], pastel:{fondo, crema, plato, vela1, vela2}, alAbrir:function(){} } */
(function(){
'use strict';
var CONFIG = {
  whatsapp: '59167760481',                 // número de Karen
  inicio: '2026-12-11T20:00:00-04:00',     // viernes 11 de diciembre, 8:00 p. m. (Bolivia)
  billetes: [10, 20, 50, 100, 200],
  lat: -16.894439, lng: -62.614795         // su casa (de https://maps.app.goo.gl/P7MX4BGqHuGjAQgp6)
};
var T = window.TEMA || {};
var $ = function(id){ return document.getElementById(id); };
var qs = new URLSearchParams(location.search);
var nombre = (qs.get('n') || '').trim();
var primer = nombre.split(/\s+/)[0];

/* ---------- siempre empezar arriba (el navegador recuerda dónde se quedó al recargar) ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

/* ---------- invitado ---------- */
if ($('paraNombre')) { $('paraNombre').textContent = nombre;
  if (!nombre) { $('paraNombre').hidden = true; if ($('paraEtq')) $('paraEtq').hidden = true;
    var caja = $('paraNombre').closest('.para'); if (caja) caja.style.display = 'none'; } }
if (nombre && $('personal')) { $('personal').textContent = primer + ', quiero que estés ahí.'; $('personal').hidden = false; }
if (nombre && $('rsvpTitulo')) $('rsvpTitulo').textContent = primer + ', ¿me acompañas?';

/* ---------- sonidos (Web Audio, sin archivos) ---------- */
var Son = (function(){
  var ctx = null;
  function c(){ try{ if(!ctx){ var AC = window.AudioContext||window.webkitAudioContext; if(!AC) return null; ctx = new AC(); } if(ctx.resume) ctx.resume(); return ctx; }catch(e){ return null; } }
  function tono(f, t, d, v, tipo){ var x=c(); if(!x) return; var o=x.createOscillator(), g=x.createGain(); o.type=tipo||'sine'; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+.012); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(x.destination); o.start(t); o.stop(t+d+.05); }
  var F={D4:293.66,E4:329.63,'F#4':369.99,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33};
  var M=[['D4',.75],['D4',.25],['E4',1],['D4',1],['G4',1],['F#4',2],['D4',.75],['D4',.25],['E4',1],['D4',1],['A4',1],['G4',2],['D4',.75],['D4',.25],['D5',1],['B4',1],['G4',1],['F#4',1],['E4',1],['C5',.75],['C5',.25],['B4',1],['G4',1],['A4',1],['G4',2]];
  return {
    abrir: c,
    soplo: function(){ var x=c(); if(!x) return; var n=x.sampleRate*.35, b=x.createBuffer(1,n,x.sampleRate), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n)*.35;
      var s=x.createBufferSource(), f=x.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900; s.buffer=b; s.connect(f); f.connect(x.destination); s.start(); },
    cumple: function(){ var x=c(); if(!x) return; var t=x.currentTime+.15, beat=.42; M.forEach(function(n){ var f=F[n[0]]*2; tono(f,t,Math.max(n[1]*beat,.9),.16); tono(f*2,t,.5,.04); t+=n[1]*beat; }); },
    pin: function(){ var x=c(); if(!x) return; var t=x.currentTime; tono(1568,t,.18,.12,'triangle'); tono(2093,t+.07,.3,.09,'triangle'); },
    papel: function(){ var x=c(); if(!x) return; var n=x.sampleRate*.12, b=x.createBuffer(1,n,x.sampleRate), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2)*.25;
      var s=x.createBufferSource(), f=x.createBiquadFilter(); f.type='highpass'; f.frequency.value=2500; s.buffer=b; s.connect(f); f.connect(x.destination); s.start(); }
  };
})();

/* ---------- confeti ---------- */
var Confeti = (function(){
  var cv=document.createElement('canvas'); cv.className='confeti'; document.body.appendChild(cv);
  var cx=cv.getContext('2d'), piezas=[], raf=0, W=0, H=0;
  var col = T.confeti || ['#d7263d','#f4e7b5','#ffffff','#e2c47c','#f28fad'];
  function tam(){ var dpr=Math.min(2,window.devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; cx.setTransform(dpr,0,0,dpr,0,0); }
  function cuadro(){ cx.clearRect(0,0,W,H); piezas=piezas.filter(function(p){ return p.y<H+40 && p.vida>0; });
    piezas.forEach(function(p){ p.vy+=p.g; p.vx*=.99; p.x+=p.vx+Math.sin(p.t+=.08)*p.osc; p.y+=p.vy; p.r+=p.vr; p.vida--;
      cx.save(); cx.translate(p.x,p.y); cx.rotate(p.r); cx.fillStyle=p.c; cx.scale(1,Math.cos(p.t*1.6));
      if(p.redondo){ cx.beginPath(); cx.arc(0,0,p.s/3,0,7); cx.fill(); } else cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); cx.restore(); });
    if(piezas.length) raf=requestAnimationFrame(cuadro); else { raf=0; cx.clearRect(0,0,W,H); } }
  function pieza(x,y,vx,vy,i){ return {x:x,y:y,vx:vx,vy:vy,g:.22,osc:Math.random()*1.2,t:Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.3,s:6+Math.random()*8,c:col[i%col.length],redondo:Math.random()<.25,vida:320}; }
  function lanzar(){ tam(); var n=innerWidth<500?150:230; for(var i=0;i<n;i++){ var l=i%2?1:-1; piezas.push(pieza(W/2+l*W*.05,H*.55,l*(2+Math.random()*7)*(Math.random()<.3?-.4:1),-(8+Math.random()*9),i)); } if(!raf) raf=requestAnimationFrame(cuadro); }
  function rafaga(x,y){ tam(); for(var i=0;i<26;i++){ var a=Math.random()*Math.PI*2, v=2+Math.random()*5; piezas.push(pieza(x,y,Math.cos(a)*v,Math.sin(a)*v-4,i)); } if(!raf) raf=requestAnimationFrame(cuadro); }
  addEventListener('resize',function(){ if(raf) tam(); });
  return {lanzar:lanzar, rafaga:rafaga};
})();

/* ---------- recorrido automático por tramos ----------
   Va rápido hasta la siguiente parte de la invitación, ahí baja casi a paso lento
   unos segundos (para leer) y vuelve a acelerar. La velocidad cambia siempre suave:
   la posición sigue una curva cuya velocidad empieza y termina en la velocidad lenta.
   Si el invitado toca o desliza, se pausa; retoma sola cuando deja de tocar. */
var RECORRIDO = {
  lento: 14,        // px/s mientras "se detiene" a mostrar una parte
  pausa: 3.6,       // s en cada parte (la tipa, un poco más)
  rapido: 420,      // px/s promedio al pasar a la siguiente parte
  retoma: 5         // s sin tocar para retomar
};
function recorrido(){
  var R = RECORRIDO, raf = 0, fase = 'pausa', t0 = 0, y0 = 0, dist = 0, dur = 0, ult = 0, y = scrollY, tocado = 0, fin = false;
  function finDoc(){ return document.documentElement.scrollHeight - innerHeight; }
  function topAbs(e){ var r = e.getBoundingClientRect(); return r.top + scrollY; }
  // siguiente parada: el primer bloque que esté al menos 45 % de pantalla más abajo
  function siguiente(){
    var lim = y + innerHeight * .45, mejor = null;
    document.querySelectorAll('section, .rv, #tipaJuego, .mapa, .boleto, .nota-p, footer').forEach(function(e){
      if (!e.offsetParent && e.tagName !== 'FOOTER') return;
      var t = topAbs(e) - innerHeight * .14;
      if (t > lim && (mejor === null || t < mejor.t)) mejor = {t: t, e: e};
    });
    return mejor;
  }
  var pausaAct = R.pausa;
  function empezarTramo(ahora){
    var s = siguiente(), meta = s ? Math.min(s.t, finDoc()) : finDoc();
    if (meta - y < 4) { fin = true; return; }
    y0 = y; dist = meta - y; dur = Math.max(1.4, Math.min(3, dist / R.rapido));
    pausaAct = (s && s.e.querySelector && (s.e.id === 'tipaJuego' || s.e.querySelector('#tipaJuego'))) ? R.pausa + 2 : R.pausa;
    fase = 'tramo'; t0 = ahora;
  }
  // curva "smootherstep": su pendiente es 0 al inicio y al final, así la velocidad
  // sale y llega exactamente a la velocidad lenta, sin saltos.
  function curva(u){ return u * u * u * (u * (u * 6 - 15) + 10); }
  function paso(ahora){
    raf = requestAnimationFrame(paso);
    if (!ult) { ult = ahora; t0 = ahora; return; }
    var dt = Math.min(.05, (ahora - ult) / 1000); ult = ahora;
    if (tocado) return;
    if (Math.abs(scrollY - y) > 30) { y = scrollY; if (fase === 'tramo') { fase = 'pausa'; t0 = ahora; } }  // el invitado movió la página
    if (fase === 'pausa') {
      y = Math.min(finDoc(), y + R.lento * dt);
      if ((ahora - t0) / 1000 >= pausaAct) empezarTramo(ahora);
    } else {
      var u = Math.min(1, (ahora - t0) / 1000 / dur);
      var lentoT = R.lento * dur * u;                       // lo que avanzaría a paso lento
      y = y0 + lentoT + (dist - R.lento * dur) * curva(u);
      if (u >= 1) { fase = 'pausa'; t0 = ahora; }
    }
    scrollTo(0, y);
    if (fin || y >= finDoc() - 1) { cancelAnimationFrame(raf); quitar(); }
  }
  var timer = 0, evs = ['touchstart','wheel','mousedown','keydown'];
  function toque(){ tocado = 1; clearTimeout(timer);
    timer = setTimeout(function(){ tocado = 0; y = scrollY; fase = 'pausa'; t0 = performance.now(); pausaAct = 1.2; }, R.retoma * 1000); }
  function quitar(){ evs.forEach(function(e){ removeEventListener(e, toque, true); }); }
  evs.forEach(function(e){ addEventListener(e, toque, {capture:true, passive:true}); });
  pausaAct = 1;   // en la portada: un instante y arranca
  raf = requestAnimationFrame(paso);
}

/* ---------- aviso "Desliza para ver más" ----------
   Aparece unos segundos después de soplar la vela y se va en cuanto el invitado baja. */
function avisoDeslizar(){
  if (scrollY > 60) return;
  var a = document.createElement('div'); a.className = 'desliza'; a.setAttribute('aria-hidden','true');
  a.innerHTML = 'Desliza para ver más<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  document.body.appendChild(a);
  requestAnimationFrame(function(){ a.classList.add('ver'); });
  function fuera(){ if (scrollY < 60) return; removeEventListener('scroll', fuera); a.classList.remove('ver'); setTimeout(function(){ a.remove(); }, 600); }
  addEventListener('scroll', fuera, {passive:true});
  // se esconde solo a los 6 s para no tapar la portada; vuelve una vez si aún no bajó
  setTimeout(function(){ a.classList.remove('ver'); }, 6000);
  setTimeout(function(){ if (scrollY < 60 && a.isConnected) { a.classList.add('ver'); setTimeout(function(){ a.classList.remove('ver'); }, 5000); } }, 14000);
}

/* ---------- intro: una velita ---------- */
function abrirPagina(){
  document.body.classList.remove('cerrado');
  var v=$('heroVid'); if(v){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
  if (typeof T.alAbrir==='function') T.alAbrir();
}
(function(){
  var intro=$('intro');
  if(!intro){ abrirPagina(); return; }
  var P=T.pastel||{}, fondo=P.fondo||'#f6d6dc', crema=P.crema||'#fff6ee', plato=P.plato||'#e9e4dc', v1=P.vela1||'#d7263d', v2=P.vela2||'#ffffff';
  intro.innerHTML =
   '<p class="in-sup">'+(intro.getAttribute('data-sup')||'Karen · 11 de diciembre')+'</p>'+
   '<svg class="in-pastel" viewBox="0 0 300 300" role="button" aria-label="Apagar la velita" tabindex="0">'+
    '<defs><radialGradient id="inLuz" cx="150" cy="50" r="230" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb347" stop-opacity=".32"/><stop offset=".45" stop-color="#ff9a3c" stop-opacity=".1"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="inSombra" cx="150" cy="40" r="250" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#060405" stop-opacity="0"/><stop offset=".55" stop-color="#060405" stop-opacity=".35"/><stop offset="1" stop-color="#060405" stop-opacity=".8"/></radialGradient>'+
    '<radialGradient id="inHalo"><stop offset="0" stop-color="#ffd76a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="inLlama" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff8a1c"/><stop offset=".55" stop-color="#ffc93c"/><stop offset="1" stop-color="#fff6c8"/></linearGradient>'+
    '<pattern id="inRayas" width="16" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="16" height="14" fill="'+v2+'"/><rect width="16" height="6" fill="'+v1+'"/></pattern></defs>'+
    '<circle class="luzVela" cx="150" cy="50" r="230" fill="url(#inLuz)"/>'+
    '<ellipse cx="150" cy="268" rx="132" ry="18" fill="'+plato+'"/>'+
    '<rect x="62" y="150" width="176" height="112" rx="14" fill="'+fondo+'"/>'+
    '<path d="M62 168c0-12 8-20 20-20h136c12 0 20 8 20 20v8c-8 0-10 14-19 14s-10-18-19-18-9 24-19 24-10-16-19-16-9 22-19 22-10-18-19-18-9 14-19 14-10-20-19-20-9 12-19 12-6-6-6-6z" fill="'+crema+'"/>'+
    '<g fill="'+v1+'" opacity=".85"><circle cx="92" cy="222" r="5"/><circle cx="130" cy="238" r="5"/><circle cx="170" cy="226" r="5"/><circle cx="208" cy="240" r="5"/></g>'+
    '<rect class="sombraVela" x="-900" y="-900" width="2100" height="2100" fill="url(#inSombra)"/>'+
    '<circle class="halo" cx="150" cy="44" r="44" fill="url(#inHalo)"/>'+
    '<rect x="141" y="70" width="18" height="80" rx="4" fill="url(#inRayas)"/><path d="M150 70v-9" stroke="#2b1a10" stroke-width="2"/>'+
    '<path class="llama" d="M150 18c-10 14-13 23-13 31a13 13 0 0 0 26 0c0-8-3-17-13-31Z" fill="url(#inLlama)"/>'+
    '<rect class="apagon" x="-900" y="-900" width="2100" height="2100" fill="#060405"/>'+
    '<path class="humo" d="M150 60c-6-9 7-16 0-25s6-14 0-23" fill="none" stroke="#cfc6ba" stroke-width="3" stroke-linecap="round"/>'+
   '</svg>'+
   '<p class="in-pista">Toca la velita<small>para abrir tu invitación</small></p>'+
   '<div class="in-feliz"><b>¡Feliz cumpleaños!</b><span>y feliz graduación</span></div>';
  document.body.classList.add('cerrado');
  var claro=intro.getAttribute('data-modo')==='claro'; if(claro) intro.classList.add('claro');
  var hecho=false, pastel=intro.querySelector('.in-pastel');
  function apagar(){
    if(hecho) return; hecho=true; Son.abrir(); Son.soplo(); if(navigator.vibrate) navigator.vibrate(15);
    intro.classList.add('listo');
    if(claro){
      setTimeout(function(){ intro.classList.add('luz'); Confeti.lanzar(); Son.cumple(); },900);
      setTimeout(function(){ intro.classList.add('fuera'); abrirPagina(); },3500);
    } else {
      // a oscuras un instante y luego se encienden las luces: aparece ella
      setTimeout(function(){ intro.classList.add('luz'); abrirPagina(); },800);
      setTimeout(function(){ Confeti.lanzar(); Son.cumple(); },1500);
      setTimeout(function(){ intro.classList.add('fuera'); },4300);
    }
    setTimeout(function(){ intro.style.display='none'; },5400);
    setTimeout(recorrido,6500);
  }
  pastel.addEventListener('click',apagar);
  pastel.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); apagar(); } });
  if(location.hash==='#abierta'){ hecho=true; intro.style.display='none'; abrirPagina(); }
})();

/* ---------- cuenta regresiva ---------- */
(function(){
  if(!$('cD')) return;
  var meta=new Date(CONFIG.inicio).getTime();
  function dos(n){ return n<10?'0'+n:''+n; }
  function tic(){ var d=meta-Date.now();
    if(d<=0){ if($('cuenta')) $('cuenta').hidden=true; if($('hoy')) $('hoy').hidden=false; return; }
    $('cD').textContent=Math.floor(d/864e5); $('cH').textContent=dos(Math.floor(d/36e5)%24); $('cM').textContent=dos(Math.floor(d/6e4)%60); if($('cS')) $('cS').textContent=dos(Math.floor(d/1e3)%60); }
  tic(); setInterval(tic,1000);
})();

/* ---------- ubicación ---------- */
(function(){
  var ll=CONFIG.lat+','+CONFIG.lng;
  if($('btnMaps')) $('btnMaps').href='https://www.google.com/maps/dir/?api=1&destination='+ll;
  var m=$('mapa'); if(!m) return;
  function poner(){ if(m.firstChild) return; var f=document.createElement('iframe'); f.title='Mapa de la ubicación de la fiesta'; f.loading='lazy';
    f.referrerPolicy='no-referrer-when-downgrade'; f.src='https://maps.google.com/maps?q='+ll+'&z=16&output=embed'; m.appendChild(f); }
  // el mapa se carga recién cuando el invitado se acerca, para que la página abra rápido
  if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ poner(); io.disconnect(); } },{rootMargin:'400px'}); io.observe(m); } else poner();
})();

/* ---------- WhatsApp ---------- */
(function(){
  var quien = nombre ? 'Soy '+primer+'. ' : '';
  var wa = function(t){ return 'https://wa.me/'+CONFIG.whatsapp+'?text='+encodeURIComponent(t); };
  if($('waSi')) $('waSi').href = wa('¡Hola Karen! '+quien+'Confirmo que ahí estaré en tu cumpleaños y graduación el viernes 11 de diciembre. ¡Felicidades!');
  if($('waNo')) $('waNo').href = wa('¡Hola Karen! '+quien+'Lamentablemente no podré ir a tu celebración. ¡Feliz cumpleaños y muchas felicidades por tu graduación!');
})();

/* ---------- aparecer al bajar ---------- */
(function(){
  var els=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('visto'); }); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visto'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(e){ io.observe(e); });
})();

/* ---------- TIPA: juego, nada real ----------
   Billetes de juguete que se prenden en la cinta. No se cuenta, no se guarda, no se paga. */
(function(){
  var raiz=$('tipaJuego'); if(!raiz) return;
  var COL={10:['#2f6fb0','#d8e8f7'],20:['#d9822b','#fbe6cc'],50:['#7a4ba3','#ebdff5'],100:['#c22f3f','#f8dada'],200:['#7a5230','#f0e3d0']};
  var cinta1=getComputedStyle(raiz).getPropertyValue('--tj-cinta').trim()||'#d7263d';
  var cinta2=getComputedStyle(raiz).getPropertyValue('--tj-cinta2').trim()||'#f4e7b5';
  function billete(v){ var c=COL[v][0], cl=COL[v][1];
    return '<svg class="billete" viewBox="0 0 240 112" aria-hidden="true"><rect width="240" height="112" rx="7" fill="'+cl+'"/><rect x="5" y="5" width="230" height="102" rx="4" fill="none" stroke="'+c+'" stroke-width="2"/>'+
      '<circle cx="184" cy="56" r="34" fill="'+c+'" opacity=".15"/><text x="184" y="68" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="34" fill="'+c+'">'+v+'</text>'+
      '<text x="16" y="30" font-family="Arial,sans-serif" font-weight="800" font-size="11" letter-spacing="2" fill="'+c+'">TIPA PARA KAREN</text><text x="16" y="72" font-family="Arial,sans-serif" font-weight="800" font-size="34" fill="'+c+'">Bs '+v+'</text>'+
      '<text x="16" y="96" font-family="Arial,sans-serif" font-weight="700" font-size="9" letter-spacing="1.5" fill="'+c+'" opacity=".8">BILLETE DE JUGUETE</text></svg>'; }
  var PIN='<svg class="alfiler" viewBox="0 0 64 20" aria-hidden="true"><path d="M4 10h44" stroke="#c9a54e" stroke-width="2.6" stroke-linecap="round"/><path d="M48 10c6 0 10-3 10-5s-3-3-6-1l-6 6" fill="none" stroke="#9c7a2c" stroke-width="2.6" stroke-linecap="round"/><circle cx="57" cy="6" r="5" fill="#f0d27a" stroke="#9c7a2c" stroke-width="1.2"/></svg>';
  var CINTA='M58 70 C 44 260, 140 338, 200 340 C 260 338, 356 260, 342 70';  // en un lienzo de 400 x 408
  raiz.classList.add('tj');
  raiz.innerHTML =
    '<div class="tj-escena">'+(raiz.getAttribute('data-foto')?'<img class="tj-foto" alt="Karen" src="'+raiz.getAttribute('data-foto')+'">':'')+
      '<svg class="tj-cinta" viewBox="0 0 400 408" preserveAspectRatio="none" aria-hidden="true">'+
        '<path d="'+CINTA+'" fill="none" stroke="'+cinta1+'" stroke-width="30" stroke-linecap="round"/>'+
        '<path d="'+CINTA+'" fill="none" stroke="'+cinta2+'" stroke-width="6" stroke-dasharray="1 0" opacity=".9"/>'+
        '<path id="tjRuta" d="'+CINTA+'" fill="none" stroke="none"/></svg>'+
      '<div class="tj-prendidos"></div></div>'+
    '<div class="tj-bandeja" role="group" aria-label="Billetes de juguete"></div>'+
    '<div class="tj-pie"><p class="tj-msg" aria-live="polite"></p><button type="button" class="tj-quitar" hidden>Quitar billetes</button></div>'+
    (raiz.getAttribute('data-qr')
      ? '<p class="tj-nota">Los billetes del juego son de juguete. Si quieres darle una tipa de verdad, aquí está su QR.</p>'+
        '<div class="tj-qr"><p class="tj-qr-t">Tipa por QR</p><p class="tj-qr-s">¿No trajiste efectivo? Escanéalo desde tu app del banco, o descárgalo o tómale captura y paga desde ahí.</p>'+
        '<img src="'+raiz.getAttribute('data-qr')+'" alt="Código QR para enviarle la tipa a Karen" width="556" height="556">'+
        '<a class="tj-qr-b" href="'+raiz.getAttribute('data-qr')+'" download="QR-tipa-Karen.jpg">Descargar QR</a>'+
        '<p class="tj-qr-n">Es solo entre tú y Karen: aquí no se registra nada.</p></div>'
      : '<p class="tj-nota">Es un juego: los billetes son de juguete y no se cobra nada.</p>');
  var escena=raiz.querySelector('.tj-escena'), capa=raiz.querySelector('.tj-prendidos'), bandeja=raiz.querySelector('.tj-bandeja'),
      msg=raiz.querySelector('.tj-msg'), quitar=raiz.querySelector('.tj-quitar'), ruta=raiz.querySelector('#tjRuta');
  // puestos a lo largo de la cinta (en % del lienzo)
  var L=ruta.getTotalLength(), N=9, puestos=[];
  for(var i=0;i<N;i++){ var pt=ruta.getPointAtLength(L*(.1+.8*i/(N-1))); puestos.push({x:pt.x/4, y:pt.y/4.08}); }
  var orden=[4,2,6,3,5,1,7,0,8], cuantos=[0,0,0,0,0,0,0,0,0], total=0, msgT=0;
  var FRASES=['¡Eso! Que siga la tipa','Karen ya es millonaria (de juguete)','¡Bien prendido!','¡Otro más para la graduada!','¡Qué generosidad!','La cinta ya pesa','¡Viva Karen!'];
  function decir(t){ msg.textContent=t; msg.classList.add('ver'); clearTimeout(msgT); msgT=setTimeout(function(){ msg.classList.remove('ver'); },2200); }
  function prender(v, desde, cerca){
    var k;
    if(cerca){ var r=escena.getBoundingClientRect(), mx=(cerca.x-r.left)/r.width*100, my=(cerca.y-r.top)/r.height*100, best=1e9;
      puestos.forEach(function(p,j){ var d=Math.hypot(p.x-mx,p.y-my)+cuantos[j]*6; if(d<best){ best=d; k=j; } }); }
    else { k=orden[total%N]; }
    var capaN=cuantos[k]++; total++;
    var p=puestos[k], rot=(Math.random()-.5)*16, dy=capaN*4.5;
    var el=document.createElement('div'); el.className='tj-b';
    el.style.left=(p.x-14)+'%'; el.style.top=(p.y-2+dy)+'%'; el.style.zIndex=10+total;
    el.innerHTML=PIN+billete(v);
    capa.appendChild(el);
    var fin=el.getBoundingClientRect();
    if(desde){ var dx=desde.left+desde.width/2-(fin.left+fin.width/2), dy2=desde.top+desde.height/2-(fin.top+fin.height/2);
      el.style.transform='translate('+dx+'px,'+dy2+'px) rotate(-12deg) scale(1.05)'; el.getBoundingClientRect(); }
    el.classList.add('cae'); el.style.transform='rotate('+rot+'deg)';
    setTimeout(function(){ el.classList.remove('cae'); el.style.transform=''; el.style.rotate=rot+'deg'; el.classList.add('prendido'); el.style.animationDelay=(-Math.random()*3)+'s';
      var b=el.getBoundingClientRect(); Confeti.rafaga(b.left+b.width/2,b.top+6); Son.pin(); if(navigator.vibrate) navigator.vibrate(12); },desde?680:10);
    // límite para que el teléfono no se ponga lento
    var todos=capa.children; if(todos.length>45) capa.removeChild(todos[0]);
    quitar.hidden=false;
    decir(FRASES[(total-1)%FRASES.length]);
  }
  CONFIG.billetes.forEach(function(v){
    var b=document.createElement('button'); b.type='button'; b.innerHTML=billete(v); b.setAttribute('aria-label','Prender un billete de juguete de '+v+' bolivianos');
    var ini=null, fantasma=null;
    b.addEventListener('pointerdown',function(e){ ini={x:e.clientX,y:e.clientY,id:e.pointerId}; try{ b.setPointerCapture(e.pointerId); }catch(_){} Son.abrir(); });
    b.addEventListener('pointermove',function(e){ if(!ini||e.pointerId!==ini.id) return;
      if(!fantasma && Math.hypot(e.clientX-ini.x,e.clientY-ini.y)>10){ fantasma=document.createElement('div'); fantasma.className='tj-arrastre'; fantasma.innerHTML=billete(v); document.body.appendChild(fantasma); Son.papel(); }
      if(fantasma){ fantasma.style.left=(e.clientX-52)+'px'; fantasma.style.top=(e.clientY-24)+'px'; } });
    function soltar(e, cancelado){ if(!ini) return; var f=fantasma; ini=null; fantasma=null;
      if(!f){ if(!cancelado){ Son.papel(); prender(v,b.getBoundingClientRect()); } return; }
      var r=escena.getBoundingClientRect(), dentro=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom;
      var desde=f.getBoundingClientRect(); f.parentNode.removeChild(f);
      if(dentro&&!cancelado) prender(v,desde,{x:e.clientX,y:e.clientY}); }
    b.addEventListener('pointerup',function(e){ soltar(e,false); });
    b.addEventListener('pointercancel',function(e){ soltar(e,true); });
    b.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); prender(v,b.getBoundingClientRect()); } });
    bandeja.appendChild(b);
  });
  quitar.addEventListener('click',function(){ capa.innerHTML=''; cuantos=[0,0,0,0,0,0,0,0,0]; total=0; quitar.hidden=true; decir('Cinta lista para otra ronda'); });
})();

window.Karen = {Confeti:Confeti, Son:Son};
})();
