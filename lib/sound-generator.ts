// Web Audio API Synthesizer for Alarms

let audioCtx: AudioContext | null = null;
let currentLoopInterval: number | null = null;
let currentCustomAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export type SoundPreset = 'classic_digital' | 'gentle_chime' | 'radar_beep' | 'rooster_synth' | 'melodic_arpeggio' | 'siren_urgent' | 'custom_file';

export const SOUND_PRESETS: { id: SoundPreset; name: string; description: string }[] = [
  { id: 'classic_digital', name: 'Digital Clássico (Beep Beep)', description: 'O som tradicional de relógio de mola ou digital' },
  { id: 'gentle_chime', name: 'Sinos Suaves (Suave)', description: 'Sons harmônicos e calmos para acordar sem susto' },
  { id: 'radar_beep', name: 'Radar Ubuntu (Intermitente)', description: 'Tom moderno e ritmado estilo radar de alerta' },
  { id: 'melodic_arpeggio', name: 'Arpejo Motivacional', description: 'Sequência musical ascendente e animada' },
  { id: 'rooster_synth', name: 'Cantar do Galo (Sintetizado)', description: 'Tom divertido simulando o cantar do galo' },
  { id: 'siren_urgent', name: 'Sirene de Urgência', description: 'Para quem tem dificuldade extrema para acordar' },
  { id: 'custom_file', name: 'Arquivo de Áudio Personalizado (MP3/WAV)', description: 'Carregue seu próprio áudio do computador' },
];

export function playSoundSample(preset: SoundPreset, volume = 0.8, customAudioDataUrl?: string): void {
  stopAlarmSound();
  playSingleToneBurst(preset, volume, customAudioDataUrl);
}

export function startLoopingAlarmSound(preset: SoundPreset, volume = 0.8, customAudioDataUrl?: string): void {
  stopAlarmSound();

  if (preset === 'custom_file' && customAudioDataUrl) {
    try {
      const audio = new Audio(customAudioDataUrl);
      audio.loop = true;
      audio.volume = Math.min(1, Math.max(0, volume));
      audio.play().catch((err) => console.error('Audio play error:', err));
      currentCustomAudio = audio;
      return;
    } catch (err) {
      console.error('Failed to play custom audio file:', err);
    }
  }

  // Web Audio synth loop
  playSingleToneBurst(preset, volume, customAudioDataUrl);
  const intervalMs = preset === 'siren_urgent' ? 1200 : preset === 'classic_digital' ? 1000 : 1800;

  currentLoopInterval = window.setInterval(() => {
    playSingleToneBurst(preset, volume, customAudioDataUrl);
  }, intervalMs);
}

export function stopAlarmSound(): void {
  if (currentLoopInterval !== null) {
    clearInterval(currentLoopInterval);
    currentLoopInterval = null;
  }
  if (currentCustomAudio) {
    currentCustomAudio.pause();
    currentCustomAudio.currentTime = 0;
    currentCustomAudio = null;
  }
}

function playSingleToneBurst(preset: SoundPreset, volume: number, customAudioDataUrl?: string) {
  if (preset === 'custom_file' && customAudioDataUrl) {
    if (!currentCustomAudio) {
      const audio = new Audio(customAudioDataUrl);
      audio.volume = Math.min(1, Math.max(0, volume));
      audio.play().catch(console.error);
    }
    return;
  }

  try {
    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.min(1, Math.max(0, volume)), ctx.currentTime);
    masterGain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (preset) {
      case 'classic_digital': {
        // Double beep: beep beep
        [0, 0.15].forEach((offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(2093, now + offset); // C7
          gain.gain.setValueAtTime(0.3, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + offset);
          osc.stop(now + offset + 0.09);
        });
        break;
      }

      case 'radar_beep': {
        // 3 fast pulses
        [0, 0.12, 0.24].forEach((offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1760, now + offset); // A6
          gain.gain.setValueAtTime(0.4, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + offset);
          osc.stop(now + offset + 0.08);
        });
        break;
      }

      case 'gentle_chime': {
        // Chord E5 - G#5 - B5
        const freqs = [659.25, 830.61, 987.77];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.1);
          gain.gain.setValueAtTime(0.25, now + idx * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 1.2);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + idx * 0.1);
          osc.stop(now + idx * 0.1 + 1.3);
        });
        break;
      }

      case 'melodic_arpeggio': {
        // C5 - E5 - G5 - C6
        const freqs = [523.25, 659.25, 783.99, 1046.5];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.09);
          gain.gain.setValueAtTime(0.35, now + idx * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.3);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + idx * 0.09);
          osc.stop(now + idx * 0.09 + 0.35);
        });
        break;
      }

      case 'rooster_synth': {
        // Cock-a-doodle-doo tone emulation
        const notes = [
          { f: 440, d: 0.15, delay: 0 },
          { f: 554.37, d: 0.15, delay: 0.15 },
          { f: 659.25, d: 0.15, delay: 0.3 },
          { f: 880, d: 0.5, delay: 0.45 },
        ];
        notes.forEach(({ f, d, delay }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, now + delay);
          gain.gain.setValueAtTime(0.25, now + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, now + delay + d);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + delay);
          osc.stop(now + delay + d + 0.05);
        });
        break;
      }

      case 'siren_urgent': {
        // Pitch sweep siren
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1400, now + 0.4);
        osc.frequency.linearRampToValueAtTime(600, now + 0.8);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.95);
        break;
      }
    }
  } catch (err) {
    console.error('Web Audio Synth Error:', err);
  }
}

/** Speak text out loud using browser Web Speech API */
export function speakTextMessage(message: string): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // stop any ongoing speech
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
}
