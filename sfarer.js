// Energikollision: två sfärer som kolliderar. Kräver <canvas id="start_page_pic_canvas"> på sidan.
(function () {
const cv = document.getElementById('start_page_pic_canvas');
if (!cv) return;
const ctx = cv.getContext('2d');
let W, H, R, cx, cy, dpr;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  R = Math.min(W * 0.19, H * 0.3); cx = W / 2; cy = H / 2;
}
new ResizeObserver(resize).observe(cv); resize();
let visible = true; // pausa när sektionen är utanför bild
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);

const TAU = 6.2832, rnd = (a, b) => a + Math.random() * (b - a), sat = v => Math.max(0, Math.min(1, v));
const HS = (h, l, a, s = 100) => `hsla(${h},${s}%,${l}%,${a})`;
const dir = () => { const u = rnd(-1, 1), t = rnd(0, TAU), r = Math.sqrt(1 - u * u); return [Math.cos(t) * r, u, Math.sin(t) * r]; };
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rotv = (v, c, s) => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];

// c = kärnfärg, m = kroppsfärg, r = kantfärg (nyans i HSL)
function makeSphere(c, m, r, ds) {
  const S = { c, m, r, ds, rot: rnd(0, 6), arcs: [], flares: [], rays: [], sparks: [], edge: [], motes: [] };
  for (let i = 0; i < 180; i++) { const [x, y, z] = dir(); S.rays.push({ x, y, z, a: rnd(0.08, 0.85), len: rnd(0.08, 0.35), w: rnd(0.5, 1.6), h: rnd(m, c), tw: rnd(0, TAU) }); }
  for (let i = 0; i < 450; i++) { const [x, y, z] = dir(), d = Math.cbrt(Math.random()) * 0.95; S.sparks.push({ x: x * d, y: y * d, z: z * d, s: rnd(0.5, 1.9), h: rnd(m - 20, c + 20), tw: rnd(0, TAU), sp: rnd(1, 4) }); }
  for (let i = 0; i < 600; i++) { const [x, y, z] = dir(); S.edge.push({ x, y, z, o: rnd(0, 0.05), s: rnd(0.5, 1.6), h: r + rnd(-12, 12), tw: rnd(0, TAU) }); }
  for (let i = 0; i < 110; i++) S.motes.push({ a: rnd(0, TAU), r: rnd(1.08, 1.75), y0: rnd(-1.3, 1.3), sp: rnd(0.12, 0.45) * ds, rise: rnd(0.03, 0.1), h: [r, m, r + 30, c][i % 4], s: rnd(0.6, 2), tw: rnd(0, TAU) });
  return S;
}
const A = makeSphere(300, 262, 195, 1), B = makeSphere(48, -12, 22, -1);

function spawnArc(S, t) {
  const a = dir(), tt = norm(cross(a, dir())), th = rnd(0.35, 1.2), co = Math.cos(th), si = Math.sin(th);
  S.arcs.push({ a, b: [a[0] * co + tt[0] * si, a[1] * co + tt[1] * si, a[2] * co + tt[2] * si], w: th, born: t, life: rnd(0.5, 1.0) });
}

