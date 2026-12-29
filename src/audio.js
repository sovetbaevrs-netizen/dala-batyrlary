// =============================================================================
//  ДАЛА БАТЫРЛАРЫ 3D — Offline Kazakh Audio Engine (Dombra, Qobyz & Battle SFX)
// =============================================================================
window.DALA_AUDIO = (() => {
  let ctx = null, masterGain = null, musicTimer = null, currentTrack = 'none';
  const prefs = { music: true, sfx: true, vibro: true };

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }

  function buzz(ms) {
    if (!prefs.vibro) return;
    try { navigator.vibrate?.(ms); } catch (_) {}
  }

  // Plucked dombra-like tone (warm woody attack + pentatonic resonance)
  function pluck(freq, dur = 0.38, vol = 0.08) {
    if (!prefs.music || !ensure()) return;
    const t = ctx.currentTime;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    o1.type = 'triangle'; o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2, t);
    f.type = 'lowpass'; f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(380, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(masterGain);
    o1.start(t); o2.start(t); o1.stop(t + dur); o2.stop(t + dur);
  }

  // Bowed qobyz drone pad
  function qobyz(freq, dur = 1.6, vol = 0.04) {
    if (!prefs.music || !ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t);
    f.type = 'bandpass'; f.frequency.setValueAtTime(freq * 2.4, t); f.Q.value = 2.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(f); f.connect(g); g.connect(masterGain);
    o.start(t); o.stop(t + dur);
  }

  // Noise burst for steel clash / wind / hooves
  function noise(dur = 0.12, freq = 1400, vol = 0.08, q = 1.2) {
    if (!prefs.sfx || !ensure()) return;
    const sr = ctx.sampleRate, buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(masterGain);
    src.start();
  }

  function tone(f0, f1, dur, type = 'triangle', vol = 0.08) {
    if (!prefs.sfx || !ensure()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(masterGain); o.start(t); o.stop(t + dur);
  }

  // Pentatonic Kazakh-inspired steppe kui motifs
  const MENU_NOTES = [196, 220, 261.6, 293.7, 329.6, 293.7, 261.6, 220, 196, 146.8, 196, 220];
  const BATTLE_NOTES = [196, 196, 293.7, 261.6, 196, 220, 261.6, 329.6, 293.7, 261.6, 220, 196];
  const BOSS_NOTES = [146.8, 146.8, 220, 174.6, 146.8, 261.6, 220, 196, 174.6, 146.8, 130.8, 146.8];

  function playMusic(track) {
    if (track === currentTrack) return;
    currentTrack = track;
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (!prefs.music || track === 'none') return;
    let step = 0;
    const bpm = track === 'boss' ? 148 : track === 'battle' ? 132 : 84;
    const notes = track === 'boss' ? BOSS_NOTES : track === 'battle' ? BATTLE_NOTES : MENU_NOTES;
    musicTimer = setInterval(() => {
      if (!prefs.music || !ctx || ctx.state !== 'running') return;
      const n = notes[step % notes.length];
      pluck(n, track === 'menu' ? 0.58 : 0.28, track === 'menu' ? 0.055 : 0.068);
      if (step % 2 === 0 && track !== 'menu') pluck(n * 0.5, 0.22, 0.045);
      if (step % 6 === 0) qobyz(track === 'boss' ? 73.4 : 98, 1.55, track === 'menu' ? 0.025 : 0.036);
      step++;
    }, Math.round(60000 / bpm / (track === 'menu' ? 1 : 2)));
  }

  return {
    prefs, ensure, buzz, playMusic,
    pause() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    ui() { tone(440, 620, 0.055, 'sine', 0.045); buzz(10); },
    slash(heavy) {
      noise(heavy ? 0.16 : 0.09, heavy ? 900 : 1900, heavy ? 0.13 : 0.08, 1.8);
      tone(heavy ? 220 : 380, heavy ? 62 : 120, heavy ? 0.15 : 0.08, 'sawtooth', heavy ? 0.07 : 0.04);
      buzz(heavy ? 26 : 10);
    },
    hit(heavy, crit) {
      noise(heavy || crit ? 0.14 : 0.07, crit ? 2800 : 1200, heavy || crit ? 0.14 : 0.09, 2.2);
      tone(crit ? 680 : heavy ? 140 : 210, 44, heavy ? 0.16 : 0.09, 'square', heavy || crit ? 0.1 : 0.06);
      buzz(crit ? 35 : heavy ? 28 : 14);
    },
    block() {
      noise(0.11, 3400, 0.14, 4.5);
      tone(980, 420, 0.12, 'triangle', 0.09);
      buzz(22);
    },
    bow() {
      tone(520, 180, 0.09, 'triangle', 0.07);
      noise(0.06, 2200, 0.06, 3.0);
    },
    hurt() { tone(155, 55, 0.16, 'sawtooth', 0.1); buzz(42); },
    jump() { tone(210, 450, 0.12, 'sine', 0.055); buzz(8); },
    dodge() { noise(0.14, 700, 0.09, 0.8); buzz(12); },
    ult() {
      tone(98, 460, 0.28, 'sawtooth', 0.12);
      noise(0.32, 1100, 0.14, 1.2);
      setTimeout(() => tone(540, 72, 0.42, 'triangle', 0.13), 140);
      buzz([40, 30, 60]);
    },
    levelUp() { [392, 494, 587, 784].forEach((f, i) => setTimeout(() => pluck(f, 0.4, 0.08), i * 80)); buzz(30); },
    win() { [293.7, 392, 494, 587.3, 784].forEach((f, i) => setTimeout(() => { pluck(f, 0.55, 0.09); tone(f * 0.5, f * 0.5, 0.4, 'triangle', 0.05); }, i * 105)); buzz([30, 40, 70]); }
  };
})();
