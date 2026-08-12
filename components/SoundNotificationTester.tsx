'use client';

import React, { useState } from 'react';
import { SOUND_PRESETS, SoundPreset, playSoundSample, stopAlarmSound } from '@/lib/sound-generator';
import { sendDesktopNotification, requestNotificationPermission } from '@/lib/notifications';
import { Volume2, Play, Square, Bell, MessageSquare, Check, AlertCircle, ShieldCheck } from 'lucide-react';

export const SoundNotificationTester: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<SoundPreset>('gentle_chime');
  const [testVolume, setTestVolume] = useState(0.8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [testMessage, setTestMessage] = useState('Teste de Notificação e Som de Alarme no Ubuntu!');
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  const handleTestSound = () => {
    if (isPlaying) {
      stopAlarmSound();
      setIsPlaying(false);
    } else {
      playSoundSample(selectedPreset, testVolume);
      setIsPlaying(true);
      setTimeout(() => setIsPlaying(false), 3000);
    }
  };

  const handleTriggerTestNotification = async () => {
    let perm = notifPermission;
    if (perm !== 'granted') {
      perm = await requestNotificationPermission();
      setNotifPermission(perm);
    }

    if (perm === 'granted') {
      sendDesktopNotification('⏰ Teste de Alarme Ubuntu', testMessage, {
        onClick: () => playSoundSample(selectedPreset, testVolume),
      });
      playSoundSample(selectedPreset, testVolume);
    } else {
      alert('A permissão para Notificações no Desktop não foi autorizada no seu navegador.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-orange-500/20 text-orange-400 rounded-xl">
            <Volume2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Painel de Testes de Som e Notificações Ubuntu</h2>
            <p className="text-xs text-slate-400">Verifique os toques sintéticos, volume e permissões de pop-up no desktop</p>
          </div>
        </div>
      </div>

      {/* Permission status bar */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {notifPermission === 'granted' ? (
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
          ) : (
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
              <AlertCircle className="w-5 h-5" />
            </div>
          )}
          <div>
            <div className="text-sm font-bold text-slate-200">
              Status das Notificações do Navegador:{' '}
              <span className={notifPermission === 'granted' ? 'text-emerald-400' : 'text-amber-400'}>
                {notifPermission === 'granted' ? 'Ativadas (Pronto para Popups)' : 'Pendente ou Bloqueada'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              No Linux Ubuntu, as notificações do navegador aparecem diretamente na barra de avisos do sistema GNOME.
            </p>
          </div>
        </div>

        {notifPermission !== 'granted' && (
          <button
            onClick={async () => {
              const p = await requestNotificationPermission();
              setNotifPermission(p);
            }}
            className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition-colors shadow-md whitespace-nowrap"
          >
            Solicitar Permissão
          </button>
        )}
      </div>

      {/* Preset selector grid */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-orange-400" />
          Testar Sintetizador de Áudio
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SOUND_PRESETS.filter((p) => p.id !== 'custom_file').map((preset) => (
            <div
              key={preset.id}
              onClick={() => setSelectedPreset(preset.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedPreset === preset.id
                  ? 'bg-orange-500/20 border-orange-500 text-white shadow-md'
                  : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center justify-between font-bold text-sm">
                <span>{preset.name}</span>
                {selectedPreset === preset.id && <Check className="w-4 h-4 text-orange-400" />}
              </div>
              <p className="text-xs text-slate-400 mt-1">{preset.description}</p>
            </div>
          ))}
        </div>

        {/* Volume & Play test */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-xs">
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Volume de Teste</span>
              <span className="font-mono text-orange-400">{Math.round(testVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={testVolume}
              onChange={(e) => setTestVolume(parseFloat(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          <button
            onClick={handleTestSound}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2"
          >
            {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Parar Áudio' : 'Reproduzir Som Selecionado'}</span>
          </button>
        </div>
      </div>

      {/* Test Desktop Popup */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" />
          Testar Disparo Completo de Notificação + Som
        </h3>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Mensagem do Popup
          </label>
          <input
            type="text"
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
          />
        </div>

        <button
          onClick={handleTriggerTestNotification}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white font-bold text-sm shadow-xl shadow-orange-500/20 flex items-center justify-center gap-2"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Disparar Notificação & Som Agora</span>
        </button>
      </div>
    </div>
  );
};
