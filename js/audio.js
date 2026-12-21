// Underwater Vacuum, Sonar, Seal-Break & Achievement Web Audio Synth
let ctx = null;
let enabled = true;
let noiseBuf = null;
let lastClean = 0;

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (ctx && !noiseBuf) {
    const len = Math.floor(ctx.sampleRate * 0.3);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

export function toggleAudio() {
  enabled = !enabled;
  return enabled;
}

export function playClean(kind = 'trash') {
  if (!enabled) return;
  const ac = unlockAudio();
  if (!ac) return;
  const now = ac.currentTime;
  if (now - lastClean < 0.045) return;
  lastClean = now;

  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = kind === 'barrel' ? 'triangle' : 'sine';
  const f1 = kind === 'oil' ? 240 : kind === 'barrel' ? 320 : 420;
  const f2 = kind === 'oil' ? 560 : kind === 'barrel' ? 180 : 880;
  o.frequency.setValueAtTime(f1 * (0.92 + Math.random() * 0.16), now);
  o.frequency.exponentialRampToValueAtTime(f2, now + 0.085);
  g.gain.setValueAtTime(0.16, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
  o.connect(g);
  g.connect(ac.destination);
  o.start(now);
  o.stop(now + 0.1);

  if (noiseBuf) {
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ac.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 1100;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.09, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(ac.destination);
    src.start(now);
    src.stop(now + 0.08);
  }
}

export function playSealBreak() {
  if (!enabled) return;
  const ac = unlockAudio();
  if (!ac) return;
  const now = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(140, now);
  o.frequency.exponentialRampToValueAtTime(38, now + 0.45);
  g.gain.setValueAtTime(0.24, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  o.connect(g);
  g.connect(ac.destination);
  o.start(now);
  o.stop(now + 0.52);

  [440, 554, 659, 880].forEach((f, i) => {
    const c = ac.createOscillator();
    const cg = ac.createGain();
    c.type = 'sine';
    c.frequency.setValueAtTime(f, now + 0.18 + i * 0.07);
    cg.gain.setValueAtTime(0.11, now + 0.18 + i * 0.07);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.35 + i * 0.07);
    c.connect(cg);
    cg.connect(ac.destination);
    c.start(now + 0.18 + i * 0.07);
    c.stop(now + 0.36 + i * 0.07);
  });
}

export function playLoreFound() {
  if (!enabled) return;
  const ac = unlockAudio();
  if (!ac) return;
  const now = ac.currentTime;
  [587, 880, 1175].forEach((f, i) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, now + i * 0.09);
    g.gain.setValueAtTime(0.14, now + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.28);
    o.connect(g);
    g.connect(ac.destination);
    o.start(now + i * 0.09);
    o.stop(now + i * 0.09 + 0.3);
  });
}

export function playBuy() {
  if (!enabled) return;
  const ac = unlockAudio();
  if (!ac) return;
  const now = ac.currentTime;
  [523, 659, 784].forEach((f, i) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, now + i * 0.05);
    g.gain.setValueAtTime(0.12, now + i * 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.12);
    o.connect(g);
    g.connect(ac.destination);
    o.start(now + i * 0.05);
    o.stop(now + i * 0.05 + 0.13);
  });
}
