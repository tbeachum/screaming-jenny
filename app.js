{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const root = document.documentElement;
let still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };

/* ---------- cut-out lettering ---------- */
const F = { slab: '"Alfa Slab One"', bev: 'Bevan', wood: '"Holtwood One SC"', fat: '"Abril Fatface"', ant: 'Anton' };
function letters(el, specs) {           // specs: words -> [char, font, style, size, y]
  const r = rnd(el.textContent.length * 97 + specs.length * 31 + 7);
  el.innerHTML = specs.map(w => `<span class="w" aria-hidden="true">${w.map(([c, f, k = '', s = 1, y = 0]) => {
    const j = () => (r() * 5).toFixed(1), clip = /[pkyr]/.test(k) && k !== 'k' ? `clip-path:polygon(${j()}% ${j()}%,52% ${j()}%,${100 - j()}% ${j()}%,${100 - j()}% 48%,${100 - j()}% ${100 - j()}%,46% ${100 - j()}%,${j()}% ${100 - j()}%);` : '';
    return `<span class="l ${k}" style="font-family:${F[f].replaceAll('"', "'")},serif;font-size:${s}em;--y:${y}em;--a:${(r() * 6 - 3).toFixed(1)}deg;--d:-${(r() * 1.3).toFixed(2)}s;--gx:${(r() * 600) | 0}px;${clip}">${c}</span>`;
  }).join('')}</span>`).join('');
}
letters($('h1'), [
  [['T', 'slab', 'p'], ['H', 'bev', 'k', .94, .05], ['E', 'slab', 'k', .86, -.04]],
  [['S', 'slab', 'p', 1.04], ['C', 'ant', '', 1.02, -.04], ['R', 'bev', '', .88, .06], ['E', 'ant', '', .96], ['A', 'slab', '', .84, .05], ['M', 'ant', '', 1, -.02], ['I', 'bev', 'k', .82], ['N', 'ant', '', .95, .03], ['G', 'ant', '', 1, -.03]],
  [['J', 'bev', '', 1.12, .06], ['E', 'slab', '', .95], ['N', 'fat', '', 1.05, -.03], ['N', 'slab', 'y', 1, .02], ['Y', 'bev', '', 1.05, -.02]],
]);
$$('h2').forEach(h => {
  const t = h.textContent; h.setAttribute('aria-label', t);
  const r = rnd(t.length * 131 + t.charCodeAt(1)), fs = Object.keys(F), ks = ['', 'p', '', 'k', '', '', 'y', '', 'p', '', 'r', ''];
  let n = (r() * 9) | 0;
  letters(h, t.toUpperCase().split(' ').map(w => [...w].map(c => { const f = fs[(r() * fs.length) | 0]; return [c, f, ks[n++ % ks.length], (f === 'wood' ? .74 : f === 'ant' ? 1.02 : .9) + r() * .1, r() * .1 - .05]; })));
});

/* ---------- torn paper edges ---------- */
function tear(el, seed, amp, inset) {
  const r = rnd(seed), N = Math.round(clamp(el.clientWidth / 11, 34, 130)), top = [], bot = []; let a = 0, b = 0;
  const slope = seed % 2 ? 1 : -1;
  for (let i = 0; i <= N; i++) {
    a = a * .86 + (r() - .5) * amp * .8; b = b * .86 + (r() - .5) * amp * .8;
    const x = (i / N * 100).toFixed(2), big = Math.sin(i / N * 5 + seed) * amp * .55 + slope * (i / N - .5) * amp * .5;
    top.push(`${x}% ${(amp * 1.5 + a + big + inset * (1 + r())).toFixed(1)}px`);
    bot.unshift(`${x}% calc(100% - ${(amp * 1.5 + b - big + inset * (1 + r())).toFixed(1)}px)`);
  }
  el.style.clipPath = `polygon(${top.concat(bot).join()})`;
}
$$('.torn').forEach(el => {
  const s = +el.dataset.seed, sec = el.matches('section');
  // sections keep their drips outside the clip, so the paper itself is a separate layer
  if (sec) { const p = document.createElement('div'); p.className = 'paper'; p.style.cssText = 'position:absolute;inset:0;background:#f7ead9;z-index:-1'; el.style.background = 'none'; el.style.isolation = 'isolate'; el.prepend(p); tear(p, s, 13, 0); }
  else tear(el, s, 13, 0);
  tear(el.querySelector('.in'), s, 13, 5);
});

