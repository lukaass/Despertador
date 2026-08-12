'use client';

import React from 'react';
import { AlarmItem, DAYS_MAP } from '@/lib/types';
import { SOUND_PRESETS, playSoundSample } from '@/lib/sound-generator';
import { Bell, Volume2, Edit, Trash2, Play, Sparkles, BrainCircuit, Mic, MessageSquare } from 'lucide-react';

interface AlarmCardProps {
  alarm: AlarmItem;
  onToggle: (id: string) => void;
  onEdit: (alarm: AlarmItem) => void;
  onDelete: (id: string) => void;
  onTestTrigger: (alarm: AlarmItem) => void;
}

export const AlarmCard: React.FC<AlarmCardProps> = ({
  alarm,
  onToggle,
  onEdit,
  onDelete,
  onTestTrigger,
}) => {
  const soundName =
    alarm.soundPreset === 'custom_file'
      ? alarm.customAudioName || 'Áudio Customizado'
      : SOUND_PRESETS.find((p) => p.id === alarm.soundPreset)?.name || 'Digital';

  return (
    <div
      className={`p-5 rounded-2xl border transition-all duration-200 relative overflow-hidden ${
        alarm.enabled
          ? 'bg-slate-900/90 border-orange-500/40 text-white shadow-xl shadow-orange-500/5'
          : 'bg-slate-900/40 border-slate-800 text-slate-400 opacity-75'
      }`}
    >
      {/* Top row: Time + Active Switch */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-baseline gap-2">
          <span className={`text-4xl font-mono font-extrabold ${alarm.enabled ? 'text-orange-400' : 'text-slate-500'}`}>
            {alarm.time}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 truncate max-w-[160px] sm:max-w-xs">
            {alarm.label}
          </span>
        </div>

        {/* Toggle Switch */}
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={alarm.enabled}
            onChange={() => onToggle(alarm.id)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
        </label>
      </div>

      {/* Custom Desktop Message Display */}
      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 mb-3 text-xs">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-orange-400/80 mb-0.5 flex items-center gap-1">
          <MessageSquare className="w-3 h-3" />
          <span>Mensagem no Desktop Ubuntu:</span>
        </div>
        <p className="text-slate-200 truncate font-medium">&quot;{alarm.customMessage}&quot;</p>
      </div>

      {/* Days of week tags */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        {DAYS_MAP.map((day) => {
          const isDaySelected = alarm.repeatDays.includes(day.id);
          return (
            <span
              key={day.id}
              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                isDaySelected
                  ? alarm.enabled
                    ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                    : 'bg-slate-800 text-slate-400'
                  : 'bg-slate-950 text-slate-600'
              }`}
            >
              {day.short}
            </span>
          );
        })}

        {alarm.repeatDays.length === 0 && (
          <span className="text-[10px] font-semibold text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            Uma única vez
          </span>
        )}
      </div>

      {/* Feature Badges */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-3 mb-3">
        <span className="flex items-center gap-1 bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700/60">
          <Volume2 className="w-3 h-3 text-orange-400" />
          <span className="truncate max-w-[120px]">{soundName}</span>
        </span>

        {alarm.desktopNotification && (
          <span className="flex items-center gap-1 bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700/60 text-emerald-300">
            <Bell className="w-3 h-3 text-emerald-400" />
            <span>Desktop Popup</span>
          </span>
        )}

        {alarm.speakMessage && (
          <span className="flex items-center gap-1 bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700/60 text-purple-300">
            <Mic className="w-3 h-3 text-purple-400" />
            <span>Voz</span>
          </span>
        )}

        {alarm.requireMathPuzzle && (
          <span className="flex items-center gap-1 bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700/60 text-amber-300">
            <BrainCircuit className="w-3 h-3 text-amber-400" />
            <span>Math</span>
          </span>
        )}

        {alarm.aiMotivationOnTrigger && (
          <span className="flex items-center gap-1 bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700/60 text-teal-300">
            <Sparkles className="w-3 h-3 text-teal-400" />
            <span>AI</span>
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => onTestTrigger(alarm)}
          className="px-3 py-1.5 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 text-xs font-semibold border border-orange-500/30 flex items-center gap-1.5 transition-colors"
          title="Simular o alarme disparando agora"
        >
          <Play className="w-3.5 h-3.5 text-orange-400" />
          <span>Testar Disparo</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(alarm)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Editar alarme"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(alarm.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
            title="Excluir alarme"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
