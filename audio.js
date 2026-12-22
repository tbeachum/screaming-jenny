/* The band: a small Web Audio synth. Riffs are 32 sixteenth-notes (two bars).
   number = semitones from low C, "." = let it ring, "-" = rest */
const Band = (() => {
  const songs = [
    { name: 'Trestle Burner', bpm: 76, swing: .16, riff: '0 . . 0 - 3 . 5 . . 6 5 3 . 0 - 0 . . 0 - 3 . 5 . . 3 . -2 . . -',
      kick: 'x..x...x..x...x.', snare: '....x.......x..o', hat: 'x.x.x.x.x.x.x.x.' },
    { name: 'Low Iron', bpm: 62, swing: 0, riff: '0 . . . . . 1 . 0 . . . -2 . . . 0 . . . . . 6 . 5 . 3 . 1 . . .',
      kick: 'x.....x...x.....', snare: '........x.......', hat: 'x...x...x...x...' },
    { name: 'Coal Dust Sermon', bpm: 92, swing: .28, riff: '0 - 0 3 - 0 5 . - 0 6 5 3 - 0 - 0 - 0 3 - 0 7 . 5 . 3 . 0 . -2 .',
      kick: 'x.x..x....x..x..', snare: '....x..o.o..x...', hat: 'x.xxx.xxx.xxx.xx' },
    { name: 'Eleven Forty Northbound', bpm: 108, swing: .08, riff: '0 0 - 0 0 - 0 . 3 . 5 . 3 . 0 . 0 0 - 0 0 - 0 . 8 . 7 . 3 . 5 .',
      kick: 'xx.xx.x.x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' },
  ].map(s => ({ ...s, riff: s.riff.split(' ') }));

  const BARS = 16, hits = [];            // hits = scheduled drum strikes, read by the visuals
  const on = { gtr: 1, bass: 1, drum: 1, horn: 1 };
  let ac, bus, stem = {}, drive, noise, scope, timer, cur = -1, step = 0, next = 0, change = () => {};
  const hz = n => 65.41 * 2 ** (n / 12);

  function boot() {
    if (ac) return ac.resume();
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    scope = ac.createAnalyser(); scope.fftSize = 1024;
    bus = ac.createGain(); bus.gain.value = .62; bus.connect(comp).connect(scope).connect(ac.destination);
    for (const k in on) { stem[k] = ac.createGain(); stem[k].gain.value = on[k]; stem[k].connect(bus); }
    // fuzz pedal into a speaker cabinet
    drive = ac.createGain(); drive.gain.value = 5;
    const fuzz = ac.createWaveShaper(), c = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) { const x = i / 1024 - 1; c[i] = Math.tanh(x * 3.2 + .12) * .9; }
    fuzz.curve = c; fuzz.oversample = '2x';
    const f = (t, q, fr, g = 0) => { const b = ac.createBiquadFilter(); b.type = t; b.frequency.value = fr; b.Q.value = q; b.gain.value = g; return b; };
    const amp = ac.createGain(); amp.gain.value = .3;
    drive.connect(fuzz).connect(f('highpass', .7, 75)).connect(f('peaking', 1, 620, 5)).connect(f('peaking', 1, 1700, 3)).connect(f('lowpass', .8, 3000)).connect(f('lowpass', .7, 4200)).connect(amp).connect(stem.gtr);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac.resume();
  }
  const osc = (type, f, t, len, out, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(out); o.start(t); o.stop(t + len + .1); return o; };
  const env = (t, a, len, out, rel = .05) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .005); g.gain.setTargetAtTime(a * .6, t + .02, .25); g.gain.setTargetAtTime(0, t + len, rel / 3); g.connect(out); return g; };
  const hiss = (t, a, len, type, fr, out) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.value = fr; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len); };

  const guitar = (t, n, len) => { const g = env(t, .16, len, drive); for (const [i, det] of [[0, -7], [0, 8], [7, -4], [12, 5]]) osc('sawtooth', hz(n + i), t, len, g, det); };
  const bass = (t, n, len) => {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.setTargetAtTime(320, t, .12);
    lp.connect(stem.bass); const g = env(t, .3, len, lp); osc('sawtooth', hz(n - 12), t, len, g); osc('sine', hz(n - 12), t, len, g);
  };
  const kick = t => { const g = ac.createGain(); g.gain.setValueAtTime(.95, t); g.gain.exponentialRampToValueAtTime(.001, t + .34); g.connect(stem.drum); const o = osc('sine', 150, t, .34, g); o.frequency.exponentialRampToValueAtTime(44, t + .11); hiss(t, .2, .02, 'highpass', 1800, stem.drum); };
  const snare = (t, v) => { hiss(t, .62 * v, .22, 'bandpass', 1900, stem.drum); hiss(t, .25 * v, .13, 'highpass', 5000, stem.drum); const g = ac.createGain(); g.gain.setValueAtTime(.42 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .13); g.connect(stem.drum); osc('triangle', 188, t, .13, g); };
  function horn(t, len, out, v = .05) {
    const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .12); g.gain.setValueAtTime(v, t + len); g.gain.linearRampToValueAtTime(0, t + len + .3);
    lp.connect(g).connect(out);
    for (const n of [24, 27, 31, 34]) { const o = osc('sawtooth', hz(n) * .97, t, len + .3, lp, n % 5); o.frequency.linearRampToValueAtTime(hz(n), t + .16); o.frequency.setValueAtTime(hz(n), t + len); o.frequency.linearRampToValueAtTime(hz(n) * .93, t + len + .3); }
  }

  function play(s, st, t) {
    const bar = st >> 4, i = st & 15, six = 60 / s.bpm / 4;
    t += (i & 1) * s.swing * six;
    const gtr = bar !== 8 && bar !== 9, band = bar > 1;
    const n = s.riff[st & 31];
    if (n !== '.' && n !== '-') {
      let len = 1; while ((st & 31) + len < 32 && s.riff[(st & 31) + len] === '.') len++;
      const d = len * six * .94;
      if (gtr) guitar(t, +n, d);
      if (band) bass(t, +n, d);
    }
    if (band) {
      if (s.kick[i] === 'x') { kick(t); hits.push([t, 1]); }
      if (s.snare[i] !== '.') { snare(t, s.snare[i] === 'x' ? 1 : .25); if (s.snare[i] === 'x') hits.push([t, .7]); }
      if (s.hat[i] === 'x') hiss(t, i % 4 ? .09 : .16, i % 4 ? .05 : .12, 'highpass', 7200, stem.drum);
      if ((st === 32 || st === 160)) hiss(t, .4, 1.8, 'highpass', 4200, stem.drum);
      if (bar === 15 && i > 11) snare(t, .8);
    } else if (i % 4 === 0) { hiss(t, .1, .05, 'highpass', 7000, stem.drum); hits.push([t, .5]); }
    if (st === 32 || st === 128 || st === 160) horn(t, six * 11, stem.horn);
  }
  function tick() {
    while (next < ac.currentTime + .14) {
      if (step >= BARS * 16) { cur = (cur + 1) % songs.length; step = 0; change(); }
      play(songs[cur], step++, next); next += 60 / songs[cur].bpm / 4;
    }
  }
  function start(i, bar = 0) {
    boot(); clearInterval(timer);
    bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(.62, ac.currentTime, .01);
    cur = i; step = bar * 16; next = ac.currentTime + .07; hits.length = 0;
    timer = setInterval(tick, 30); tick(); change();
  }
  function stop() { clearInterval(timer); cur = -1; hits.length = 0; bus.gain.setTargetAtTime(0, ac.currentTime, .05); change(); }

  let wail;
  function scream(go) {
    if (go) {
      boot(); const t = ac.currentTime, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .25); g.connect(scope);
      const src = ac.createGain(); src.gain.value = .5;
      for (const [fr, q, a] of [[950, 6, 1], [1500, 8, .8], [2900, 9, .55]]) { const b = ac.createBiquadFilter(), v = ac.createGain(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; v.gain.value = a; src.connect(b).connect(v).connect(g); }
      const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; const ng = ac.createGain(); ng.gain.value = .5; n.connect(ng).connect(src); n.start();
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 7; lg.gain.value = 26; lfo.connect(lg); lfo.start();
      const os = [0, 14, -19].map(d => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; o.frequency.setValueAtTime(310, t); o.frequency.exponentialRampToValueAtTime(690, t + .5); o.frequency.linearRampToValueAtTime(800, t + 4); lg.connect(o.frequency); o.connect(src); o.start(); return o; });
      wail = { g, all: [n, lfo, ...os], os };
    } else if (wail) {
      const t = ac.currentTime; wail.g.gain.cancelScheduledValues(t); wail.g.gain.setTargetAtTime(0, t, .12);
      wail.os.forEach(o => { o.frequency.cancelScheduledValues(t); o.frequency.setTargetAtTime(260, t, .2); }); wail.all.forEach(n => n.stop(t + .9)); wail = null;
    }
  }
  return {
    songs, BARS, on, start, stop, scream,
    get cur() { return cur; },
    get bar() { return cur < 0 ? -1 : Math.min(BARS - 1, Math.max(0, step - 1) >> 4); },
    onchange: f => change = f,
    mute(k) { on[k] = on[k] ? 0 : 1; if (ac) stem[k].gain.setTargetAtTime(on[k], ac.currentTime, .015); return on[k]; },
    beat() { let v = 0; while (ac && hits.length && hits[0][0] <= ac.currentTime) v = Math.max(v, hits.shift()[1]); return on.drum ? v : 0; },
    wave(a) { if (!scope) return false; scope.getFloatTimeDomainData(a); return true; },
  };
})();
