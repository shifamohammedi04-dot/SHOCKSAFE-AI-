export const DEFAULT_HAZARD_PHRASE = 'Warning! Electrical hazard detected. Stay away!';

let activeAudioCtx: AudioContext | null = null;
let buzzerIntervalId: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!activeAudioCtx) {
    activeAudioCtx = new AudioCtx();
  }
  if (activeAudioCtx.state === 'suspended') {
    activeAudioCtx.resume().catch(() => {});
  }
  return activeAudioCtx;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakHazardAlert(
  phrase: string = DEFAULT_HAZARD_PHRASE,
  options: { rate?: number; pitch?: number; volume?: number } = {},
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (!isSpeechSupported()) {
    onStart?.();
    window.setTimeout(() => onEnd?.(), 2400);
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.rate = options.rate ?? 1.02;
    utterance.pitch = options.pitch ?? 1.05;
    utterance.volume = options.volume ?? 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('natural')) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    let ended = false;
    const finish = () => {
      if (!ended) {
        ended = true;
        onEnd?.();
      }
    };

    utterance.onstart = () => onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    // Safety fallback timer in case browser suppresses speech events
    window.setTimeout(finish, 5000);
    window.speechSynthesis.speak(utterance);
    onStart?.();
    return true;
  } catch {
    onStart?.();
    window.setTimeout(() => onEnd?.(), 2000);
    return false;
  }
}

export function stopVoiceAlert(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function playSingleTone(
  frequencyHz: number,
  durationSec: number,
  volume: number,
  wave: OscillatorType = 'sawtooth'
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = wave;
  osc.frequency.setValueAtTime(frequencyHz, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, now);

  const safeGain = Math.max(0.01, Math.min(0.35, volume * 0.28));
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(safeGain, now + 0.02);
  gain.gain.setValueAtTime(safeGain, Math.max(now + 0.03, now + durationSec - 0.03));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.01);
}

export function playBuzzerBurst(
  mode: 'hazard' | 'caution' = 'hazard',
  volume: number = 0.7,
  onDone?: () => void
): void {
  stopBuzzer();

  if (mode === 'caution') {
    playSingleTone(740, 0.14, volume, 'triangle');
    window.setTimeout(() => playSingleTone(740, 0.14, volume, 'triangle'), 210);
    window.setTimeout(() => onDone?.(), 420);
    return;
  }

  // Industrial dual-tone hazard alarm burst (3 cycles)
  let step = 0;
  const triggerCycle = () => {
    playSingleTone(step % 2 === 0 ? 980 : 1240, 0.16, volume, 'sawtooth');
    step += 1;
  };
  triggerCycle();
  buzzerIntervalId = window.setInterval(() => {
    if (step >= 6) {
      stopBuzzer();
      onDone?.();
      return;
    }
    triggerCycle();
  }, 210);
}

export function stopBuzzer(): void {
  if (buzzerIntervalId !== null) {
    window.clearInterval(buzzerIntervalId);
    buzzerIntervalId = null;
  }
}
