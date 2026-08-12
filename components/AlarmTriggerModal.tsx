'use client';

import React, { useState, useEffect } from 'react';
import { AlarmItem } from '@/lib/types';
import { startLoopingAlarmSound, stopAlarmSound, speakTextMessage } from '@/lib/sound-generator';
import { Bell, Volume2, Sparkles, BrainCircuit, CheckCircle, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AlarmTriggerModalProps {
  alarm: AlarmItem | null;
  onDismiss: () => void;
  onSnooze: (alarm: AlarmItem) => void;
}

export const AlarmTriggerModal: React.FC<AlarmTriggerModalProps> = ({
  alarm,
  onDismiss,
  onSnooze,
}) => {
  const [aiMotivationalText, setAiMotivationalText] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  // Math challenge state
  const [mathProblem, setMathProblem] = useState<{ num1: number; num2: number; ans: number } | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [mathError, setMathError] = useState(false);

  useEffect(() => {
    if (!alarm) {
      stopAlarmSound();
      return;
    }

    // 1. Play looping audio sound
    startLoopingAlarmSound(alarm.soundPreset, alarm.volume, alarm.customAudioDataUrl);

    // 2. Text-to-speech option
    if (alarm.speakMessage) {
      speakTextMessage(`${alarm.label}. ${alarm.customMessage}`);
    }

    // 3. Generate Math puzzle if required
    const timer = setTimeout(() => {
      if (alarm.requireMathPuzzle) {
        const n1 = Math.floor(Math.random() * 40) + 10;
        const n2 = Math.floor(Math.random() * 40) + 10;
        setMathProblem({ num1: n1, num2: n2, ans: n1 + n2 });
        setUserAnswer('');
        setMathError(false);
      } else {
        setMathProblem(null);
      }
    }, 0);

    // 4. Fetch AI motivational message if enabled
    if (alarm.aiMotivationOnTrigger) {
      const aiTimer = setTimeout(() => {
        setIsLoadingAi(true);
        fetch('/api/gemini/motivate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: alarm.label,
            customMessage: alarm.customMessage,
            time: alarm.time,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.motivationalText) {
              setAiMotivationalText(data.motivationalText);
            }
          })
          .catch((err) => console.error('Failed to load AI motivational text:', err))
          .finally(() => setIsLoadingAi(false));
      }, 0);

      return () => {
        clearTimeout(timer);
        clearTimeout(aiTimer);
        stopAlarmSound();
      };
    } else {
      const resetTimer = setTimeout(() => setAiMotivationalText(null), 0);
      return () => {
        clearTimeout(timer);
        clearTimeout(resetTimer);
        stopAlarmSound();
      };
    }

    return () => {
      clearTimeout(timer);
      stopAlarmSound();
    };
  }, [alarm]);

  if (!alarm) return null;

  const handleStopAlarm = () => {
    // Check math answer if required
    if (mathProblem) {
      if (parseInt(userAnswer.trim(), 10) !== mathProblem.ans) {
        setMathError(true);
        return;
      }
    }

    stopAlarmSound();

    // Trigger celebratory confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#E95420', '#77216F', '#10B981', '#F59E0B'],
    });

    onDismiss();
  };

  const handleSnooze = () => {
    stopAlarmSound();
    onSnooze(alarm);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      {/* Ringing pulse aura effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-orange-600/30 via-purple-900/30 to-slate-950 animate-pulse pointer-events-none" />

      <div className="relative w-full max-w-xl bg-slate-900/95 border-2 border-orange-500 rounded-3xl shadow-2xl p-6 sm:p-8 text-white text-center shadow-orange-500/20 overflow-hidden">
        {/* Top ringing header */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-300 text-sm font-semibold mb-6 animate-bounce">
          <Bell className="w-5 h-5 text-orange-400 animate-spin" />
          <span>DESPERTADOR TOCANDO!</span>
        </div>

        {/* Alarm Time Display */}
        <div className="text-6xl sm:text-7xl font-mono font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-200 to-purple-300 my-2">
          {alarm.time}
        </div>

        {/* Alarm Title */}
        <h2 className="text-2xl font-bold text-slate-100 mb-3">{alarm.label}</h2>

        {/* Custom Message Card */}
        <div className="p-4 rounded-2xl bg-slate-800/80 border border-orange-500/30 text-slate-200 my-4 text-left shadow-inner">
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4" />
            <span>Mensagem Personalizada:</span>
          </div>
          <p className="text-base font-medium text-slate-100 italic">&quot;{alarm.customMessage}&quot;</p>
        </div>

        {/* AI Motivation Section if present */}
        {alarm.aiMotivationOnTrigger && (
          <div className="p-4 rounded-2xl bg-purple-950/50 border border-purple-500/40 text-purple-200 my-4 text-left relative overflow-hidden">
            <div className="text-xs font-semibold uppercase tracking-wider text-purple-300 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Inspiração do Gemini AI:</span>
            </div>

            {isLoadingAi ? (
              <div className="flex items-center gap-2 text-xs text-purple-300 py-1">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-400" />
                <span>Gerando mensagem motivacional para o seu despertar...</span>
              </div>
            ) : (
              <p className="text-sm text-purple-100">{aiMotivationalText}</p>
            )}
          </div>
        )}

        {/* Math Challenge section if enabled */}
        {mathProblem && (
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/50 my-4 text-left">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1 flex items-center gap-1.5">
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              <span>Desafio para Acordar o Cérebro:</span>
            </div>
            <p className="text-sm text-amber-200 mb-2">Resolva para conseguir desligar o alarme:</p>
            <div className="flex items-center gap-3">
              <div className="text-xl font-mono font-bold text-white bg-slate-950 px-4 py-2 rounded-xl border border-amber-500/30">
                {mathProblem.num1} + {mathProblem.num2} = ?
              </div>
              <input
                type="number"
                value={userAnswer}
                onChange={(e) => {
                  setUserAnswer(e.target.value);
                  setMathError(false);
                }}
                placeholder="Resposta"
                className="w-28 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-center font-bold focus:outline-none focus:border-amber-400"
              />
            </div>
            {mathError && <p className="text-xs text-red-400 font-semibold mt-2">Resposta incorreta! Tente novamente.</p>}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <button
            onClick={handleSnooze}
            className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-base border border-slate-700 shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <span>Soneca ({alarm.snoozeDurationMinutes} min)</span>
          </button>

          <button
            onClick={handleStopAlarm}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-base shadow-xl shadow-orange-500/30 transition-all flex items-center justify-center gap-2 transform active:scale-95"
          >
            <CheckCircle className="w-5 h-5" />
            <span>DESLIGAR ALARME</span>
          </button>
        </div>
      </div>
    </div>
  );
};
