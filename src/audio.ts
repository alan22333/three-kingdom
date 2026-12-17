let audioCtx: AudioContext | null = null;
let soundOn = true;

export type SoundName =
  | 'click'
  | 'select'
  | 'play'
  | 'flip'
  | 'buff'
  | 'afflict'
  | 'destroy'
  | 'snap'
  | 'win'
  | 'lose'
  | 'stamp';

export function setSoundEnabled(enabled: boolean): void {
  soundOn = enabled;
}

function getContext(): AudioContext | null {
  if (!soundOn || typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  endFreq?: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const t0 = ctx.currentTime + start;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function noise(ctx: AudioContext, start: number, duration: number, volume: number): void {
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  source.buffer = buffer;
  source.connect(gain).connect(filter).connect(ctx.destination);
  source.start(ctx.currentTime + start);
}

export function playSound(name: SoundName): void {
  const ctx = getContext();
  if (!ctx) return;
  switch (name) {
    case 'click':
      tone(ctx, 440, 0, 0.05, 'sine', 0.035);
      break;
    case 'select':
      tone(ctx, 330, 0, 0.07, 'triangle', 0.045, 390);
      break;
    case 'play':
      tone(ctx, 150, 0, 0.18, 'sine', 0.11, 58);
      noise(ctx, 0, 0.08, 0.05);
      break;
    case 'flip':
      tone(ctx, 620, 0, 0.32, 'triangle', 0.05);
      tone(ctx, 930, 0.02, 0.28, 'sine', 0.03);
      break;
    case 'buff':
      tone(ctx, 640, 0, 0.1, 'triangle', 0.045);
      tone(ctx, 860, 0.08, 0.12, 'triangle', 0.045);
      break;
    case 'afflict':
      tone(ctx, 280, 0, 0.14, 'sawtooth', 0.025, 150);
      break;
    case 'destroy':
      tone(ctx, 190, 0, 0.28, 'sawtooth', 0.05, 44);
      noise(ctx, 0, 0.2, 0.07);
      break;
    case 'snap':
      tone(ctx, 1320, 0, 0.12, 'sine', 0.04);
      tone(ctx, 1760, 0.05, 0.16, 'sine', 0.035);
      break;
    case 'stamp':
      tone(ctx, 92, 0, 0.3, 'sine', 0.1, 48);
      noise(ctx, 0, 0.12, 0.05);
      break;
    case 'win':
      [392, 440, 523, 587, 784].forEach((f, i) => tone(ctx, f, i * 0.11, 0.35, 'triangle', 0.05));
      break;
    case 'lose':
      [392, 330, 294, 220].forEach((f, i) => tone(ctx, f, i * 0.14, 0.4, 'sine', 0.05));
      break;
    default:
      break;
  }
}
