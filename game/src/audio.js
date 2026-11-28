// Gobble Dash — every sound is synthesized with WebAudio: no audio files, no
// network, just oscillators, a noise buffer and a little envelope shaping.
export function makeGobbleAudio() {
  let audioCtx = null;
  let masterGain = null;
  let muted = false;
  let musicTimer = 0;
  let musicStep = 0;

  const ensureCtx = () => {
    if (audioCtx !== null) return audioCtx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    const noAudioCtx = null;
    if (Ctor === undefined) return noAudioCtx;
    audioCtx = new Ctor();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
    return audioCtx;
  };

  const unlock = () => {
    const ctx = ensureCtx();
    if (ctx !== null && ctx.state === 'suspended') ctx.resume();
  };

  const tone = (freq, dur, type, vol, slideTo) => {
    if (muted === true) return;
    const ctx = ensureCtx();
    if (ctx === null) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  };

  const noiseBurst = (dur, vol, lowFreq) => {
    if (muted === true) return;
    const ctx = ensureCtx();
    if (ctx === null) return;
    const length = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      channel[index] = (Math.random() * 2 - 1) * (1 - index / length);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start();
  };

  const gobble = () => {
    const notes = [420, 360, 300, 260, 340, 280];
    notes.forEach((freq, index) => {
      window.setTimeout(() => tone(freq, 0.09, 'square', 0.16, freq * 0.8), index * 70);
    });
  };

  const cluck = () => {
    tone(520, 0.07, 'square', 0.12, 380);
    window.setTimeout(() => tone(470, 0.06, 'square', 0.1, 360), 80);
  };

  const jumpBoing = () => {
    tone(280, 0.16, 'sine', 0.2, 620);
  };

  const landThud = () => {
    noiseBurst(0.09, 0.16, 500);
    tone(120, 0.08, 'sine', 0.14, 70);
  };

  const cornBlip = (combo) => {
    const base = 660 + Math.min(combo, 12) * 28;
    tone(base, 0.09, 'triangle', 0.18, base * 1.4);
  };

  const goldenDash = () => {
    noiseBurst(0.35, 0.2, 3200);
    tone(880, 0.3, 'sawtooth', 0.08, 1760);
  };

  const hitThud = () => {
    noiseBurst(0.22, 0.3, 700);
    tone(160, 0.25, 'sawtooth', 0.2, 60);
  };

  const farmerGrunt = () => {
    tone(140, 0.18, 'sawtooth', 0.16, 90);
    window.setTimeout(() => tone(120, 0.14, 'sawtooth', 0.12, 80), 140);
  };

  const lungeWhoosh = () => {
    noiseBurst(0.28, 0.22, 1800);
  };

  const hideRustle = () => {
    noiseBurst(0.18, 0.1, 2400);
  };

  const spottedSting = () => {
    tone(220, 0.12, 'square', 0.16, 220);
    window.setTimeout(() => tone(330, 0.14, 'square', 0.16, 330), 110);
    window.setTimeout(() => tone(440, 0.2, 'square', 0.16, 440), 220);
  };

  const escapeJingle = () => {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, index) => {
      window.setTimeout(() => tone(freq, 0.22, 'triangle', 0.2), index * 130);
    });
  };

  const caughtSting = () => {
    const notes = [392, 370, 349, 311];
    notes.forEach((freq, index) => {
      window.setTimeout(() => tone(freq, 0.3, 'sawtooth', 0.14), index * 170);
    });
  };

  const milestoneDing = () => {
    tone(1047, 0.14, 'triangle', 0.16);
    window.setTimeout(() => tone(1319, 0.18, 'triangle', 0.14), 110);
  };

  // A light plucked tune, pentatonic, one note per beat while running.
  const MUSIC_NOTES = [262, 294, 330, 392, 440, 392, 330, 294];
  const musicTick = (delta, playing) => {
    if (playing === false) return;
    musicTimer += delta;
    if (musicTimer < 0.42) return;
    musicTimer = 0;
    const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
    musicStep += 1;
    tone(note, 0.3, 'triangle', 0.05);
  };

  const toggleMute = () => {
    muted = muted === false;
    return muted;
  };

  return {
    unlock, gobble, cluck, jumpBoing, landThud, cornBlip, goldenDash,
    hitThud, farmerGrunt, lungeWhoosh, hideRustle, spottedSting,
    escapeJingle, caughtSting, milestoneDing, musicTick, toggleMute,
  };
}
