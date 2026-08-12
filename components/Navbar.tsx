'use client';

import React, { useState, useEffect } from 'react';
import { Bell, BellOff, Volume2, Monitor, Terminal, Clock, Moon, Sun, Sparkles } from 'lucide-react';
import { requestNotificationPermission } from '@/lib/notifications';

interface NavbarProps {
  activeTab: 'alarms' | 'ubuntu_script' | 'timers' | 'sound_test';
  setActiveTab: (tab: 'alarms' | 'ubuntu_script' | 'timers' | 'sound_test') => void;
  activeAlarmsCount: number;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  activeAlarmsCount,
  theme,
  setTheme,
}) => {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRequestNotif = async () => {
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
  };

  const formatUbuntuTime = (d: Date) => {
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatUbuntuDate = (d: Date) => {
    return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-900/90 dark:bg-zinc-950/90 border-b border-orange-500/20 text-white shadow-lg">
      {/* Ubuntu Style Top System Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 via-orange-500 to-purple-700 flex items-center justify-center shadow-md shadow-orange-500/20 text-white font-bold text-xl">
            <span className="font-mono text-lg tracking-tighter">UB</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-orange-200 to-amber-300">
                Alarme & Despertador Ubuntu
              </h1>
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30">
                Linux Ready
              </span>
            </div>
            <p className="text-xs text-slate-400">Notificações personalizadas de desktop & áudio customizado</p>
          </div>
        </div>

        {/* Ubuntu Top Center Clock Bar */}
        <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700/80 px-4 py-1.5 rounded-full shadow-inner text-sm font-mono text-slate-200">
          <Clock className="w-4 h-4 text-orange-400 animate-pulse" />
          {currentTime ? (
            <div className="flex items-center gap-2">
              <span className="font-semibold text-orange-300">{formatUbuntuTime(currentTime)}</span>
              <span className="text-xs text-slate-400 font-sans">({formatUbuntuDate(currentTime)})</span>
            </div>
          ) : (
            <span>--:--:--</span>
          )}
        </div>

        {/* System Controls & Notification Permission */}
        <div className="flex items-center gap-2">
          {/* Notification status button */}
          {notifPermission === 'granted' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
              <Bell className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Desktop Popups On</span>
            </div>
          ) : (
            <button
              onClick={handleRequestNotif}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-medium transition-all shadow-sm"
              title="Ativar notificações nativas no Ubuntu/Desktop"
            >
              <BellOff className="w-3.5 h-3.5 text-amber-400" />
              <span>Ativar Popups Ubuntu</span>
            </button>
          )}

          {/* Active Alarms Badge */}
          <div className="px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-medium flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-purple-400" />
            <span>{activeAlarmsCount} ativas</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title={theme === 'dark' ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro Ubuntu'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-400" />}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 flex overflow-x-auto no-scrollbar py-1 gap-1">
        <button
          onClick={() => setActiveTab('alarms')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'alarms'
              ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md shadow-orange-600/30 font-semibold'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Meus Alarmes Web</span>
        </button>

        <button
          onClick={() => setActiveTab('ubuntu_script')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'ubuntu_script'
              ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md shadow-orange-600/30 font-semibold'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Terminal className="w-4 h-4 text-amber-400" />
          <span>Gerador Script Ubuntu (.sh)</span>
          <span className="ml-1 px-1.5 py-0.2 text-[10px] bg-purple-500/30 text-purple-200 rounded font-mono">Linux</span>
        </button>

        <button
          onClick={() => setActiveTab('timers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'timers'
              ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md shadow-orange-600/30 font-semibold'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Timer & Cronômetro</span>
        </button>

        <button
          onClick={() => setActiveTab('sound_test')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'sound_test'
              ? 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md shadow-orange-600/30 font-semibold'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>Testar Som & Notificações</span>
        </button>
      </div>
    </header>
  );
};
