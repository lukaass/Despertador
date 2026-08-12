import { SoundPreset } from './sound-generator';

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun, 1 = Mon ... 6 = Sat

export interface AlarmItem {
  id: string;
  time: string; // "HH:mm" in 24h format e.g. "07:30"
  label: string;
  customMessage: string; // Message displayed on desktop & screen
  soundPreset: SoundPreset;
  customAudioName?: string; // Original filename if custom uploaded
  customAudioDataUrl?: string; // base64 / data URL for custom uploaded sound
  volume: number; // 0 to 1
  enabled: boolean;
  repeatDays: DayOfWeek[]; // Empty array means run once
  snoozeDurationMinutes: number; // e.g. 5, 10, 15
  desktopNotification: boolean; // Send browser/Ubuntu system notification
  speakMessage: boolean; // Speak custom message with TTS
  requireMathPuzzle: boolean; // Require solving a math challenge to stop
  aiMotivationOnTrigger: boolean; // Fetch AI motivative speech when alarm rings
  createdAt: number;
}

export interface PresetQuickAlarm {
  title: string;
  minutes: number;
  label: string;
  customMessage: string;
  soundPreset: SoundPreset;
  iconName: string;
}

export const DAYS_MAP: { id: DayOfWeek; short: string; full: string }[] = [
  { id: 1, short: 'Seg', full: 'Segunda-feira' },
  { id: 2, short: 'Ter', full: 'Terça-feira' },
  { id: 3, short: 'Qua', full: 'Quarta-feira' },
  { id: 4, short: 'Qui', full: 'Quinta-feira' },
  { id: 5, short: 'Sex', full: 'Sexta-feira' },
  { id: 6, short: 'Sáb', full: 'Sábado' },
  { id: 0, short: 'Dom', full: 'Domingo' },
];

export const DEFAULT_ALARMS: AlarmItem[] = [
  {
    id: 'default-1',
    time: '07:00',
    label: 'Despertar Matinal',
    customMessage: 'Bom dia! Hora de tomar um café e iniciar o dia no Ubuntu!',
    soundPreset: 'gentle_chime',
    volume: 0.8,
    enabled: true,
    repeatDays: [1, 2, 3, 4, 5], // Mon-Fri
    snoozeDurationMinutes: 5,
    desktopNotification: true,
    speakMessage: true,
    requireMathPuzzle: false,
    aiMotivationOnTrigger: true,
    createdAt: Date.now(),
  },
  {
    id: 'default-2',
    time: '14:00',
    label: 'Lembrete de Foco & Reunião',
    customMessage: 'Atenção: Revisão do projeto e alinhamento de tarefas agora!',
    soundPreset: 'radar_beep',
    volume: 0.9,
    enabled: false,
    repeatDays: [],
    snoozeDurationMinutes: 5,
    desktopNotification: true,
    speakMessage: false,
    requireMathPuzzle: false,
    aiMotivationOnTrigger: false,
    createdAt: Date.now() - 1000,
  },
];