/* ---------- pines ---------- */
function pines(el, seed, n, spread) {
  const r = rnd(seed); let d = '';
  for (let i = 0; i < n; i++) {
    const x = (i + .5 + (r() - .5) * .7) * spread, h = 90 + r() * 105, w = h * .23, k = 9; let L = '', R = '';
    for (let j = 1; j <= k; j++) { const y = 200 - h + h * .94 * j / k, o = w * j / k * (.85 + r() * .3); L = `L${(x - o * .45).toFixed(1)} ${(y - 2).toFixed(1)}` + L; L = `L${(x - o).toFixed(1)} ${(y + 3).toFixed(1)}` + L; R += `L${(x + o).toFixed(1)} ${(y + 3).toFixed(1)}L${(x + o * .45).toFixed(1)} ${(y - 2).toFixed(1)}`; }
    d += `M${x} ${200 - h}${R}L${x + 2} 200L${x - 2} 200${L}Z`;
  }
  const W = n * spread, one = `<svg viewBox="0 0 ${W} 200" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  el.innerHTML = one + one;
}
$$('.pines').forEach((p, i) => pines(p, 41 + i * 13, p.matches('.far') ? 64 : 34, p.matches('.far') ? 34 : 78));

/* ---------- tour train ---------- */
const shows = [
  ['2027-02-12', 'Harpers Ferry, WV', 'The Signal House'], ['2027-02-13', 'Cumberland, MD', 'Queen City Hall'],
  ['2027-02-18', 'Altoona, PA', 'Horseshoe Tavern'], ['2027-02-19', 'Pittsburgh, PA', 'Slag Room'],
  ['2027-02-20', 'Richmond, VA', 'Shockoe Freight'], ['2027-02-26', 'Roanoke, VA', 'The Roundhouse'],
  ['2027-02-27', 'Asheville, NC', 'Swannanoa Hall'], ['2027-03-05', 'Knoxville, TN', 'Third Rail'],
  ['2027-03-06', 'Chattanooga, TN', 'Terminal Ballroom'],
];
const wheel = x => `<g class="wheel"><circle cx="${x}" cy="270" r="21" fill="#0b0a09" stroke="#8c7d70" stroke-width="4"/><circle cx="${x}" cy="270" r="5" fill="#8c7d70"/>${[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566; return `<circle cx="${(x + 12 * Math.cos(a)).toFixed(1)}" cy="${(270 + 12 * Math.sin(a)).toFixed(1)}" r="2.8" fill="#8c7d70"/>`; }).join('')}</g>`;
const truck = (...xs) => `<path d="M${xs[0] - 26} 246H${xs.at(-1) + 26}L${xs.at(-1) + 14} 262H${xs[0] - 14}Z" fill="#26211e"/>${xs.map(wheel).join('')}`;
const paints = ['#2a2523', '#d09620', '#a01a17', '#1b1817', '#54483f'];
const car = i => {
  const c = paints[i % 5]; let ribs = '';
  for (let x = 26; x < 350; x += 18) ribs += `<path d="M${x} 16V232" stroke="#000" stroke-opacity=".28" stroke-width="3"/><path d="M${x + 3} 16V232" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>`;
  return `<svg viewBox="0 0 368 292" preserveAspectRatio="none" aria-hidden="true"><path d="M-6 238H374" stroke="#0b0a09" stroke-width="9"/><rect x="8" y="8" width="352" height="230" fill="${c}"/>${ribs}<path d="M4 6H364V14H4Z" fill="#0b0a09"/><path d="M8 232H360V246H8Z" fill="#0b0a09"/><path d="M348 60V232M338 60V232M338 80H348M338 104H348M338 128H348M338 152H348M338 176H348M338 200H348" stroke="#000" stroke-opacity=".6" stroke-width="3" fill="none"/>${truck(58, 106)}${truck(262, 310)}</svg>`;
};
const loco = `<svg viewBox="0 0 700 292" role="img" aria-label="Diesel locomotive"><path d="M690 238H706" stroke="#0b0a09" stroke-width="9"/>
<path d="M30 214V176L44 128H128V62L140 48H238L246 62V76H664L672 90V214Z" fill="#171413"/>
<path d="M250 84H664V120H250Z" fill="#24201e"/><path d="M250 124H664V206H250Z" fill="#a01a17"/><path d="M128 128H238V206H40L48 134Z" fill="#a01a17"/>
<path d="M146 66H176V104H146ZM188 66H226V104H188Z" fill="#e8d3be"/><path d="M146 104 176 78V104ZM188 104 226 72V104Z" fill="#fff6e6"/>
<path d="M300 76V60H372V76ZM430 76V56H456V76ZM520 76V62H640V76Z" fill="#0b0a09"/><circle cx="556" cy="69" r="6" fill="#54483f"/><circle cx="604" cy="69" r="6" fill="#54483f"/>
${Array.from({ length: 11 }, (_, i) => `<path d="M${560 + i * 9} 88V116" stroke="#000" stroke-width="4"/>`).join('')}
<path d="M12 206H690V222H12Z" fill="#d8c2ac"/><path d="M12 222H690V236H12Z" fill="#0b0a09"/>
<path d="M18 206V160H122M250 160H684V206M300 160V206M360 160V206M420 160V206M480 160V206M540 160V206M600 160V206M650 160V206M70 160V206" fill="none" stroke="#e8d3be" stroke-width="3"/>
<text x="456" y="183" text-anchor="middle" font-family="Bevan,serif" font-size="54" letter-spacing="6" fill="#e8d3be">JENNY</text><text x="183" y="180" text-anchor="middle" font-family="Bevan,serif" font-size="30" fill="#e8d3be">1140</text>
<path d="M4 222H34V262L-4 272Z" fill="#26211e"/><rect x="262" y="238" width="176" height="36" rx="12" fill="#26211e"/><path d="M272 246H428" stroke="#8c7d70" stroke-width="3"/>
<g class="head"><circle cx="46" cy="146" r="9" fill="#fff6dc"/><path d="M40 146L-330 60V260Z" fill="#fff3cf" opacity=".34"/></g>
${truck(88, 146, 204)}${truck(496, 554, 612)}</svg>`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
const train = $('#train');
train.innerHTML = `<li class="loco"><div class="bob">${loco}</div></li>` + shows.map(([d, c, v], i) => `<li class="car c${i % 5}"><div class="bob" style="--d:-${(i * .17).toFixed(2)}s">${car(i)}<div class="txt"><time datetime="${d}">${day(d)}</time><b>${c}</b><span>${v}</span><button type="button" class="btn ${i % 5 === 1 ? '' : 'line'}" data-c="${c}">Get tickets</button></div></div></li>`).join('');
train.onclick = e => { const c = e.target.dataset?.c; if (c) toast(`Demo site: the ${c} ticket link goes here.`); };
const cars = [...train.children];
const hop = d => { const x = train.scrollLeft, pad = cars[0].offsetLeft, at = cars.map(c => c.offsetLeft - pad); const t = d > 0 ? at.find(a => a > x + 8) : at.findLast(a => a < x - 8); if (t != null) train.scrollTo({ left: t, behavior: still ? 'auto' : 'smooth' }); };
$('#next').onclick = () => hop(1); $('#prev').onclick = () => hop(-1);
train.onkeydown = e => { if (e.target === train && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); hop(e.key === 'ArrowRight' ? 1 : -1); } };
const lag = cars.map(() => ({ x: 0, v: 0 })); let lastX = 0;
function rollTrain() {
  const x = train.scrollLeft, v = clamp(x - lastX, -60, 60); lastX = x;
  train.style.setProperty('--rot', (-x / 21 * 57.3).toFixed(1) + 'deg');
  $('#yfar').style.transform = `translateX(${(-x * .12).toFixed(1)}px)`; $('#ynear').style.transform = `translateX(${(-x * .35).toFixed(1)}px)`;
  lag.forEach((l, i) => { l.v += (v * .22 * Math.min(i, 5) / 5 - l.x) * .14; l.v *= .8; l.x += l.v; cars[i].style.transform = Math.abs(l.x) > .1 ? `translateX(${l.x.toFixed(1)}px)` : ''; });
}

/* ---------- player ---------- */
const tr = $('#tracks'), bars = $('#bars');
tr.innerHTML = Band.songs.map((s, i) => `<li><button type="button" data-i="${i}" aria-pressed="false"><i></i>${s.name}<span>${s.bpm} bpm</span></button></li>`).join('');
let shown = -1; const drawBars = i => { if (i === shown) return; shown = i; const p = Band.parts(i); bars.style.setProperty('--n', p.length); bars.innerHTML = p.map((k, j) => `<button type="button" data-b="${j}" class="${k === 'Chorus' || k === 'Solo' ? 'tall' : ''}" title="${k}" aria-label="Part ${j + 1}, ${k}"></button>`).join(''); };
drawBars(0); Band.onfail(() => toast("That song didn't load. Check your connection and try again."));
let last = 0;
Band.onchange(() => {
  const c = Band.cur; if (c >= 0) { last = c; drawBars(c); }
  tr.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === c));
  $('#record').classList.toggle('playing', c >= 0 && !Band.loading); $('#navplay').textContent = Band.loading ? 'Loading' : c < 0 ? 'Play a riff' : 'Stop the riff';
});
const toggle = i => Band.cur === i ? Band.stop() : Band.start(i);
tr.onclick = e => { const b = e.target.closest('button'); if (b) toggle(+b.dataset.i); };
$('#navplay').onclick = () => Band.cur >= 0 ? Band.stop() : Band.start(last);
bars.onclick = e => { const b = e.target.dataset.b; if (b) Band.start(last, +b); };
$$('.stems button').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', !!Band.mute(b.dataset.s)));

/* ---------- canvases ---------- */
const seen = new Map();
const io = new IntersectionObserver(es => es.forEach(e => seen.set(e.target, e.isIntersecting)), { rootMargin: '80px' });
function fit(c, max = 1.5) {
  const k = Math.min(devicePixelRatio || 1, max), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return k;
}
const cv = ['#face', '#embers', '#scope', '#fire', '#rails'].map($); cv.forEach(c => io.observe(c)); io.observe(train);
const [face, emb, scp, fire, rails] = cv;

/* the face: three grainy printings swapped like stop-motion, plus a red plate that slips */
const plates = [0, 1, 2].map(i => { const o = { red: null, im: new Image() }; o.im.onload = () => {
  const c = document.createElement('canvas'); c.width = 788; c.height = 1072; const x = c.getContext('2d');
  x.drawImage(o.im, 0, 0, 788, 1072); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#d4201c'; x.fillRect(0, 0, 788, 1072); o.red = c; dirty = true; }; o.im.src = `img/face${i}.webp`; return o; });
let energy = 0, held = false, pulse = 0, dirty = true, mx = 0, my = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
function drawFace(t) {
  fit(face, 1.6); const g = face.getContext('2d'), W = face.width, H = face.height, f = Math.floor(t * 9);
  const ready = plates.filter(p => p.red); g.clearRect(0, 0, W, H); if (!ready.length) return;
  const p = ready[still ? 0 : f % ready.length], e = energy, r = rnd(f * 7919 + 13), s = W / 1576;
  const open = 1 + e * .3 + pulse * .045, zoom = 1 + e * .05 + pulse * .015, N = 44, px = mx * -14 * s, py = my * -8 * s;
  const M0 = .46, M1 = .72, grow = (M1 - M0) * (open - 1);      // rows between these stretch: the jaw drops
  const map = y => (y < M0 ? y : y < M1 ? M0 + (y - M0) * open : y + grow) - grow * .38;
  const tears = Array.from({ length: N }, () => e > .15 && r() < .22 + e * .2 ? (r() - .5) * 210 * e * s : 0);
  const layer = (im, iw, ih, ox, oy, a) => {
    g.globalAlpha = a;
    for (let i = 0; i < N; i++) {
      const a0 = i / N, a1 = (i + 1) / N, y0 = map(a0) * H, y1 = map(a1) * H;
      g.drawImage(im, 0, a0 * ih, iw, ih / N, (1 - zoom) * W / 2 + ox + px + tears[i], y0 + oy + py, W * zoom, y1 - y0 + .8);
    }
  };
  const slip = 13 + e * 60 + pulse * 26;
  layer(p.red, 788, 1072, -slip * s, (7 + (still ? 0 : r() * 5)) * s, 1);
  if (e > .3) layer(p.red, 788, 1072, slip * 1.5 * s, -12 * s, .8);
  layer(p.im, 1576, 2144, 0, 0, 1); g.globalAlpha = 1;
}

/* embers */
const E = Array.from({ length: 70 }, () => ({ y: -99 }));
function drawEmbers(t) {
  fit(emb, 1); const g = emb.getContext('2d'), W = emb.width, H = emb.height; g.clearRect(0, 0, W, H);
  E.forEach((p, i) => {
    if (p.y < -10 || p.l <= 0) { p.x = W * (.25 + Math.random() * .6); p.y = p.set ? H * (.72 + Math.random() * .1) : H * Math.random() * .8; p.set = 1; p.v = .5 + Math.random() * 1.5; p.r = 1 + Math.random() * 2.6; p.l = 1; }
    p.y -= p.v * (1 + energy * 7 + pulse); p.x += Math.sin(t * 1.6 + i) * .7 + .25; p.l -= .0028;
    g.globalAlpha = clamp(p.l * 1.6) * (Math.sin(t * 9 + i * 5) > -.6 ? 1 : .35); g.fillStyle = i % 4 ? '#d4201c' : '#e0a52c'; g.save(); g.translate(p.x, p.y); g.rotate(i + t); g.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); g.restore();
  });
}

/* scope */
const buf = new Float32Array(1024);
function drawScope(t) {
  const k = fit(scp, 2), g = scp.getContext('2d'), W = scp.width, H = scp.height; g.fillStyle = '#141211'; g.fillRect(0, 0, W, H);
  const live = Band.wave(buf) && (Band.cur >= 0 || held);
  for (const [col, off, w] of [['#d4201c', 5, 5], ['#e8d3be', 0, 2.5]]) {
    g.strokeStyle = col; g.lineWidth = w * k; g.beginPath();
    for (let i = 0; i <= 220; i++) { const x = i / 220, y = live ? buf[i * 4] * 1.5 : Math.sin(x * 26 + t * 2) * Math.sin(x * 3.14) * .16; g.lineTo(x * W, H / 2 + clamp(y, -1, 1) * H * .44 + off * k); }
    g.stroke();
  }
  const b = Band.bar; [...bars.children].forEach((x, i) => x.classList.toggle('on', i <= b));
}

/* fire: noise cut to flat inks, like the poster's red plate */
const gl = fire.getContext('webgl', { alpha: true, premultipliedAlpha: true }); let U;
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R;uniform float T,E,M;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}
void main(){vec2 u=gl_FragCoord.xy/R;float s=R.x/R.y;vec2 q=vec2(u.x*s*4.2,u.y*1.7);
q.x+=u.y*u.y*.9;float w=b(q*1.3+vec2(0.,-T*.9));vec2 k=q*vec2(1.6,.62)+vec2(w*1.25,-T*1.7);
float f=b(k)*1.12+.24*b(k*vec2(2.6,2.)+4.);float d=abs(u.x-M);float lift=.10*exp(-d*d*22.)+E*.22;
float v=f*1.02-u.y*(1.18-lift*1.6)+.10+lift*.45;float g=(h(floor(gl_FragCoord.xy/1.5)+floor(T*9.))-.5)*.05+(b(gl_FragCoord.xy/9.)-.5)*.07;
float a=smoothstep(.40,.425,v+g);float y=smoothstep(.80,.82,v+g*1.4);float o=smoothstep(1.02,1.04,v+g*2.);
vec3 c=mix(vec3(.831,.125,.11),vec3(.816,.588,.125),y);c=mix(c,vec3(.91,.827,.745),o);gl_FragColor=vec4(c*a,a);}`));
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p');
  const loc = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['R', 'T', 'E', 'M'].map(k => [k, gl.getUniformLocation(P, k)]));
}
function drawFire(t) {
  if (!gl) return; fit(fire, 1); gl.viewport(0, 0, fire.width, fire.height);
  gl.uniform2f(U.R, fire.width, fire.height); gl.uniform1f(U.T, Math.floor(t * 14) / 14); gl.uniform1f(U.E, clamp(energy + pulse * .25)); gl.uniform1f(U.M, mx + .5); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* rails: night track with a headlight that gets closer as you scroll to the end */
const specks = Array.from({ length: 150 }, () => [Math.random() * 2 - 1, Math.random(), Math.random()]);
function drawRails(t) {
  const k = fit(rails, 1.25), g = rails.getContext('2d'), W = rails.width, H = rails.height, thin = W / k < 820, cx = W * (thin ? .5 : .74), hy = H * (thin ? .62 : .4), b = footer.getBoundingClientRect();
  const near = clamp((innerHeight - b.top) / Math.max(b.height, 1)); g.clearRect(0, 0, W, H);
  const Z = z => 1 / z, gw = Math.min(W * .3, 420 * k), at = (x, z) => [cx + x * gw * Z(z), hy + (H - hy) * .92 * Z(z)];
  g.fillStyle = '#1d1a18'; g.beginPath(); g.moveTo(0, hy); for (let i = 0; i <= 60; i++) g.lineTo(i / 60 * W, hy - (12 + 26 * Math.abs(Math.sin(i * 2.3)) + (i % 2) * 20) * k); g.lineTo(W, hy); g.fill();
  const off = (t * 1.5) % .8;
  for (let i = 34; i >= 0; i--) {
    const z = .72 + i * .4 - off * .5; if (z < .6) continue; const [x0, y0] = at(-1.35, z), [x1] = at(1.35, z), th = 26 * k * Z(z), l = clamp(1.25 / z + .04 + near * .22);
    g.fillStyle = `rgb(${(20 + 125 * l) | 0},${(18 + 108 * l) | 0},${(17 + 92 * l) | 0})`; g.fillRect(x0, y0, x1 - x0, th);
  }
  for (const s of [-1, 1]) { const [a, y] = at(s * .96, .6), [c] = at(s * 1.06, .6); g.fillStyle = '#e8d3be'; g.beginPath(); g.moveTo(cx - 1, hy); g.lineTo(cx + 1, hy); g.lineTo(c, y); g.lineTo(a, y); g.fill(); }
  const R = Math.min(50 + near * near * 330, thin ? 210 : 380) * k * (1 + pulse * .12 + Math.sin(t * 23) * .015), y = hy - 14 * k, q = g.createRadialGradient(cx, y, 0, cx, y, R);
  q.addColorStop(0, '#fffdf2'); q.addColorStop(.1, '#fff4d2'); q.addColorStop(.17, 'rgba(255,236,190,.5)'); q.addColorStop(1, 'rgba(255,226,170,0)'); g.fillStyle = q; g.fillRect(cx - R, y - R, R * 2, R * 2);
  g.fillStyle = '#e8d3be'; specks.forEach(([x, z, v]) => { const d = 1 - ((z + t * .22 * (v + .4)) % 1); g.globalAlpha = (1 - d) * .6; g.fillRect(cx + x * W * .55 / (d + .12) * .5, y + (v - .4) * H * .5 / (d + .12), 2.4 * k * (1.2 - d), 2.4 * k * (1.2 - d)); }); g.globalAlpha = 1;
}
const footer = $('footer');

/* ---------- scream ---------- */
const sb = $('#scream'), hero = $('.hero'); let t0 = 0;
const go = () => { if (held) return; held = true; t0 = performance.now(); Band.scream(true); };
const end = () => { if (!held) return; held = false; Band.scream(false); hero.classList.remove('shake'); sb.textContent = 'Hold to scream'; const s = (performance.now() - t0) / 1000; if (s > 1) toast(s > 6 ? `${s.toFixed(1)} seconds. Jenny would be proud.` : `${s.toFixed(1)} seconds. You have more in you.`); };
sb.style.touchAction = 'none'; sb.style.minWidth = '168px';
sb.addEventListener('pointerdown', e => { e.preventDefault(); sb.focus({ preventScroll: true }); go(); });
sb.addEventListener('contextmenu', e => e.preventDefault());
sb.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } });
sb.addEventListener('keyup', end); sb.addEventListener('blur', end);
addEventListener('pointerup', end); addEventListener('pointercancel', end);