function drawSphere(S, x, y, r, t, k, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
  const c = Math.cos(S.rot), s = Math.sin(S.rot), pulse = (0.88 + 0.12 * Math.sin(t * 2.4 + S.ds)) * (1 + 0.45 * k);
  let g = ctx.createRadialGradient(0, 0, r * 0.85, 0, 0, r * 1.7);
  g.addColorStop(0, HS(S.r, 62, 0.45 * pulse)); g.addColorStop(0.4, HS(S.m, 55, 0.16 * pulse)); g.addColorStop(1, HS(S.m, 50, 0));
  ctx.fillStyle = g; ctx.fillRect(-r * 1.8, -r * 1.8, r * 3.6, r * 3.6);

  g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, HS(S.c, 97, 0.95 * pulse)); g.addColorStop(0.12, HS(S.c, 80, 0.75));
  g.addColorStop(0.4, HS(S.m, 62, 0.45)); g.addColorStop(0.75, HS(S.m - 25, 55, 0.35, 90));
  g.addColorStop(0.92, HS(S.r, 70, 0.45)); g.addColorStop(1, HS(S.r, 92, 0.9));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();

  ctx.lineCap = 'round';
  for (const p of S.rays) {
    const [rx, ry, rz] = rotv([p.x, p.y, p.z], c, s), k0 = p.a * (1 + 0.08 * Math.sin(t * 2 + p.tw)), k1 = Math.min(k0 + p.len, 0.97);
    ctx.strokeStyle = HS(p.h, 78, 0.55 * (0.35 + 0.65 * (rz + 1) / 2) * (1 + 0.5 * k)); ctx.lineWidth = p.w;
    ctx.beginPath(); ctx.moveTo(rx * k0 * r, ry * k0 * r); ctx.lineTo(rx * k1 * r, ry * k1 * r); ctx.stroke();
  }

  // Blixtar längs ytan
  if (S.arcs.length < 3 + Math.round(4 * k) && Math.random() < 0.035 + 0.12 * k) spawnArc(S, t);
  ctx.lineJoin = 'round';
  for (let i = S.arcs.length - 1; i >= 0; i--) {
    const Q = S.arcs[i], age = (t - Q.born) / Q.life;
    if (age >= 1) { S.arcs.splice(i, 1); continue; }
    const a = rotv(Q.a, c, s), b = rotv(Q.b, c, s), sw = Math.sin(Q.w), pts = [];
    for (let j = 0; j <= 22; j++) {
      const u = j / 22, w1 = Math.sin((1 - u) * Q.w) / sw, w2 = Math.sin(u * Q.w) / sw, e = Math.sin(u * Math.PI);
      const v = norm([0, 1, 2].map(d => a[d] * w1 + b[d] * w2 + (Math.random() - 0.5) * 0.07 * e)), lift = 1.01 + 0.05 * e;
      pts.push([v[0] * lift, v[1] * lift, v[2] * lift]);
    }
    const fade = (1 - age) * Math.min(1, age * 10) * (0.7 + 0.3 * Math.random()), front = 0.25 + 0.75 * (pts[11][2] + 1) / 2;
    for (const [lw, h, l, al] of [[5, S.m, 70, 0.14], [1.1, S.r, 95, 0.6]]) {
      ctx.lineWidth = lw; ctx.strokeStyle = HS(h, l, al * fade * front);
      ctx.beginPath(); pts.forEach((p, j) => j ? ctx.lineTo(p[0] * r, p[1] * r) : ctx.moveTo(p[0] * r, p[1] * r)); ctx.stroke();
    }
  }

  // Gnistor
  for (const p of S.sparks) {
    const [sx, sy, sz] = rotv([p.x, p.y, p.z], c, s);
    ctx.fillStyle = HS(p.h, 82, (0.25 + 0.75 * (sz + 1) / 2) * Math.max(0, Math.sin(t * p.sp + p.tw)) ** 2);
    ctx.beginPath(); ctx.arc(sx * r, sy * r, p.s, 0, TAU); ctx.fill();
  }

  // Stjärnstoft
  for (const m of S.motes) {
    const th = m.a + t * m.sp, X = Math.cos(th) * m.r, Z = Math.sin(th) * m.r, Y = ((m.y0 - t * m.rise + 1.3) % 2.6 + 2.6) % 2.6 - 1.3;
    if (Z < 0 && Math.hypot(X, Y) < 1) continue;
    const al = (0.25 + 0.75 * (Z / m.r + 1) / 2) * (1 - Math.abs(Y) / 1.3) * (0.5 + 0.5 * Math.sin(t * 2.5 + m.tw));
    ctx.fillStyle = HS(m.h, 80, al * 0.25); ctx.beginPath(); ctx.arc(X * r, Y * r, m.s * 3, 0, TAU); ctx.fill();
    ctx.fillStyle = HS(m.h, 90, al); ctx.beginPath(); ctx.arc(X * r, Y * r, m.s, 0, TAU); ctx.fill();
  }

  // Eruptioner
  if (S.flares.length < 7 && Math.random() < 0.05 + 0.1 * k) S.flares.push({ th: rnd(0, TAU), len: rnd(0.12, 0.34), curl: rnd(-0.5, 0.5), born: t, life: rnd(0.7, 1.4) });
  for (let i = S.flares.length - 1; i >= 0; i--) {
    const F = S.flares[i], age = (t - F.born) / F.life;
    if (age >= 1) { S.flares.splice(i, 1); continue; }
    const ext = Math.sin(age * Math.PI);
    ctx.lineWidth = 1.6 * (1 - age) + 0.5; ctx.strokeStyle = HS(S.m, 78, ext * 0.5);
    ctx.beginPath();
    for (let j = 0; j <= 14; j++) {
      const u = j / 14, th = F.th + F.curl * u * u * ext + Math.sin(u * 9 + t * 8) * 0.012, rr = r * (1 + F.len * ext * u);
      j ? ctx.lineTo(Math.cos(th) * rr, Math.sin(th) * rr) : ctx.moveTo(Math.cos(th) * rr, Math.sin(th) * rr);
    }
    ctx.stroke();
  }

  // Luddig kant
  for (const p of S.edge) {
    const [ex, ey, ez] = rotv([p.x, p.y, p.z], c, s), edge = 1 - Math.abs(ez), q = Math.hypot(ex, ey) || 1, n = 1 + p.o * (0.6 + 0.4 * Math.sin(t * 6 + p.tw)) + 0.01, rr = Math.min(q, 1) * n / q;
    ctx.fillStyle = HS(p.h, 85, edge ** 3 * 0.9); ctx.beginPath(); ctx.arc(ex * rr * r, ey * rr * r, p.s, 0, TAU); ctx.fill();
  }

  // Elektrisk kant + mjuk kant
  for (const [lw, al, amp] of [[5, 0.12, 0.012], [1.2, 0.55, 0.007]]) {
    ctx.lineWidth = lw; ctx.strokeStyle = HS(S.r, 72, al); ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const th = i / 180 * TAU, n = Math.sin(th * 9 + t * 7) * 0.5 + Math.sin(th * 23 - t * 11) * 0.3 + Math.sin(th * 41 + t * 17) * 0.2, rr = r * (1.004 + amp * n);
      i ? ctx.lineTo(Math.cos(th) * rr, Math.sin(th) * rr) : ctx.moveTo(Math.cos(th) * rr, Math.sin(th) * rr);
    }
    ctx.stroke();
  }
  for (const [lw, al, l] of [[10, 0.12, 60], [4, 0.35, 75], [1.5, 0.8, 95]]) {
    ctx.lineWidth = lw; ctx.strokeStyle = HS(S.r, l, al); ctx.beginPath(); ctx.arc(0, 0, r * 1.002, 0, TAU); ctx.stroke();
  }

  // Kärnans bloom
  g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.4);
  g.addColorStop(0, HS(S.c, 98, pulse)); g.addColorStop(0.3, HS(S.c, 85, 0.5)); g.addColorStop(1, HS(S.m, 65, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, TAU); ctx.fill();
  ctx.restore();
}

