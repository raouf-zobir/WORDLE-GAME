let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.06,
  delay = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Ignore audio errors in restricted environments
  }
}

export function playKeyTick(muted: boolean): void {
  if (muted) return;
  const jitter = 0.96 + Math.random() * 0.08;
  playTone(520 * jitter, 0.045, 'triangle', 0.05);
}

export function playDeleteTick(muted: boolean): void {
  if (muted) return;
  playTone(300, 0.05, 'triangle', 0.045);
}

export function playHintChime(muted: boolean): void {
  if (muted) return;
  playTone(660, 0.09, 'sine', 0.055, 0);
  playTone(880, 0.14, 'sine', 0.055, 0.06);
}

export function playInvalidBuzz(muted: boolean): void {
  if (muted) return;
  playTone(170, 0.08, 'sawtooth', 0.04, 0);
  playTone(145, 0.12, 'sawtooth', 0.04, 0.07);
}

export function playRowReveal(muted: boolean, statuses: ('correct' | 'present' | 'absent')[]): void {
  if (muted) return;
  statuses.forEach((status, i) => {
    const freq = status === 'correct' ? 587 : status === 'present' ? 440 : 262;
    playTone(freq, 0.065, 'triangle', 0.04, i * 0.06);
  });
}

export function playWinFanfare(muted: boolean): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(freq, 0.18, 'triangle', 0.06, i * 0.08);
  });
}

export function playLossTone(muted: boolean): void {
  if (muted) return;
  const notes = [349.23, 311.13, 261.63];
  notes.forEach((freq, i) => {
    playTone(freq, 0.18, 'triangle', 0.05, i * 0.11);
  });
}
