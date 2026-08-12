'use client';

import React, { useState, useRef } from 'react';
import { AlarmItem, DAYS_MAP, DayOfWeek } from '@/lib/types';
import { SOUND_PRESETS, SoundPreset, playSoundSample, stopAlarmSound } from '@/lib/sound-generator';
import { X, Volume2, Upload, Play, Square, MessageSquare, Bell, Sparkles, BrainCircuit, Mic, Check } from 'lucide-react';

interface AlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (alarm: AlarmItem) => void;
  editingAlarm?: AlarmItem | null;
}

export const AlarmModal: React.FC<AlarmModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingAlarm,
}) => {
  const [time, setTime] = useState(editingAlarm?.time || '08:00');
  const [label, setLabel] = useState(editingAlarm?.label || 'Novo Despertador');
  const [customMessage, setCustomMessage] = useState(
    editingAlarm?.customMessage || 'Hora de iniciar as atividades no Ubuntu!'
  );
  const [soundPreset, setSoundPreset] = useState<SoundPreset>(editingAlarm?.soundPreset || 'classic_digital');
  const [customAudioName, setCustomAudioName] = useState<string | undefined>(editingAlarm?.customAudioName);
  const [customAudioDataUrl, setCustomAudioDataUrl] = useState<string | undefined>(editingAlarm?.customAudioDataUrl);
  const [volume, setVolume] = useState(editingAlarm?.volume ?? 0.8);
  const [repeatDays, setRepeatDays] = useState<DayOfWeek[]>(editingAlarm?.repeatDays || [1, 2, 3, 4, 5]);
  const [snoozeDurationMinutes, setSnoozeDurationMinutes] = useState(editingAlarm?.snoozeDurationMinutes || 5);
  const [desktopNotification, setDesktopNotification] = useState(editingAlarm?.desktopNotification ?? true);
  const [speakMessage, setSpeakMessage] = useState(editingAlarm?.speakMessage ?? false);
  const [requireMathPuzzle, setRequireMathPuzzle] = useState(editingAlarm?.requireMathPuzzle ?? false);
  const [aiMotivationOnTrigger, setAiMotivationOnTrigger] = useState(editingAlarm?.aiMotivationOnTrigger ?? false);

  const [isPlayingTest, setIsPlayingTest] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleToggleDay = (day: DayOfWeek) => {
    if (repeatDays.includes(day)) {
      setRepeatDays(repeatDays.filter((d) => d !== day));
    } else {
      setRepeatDays([...repeatDays, day].sort());
    }
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        alert('Por favor selecione um arquivo de áudio menor que 15MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCustomAudioDataUrl(result);
        setCustomAudioName(file.name);
        setSoundPreset('custom_file');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTestSound = () => {
    if (isPlayingTest) {
      stopAlarmSound();
      setIsPlayingTest(false);
    } else {
      playSoundSample(soundPreset, volume, customAudioDataUrl);
      setIsPlayingTest(true);
      setTimeout(() => setIsPlayingTest(false), 3000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    stopAlarmSound();

    const newAlarm: AlarmItem = {
      id: editingAlarm?.id || `alarm-${Date.now()}`,
      time,
      label: label.trim() || 'Alarme',
      customMessage: customMessage.trim() || label || 'Hora de acordar!',
      soundPreset,
      customAudioName,
      customAudioDataUrl,
      volume,
      enabled: editingAlarm ? editingAlarm.enabled : true,
      repeatDays,
      snoozeDurationMinutes,
      desktopNotification,
      speakMessage,
      requireMathPuzzle,
      aiMotivationOnTrigger,
      createdAt: editingAlarm?.createdAt || Date.now(),
    };

    onSave(newAlarm);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-orange-500/30 rounded-2xl shadow-2xl overflow-hidden text-white my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/80 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-orange-500/20 text-orange-400 rounded-lg">
              <Bell className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold">{editingAlarm ? 'Editar Alarme' : 'Novo Alarme / Despertador'}</h2>
          </div>
          <button
            onClick={() => {
              stopAlarmSound();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Time Picker */}
          <div className="flex flex-col items-center justify-center p-6 bg-slate-950/80 rounded-2xl border border-slate-800 shadow-inner">
            <label className="text-xs uppercase font-semibold tracking-wider text-slate-400 mb-2">Horário do Alarme</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="text-5xl md:text-6xl font-mono font-bold text-orange-400 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-xl px-4 py-2 cursor-pointer"
            />
          </div>

          {/* Label & Custom Message */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Título do Alarme</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Ex: Acordar para o trabalho, Reunião Ubuntu..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-300">
                  <MessageSquare className="w-4 h-4 inline mr-1.5 text-orange-400" />
                  Mensagem Personalizada no Desktop
                </label>
                <span className="text-xs text-orange-400/80 font-mono">Será exibida no popup e tela</span>
              </div>
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={2}
                placeholder="Ex: Lembre-se de tomar água, revisar os e-mails e abrir o terminal!"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 text-sm"
              />
            </div>
          </div>

          {/* Repeat Days */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Repetir Dias da Semana</label>
            <div className="grid grid-cols-7 gap-2">
              {DAYS_MAP.map((day) => {
                const isSelected = repeatDays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => handleToggleDay(day.id)}
                    className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
            {repeatDays.length === 0 && (
              <p className="text-xs text-amber-400/80 mt-1.5">Tocar apenas uma única vez na próxima ocorrência.</p>
            )}
          </div>

          {/* Sound & Audio Selector */}
          <div className="p-4 bg-slate-800/60 rounded-xl border border-slate-700 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-orange-400" />
                Som / Toque do Alarme
              </label>

              <button
                type="button"
                onClick={handleTestSound}
                className="px-3 py-1.5 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 text-xs font-medium border border-orange-500/40 flex items-center gap-1.5 transition-colors"
              >
                {isPlayingTest ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingTest ? 'Parar Teste' : 'Testar Áudio'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {SOUND_PRESETS.filter((p) => p.id !== 'custom_file').map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSoundPreset(preset.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    soundPreset === preset.id
                      ? 'bg-orange-500/20 border-orange-500 text-white'
                      : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold text-xs flex items-center justify-between">
                    <span>{preset.name}</span>
                    {soundPreset === preset.id && <Check className="w-3.5 h-3.5 text-orange-400" />}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{preset.description}</div>
                </button>
              ))}
            </div>

            {/* Custom File Upload Option */}
            <div
              className={`p-3 rounded-xl border transition-all ${
                soundPreset === 'custom_file'
                  ? 'bg-purple-500/20 border-purple-500 text-white'
                  : 'bg-slate-900/50 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold flex items-center gap-2">
                  <Upload className="w-4 h-4 text-purple-400" />
                  <span>Carregar Arquivo de Áudio Próprio (MP3/WAV/OGG)</span>
                </div>
                {soundPreset === 'custom_file' && <Check className="w-3.5 h-3.5 text-purple-400" />}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleCustomAudioUpload}
                className="hidden"
              />

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition-colors"
                >
                  Selecionar Arquivo no PC...
                </button>
                <span className="text-xs text-slate-400 truncate max-w-xs">
                  {customAudioName ? `📎 ${customAudioName}` : 'Nenhum arquivo customizado selecionado'}
                </span>
              </div>
            </div>

            {/* Volume Control */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Volume do Alarme</span>
                <span className="font-mono text-orange-400">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Advanced Features & Toggles */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recursos Adicionais</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Desktop notification toggle */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-orange-400" />
                  <span className="text-xs font-medium text-slate-200">Popup no Desktop Ubuntu</span>
                </div>
                <input
                  type="checkbox"
                  checked={desktopNotification}
                  onChange={(e) => setDesktopNotification(e.target.checked)}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
              </label>

              {/* Speak Message (TTS) */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Mic className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-medium text-slate-200">Falar Mensagem em Voz Alta</span>
                </div>
                <input
                  type="checkbox"
                  checked={speakMessage}
                  onChange={(e) => setSpeakMessage(e.target.checked)}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
              </label>

              {/* Math Puzzle */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <BrainCircuit className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-medium text-slate-200">Desafio Matemático p/ Desligar</span>
                </div>
                <input
                  type="checkbox"
                  checked={requireMathPuzzle}
                  onChange={(e) => setRequireMathPuzzle(e.target.checked)}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
              </label>

              {/* AI Motivation */}
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <span className="text-xs font-medium text-slate-200">Motivação AI do Gemini</span>
                </div>
                <input
                  type="checkbox"
                  checked={aiMotivationOnTrigger}
                  onChange={(e) => setAiMotivationOnTrigger(e.target.checked)}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
              </label>
            </div>

            {/* Snooze duration */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <span className="text-slate-300 font-medium">Tempo de Soneca (Snooze)</span>
              <select
                value={snoozeDurationMinutes}
                onChange={(e) => setSnoozeDurationMinutes(Number(e.target.value))}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-orange-400 font-semibold focus:outline-none"
              >
                <option value={3}>3 minutos</option>
                <option value={5}>5 minutos</option>
                <option value={10}>10 minutos</option>
                <option value={15}>15 minutos</option>
              </select>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                stopAlarmSound();
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white font-semibold text-sm shadow-lg shadow-orange-500/20 transition-all"
            >
              Salvar Alarme
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