/* ---------- shirt ---------- */
$('#sizes').innerHTML = ['S', 'M', 'L', 'XL', '2XL'].map((s, i) => `<span><input type="radio" name="size" id="size-${s}" value="${s}" ${i === 1 ? 'checked' : ''}><label for="size-${s}">${s}</label></span>`).join('');
$('#add').onclick = () => { kick += 9; toast(`Demo shop: one ${$('#sizes input:checked').value} would be in your bag.`); };
const tee = $('#tee'); let kick = 0, ang = 0;
io.observe(tee);
function sway(t) {
  kick += (Math.sin(t * 1.3) * 2.2 - ang) * .05; kick *= .94; ang += kick * .3;
  tee.style.setProperty('--tz', ang.toFixed(2) + 'deg'); tee.style.setProperty('--ty', (mx * 26).toFixed(1) + 'deg'); tee.style.setProperty('--tx', (my * -10).toFixed(1) + 'deg');
}

$('#list').onsubmit = e => { e.preventDefault(); e.target.reset(); toast('Demo form: nothing was sent or saved.'); };

/* ---------- loop ---------- */
const setStill = v => { still = v; root.classList.toggle('still', v); const b = $('#still'); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Resume motion' : 'Pause motion'; dirty = true; };
$('#still').onclick = () => setStill(!still); setStill(still);
addEventListener('resize', () => dirty = true); addEventListener('scroll', () => { if (still) dirty = true; }, { passive: true });
/* sections out of view hold still */
const rest = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '120px' });
$$('section,footer').forEach(s => rest.observe(s));
let faceAt = 0, time = 2, prev = performance.now(), idle = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  const hit = Band.beat();
  if (held) sb.textContent = ((now - t0) / 1000).toFixed(1) + ' seconds';
  if (seen.get(scp) && (Band.cur >= 0 || !still || dirty)) drawScope(still ? 0 : time);
  if (seen.get(train)) rollTrain();
  if (still) { energy = pulse = 0; if (dirty) { dirty = false; drawFace(2); drawFire(2); drawRails(2); drawScope(0); emb.getContext('2d').clearRect(0, 0, emb.width, emb.height); } return; }
  time += dt; energy += ((held ? 1 : 0) - energy) * (held ? .16 : .07); if (energy < .004) energy = 0;
  hero.classList.toggle('shake', energy > .4);
  pulse = Math.max(pulse * .88, hit);
  if (Band.cur < 0 && time - idle > .789 * 2) { idle = time; pulse = Math.max(pulse, .45); }   // slow idle heartbeat
  if (seen.get(face)) { if (time - faceAt > .045) { faceAt = time; drawFace(time); } drawEmbers(time); }
  if (seen.get(fire)) drawFire(time);
  if (seen.get(rails)) drawRails(time);
  if (seen.get(tee)) sway(time);
}
requestAnimationFrame(frame);
}
