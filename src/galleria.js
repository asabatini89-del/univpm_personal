/* La sala delle porte. Legge i servizi da window.GRUPPI (in index.html) e costruisce una porta per ognuno.
   Unità in metri. Lo scorrimento della pagina muove la camera: cortile → porta → sala rotonda. */
import * as T from 'three';

const R = 22, BAIA = 3.4, TITOLO = 3, ALTO = 5.4, AW = 1.7, SP = 2.15, AH = SP + AW / 2; // sala, campata, arco
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const dolce = t => (t = lim(t), t * t * (3 - 2 * t));
const tra = (x, a, b) => lim((x - a) / (b - a));

function rnd(seme) { return () => (seme = (seme * 16807) % 2147483647) / 2147483647; }

/* ───────── superfici disegnate ───────── */
const PX = 300;
function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function trama(c, r) {
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); return t;
}
const grana = (() => { let c; return () => { if (c) return c; let g; [c, g] = tela(512, 512); const d = g.createImageData(512, 512), q = rnd(99); for (let i = 0; i < d.data.length; i += 4) { const v = q() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 34; } g.putImageData(d, 0, 0); return c; }; })();
function sporca(g, w, h, seme, forza = 1) { // macchie larghe e grana fine: tolgono l'aria da disegno
  const q = rnd(seme); g.save();
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 46; i++) { const r = 60 + q() * 240, x = r + q() * Math.max(1, w - 2 * r), y = q() * h, s = g.createRadialGradient(x, y, 0, x, y, r), c = q() > .5 ? '150,120,88' : '196,160,120'; s.addColorStop(0, `rgba(${c},${.12 * forza})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grana(), 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
function mattoni(g, w, h, seme) {
  const q = rnd(seme), bh = PX * .06, bw = PX * .235;
  g.fillStyle = '#c3aa82'; g.fillRect(0, 0, w, h);
  for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
    const k = q(), rosa = q() > .93, l = 66 + k * 7, s = 34 + q() * 8, u = rosa ? 26 : 35 + q() * 4, o = q() * 2;
    g.fillStyle = `hsl(${u} ${s}% ${l}%)`; g.fillRect(x + 1.5, y + 1.5 + o * .3, bw - 3 - o, bh - 3);
    g.fillStyle = 'rgba(255,240,205,.16)'; g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
    g.fillStyle = 'rgba(70,40,15,.16)'; g.fillRect(x + 1.5, y + bh - 4, bw - 3, 2.5);
  }
  sporca(g, w, h, seme + 1);
}
/* Ghiera dell'arco: conci rossi e chiari alternati, come a Villarey */
function ghiera(g, cx, ySpalla, raggio, spess) {
  const N = 23;
  g.save(); g.shadowColor = '#3a1c0a90'; g.shadowBlur = spess * .35; g.fillStyle = '#a9512f'; g.beginPath(); g.arc(cx, ySpalla, raggio + spess * .8, Math.PI, 0); g.closePath(); g.fill(); g.restore();
  for (let i = 0; i < N; i++) {
    const a = Math.PI + i * Math.PI / N, b = a + Math.PI / N, lung = spess * (i % 2 ? .82 : 1);
    g.beginPath(); g.arc(cx, ySpalla, raggio, a, b); g.arc(cx, ySpalla, raggio + lung, b, a, true); g.closePath();
    g.fillStyle = i % 2 ? '#dcc69b' : ['#a35135', '#97462c', '#ad5d3f'][i % 3]; g.fill(); g.strokeStyle = '#b89c74'; g.lineWidth = 2.5; g.stroke();
  }
}
function finestra(g, x, y, w, h) {
  const r = w / 2; ghiera(g, x + r, y + r, r, w * .24);
  g.beginPath(); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath();
  g.fillStyle = '#6e3a1f'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#27343a'; g.fillRect(x + w * .1, y + w * .1, w * .34, h); g.fillRect(x + w * .56, y + w * .1, w * .34, h);
  g.fillStyle = '#6e3a1f'; g.fillRect(x, y + h * .45, w, 5); g.restore();
}
function fascia(g, w, y, h) { g.fillStyle = '#a9512fd0'; g.fillRect(0, y, w, h); g.fillStyle = '#0002'; g.fillRect(0, y + h, w, 4); }

function muroInterno(larg, tipo, testo) {
  const w = Math.round(larg * PX), h = Math.round(ALTO * PX), [c, g] = tela(w, h);
  mattoni(g, w, h, 7);
  const y0 = m => h - m * PX, cx = w / 2;
  fascia(g, w, y0(4.55), 20); fascia(g, w, y0(4.4), 9);
  g.fillStyle = '#6f5a40'; g.fillRect(0, y0(.24), w, .24 * PX);
  if (tipo !== 'titolo') ghiera(g, cx, y0(SP), AW / 2 * PX, .27 * PX);
  if (tipo === 'finestra') {
    g.beginPath(); g.arc(cx, y0(SP), AW / 2 * PX, Math.PI, 0); g.lineTo(cx + AW / 2 * PX, y0(.24)); g.lineTo(cx - AW / 2 * PX, y0(.24)); g.closePath();
    const v = g.createLinearGradient(0, y0(3), 0, y0(0)); v.addColorStop(0, '#a9d0ec'); v.addColorStop(.55, '#dcebf0'); v.addColorStop(.72, '#8ba25e'); v.addColorStop(1, '#5f7c39');
    g.fillStyle = v; g.fill(); g.strokeStyle = '#4a2a18'; g.lineWidth = 14; g.stroke();
    g.beginPath(); g.moveTo(cx, y0(AH)); g.lineTo(cx, y0(.24)); g.moveTo(cx - AW / 2 * PX, y0(SP)); g.lineTo(cx + AW / 2 * PX, y0(SP)); g.lineWidth = 9; g.stroke();
  }
  /* luce: un faretto sopra ogni arco, penombra ai bordi */
  g.globalCompositeOperation = 'multiply';
  const o = g.createLinearGradient(0, 0, 0, h); o.addColorStop(0, '#a08a78'); o.addColorStop(.3, '#efe4d8'); o.addColorStop(.7, '#e9dccd'); o.addColorStop(1, '#a28c7c');
  g.fillStyle = o; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'soft-light';
  const l = g.createRadialGradient(cx, y0(4.3), 10, cx, y0(3.1), 1.9 * PX); l.addColorStop(0, '#fff6e2ff'); l.addColorStop(.5, '#fff0d280'); l.addColorStop(1, '#fff0d200');
  g.fillStyle = l; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  if (testo) {
    g.fillStyle = '#2b160c'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (tipo === 'titolo') {
      const righe = testo.split(' e ').length > 1 ? [testo.split(' e ')[0] + ' e', testo.split(' e ')[1]] : [testo];
      g.letterSpacing = '-4px'; g.font = `400 ${.62 * PX}px Newsreader`;
      righe.forEach((r, i) => g.fillText(r, cx, y0(2.35) + (i - (righe.length - 1) / 2) * .6 * PX));
    } else {
      g.letterSpacing = '-2px'; let d = .44 * PX; do g.font = `500 ${d}px Newsreader`; while (g.measureText(testo).width > w * .8 && (d -= 2));
      g.fillText(testo, cx, y0(3.56));
    }
  }
  return c;
}
const EST = 5; // passo degli archi in facciata
function muroEsterno(tipo) {
  const alt = 7.4, w = EST * PX * .8, h = alt * PX * .8, [c, g] = tela(w, h); g.scale(.8, .8);
  const W = EST * PX, H = alt * PX, y0 = m => H - m * PX, cx = W / 2;
  mattoni(g, W, H, 11); fascia(g, W, y0(4.2), 16); fascia(g, W, y0(3.95), 8); fascia(g, W, y0(7.3), 22);
  g.fillStyle = '#a88f6d'; g.fillRect(0, y0(.2), W, .2 * PX);
  finestra(g, cx - .78 * PX, y0(6.3), .52 * PX, 1.4 * PX); finestra(g, cx + .26 * PX, y0(6.3), .52 * PX, 1.4 * PX);
  ghiera(g, cx, y0(SP), AW / 2 * PX, .27 * PX);
  if (tipo) { g.beginPath(); g.arc(cx, y0(SP), AW / 2 * PX, Math.PI, 0); g.lineTo(cx + AW / 2 * PX, H); g.lineTo(cx - AW / 2 * PX, H); g.closePath(); g.fillStyle = '#26302f'; g.fill(); g.strokeStyle = '#51301d'; g.lineWidth = 12; g.stroke(); g.fillStyle = '#51301d'; g.fillRect(cx - AW / 2 * PX, y0(SP), AW * PX, 10); g.fillRect(cx - 5, y0(AH), 10, AH * PX); }
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#ffeec455'; g.fillRect(0, 0, W, H);
  return c;
}
function anta() {
  const w = 255, h = 645, [c, g] = tela(w, h), q = rnd(5);
  g.fillStyle = '#6f3a20'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${q() > .5 ? '50,18,4' : '190,110,60'},${q() * .11})`; g.fillRect(q() * w, 0, 1 + q() * 3, h); }
  for (const [y, a] of [[34, 250], [318, 290]]) { g.strokeStyle = '#3d1a09'; g.lineWidth = 7; g.strokeRect(36, y, w - 72, a); g.strokeStyle = '#a8663d'; g.lineWidth = 2; g.strokeRect(42, y + 6, w - 84, a - 12); }
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#0000004d'); v.addColorStop(.3, '#0000'); v.addColorStop(.8, '#0000'); v.addColorStop(1, '#0000004d'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grana(), 'repeat'); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#2a1206'; g.fillRect(w - 23, 303, 9, 74); g.fillStyle = '#c9a259'; g.fillRect(w - 24, 300, 8, 74);
  return c;
}
function lunetta() {
  const w = 510, [c, g] = tela(w, w / 2), r = w / 2;
  g.beginPath(); g.arc(r, r, r, Math.PI, 0); g.closePath(); g.fillStyle = '#5a2e19'; g.fill();
  g.beginPath(); g.arc(r, r - 12, r - 22, Math.PI, 0); g.closePath();
  const v = g.createLinearGradient(0, 0, w, r); v.addColorStop(0, '#f7dca4'); v.addColorStop(.5, '#fff1cf'); v.addColorStop(1, '#eec985'); g.fillStyle = v; g.fill();
  g.strokeStyle = '#5a2e19'; g.lineWidth = 11; for (const a of [-.25, 0, .25]) { g.beginPath(); g.moveTo(r, r); g.lineTo(r + Math.sin(a * Math.PI) * r, r - Math.cos(a * Math.PI) * r); g.stroke(); }
  return c;
}
/* Quello che si intravede: un'aula con la lavagna e i banchi */
function aula() {
  const w = 900, h = 900, [c, g] = tela(w, h);
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#fff3d6'); v.addColorStop(.6, '#f6dca9'); v.addColorStop(1, '#c99b62'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7b4a2a'; g.fillRect(238, 348, 424, 214); g.fillStyle = '#24453b'; g.fillRect(250, 360, 400, 190);
  g.strokeStyle = '#ffffff9c'; g.lineWidth = 3; g.beginPath(); g.moveTo(300, 390); g.lineTo(300, 510); g.lineTo(470, 510); g.moveTo(305, 500); g.quadraticCurveTo(390, 490, 455, 400); g.moveTo(305, 405); g.quadraticCurveTo(380, 490, 460, 495); g.stroke();
  for (let i = 0; i < 4; i++) { const y = 620 + i * 68, m = 60 - i * 46; g.fillStyle = '#8c5530'; g.fillRect(m, y, w - 2 * m, 16); g.fillStyle = '#5f3319'; g.fillRect(m + 14, y + 16, w - 2 * m - 28, 34); }
  return c;
}
function pavimento() {
  const n = 1024, [c, g] = tela(n, n), q = rnd(3);
  g.fillStyle = '#6d625b'; g.fillRect(0, 0, n, n);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const l = 36 + q() * 6; g.fillStyle = `hsl(20 9% ${l}%)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); }
  return c;
}
function erba() {
  const [c, g] = tela(512, 512), q = rnd(31); g.fillStyle = '#7c9444'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) { g.fillStyle = `hsla(${66 + q() * 24} ${32 + q() * 18}% ${28 + q() * 30}% / .5)`; g.fillRect(q() * 512, q() * 512, 1.5, 3 + q() * 6); }
  return c;
}
function selciato() {
  const [c, g] = tela(512, 512), q = rnd(41); g.fillStyle = '#7d6c60'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { g.fillStyle = `hsl(${16 + q() * 10} ${12 + q() * 8}% ${54 + q() * 12}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); }
  g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grana(), 'repeat'); g.fillRect(0, 0, 512, 512); return c;
}
function cielo() {
  const [c, g] = tela(1024, 1024), q = rnd(21);
  const v = g.createRadialGradient(512, 512, 40, 512, 512, 512); v.addColorStop(0, '#3d8ad4'); v.addColorStop(1, '#b5d9f2'); g.fillStyle = v; g.fillRect(0, 0, 1024, 1024);
  for (let n = 0; n < 34; n++) { const X = q() * 1024, Y = q() * 1024; for (let i = 0; i < 26; i++) { const x = X + (q() - .5) * 150, y = Y + (q() - .5) * 50, r = 10 + q() * 34, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, '#ffffff55'); s.addColorStop(1, '#fff0'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  return c;
}

/* ───────── scena ───────── */
export async function avvia({ canvas, gruppi, alCambio, apri, quieto = false }) {
  const pausa = () => new Promise(f => setTimeout(f)); // lascia respirare la pagina tra una superficie e l'altra
  const ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const telefono = matchMedia('(max-width:900px)').matches;
  ren.setPixelRatio(Math.min(devicePixelRatio, telefono ? 1.75 : 2));
  await Promise.all([document.fonts.load('400 60px Newsreader'), document.fonts.load('500 60px Newsreader')]);
  const sc = new T.Scene(); sc.background = new T.Color('#4d9be0');
  const cam = new T.PerspectiveCamera(50, 1, .05, 160);
  const mat = (o) => new T.MeshBasicMaterial(o), tx = c => trama(c, ren);

  /* geometrie comuni */
  const muroForato = (w, h) => {
    const s = new T.Shape([[-w / 2, 0], [-w / 2, h], [w / 2, h], [w / 2, 0], [AW / 2, 0], [AW / 2, SP]].map(p => new T.Vector2(...p)));
    s.absarc(0, SP, AW / 2, 0, Math.PI, false); s.lineTo(-AW / 2, 0); s.closePath();
    const g = new T.ShapeGeometry(s, 24), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h);
    return g;
  };
  const piano = (w, h) => new T.PlaneGeometry(w, h).translate(0, h / 2, 0);
  const strombo = prof => { // spessore del muro dentro l'arco
    const pt = [[AW / 2, 0]]; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; pt.push([Math.cos(a) * AW / 2, SP + Math.sin(a) * AW / 2]); } pt.push([-AW / 2, 0]);
    const v = [], c = [], ix = []; pt.forEach(([x, y], i) => { v.push(x, y, 0, x, y, -prof); const k = .55 + .4 * (y / AH); c.push(.78 * k, .6 * k, .4 * k, .5 * k, .36 * k, .24 * k); if (i) { const n = i * 2; ix.push(n - 2, n - 1, n, n - 1, n + 1, n); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
  };
  const gForo = muroForato(BAIA + .02, ALTO), gStr = strombo(.42), mStr = mat({ vertexColors: true, side: T.DoubleSide });
  const gAnta = new T.BoxGeometry(AW / 2, SP, .06).translate(AW / 4, SP / 2, 0), mAnta = mat({ map: tx(anta()) }), mAnta2 = mAnta.clone(); mAnta2.map = mAnta.map.clone(); mAnta2.map.wrapS = T.RepeatWrapping; mAnta2.map.repeat.x = -1; mAnta2.map.needsUpdate = true;
  const gLun = new T.CircleGeometry(AW / 2, 24, 0, Math.PI), mLun = mat({ map: tx(lunetta()) });
  { const p = gLun.attributes.position, u = gLun.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / AW + .5, p.getY(i) / (AW / 2)); }
  const gAula = piano(3.4, 3.4), mAula = mat({ map: tx(aula()) });

  const porta = conAula => {
    const g = new T.Group(); g.add(new T.Mesh(gStr, mStr));
    const s = new T.Group(), d = new T.Group(); s.position.set(-AW / 2, 0, -.36); d.position.set(AW / 2, 0, -.36);
    s.add(new T.Mesh(gAnta, mAnta)); const b = new T.Mesh(gAnta, mAnta2); b.position.x = -AW / 2; d.add(b);
    const l = new T.Mesh(gLun, mLun); l.position.set(0, SP, -.36); g.add(s, d, l);
    if (conAula) { const a = new T.Mesh(gAula, mAula); a.position.set(0, -.1, -1.7); g.add(a); }
    g.apri = k => { s.rotation.y = k * 1.75; d.rotation.y = -k * 1.75; };
    return g;
  };

  /* parete curva: le porte stanno di fronte all'ingresso */
  const sala = new T.Group(), porte = [], tappe = [], bersagli = [];
  const metti = (obj, ang) => { obj.position.set(Math.sin(ang) * R, 0, -Math.cos(ang) * R); obj.rotation.y = -ang; sala.add(obj); };
  const totale = gruppi.reduce((t, g) => t + TITOLO + g.servizi.length * BAIA, 0);
  let arco = -totale / 2, n = 0;
  for (const [gi, gr] of gruppi.entries()) {
    await pausa();
    const at = (arco + TITOLO / 2) / R; metti(new T.Mesh(piano(TITOLO + .02, ALTO), mat({ map: tx(muroInterno(TITOLO, 'titolo', gr.nome)) })), at); arco += TITOLO;
    for (const s of gr.servizi) {
      await pausa();
      const a = (arco + BAIA / 2) / R, p = porta(true), m = new T.Mesh(gForo, mat({ map: tx(muroInterno(BAIA, 'porta', s.nome)) }));
      p.add(m); metti(p, a); arco += BAIA;
      const t = new T.Mesh(piano(AW + .5, AH + .9), mat({ visible: false })); t.position.z = .05; t.userData.n = n; p.add(t); bersagli.push(t);
      porte.push({ p, a, gi, k: 0, s }); tappe.push(a); n++;
    }
  }
  /* il resto del cerchio: finestre ad arco sul cortile e, in mezzo, l'ingresso */
  const giro = 2 * Math.PI - totale / R, lato = Math.floor((giro * R / BAIA - 1) / 2), passo = giro / (2 * lato + 1);
  const mFin = mat({ map: tx(muroInterno(BAIA, 'finestra')) }), larga = passo * R + .03, gFin = piano(larga, ALTO);
  for (let i = -lato; i <= lato; i++) if (i) metti(new T.Mesh(gFin, mFin), Math.PI + i * passo);
  const ingresso = porta(false); ingresso.children[ingresso.children.length - 1].visible = true;
  { const m = new T.Mesh(muroForato(larga, ALTO), mat({ map: tx(muroInterno(BAIA, 'porta')) })); const g = new T.Group(); g.add(m, new T.Mesh(gStr, mStr)); metti(g, Math.PI); }

  /* riflesso sul pavimento: la stessa sala capovolta sotto una lastra quasi opaca */
  const specchio = sala.clone(true); specchio.scale.y = -1; sc.add(sala, specchio);
  const ombre = []; specchio.children.forEach((c, i) => { const o = porte.findIndex(p => p.p === sala.children[i]); if (o >= 0) ombre[o] = c; });

  const sotto = new T.Mesh(new T.CircleGeometry(R + 1, 48).rotateX(-Math.PI / 2), mat({ color: '#a89a89' })); sotto.position.y = -ALTO; sc.add(sotto);
  const tp = tx(pavimento()); tp.wrapS = tp.wrapT = T.RepeatWrapping; tp.repeat.set(8, 8);
  const terra = new T.Mesh(new T.CircleGeometry(R + .3, 72).rotateX(-Math.PI / 2), mat({ map: tp, transparent: true, opacity: .84 })); terra.position.y = .001; sc.add(terra);
  /* al centro, il prato di Villarey visto dall'alto */
  const prato = new T.TextureLoader().load('assets/media/prato.jpg', undefined, undefined, () => { mPrato.map = null; mPrato.color.set('#5f7f35'); mPrato.needsUpdate = true; }); prato.colorSpace = T.SRGBColorSpace; prato.anisotropy = 8;
  const mPrato = mat({ map: prato });
  const gp = new T.CircleGeometry(6, 72).rotateX(-Math.PI / 2); { const u = gp.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, .5 + (u.getX(i) - .5) * 560 / 728); }
  const giardino = new T.Mesh(gp, mPrato); giardino.position.y = .02; sc.add(giardino);
  const cordolo = new T.Mesh(new T.RingGeometry(6, 6.35, 72).rotateX(-Math.PI / 2), mat({ color: '#d8c3a0' })); cordolo.position.y = .03; sc.add(cordolo);

  /* soffitto con occhio sul cielo */
  const OC = 10.5, HO = 7.2, gs = new T.CylinderGeometry(OC, R + .1, HO - ALTO, 96, 6, true), cs = []; { const p = gs.attributes.position; for (let i = 0; i < p.count; i++) { const k = lim((p.getY(i) / (HO - ALTO)) + .5), v = mix(.62, .97, k); cs.push(v, v * .93, v * .83); } gs.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); }
  const soff = new T.Mesh(gs, mat({ vertexColors: true, side: T.BackSide })); soff.position.y = (HO + ALTO) / 2; sc.add(soff);
  const bordo = new T.Mesh(new T.CylinderGeometry(OC, OC, .7, 96, 1, true), mat({ color: '#fff4dc', side: T.DoubleSide })); bordo.position.y = HO + .35; sc.add(bordo);
  for (let i = 0; i < 4; i++) { const t = new T.Mesh(new T.BoxGeometry(OC * 2, .16, .16), mat({ color: '#6b3a22' })); t.position.y = HO + .5; t.rotation.y = i * Math.PI / 4; sc.add(t); }
  const volta = new T.Mesh(new T.CircleGeometry(75, 48).rotateX(Math.PI / 2), mat({ map: tx(cielo()) })); volta.position.y = 16; sc.add(volta);
  const dentro = [soff, bordo, sala, specchio, terra, giardino, cordolo, sotto];

  /* fuori: la facciata vera e propria, con la porta centrale */
  const fuori = new T.Group(), ZF = R + .45; fuori.position.z = ZF; sc.add(fuori);
  const mEst = mat({ map: tx(muroEsterno(1)) }), gEst = piano(EST + .01, 7.4);
  for (let i = -6; i <= 6; i++) if (i) { const m = new T.Mesh(gEst, mEst); m.position.x = i * EST; fuori.add(m); }
  fuori.add(new T.Mesh(muroForato(EST + .01, 7.4), mat({ map: tx(muroEsterno(0)) })), ingresso);
  const tetto = new T.Mesh(new T.PlaneGeometry(62, 3).rotateX(-.95), mat({ color: '#b9532f' })); tetto.position.set(0, 8.2, -.5); fuori.add(tetto);
  const rip = (c, x, y) => { const t = tx(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
  const prati = new T.Mesh(new T.PlaneGeometry(90, 40).rotateX(-Math.PI / 2), mat({ map: rip(erba(), 30, 14) })); prati.position.set(0, -.02, 20.2); fuori.add(prati);
  const viale = new T.Mesh(new T.PlaneGeometry(3.2, 40).rotateX(-Math.PI / 2), mat({ map: rip(selciato(), 1.6, 20) })); viale.position.set(0, 0, 20.2); fuori.add(viale);
  const marc = new T.Mesh(new T.PlaneGeometry(90, 3.4).rotateX(-Math.PI / 2), mat({ map: rip(selciato(), 45, 1.7) })); marc.position.set(0, -.01, .5); fuori.add(marc);

  /* ───────── cammino ───────── */
  let W = 1, H = 1, vert = false, fov = 50;
  const misura = () => { W = canvas.clientWidth; H = canvas.clientHeight; vert = W / H < .9; fov = vert ? 58 : 46; cam.fov = fov; cam.aspect = W / H; cam.updateProjectionMatrix(); ren.setSize(W, H, false); };
  misura(); new ResizeObserver(misura).observe(canvas);

  const P = new T.Vector3(), L = new T.Vector3(), P2 = new T.Vector3(), L2 = new T.Vector3();
  const sulMuro = (ang, r, y, v) => v.set(Math.sin(ang) * r, y, -Math.cos(ang) * r);
  /* u = posizione lungo le porte: 0 la prima, 1 la seconda… */
  const lungo = (u, p, l) => {
    const i = Math.floor(lim(u, 0, tappe.length - 1)), f = lim(u - i), k = dolce(dolce(f));
    const a = mix(tappe[i], tappe[Math.min(i + 1, tappe.length - 1)], k), corsa = Math.sin(f * Math.PI);
    const d = vert ? 5.9 : 5.6;
    sulMuro(a - (vert ? .03 : .15) - corsa * .035, R - d, 1.7, p); sulMuro(a + (vert ? 0 : .035) + corsa * .07, R, vert ? 1.15 : 1.75, l);
  };
  let mx = 0, my = 0, sx = 0, sy = 0; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });

  const ray = new T.Raycaster(), pt = new T.Vector2(); let sopra = -1, attiva = -1;
  const trova = e => { if (stato.fase !== 'sala') return -1; const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); return ray.intersectObjects(bersagli)[0]?.object.userData.n ?? -1; };
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const x = trova(e); if (x !== sopra) { sopra = x; canvas.style.cursor = x < 0 ? '' : 'pointer'; } });
  canvas.addEventListener('pointerleave', () => { sopra = -1; });
  canvas.addEventListener('click', e => { const x = trova(e); if (x >= 0) apri(x); });

  const stato = { fase: 'fuori' };
  /* Chiamata a ogni fotogramma. e = 0→1 dal vialetto alla sala, v = 0→1 dalla soglia alla prima porta, u = lungo le porte */
  function disegna({ visibile, distanza, e, v, u }, dt) {
    if (!visibile) { stato.fase = 'fuori'; if (attiva >= 0) { attiva = -1; alCambio(-1); } return; }
    const fase = v >= .98 ? 'sala' : v > 0 ? 'entra' : 'fuori'; stato.fase = fase;
    sx += (mx - sx) * Math.min(1, dt * 4); sy += (my - sy) * Math.min(1, dt * 4);
    /* fuori → dentro, in linea retta sull'asse del vialetto */
    const z0 = ZF + distanza, z = e < 1 ? ZF + (distanza + 1.2) * Math.pow(1 - e, 1.6) - 1.2 : ZF - 1.2;
    P.set(0, 1.6, Math.min(z0, z)); L.set(0, 1.6, z - 10);
    ingresso.apri(dolce(tra(e, .3, .78)));
    if (v > 0) {
      const a = dolce(tra(v, 0, .55)), b = dolce(tra(v, .4, 1));
      P.set(0, mix(1.6, 2.15, a), mix(ZF - 1.2, 9.5, a)); L.set(0, mix(1.6, 2.5, a), -R);
      if (b > 0) { lungo(u, P2, L2); P.lerp(P2, b); L.lerp(L2, b); }
    }
    cam.position.copy(P); cam.lookAt(L); if (!quieto) { cam.rotateY(-sx * .07); cam.rotateX(-sy * .035); }
    const t = performance.now() / 1000; if (!quieto) cam.position.y += Math.sin(t * .9) * .012;
    fuori.visible = v < .9; for (const o of dentro) o.visible = e > .25;
    const qui = v > .8 ? Math.round(lim(u, 0, porte.length - 1)) : -1;
    if (qui !== attiva) { attiva = qui; alCambio(qui); }
    porte.forEach((p, i) => { const m = i === sopra ? .8 : i === qui ? .42 : 0; p.k += (m - p.k) * Math.min(1, dt * 4.5); p.p.apri(p.k); const o = ombre[i]; if (o) { o.children[1].rotation.y = p.k * 1.75; o.children[2].rotation.y = -p.k * 1.75; } });
    ren.render(sc, cam);
  }
  const mappe = new Set(); sc.traverse(o => o.material?.map && mappe.add(o.material.map));
  for (const m of mappe) { if (m.image) ren.initTexture(m); await pausa(); }
  disegna({ visibile: true, distanza: 14, e: .5, v: 1, u: 0 }, 1); // prepara in anticipo le superfici
  attiva = -1; alCambio(-1);
  return { disegna, fov: () => fov, porte: porte.map(p => ({ ...p.s, gruppo: p.gi })) };
}
