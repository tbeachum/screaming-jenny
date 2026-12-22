/* Plays the recorded songs. Each song is four files (guitar, bass, drums, lead)
   started together, so any part can be dropped out of the mix. */
const Band = (() => {
  const PARTS = ['gtr', 'bass', 'drum', 'lead'], on = { gtr: 1, bass: 1, drum: 1, lead: 1 };
  const kind = { I: 'Intro', V: 'Riff', C: 'Chorus', S: 'Solo', D: 'Breakdown', E: 'Ending' };
  const cache = new Map(), stem = {};
  let ac, out, scope, cur = -1, loading = false, job = 0, srcs = [], t0 = 0, hit = 0, change = () => {}, fail = () => {};

  function boot() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      scope = ac.createAnalyser(); scope.fftSize = 1024; scope.connect(ac.destination);
      out = ac.createGain(); out.connect(scope);
      for (const k of PARTS) { stem[k] = ac.createGain(); stem[k].gain.value = on[k]; stem[k].connect(out); }
    }
    return ac.resume();
  }
  const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return ac.decodeAudioData(await r.arrayBuffer()); };
  function load(i) {
    if (!cache.has(i)) {
      const p = Promise.all(PARTS.map(k => get(`audio/${SONGS[i].id}-${k}.mp3`)));
      p.catch(() => cache.delete(i)); cache.set(i, p);
      for (const k of cache.keys()) if (cache.size > 2 && k !== i && k !== cur) cache.delete(k);   // decoded audio is big
    }
    return cache.get(i);
  }
  function cut() { for (const s of srcs) { s.onended = null; try { s.stop(ac.currentTime + .03); } catch {} } srcs = []; }
  async function start(i, part = 0) {
    boot(); const me = ++job; cut(); cur = i; loading = true; change();
    let bufs; try { bufs = await load(i); } catch { if (me === job) { cur = -1; loading = false; change(); fail(); } return; }
    if (me !== job) return;                                  // stopped or switched while loading
    const from = part ? SONGS[i].at[part] : 0, t = ac.currentTime + .06;
    srcs = bufs.map((b, n) => { const s = ac.createBufferSource(); s.buffer = b; s.connect(stem[PARTS[n]]); s.start(t, from); return s; });
    srcs[0].onended = () => start((i + 1) % SONGS.length);
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(1, t + .01);
    t0 = t - from; hit = SONGS[i].hits.findIndex(h => h[0] >= from); loading = false; change();
  }
  function stop() { job++; out?.gain.setTargetAtTime(0, ac.currentTime, .01); cut(); cur = -1; loading = false; change(); }
  const pos = () => cur < 0 || loading ? -1 : ac.currentTime - t0;

  let howl, held = false, wail;                              // guitar feedback for the scream button
  async function scream(go) {
    held = go;
    if (!go) { if (wail) { const { s, g } = wail, t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .16); s.playbackRate.setTargetAtTime(.5, t, .3); s.stop(t + 1.2); wail = null; } return; }
    boot(); howl ||= get('audio/scream.mp3'); let b; try { b = await howl; } catch { howl = null; return; }
    if (!held || wail) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = 2.5; s.loopEnd = 6;
    g.gain.value = .8; s.connect(g).connect(scope); s.start(); wail = { s, g };
  }
  return {
    songs: SONGS, start, stop, scream,
    get cur() { return cur; }, get loading() { return loading; },
    get bar() { const p = pos(); return p < 0 ? -1 : Math.max(0, SONGS[cur].at.findLastIndex(a => a <= p)); },
    parts: i => [...SONGS[i].form].map(c => kind[c]),
    onchange: f => change = f, onfail: f => fail = f,
    mute(k) { on[k] = on[k] ? 0 : 1; if (ac) stem[k].gain.setTargetAtTime(on[k], ac.currentTime, .015); return on[k]; },
    beat() { const p = pos(); let v = 0; if (p < 0 || hit < 0) return 0; const h = SONGS[cur].hits; while (hit < h.length && h[hit][0] <= p) v = Math.max(v, h[hit++][1]); return on.drum ? v : 0; },
    wave(a) { if (!scope) return false; scope.getFloatTimeDomainData(a); return true; },
  };
})();
