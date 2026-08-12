'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Zap, Coffee, Flame, Bell } from 'lucide-react';
import { startLoopingAlarmSound, stopAlarmSound } from '@/lib/sound-generator';
import { sendDesktopNotification } from '@/lib/notifications';

export const TimersAndStopwatch: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'timer' | 'stopwatch'>('timer');

  // Timer state
  const [timerDuration, setTimerDuration] = useState(15 * 60); // seconds
  const [timerRemaining, setTimerRemaining] = useState(15 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState('Power Nap 15m');
  const [isTimerFinished, setIsTimerFinished] = useState(false);

  // Stopwatch state
  const [swTime, setSwTime] = useState(0); // milliseconds
  const [isSwRunning, setIsSwRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  // Timer countdown effect
  useEffect(() => {
    let interval: number | undefined;
    if (isTimerRunning && timerRemaining > 0) {
      interval = window.setInterval(() => {
        setTimerRemaining((prev) => prev - 1);
      }, 1000);
    } else if (isTimerRunning && timerRemaining === 0) {
      const t = setTimeout(() => {
        setIsTimerRunning(false);
        setIsTimerFinished(true);

        // Trigger sound & notification
        startLoopingAlarmSound('radar_beep', 0.8);
        sendDesktopNotification(
          `Timer Concluído: ${timerLabel}`,
          `Seu temporizador de ${Math.round(timerDuration / 60)} minuto(s) terminou!`
        );
      }, 0);
      return () => clearTimeout(t);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerRemaining, timerDuration, timerLabel]);

  // Stopwatch effect
  useEffect(() => {
    let interval: number | undefined;
    if (isSwRunning) {
      interval = window.setInterval(() => {
        setSwTime((prev) => prev + 10);
      }, 10);
    }
    return () => clearInterval(interval);
  }, [isSwRunning]);

  const handleStartQuickTimer = (mins: number, label: string) => {
    stopAlarmSound();
    setIsTimerFinished(false);
    setTimerDuration(mins * 60);
    setTimerRemaining(mins * 60);
    setTimerLabel(label);
    setIsTimerRunning(true);
  };

  const handleResetTimer = () => {
    stopAlarmSound();
    setIsTimerRunning(false);
    setIsTimerFinished(false);
    setTimerRemaining(timerDuration);
  };

  const formatTimerTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const formatSwTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const hundredths = Math.floor((ms % 1000) / 10);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Subtab Switcher */}
      <div className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl max-w-sm mx-auto">
        <button
          onClick={() => setActiveSubTab('timer')}
          className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'timer'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Temporizador / Timer
        </button>
        <button
          onClick={() => setActiveSubTab('stopwatch')}
          className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'stopwatch'
              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Cronômetro
        </button>
      </div>

      {activeSubTab === 'timer' ? (
        <div className="space-y-6">
          {/* Main Timer Display */}
          <div className="p-8 rounded-3xl bg-slate-900 border border-orange-500/30 text-white shadow-2xl text-center relative overflow-hidden">
            {isTimerFinished && (
              <div className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-bold animate-bounce">
                <Bell className="w-4 h-4 text-red-400 animate-spin" />
                <span>TIMER CONCLUÍDO!</span>
              </div>
            )}

            <div className="text-xs uppercase font-semibold text-slate-400 tracking-wider mb-2">{timerLabel}</div>

            <div className="text-7xl sm:text-8xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-200 to-purple-300 my-4">
              {formatTimerTime(timerRemaining)}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 mt-6">
              {isTimerFinished ? (
                <button
                  onClick={handleResetTimer}
                  className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm shadow-lg"
                >
                  Desligar Alarme & Resetar
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={`px-8 py-3.5 rounded-2xl text-white font-bold text-base shadow-lg transition-all flex items-center gap-2 ${
                      isTimerRunning
                        ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                        : 'bg-orange-600 hover:bg-orange-500 shadow-orange-600/20'
                    }`}
                  >
                    {isTimerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    <span>{isTimerRunning ? 'Pausar' : 'Iniciar'}</span>
                  </button>

                  <button
                    onClick={handleResetTimer}
                    className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                    title="Resetar Timer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Quick Presets */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white">
            <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-400" />
              Presets Rápidos de Foco e Descanso
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => handleStartQuickTimer(15, 'Sesta / Power Nap (15 min)')}
                className="p-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-orange-500/50 transition-all text-left group"
              >
                <div className="flex items-center justify-between text-orange-400 mb-2">
                  <Coffee className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold bg-orange-500/20 px-2 py-0.5 rounded">15 min</span>
                </div>
                <div className="font-bold text-sm text-slate-100">Power Nap</div>
                <div className="text-xs text-slate-400 mt-0.5">Sesta rápida revigorante</div>
              </button>

              <button
                onClick={() => handleStartQuickTimer(25, 'Pomodoro Foco (25 min)')}
                className="p-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-orange-500/50 transition-all text-left group"
              >
                <div className="flex items-center justify-between text-red-400 mb-2">
                  <Flame className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold bg-red-500/20 px-2 py-0.5 rounded">25 min</span>
                </div>
                <div className="font-bold text-sm text-slate-100">Pomodoro Foco</div>
                <div className="text-xs text-slate-400 mt-0.5">Bloco intenso de trabalho</div>
              </button>

              <button
                onClick={() => handleStartQuickTimer(45, 'Sessão Estudo / Código (45 min)')}
                className="p-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-orange-500/50 transition-all text-left group"
              >
                <div className="flex items-center justify-between text-purple-400 mb-2">
                  <Clock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold bg-purple-500/20 px-2 py-0.5 rounded">45 min</span>
                </div>
                <div className="font-bold text-sm text-slate-100">Sessão Código</div>
                <div className="text-xs text-slate-400 mt-0.5">Foco profundo em tarefas</div>
              </button>

              <button
                onClick={() => handleStartQuickTimer(5, 'Pausa Curta (5 min)')}
                className="p-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-orange-500/50 transition-all text-left group"
              >
                <div className="flex items-center justify-between text-emerald-400 mb-2">
                  <Coffee className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="font-mono text-xs font-bold bg-emerald-500/20 px-2 py-0.5 rounded">5 min</span>
                </div>
                <div className="font-bold text-sm text-slate-100">Pausa Curta</div>
                <div className="text-xs text-slate-400 mt-0.5">Alongar e tomar água</div>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Stopwatch View */
        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl text-center">
          <div className="text-xs uppercase font-semibold text-slate-400 tracking-wider mb-2">Cronômetro de Precisão</div>

          <div className="text-7xl sm:text-8xl font-mono font-extrabold text-orange-400 my-6">
            {formatSwTime(swTime)}
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setIsSwRunning(!isSwRunning)}
              className={`px-8 py-3.5 rounded-2xl text-white font-bold text-base shadow-lg transition-all flex items-center gap-2 ${
                isSwRunning
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                  : 'bg-orange-600 hover:bg-orange-500 shadow-orange-600/20'
              }`}
            >
              {isSwRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isSwRunning ? 'Pausar' : 'Iniciar'}</span>
            </button>

            {isSwRunning && (
              <button
                onClick={() => setLaps([swTime, ...laps])}
                className="px-6 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-md"
              >
                Marcar Volta
              </button>
            )}

            <button
              onClick={() => {
                setIsSwRunning(false);
                setSwTime(0);
                setLaps([]);
              }}
              className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Resetar"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>

          {laps.length > 0 && (
            <div className="mt-8 text-left max-w-md mx-auto bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="text-xs font-bold uppercase text-slate-400 mb-2">Voltas Gravadas</div>
              <div className="space-y-1 max-h-48 overflow-y-auto font-mono text-sm">
                {laps.map((lapMs, idx) => (
                  <div key={idx} className="flex justify-between py-1 border-b border-slate-800 text-slate-300">
                    <span className="text-slate-500">Volta #{laps.length - idx}</span>
                    <span className="text-orange-400 font-bold">{formatSwTime(lapMs)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
