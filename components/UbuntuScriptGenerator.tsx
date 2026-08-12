'use client';

import React, { useState } from 'react';
import { Terminal, Copy, Check, Download, Info, Play, Volume2, ShieldAlert, FileText, ExternalLink } from 'lucide-react';

export const UbuntuScriptGenerator: React.FC = () => {
  const [time, setTime] = useState('07:30');
  const [title, setTitle] = useState('Despertador Ubuntu');
  const [customMessage, setCustomMessage] = useState('Hora de acordar e iniciar os estudos/projetos no Linux!');
  const [soundPath, setSoundPath] = useState('/usr/share/sounds/ubuntu/stereo/alarm-clock-elapsed.ogg');
  const [playerCmd, setPlayerCmd] = useState<'paplay' | 'mpg123' | 'mpv' | 'cvlc'>('paplay');
  const [urgency, setUrgency] = useState<'critical' | 'normal'>('critical');
  const [useZenity, setUseZenity] = useState(true);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Generate One-line Terminal Command using `at` or `sleep`
  const generatedOneLiner = `echo "notify-send -u ${urgency} -i alarm '${title.replace(/'/g, "'\\''")}' '${customMessage.replace(/'/g, "'\\''")}' && ${playerCmd} '${soundPath}'" | at ${time}`;

  // Generate complete Bash script
  const generatedBashScript = `#!/usr/bin/env bash
# =========================================================
# Alarme / Despertador para Linux Ubuntu
# Mensagem: "${customMessage}"
# Horário: ${time}
# =========================================================

TITLE="${title.replace(/"/g, '\\"')}"
MESSAGE="${customMessage.replace(/"/g, '\\"')}"
SOUND_FILE="${soundPath}"

echo "⏰ Alarme configurado para $TITLE..."

# 1. Enviar Notificação de Desktop no Ubuntu (libnotify)
if command -v notify-send &> /dev/null; then
    notify-send -u ${urgency} -i alarm "$TITLE" "$MESSAGE"
fi

# 2. Exibir Janela Pop-up de Confirmação (Zenity GUI)
${
  useZenity
    ? `if command -v zenity &> /dev/null; then
    zenity --info --title="$TITLE" --text="$MESSAGE" --width=400 &
fi`
    : '# Pop-up GUI desativado'
}

# 3. Tocar Som / Áudio Customizado
if [ -f "$SOUND_FILE" ]; then
    echo "🔊 Tocando áudio $SOUND_FILE..."
    ${playerCmd} "$SOUND_FILE"
else
    echo "⚠️ Arquivo de áudio não encontrado em $SOUND_FILE. Usando beep do sistema."
    echo -e "\\a"
fi

echo "✅ Alarme concluído!"
`;

  // Generate Crontab line
  const [hours, minutes] = time.split(':');
  const generatedCronLine = `${minutes || '0'} ${hours || '7'} * * * DISPLAY=:0 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus notify-send -u ${urgency} -i alarm "${title}" "${customMessage}" && ${playerCmd} "${soundPath}"`;

  const handleDownloadScript = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedBashScript], { type: 'text/x-sh' });
    element.href = URL.createObjectURL(file);
    element.download = 'alarme-ubuntu.sh';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-orange-500/30 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Terminal className="w-48 h-48 text-orange-500" />
        </div>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-tr from-orange-600 to-amber-500 text-white rounded-2xl shadow-lg shadow-orange-500/20">
            <Terminal className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Gerador de Alarme Nativo para Linux Ubuntu</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Como você solicitou um alarme que notifique no desktop do Linux Ubuntu com mensagem personalizada e áudio específico,
              geramos abaixo os comandos e o <strong>script Bash nativo (.sh)</strong> pronto para rodar na sua máquina!
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Form Controls */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-lg space-y-6">
        <h3 className="text-base font-bold text-orange-400 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          1. Personalize as Configurações do seu Alarme Linux
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Time Input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Horário (HH:mm)</label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="07:30"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-orange-500 text-sm"
            />
          </div>

          {/* Notification Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Título da Notificação</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Despertador Ubuntu"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-orange-500 text-sm"
            />
          </div>

          {/* Player tool */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Reprodutor de Áudio Ubuntu</label>
            <select
              value={playerCmd}
              onChange={(e) => setPlayerCmd(e.target.value as 'paplay' | 'mpg123' | 'mpv' | 'cvlc')}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-orange-500 text-sm"
            >
              <option value="paplay">paplay (Padrão PulseAudio / Ubuntu)</option>
              <option value="mpg123">mpg123 (Leitor MP3 via terminal)</option>
              <option value="mpv">mpv (Reprodutor leve universal)</option>
              <option value="cvlc">cvlc (VLC em linha de comando)</option>
            </select>
          </div>
        </div>

        {/* Custom Message */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Mensagem Personalizada de Desktop (Ubuntu Notification)
          </label>
          <input
            type="text"
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            placeholder="Ex: Hora de acordar e iniciar os estudos!"
            className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-orange-500 text-sm"
          />
        </div>

        {/* Sound File Path */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Caminho do Arquivo de Som no Ubuntu (.ogg, .wav, .mp3)
            </label>
            <span className="text-xs text-orange-400/80">Exemplo nativo do Ubuntu pré-preenchido</span>
          </div>
          <input
            type="text"
            value={soundPath}
            onChange={(e) => setSoundPath(e.target.value)}
            placeholder="/usr/share/sounds/ubuntu/stereo/alarm-clock-elapsed.ogg"
            className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-orange-300 font-mono text-xs focus:outline-none focus:border-orange-500"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-[11px] text-slate-400">Sugestões de áudios nativos no Ubuntu:</span>
            <button
              type="button"
              onClick={() => setSoundPath('/usr/share/sounds/ubuntu/stereo/alarm-clock-elapsed.ogg')}
              className="text-[11px] text-orange-400 hover:underline bg-slate-800 px-2 py-0.5 rounded border border-slate-700"
            >
              alarm-clock-elapsed.ogg
            </button>
            <button
              type="button"
              onClick={() => setSoundPath('/usr/share/sounds/gnome/default/alerts/bark.ogg')}
              className="text-[11px] text-orange-400 hover:underline bg-slate-800 px-2 py-0.5 rounded border border-slate-700"
            >
              gnome-alert.ogg
            </button>
            <button
              type="button"
              onClick={() => setSoundPath('/home/$USER/Musica/meu_despertador.mp3')}
              className="text-[11px] text-purple-400 hover:underline bg-slate-800 px-2 py-0.5 rounded border border-slate-700"
            >
              /home/$USER/Musica/meu_despertador.mp3
            </button>
          </div>
        </div>

        {/* Switches */}
        <div className="flex flex-wrap gap-4 pt-2">
          <label className="flex items-center gap-2 cursor-pointer bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
            <input
              type="checkbox"
              checked={urgency === 'critical'}
              onChange={(e) => setUrgency(e.target.checked ? 'critical' : 'normal')}
              className="w-4 h-4 accent-orange-500 rounded"
            />
            <span className="text-xs text-slate-200">Urgência Crítica (Mantém popup visível na tela)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer bg-slate-800 px-4 py-2 rounded-xl border border-slate-700">
            <input
              type="checkbox"
              checked={useZenity}
              onChange={(e) => setUseZenity(e.target.checked)}
              className="w-4 h-4 accent-orange-500 rounded"
            />
            <span className="text-xs text-slate-200">Abrir Janela Pop-up GUI (Zenity dialog)</span>
          </label>
        </div>
      </div>

      {/* Generated Outputs */}
      <div className="space-y-6">
        {/* Output 1: One line terminal command */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              Opção A: Comando Direto no Terminal Ubuntu (usando utilitário &apos;at&apos;)
            </h3>

            <button
              onClick={() => handleCopy(generatedOneLiner, 'oneliner')}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'oneliner' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'oneliner' ? 'Copiado!' : 'Copiar Comando'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-orange-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
            {generatedOneLiner}
          </pre>

          <p className="text-xs text-slate-400">
            💡 <em>Dica: Se o comando <code>at</code> não estiver instalado no Ubuntu, instale rapidamente rodando <code>sudo apt install at</code>.</em>
          </p>
        </div>

        {/* Output 2: Downloadable Bash Script */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Opção B: Script Bash Completo (alarme.sh)
              </h3>
              <p className="text-xs text-slate-400">Script automatizado com verificação de som e notificação</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopy(generatedBashScript, 'script')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                {copiedKey === 'script' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'script' ? 'Copiado!' : 'Copiar Código'}</span>
              </button>

              <button
                onClick={handleDownloadScript}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar alarme.sh</span>
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs overflow-x-auto max-h-64">
            {generatedBashScript}
          </pre>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="font-semibold text-orange-400">Como executar o script baixado no Ubuntu:</div>
            <ol className="list-decimal list-inside space-y-1 font-mono text-slate-300">
              <li>Abra o terminal no Ubuntu (<kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">Ctrl + Alt + T</kbd>)</li>
              <li>Dê permissão de execução: <code className="text-amber-300">chmod +x alarme.sh</code></li>
              <li>Execute o alarme: <code className="text-amber-300">./alarme.sh</code></li>
            </ol>
          </div>
        </div>

        {/* Output 3: Crontab scheduling */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2">
              <ExternalLink className="w-4 h-4" />
              Opção C: Agendar Alarme Diário Repetitivo no Ubuntu (Crontab)
            </h3>

            <button
              onClick={() => handleCopy(generatedCronLine, 'cron')}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'cron' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'cron' ? 'Copiado!' : 'Copiar Linha Cron'}</span>
            </button>
          </div>

          <p className="text-xs text-slate-300">
            Para tocar automaticamente todos os dias no horário configurado ({time}):
          </p>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-purple-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
            {generatedCronLine}
          </pre>

          <p className="text-xs text-slate-400">
            Adicione essa linha executando <code>crontab -e</code> no seu terminal Ubuntu.
          </p>
        </div>
      </div>
    </div>
  );
};
