'use client';

import React, { useState, useEffect } from 'react';
import { AlarmItem, DEFAULT_ALARMS } from '@/lib/types';
import { sendDesktopNotification } from '@/lib/notifications';
import { Navbar } from '@/components/Navbar';
import { AlarmCard } from '@/components/AlarmCard';
import { AlarmModal } from '@/components/AlarmModal';
import { AlarmTriggerModal } from '@/components/AlarmTriggerModal';
import { UbuntuScriptGenerator } from '@/components/UbuntuScriptGenerator';
import { TimersAndStopwatch } from '@/components/TimersAndStopwatch';
import { SoundNotificationTester } from '@/components/SoundNotificationTester';
import { Plus, Bell, Clock, Terminal, ShieldAlert, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [alarms, setAlarms] = useState<AlarmItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('ubuntu_alarms_data');
        if (saved) return JSON.parse(saved);
      } catch (e) {
        console.error('LocalStorage load error:', e);
      }
    }
    return DEFAULT_ALARMS;
  });
  const [isLoaded, setIsLoaded] = useState(true);

  const [activeTab, setActiveTab] = useState<'alarms' | 'ubuntu_script' | 'timers' | 'sound_test'>('alarms');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<AlarmItem | null>(null);

  // Active triggered alarm
  const [triggeredAlarm, setTriggeredAlarm] = useState<AlarmItem | null>(null);
  const [lastTriggeredKey, setLastTriggeredKey] = useState<string | null>(null);

  // Save to LocalStorage
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('ubuntu_alarms_data', JSON.stringify(alarms));
      } catch (e) {
        console.error('LocalStorage save error:', e);
      }
    }
  }, [alarms, isLoaded]);

  // Real-time alarm trigger checker (runs every 1 second)
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date();
      const currentHHmm = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const currentDayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon ...
      const triggerKey = `${currentHHmm}-${now.getSeconds()}`;

      if (lastTriggeredKey === currentHHmm) {
        return; // Prevent triggering multiple times within the same minute
      }

      alarms.forEach((alarm) => {
        if (!alarm.enabled) return;

        if (alarm.time === currentHHmm) {
          const isRepeatMatch =
            alarm.repeatDays.length === 0 || alarm.repeatDays.includes(currentDayOfWeek as 0 | 1 | 2 | 3 | 4 | 5 | 6);

          if (isRepeatMatch) {
            setLastTriggeredKey(currentHHmm);
            setTriggeredAlarm(alarm);

            // Send Ubuntu / Browser Desktop Notification
            if (alarm.desktopNotification) {
              sendDesktopNotification(
                `⏰ ${alarm.label} (${alarm.time})`,
                alarm.customMessage || 'Hora de iniciar as atividades no Ubuntu!',
                {
                  onClick: () => {
                    window.focus();
                  },
                }
              );
            }
          }
        }
      });
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [alarms, lastTriggeredKey]);

  // Handlers
  const handleToggleAlarm = (id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const handleSaveAlarm = (savedAlarm: AlarmItem) => {
    setAlarms((prev) => {
      const exists = prev.some((a) => a.id === savedAlarm.id);
      if (exists) {
        return prev.map((a) => (a.id === savedAlarm.id ? savedAlarm : a));
      } else {
        return [savedAlarm, ...prev];
      }
    });
  };

  const handleDeleteAlarm = (id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  };

  const handleTestTriggerAlarm = (alarm: AlarmItem) => {
    setTriggeredAlarm(alarm);
    if (alarm.desktopNotification) {
      sendDesktopNotification(
        `⏰ [TESTE] ${alarm.label}`,
        alarm.customMessage || 'Mensagem de teste do alarme!',
        {
          onClick: () => window.focus(),
        }
      );
    }
  };

  const handleSnooze = (alarm: AlarmItem) => {
    setTriggeredAlarm(null);

    // Calculate snooze time
    const now = new Date();
    now.setMinutes(now.getMinutes() + alarm.snoozeDurationMinutes);
    const snoozeTimeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const snoozedAlarm: AlarmItem = {
      ...alarm,
      id: `snooze-${Date.now()}`,
      time: snoozeTimeStr,
      label: `Soneca: ${alarm.label}`,
      enabled: true,
      repeatDays: [],
    };

    setAlarms((prev) => [snoozedAlarm, ...prev]);

    sendDesktopNotification(
      'Soneca Ativada',
      `Alarme adiado em ${alarm.snoozeDurationMinutes} minutos. Próximo disparo às ${snoozeTimeStr}.`
    );
  };

  const activeAlarmsCount = alarms.filter((a) => a.enabled).length;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans ${
        theme === 'dark'
          ? 'bg-gradient-to-b from-slate-950 via-slate-900 to-zinc-950 text-slate-100'
          : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeAlarmsCount={activeAlarmsCount}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Tab 1: Alarms List */}
        {activeTab === 'alarms' && (
          <div className="space-y-6">
            {/* Action Bar / Hero banner */}
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-orange-500/30 text-white shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="space-y-1 z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-semibold mb-1">
                  <Bell className="w-3.5 h-3.5 text-orange-400" />
                  <span>Despertadores com Notificações de Desktop</span>
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight">Meus Alarmes e Lembretes</h2>
                <p className="text-sm text-slate-400 max-w-xl">
                  Configure horários, mensagens personalizadas e sons de despertador. Funciona no navegador e envia popups nativos no Linux Ubuntu!
                </p>
              </div>

              <div className="flex items-center gap-3 z-10">
                <button
                  onClick={() => {
                    setEditingAlarm(null);
                    setIsModalOpen(true);
                  }}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-sm shadow-xl shadow-orange-500/25 flex items-center gap-2 transition-all transform active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                  <span>Novo Alarme</span>
                </button>
              </div>
            </div>

            {/* Alarms Grid */}
            {alarms.length === 0 ? (
              <div className="text-center py-16 px-4 rounded-3xl bg-slate-900/40 border border-dashed border-slate-800 text-slate-400 space-y-3">
                <Clock className="w-12 h-12 mx-auto text-slate-600" />
                <p className="text-base font-semibold text-slate-300">Nenhum alarme configurado</p>
                <p className="text-xs text-slate-500">Clique em &quot;Novo Alarme&quot; para definir seu primeiro despertador personalizado.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {alarms.map((alarm) => (
                  <AlarmCard
                    key={alarm.id}
                    alarm={alarm}
                    onToggle={handleToggleAlarm}
                    onEdit={(a) => {
                      setEditingAlarm(a);
                      setIsModalOpen(true);
                    }}
                    onDelete={handleDeleteAlarm}
                    onTestTrigger={handleTestTriggerAlarm}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Ubuntu Script Generator */}
        {activeTab === 'ubuntu_script' && <UbuntuScriptGenerator />}

        {/* Tab 3: Timers and Stopwatch */}
        {activeTab === 'timers' && <TimersAndStopwatch />}

        {/* Tab 4: Sound and Notification Tester */}
        {activeTab === 'sound_test' && <SoundNotificationTester />}
      </main>

      {/* Modal for Creating / Editing Alarm */}
      <AlarmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAlarm}
        editingAlarm={editingAlarm}
      />

      {/* Fullscreen Overlay for Triggered Alarm */}
      <AlarmTriggerModal
        alarm={triggeredAlarm}
        onDismiss={() => setTriggeredAlarm(null)}
        onSnooze={handleSnooze}
      />
    </div>
  );
}