function boltPts(x1, y1, x2, y2, amp, segs) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [];
  for (let k = 0; k <= segs; k++) { const u = k / segs, o = (Math.random() - 0.5) * amp * Math.sin(u * Math.PI); pts.push([x1 + dx * u + nx * o, y1 + dy * u + ny * o]); }
  return pts;
}
function strokePts(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }

// Explosion
let ex = null;
function explode(t) {
  const hues = [A.r, A.c, A.m, B.r, B.c, B.m, B.r, A.r], parts = [];
  for (let i = 0; i < 1100; i++) {
    const [x, y, z] = dir(), sp = rnd(0.15, 1) ** 1.4 * R * 6;
    parts.push({ x: 0, y: 0, vx: x * sp, vy: y * sp, h: hues[i % hues.length] + rnd(-10, 10), life: rnd(1.8, 4.5), s: rnd(0.8, 2.6), tw: rnd(0, TAU) });
  }
  const bolts = []; for (let i = 0; i < 16; i++) bolts.push({ th: rnd(0, TAU), len: R * rnd(2.2, 4.6), h: hues[i % hues.length] });
  ex = { t0: t, parts, bolts };
}
function drawExplosion(t, dt) {
  const a = t - ex.t0;
  ctx.save(); ctx.translate(cx, cy);
  if (a < 10) { // nebulosa
    const rad = R * (1.2 + a * 1.6), al = 0.75 * Math.exp(-a * 0.7), g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
    g.addColorStop(0, HS(48, 95, al)); g.addColorStop(0.25, HS(22, 60, al * 0.7)); g.addColorStop(0.5, HS(300, 65, al * 0.4)); g.addColorStop(0.75, HS(195, 60, al * 0.3)); g.addColorStop(1, HS(220, 60, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.fill();
  }
  const fr = R * (1.5 + a * 0.8), fg = ctx.createRadialGradient(0, 0, 0, 0, 0, fr), fa = Math.exp(-a * 3.2);
  fg.addColorStop(0, `rgba(255,255,255,${fa})`); fg.addColorStop(0.4, `rgba(255,255,255,${fa * 0.4})`); fg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, fr, 0, TAU); ctx.fill();
  for (const [d, h, s] of [[0, A.r, 75], [0.12, B.r, 75], [0.3, 0, 0]]) { // stötvågor
    const b = a - d; if (b <= 0) continue;
    ctx.lineWidth = 2 + 12 * Math.exp(-2 * b); ctx.strokeStyle = HS(h, s ? 70 : 100, Math.exp(-1.3 * b) * 0.8, s);
    ctx.beginPath(); ctx.arc(0, 0, R * 7.5 * (1 - Math.exp(-2 * b)), 0, TAU); ctx.stroke();
  }
  if (a < 0.9) { // blixtar utåt
    const f = (1 - a / 0.9) ** 1.5, grow = Math.min(1, a * 8);
    for (const B2 of ex.bolts) {
      const pts = boltPts(0, 0, Math.cos(B2.th) * B2.len * grow, Math.sin(B2.th) * B2.len * grow, R * 0.35, 18);
      ctx.lineWidth = 6; ctx.strokeStyle = HS(B2.h, 65, 0.2 * f); strokePts(pts);
      ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(255,255,255,${(0.6 + 0.4 * Math.random()) * f})`; strokePts(pts);
    }
  }
  const drag = Math.pow(0.28, dt);
  ctx.lineCap = 'round';
  for (const p of ex.parts) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= drag; p.vy *= drag;
    const age = a / p.life; if (age >= 1) continue;
    ctx.lineWidth = p.s * (1 - age * 0.6); ctx.strokeStyle = HS(p.h, 78, (1 - age) ** 1.5 * (0.6 + 0.4 * Math.sin(t * 9 + p.tw)));
    ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.lineTo(p.x, p.y); ctx.stroke();
  }
  ctx.restore();
  if (a < 0.6) { ctx.fillStyle = `rgba(255,255,255,${0.35 * Math.exp(-a * 7)})`; ctx.fillRect(0, 0, W, H); }
}

const T = 12, TC = 5.2, TIN = 0.9, APP = 0.8;
let clock = 0, last = null, curCyc = 0, exploded = false;

function frame(ms) {
  const dt = last === null ? 0 : Math.min(0.05, Math.max(0, (ms - last) / 1000)); last = ms;
  if (!visible) { requestAnimationFrame(frame); return; }
  clock += dt;
  const t = clock;
  const cyc = Math.floor(t / T), local = t - cyc * T;
  if (cyc !== curCyc) { curCyc = cyc; exploded = false; }
  if (!exploded && local >= TC) { exploded = true; explode(t); }

  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';

  if (local < TC) {
    const p = sat((local - APP) / (TC - APP)), k = p ** 1.6, alpha = sat(local / TIN);
    const off0 = W / 2 - R * 1.25, off = off0 + (R * 0.5 - off0) * p ** 2.4, rr = R * (1 + 0.12 * k), sh = k ** 3 * R * 0.03;
    const j = () => (Math.random() - 0.5) * sh * 2;
    const xa = cx - off + j(), ya = cy + j(), xb = cx + off + j(), yb = cy + j();
    A.rot += dt * (0.5 + 1.6 * k) * A.ds; B.rot += dt * (0.5 + 1.6 * k) * B.ds;
    drawSphere(A, xa, ya, rr, t, k, alpha); drawSphere(B, xb, yb, rr, t, k, alpha);

    // Energibryggor mellan sfärerna
    const dist = 2 * off, prox = sat((4.2 * R - dist) / (3.2 * R)) * alpha;
    if (prox > 0) {
      const n = Math.ceil(prox * 5);
      for (let i = 0; i < n; i++) {
        if (Math.random() < 0.4) continue;
        const th = rnd(-0.9, 0.9), ph = rnd(-0.9, 0.9);
        const x1 = xa + rr * Math.cos(th), y1 = ya + rr * Math.sin(th), x2 = xb - rr * Math.cos(ph), y2 = yb + rr * Math.sin(ph);
        const pts = boltPts(x1, y1, x2, y2, Math.hypot(x2 - x1, y2 - y1) * 0.18, 14), gr = ctx.createLinearGradient(x1, 0, x2, 0);
        gr.addColorStop(0, HS(A.r, 75, 0.9 * prox)); gr.addColorStop(1, HS(B.r, 75, 0.9 * prox));
        ctx.lineWidth = 5; ctx.globalAlpha = 0.25; ctx.strokeStyle = gr; strokePts(pts);
        ctx.globalAlpha = 1; ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(255,255,255,${0.9 * prox})`; strokePts(pts);
      }
    }
    if (p > 0.55) { // sammanflödande glöd
      const q = sat((p - 0.55) / 0.45) ** 2, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr * 1.6);
      g.addColorStop(0, `rgba(255,255,255,${0.85 * q})`); g.addColorStop(0.4, HS(48, 80, 0.4 * q)); g.addColorStop(1, HS(300, 70, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rr * 1.6, 0, TAU); ctx.fill();
    }
  }
  if (ex) drawExplosion(t, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
