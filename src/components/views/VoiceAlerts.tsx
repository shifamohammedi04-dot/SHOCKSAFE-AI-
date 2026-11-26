import { BellRing, ShieldAlert, Square, Volume2, VolumeX } from 'lucide-react';
import { VoiceSettings } from '../../types/sensor';
import { DEFAULT_HAZARD_PHRASE, isSpeechSupported } from '../../utils/audioAlert';

interface VoiceAlertsProps {
  settings: VoiceSettings;
  isSpeaking: boolean;
  isBuzzing: boolean;
  lastSpokenPhrase: string | null;
  onUpdateSettings: (patch: Partial<VoiceSettings>) => void;
  onTestVoiceAlert: () => void;
  onTestBuzzer: (mode: 'hazard' | 'caution') => void;
  onStopAllAudio: () => void;
}

export function VoiceAlerts({
  settings,
  isSpeaking,
  isBuzzing,
  lastSpokenPhrase,
  onUpdateSettings,
  onTestVoiceAlert,
  onTestBuzzer,
  onStopAllAudio,
}: VoiceAlertsProps) {
  const speechAvailable = isSpeechSupported();

  return (
    <div className="space-y-6">
      {/* Main Voice Alert Console */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Web Speech Synthesis · Web Audio Piezo Buzzer Simulator
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Intelligent Voice & Buzzer Alert System
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Instant acoustic and spoken warnings trigger automatically when a simulated electrical hazard or danger-zone breach is detected, or manually via the test controls below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onTestVoiceAlert}
              className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/25 transition-all hover:from-red-500 hover:to-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              TEST VOICE ALERT
            </button>

            <button
              type="button"
              onClick={() => onTestBuzzer('hazard')}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
            >
              <BellRing className="h-4 w-4" aria-hidden="true" />
              Test Hazard Buzzer
            </button>

            {(isSpeaking || isBuzzing) && (
              <button
                type="button"
                onClick={onStopAllAudio}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Stop Audio
              </button>
            )}
          </div>
        </div>

        {/* Acoustic Activity Monitor */}
        <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              {isSpeaking || isBuzzing ? (
                <Volume2 className="h-4 w-4 text-red-500" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
              <span>
                {isSpeaking
                  ? 'Broadcasting Voice Warning'
                  : isBuzzing
                    ? 'Playing Piezo Buzzer Pattern'
                    : 'Audio Output Standby'}
              </span>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {speechAvailable ? 'SpeechSynthesis API Ready' : 'Visual Caption Fallback Active'}
            </span>
          </div>

          <div className="mt-4 flex h-12 items-center gap-1.5 overflow-hidden">
            {Array.from({ length: 28 }, (_, idx) => {
              const active = isSpeaking || isBuzzing;
              const barHeight = active
                ? 24 + ((idx * 17 + (isBuzzing ? 19 : 7)) % 72)
                : 14;
              return (
                <div
                  key={idx}
                  className={`flex-1 rounded-full transition-all duration-150 ${
                    isBuzzing
                      ? 'bg-amber-500'
                      : isSpeaking
                        ? 'bg-cyan-400'
                        : 'bg-slate-300 dark:bg-slate-800'
                  }`}
                  style={{ height: `${barHeight}%` }}
                />
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Active Warning Message:</span>
            <span className="font-medium text-slate-900 dark:text-cyan-200">
              “{lastSpokenPhrase || settings.customPhrase || DEFAULT_HAZARD_PHRASE}”
            </span>
          </div>
        </div>
      </div>

      {/* Voice Customization & Automation Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Automated Trigger Rules
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Control how ShockSafe AI responds when sensors enter the Red Danger Zone
          </p>

          <div className="mt-5 space-y-4">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Auto-Speak Warning on Hazard
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Speaks alert automatically when transitioning into Danger Zone
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSpeakOnHazard}
                onChange={(e) => onUpdateSettings({ autoSpeakOnHazard: e.target.checked })}
                className="h-4 w-4 accent-cyan-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Auto-Trigger Buzzer Simulation
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Emits dual-tone piezo alarm burst prior to voice warning
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoBuzzerOnHazard}
                onChange={(e) => onUpdateSettings({ autoBuzzerOnHazard: e.target.checked })}
                className="h-4 w-4 accent-cyan-500"
              />
            </label>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onTestBuzzer('caution')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                Test Caution Double-Beep
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Speech & Acoustic Parameters
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Adjust speech synthesis phrasing, cadence, and acoustic output gain
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="alert-phrase-input"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Voice Warning Phrase
              </label>
              <input
                id="alert-phrase-input"
                type="text"
                value={settings.customPhrase}
                onChange={(e) => onUpdateSettings({ customPhrase: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder={DEFAULT_HAZARD_PHRASE}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Rate</span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {settings.rate.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.05}
                  value={settings.rate}
                  onChange={(e) => onUpdateSettings({ rate: Number(e.target.value) })}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Pitch</span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {settings.pitch.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.05}
                  value={settings.pitch}
                  onChange={(e) => onUpdateSettings({ pitch: Number(e.target.value) })}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Volume</span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {Math.round(settings.volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={settings.volume}
                  onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
                  className="w-full accent-cyan-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
