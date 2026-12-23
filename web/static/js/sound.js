// Sons sintetizados na hora: nenhum ficheiro para descarregar.

let ctx = null;
let muted = sessionStorage.getItem('muted') === '1';

export const isMuted = () => muted;

export function toggleMute() {
  muted = !muted;
  sessionStorage.setItem('muted', muted ? '1' : '0');
  return muted;
}

// Os browsers só deixam tocar som depois de um gesto do utilizador.
export function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx ??= new Audio();
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, start, length, volume = 0.12, type = 'triangle') {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

function slap(start = 0, volume = 0.35) {
  const length = 0.07;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = 1800;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(ctx.currentTime + start);
}

const SOUNDS = {
  card: () => slap(),
  deal: () => { for (let i = 0; i < 8; i++) slap(i * 0.06, 0.16); },
  turn: () => { tone(660, 0, 0.18); tone(880, 0.1, 0.25); },
  join: () => tone(520, 0, 0.2),
  won: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.35)),
  lost: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.12, 0.35)),
};

export function play(name) {
  if (!muted && ctx?.state === 'running') SOUNDS[name]();
}
