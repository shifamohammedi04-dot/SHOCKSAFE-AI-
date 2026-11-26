import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  History,
  Info,
  LayoutDashboard,
  Menu,
  Moon,
  ShieldAlert,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { ElectricBackground } from './components/ElectricBackground';
import { LightningIcon } from './components/LightningIcon';
import { AboutShockSafe } from './components/views/AboutShockSafe';
import { AlertHistory } from './components/views/AlertHistory';
import { HazardDetection } from './components/views/HazardDetection';
import { HomeDashboard } from './components/views/HomeDashboard';
import { LiveMonitoring } from './components/views/LiveMonitoring';
import { SensorAnalytics } from './components/views/SensorAnalytics';
import { VoiceAlerts } from './components/views/VoiceAlerts';
import {
  AlertEvent,
  AppSection,
  SafetyStatus,
  SensorReading,
  SimulationScenario,
  TelemetryPoint,
  VoiceSettings,
} from './types/sensor';
import {
  DEFAULT_HAZARD_PHRASE,
  playBuzzerBurst,
  speakHazardAlert,
  stopBuzzer,
  stopVoiceAlert,
} from './utils/audioAlert';
import {
  evaluateHazard,
  formatTimeLabel,
  generateScenarioReading,
  getZoneLabel,
} from './utils/hazardEngine';

const HISTORY_STORAGE_KEY = 'shocksafe_alert_history_v1';

const NAV_ITEMS: {
  id: AppSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'home', label: 'Home Dashboard', icon: LayoutDashboard },
  { id: 'live', label: 'Live Monitoring', icon: Activity },
  { id: 'hazard', label: 'Hazard Detection', icon: ShieldAlert },
  { id: 'voice', label: 'Voice Alerts', icon: Volume2 },
  { id: 'analytics', label: 'Sensor Analytics', icon: BarChart3 },
  { id: 'history', label: 'Alert History', icon: History },
  { id: 'about', label: 'About ShockSafe AI', icon: Info },
];

function createInitialSampleAlerts(): AlertEvent[] {
  const now = Date.now();
  return [
    {
      id: 'seed-1',
      timestamp: now - 180_000,
      timeLabel: formatTimeLabel(now - 180_000),
      status: 'HAZARD',
      zoneLabel: 'Danger Zone',
      trigger: 'Simulated overcurrent fault (18.4 A > 15.0 A)',
      voltage: 261.2,
      current: 18.4,
      proximity: 92,
      source: 'Scenario Preset',
    },
    {
      id: 'seed-2',
      timestamp: now - 95_000,
      timeLabel: formatTimeLabel(now - 95_000),
      status: 'WARNING',
      zoneLabel: 'Caution Zone',
      trigger: 'Person approaching enclosure (68 cm <= 100 cm)',
      voltage: 230.8,
      current: 5.9,
      proximity: 68,
      source: 'Simulated Stream',
    },
  ];
}

function createInitialTelemetry(): TelemetryPoint[] {
  const now = Date.now();
  const points: TelemetryPoint[] = [];
  for (let i = 23; i >= 0; i--) {
    const r = generateScenarioReading('normal', 24 - i);
    const ts = now - i * 1000;
    const assessed = evaluateHazard({ ...r, timestamp: ts });
    points.push({
      ...r,
      timestamp: ts,
      timeLabel: formatTimeLabel(ts),
      status: assessed.overallStatus,
    });
  }
  return points;
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const [scenario, setScenario] = useState<SimulationScenario>('normal');
  const [isStreaming, setIsStreaming] = useState(true);
  const [isManualOverride, setIsManualOverride] = useState(false);
  const [manualValues, setManualValues] = useState({
    voltage: 230,
    current: 4.8,
    proximity: 145,
  });

  const [history, setHistory] = useState<TelemetryPoint[]>(() =>
    createInitialTelemetry()
  );
  const [reading, setReading] = useState<SensorReading>(() =>
    generateScenarioReading('normal', 0)
  );

  const [alerts, setAlerts] = useState<AlertEvent[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AlertEvent[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return createInitialSampleAlerts();
  });

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    autoSpeakOnHazard: true,
    autoBuzzerOnHazard: true,
    rate: 1.02,
    pitch: 1.05,
    volume: 0.9,
    customPhrase: DEFAULT_HAZARD_PHRASE,
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isBuzzing, setIsBuzzing] = useState(false);
  const [lastSpokenPhrase, setLastSpokenPhrase] = useState<string | null>(null);

  const tickRef = useRef(1);
  const prevStatusRef = useRef<SafetyStatus>('NORMAL');
  const lastAudioTriggerRef = useRef(0);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Smooth non-blocking entrance calibration fade
  useEffect(() => {
    const timer = window.setTimeout(() => setIsInitializing(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist alert history
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(alerts.slice(0, 80)));
    } catch {
      // ignore storage errors
    }
  }, [alerts]);

  const assessment = useMemo(() => evaluateHazard(reading), [reading]);

  const triggerVoiceAlert = useCallback(
    (source: AlertEvent['source'] = 'Voice Test') => {
      const phrase = voiceSettings.customPhrase.trim() || DEFAULT_HAZARD_PHRASE;
      setLastSpokenPhrase(phrase);
      speakHazardAlert(
        phrase,
        {
          rate: voiceSettings.rate,
          pitch: voiceSettings.pitch,
          volume: voiceSettings.volume,
        },
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );

      if (source === 'Voice Test') {
        const now = Date.now();
        setAlerts((prev) => [
          {
            id: `evt-${now}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            timeLabel: formatTimeLabel(now),
            status: assessment.overallStatus,
            zoneLabel: assessment.zoneLabel,
            trigger: `Manual voice alert test: "${phrase}"`,
            voltage: reading.voltage,
            current: reading.current,
            proximity: reading.proximity,
            source: 'Voice Test',
          },
          ...prev.slice(0, 79),
        ]);
      }
    },
    [
      assessment.overallStatus,
      assessment.zoneLabel,
      reading.current,
      reading.proximity,
      reading.voltage,
      voiceSettings.customPhrase,
      voiceSettings.pitch,
      voiceSettings.rate,
      voiceSettings.volume,
    ]
  );

  const triggerBuzzer = useCallback(
    (mode: 'hazard' | 'caution' = 'hazard') => {
      setIsBuzzing(true);
      playBuzzerBurst(mode, voiceSettings.volume, () => setIsBuzzing(false));
    },
    [voiceSettings.volume]
  );

  const stopAllAudio = useCallback(() => {
    stopVoiceAlert();
    stopBuzzer();
    setIsSpeaking(false);
    setIsBuzzing(false);
  }, []);

  // Live 1 Hz simulated sensor loop
  useEffect(() => {
    if (!isStreaming) return;

    const interval = window.setInterval(() => {
      tickRef.current += 1;
      const nextReading: SensorReading = isManualOverride
        ? {
            voltage: manualValues.voltage,
            current: manualValues.current,
            proximity: manualValues.proximity,
            power: Math.round(manualValues.voltage * manualValues.current * 0.96),
            frequency: Number((50 + Math.sin(tickRef.current * 0.25) * 0.06).toFixed(2)),
            leakageMa: Number(
              (
                1.5 +
                (manualValues.current > 15 ? 24 : manualValues.current > 10.5 ? 8 : 0.8) +
                Math.random() * 0.6
              ).toFixed(1)
            ),
            timestamp: Date.now(),
          }
        : generateScenarioReading(scenario, tickRef.current);

      const nextAssessment = evaluateHazard(nextReading);
      setReading(nextReading);

      const point: TelemetryPoint = {
        ...nextReading,
        timeLabel: formatTimeLabel(nextReading.timestamp),
        status: nextAssessment.overallStatus,
      };
      setHistory((prev) => [...prev.slice(-29), point]);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isStreaming, isManualOverride, manualValues, scenario]);

  // Immediate reaction when manual sliders or scenario presets change state
  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    const currentStatus = assessment.overallStatus;

    if (currentStatus !== prevStatus) {
      prevStatusRef.current = currentStatus;

      if (currentStatus === 'HAZARD' || currentStatus === 'WARNING') {
        const now = Date.now();
        setAlerts((prev) => [
          {
            id: `evt-${now}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now,
            timeLabel: formatTimeLabel(now),
            status: currentStatus,
            zoneLabel: getZoneLabel(currentStatus),
            trigger: assessment.primaryTrigger,
            voltage: reading.voltage,
            current: reading.current,
            proximity: reading.proximity,
            source: isManualOverride ? 'Manual Override' : 'Simulated Stream',
          },
          ...prev.slice(0, 79),
        ]);

        if (currentStatus === 'HAZARD' && now - lastAudioTriggerRef.current > 3500) {
          lastAudioTriggerRef.current = now;
          if (voiceSettings.autoBuzzerOnHazard) {
            triggerBuzzer('hazard');
          }
          if (voiceSettings.autoSpeakOnHazard) {
            triggerVoiceAlert('Simulated Stream');
          }
        }
      }
    }
  }, [
    assessment.overallStatus,
    assessment.primaryTrigger,
    isManualOverride,
    reading.current,
    reading.proximity,
    reading.voltage,
    triggerBuzzer,
    triggerVoiceAlert,
    voiceSettings.autoBuzzerOnHazard,
    voiceSettings.autoSpeakOnHazard,
  ]);

  const handleSelectScenario = (nextScenario: SimulationScenario) => {
    setIsManualOverride(false);
    setScenario(nextScenario);
    tickRef.current += 1;
    const immediate = generateScenarioReading(nextScenario, tickRef.current);
    setReading(immediate);
    const evaluated = evaluateHazard(immediate);
    setHistory((prev) => [
      ...prev.slice(-29),
      {
        ...immediate,
        timeLabel: formatTimeLabel(immediate.timestamp),
        status: evaluated.overallStatus,
      },
    ]);
  };

  const handleManualChange = (
    field: 'voltage' | 'current' | 'proximity',
    value: number
  ) => {
    setIsManualOverride(true);
    const updated = { ...manualValues, [field]: value };
    setManualValues(updated);
    const nextReading: SensorReading = {
      voltage: updated.voltage,
      current: updated.current,
      proximity: updated.proximity,
      power: Math.round(updated.voltage * updated.current * 0.96),
      frequency: 50.0,
      leakageMa: updated.current > 15 ? 26.4 : updated.current > 10.5 ? 8.2 : 1.9,
      timestamp: Date.now(),
    };
    setReading(nextReading);
  };

  const handleResetNormal = () => {
    stopAllAudio();
    setManualValues({ voltage: 230, current: 4.8, proximity: 145 });
    handleSelectScenario('normal');
  };

  const currentNavLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label || 'Home Dashboard';

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100">
      <ElectricBackground isDark={isDark} status={assessment.overallStatus} />

      {/* Mobile Drawer Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="relative z-10 flex min-h-screen">
        {/* Responsive Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col border-r border-slate-200/80 bg-white/90 px-4 py-5 backdrop-blur-2xl transition-transform duration-200 dark:border-cyan-500/15 dark:bg-[#050B1A]/90 lg:static lg:translate-x-0 ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          aria-label="Primary Navigation"
        >
          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => {
                setActiveSection('home');
                setMobileNavOpen(false);
              }}
              className="flex items-center gap-3 text-left"
            >
              <LightningIcon size="sm" status={assessment.overallStatus} />
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                SHOCKSAFE AI
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2 px-2 text-[11px] text-slate-500 dark:text-slate-400">
            Simulated Demo Mode · ESP32 Offline
          </div>

          <nav className="mt-6 flex-1 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'border border-cyan-500/35 bg-cyan-500/12 text-cyan-800 dark:text-cyan-200'
                      : 'border border-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-cyan-600 dark:text-cyan-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Sidebar Safety Status Summary */}
          <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Active Zone Classification
            </div>
            <div
              className={`mt-1 font-display text-sm font-bold ${
                assessment.overallStatus === 'HAZARD'
                  ? 'text-red-600 dark:text-red-400'
                  : assessment.overallStatus === 'WARNING'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {assessment.zoneLabel} ({assessment.overallStatus})
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
              {reading.voltage.toFixed(1)} V · {reading.current.toFixed(2)} A ·{' '}
              {reading.proximity} cm
            </div>
          </div>
        </aside>

        {/* Main Content Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/80 px-4 py-3.5 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-[#050B1A]/75 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">Control Room</span>
                  <span aria-hidden="true">/</span>
                  <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                    {currentNavLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                className="inline-flex h-9 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:bg-slate-800"
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => triggerVoiceAlert('Voice Test')}
                className="inline-flex h-9 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-cyan-400 hover:to-blue-500"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Test Voice Alert</span>
              </button>
            </div>
          </header>

          {/* Dynamic Safety Alert Banner */}
          {assessment.overallStatus === 'HAZARD' && (
            <div
              role="alert"
              className="mx-4 mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-red-500/50 bg-red-600/15 px-5 py-4 backdrop-blur-xl animate-hazard-glow sm:mx-6 sm:flex-row sm:items-center lg:mx-8"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
                <div>
                  <div className="font-display text-sm font-bold text-red-700 dark:text-red-300">
                    EMERGENCY WARNING · DANGER ZONE DETECTED
                  </div>
                  <p className="mt-0.5 text-xs text-red-800/90 dark:text-red-200/90">
                    {assessment.primaryTrigger} — Simulated relay tripped. Stay away from energized area.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {(isSpeaking || isBuzzing) && (
                  <button
                    type="button"
                    onClick={stopAllAudio}
                    className="whitespace-nowrap rounded-lg border border-red-400/50 bg-white/80 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-white dark:bg-slate-900 dark:text-red-300"
                  >
                    Silence Alarm
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetNormal}
                  className="whitespace-nowrap rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
                >
                  Reset Safe State
                </button>
              </div>
            </div>
          )}

          {assessment.overallStatus === 'WARNING' && (
            <div
              role="status"
              className="mx-4 mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/45 bg-amber-500/12 px-5 py-3.5 backdrop-blur-xl sm:mx-6 sm:flex-row sm:items-center lg:mx-8"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
                <div>
                  <div className="font-display text-sm font-semibold text-amber-800 dark:text-amber-300">
                    CAUTION ZONE ADVISORY · {assessment.primaryTrigger}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetNormal}
                className="whitespace-nowrap shrink-0 rounded-lg border border-amber-500/40 bg-white/80 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-white dark:bg-slate-900 dark:text-amber-300"
              >
                Return to Nominal
              </button>
            </div>
          )}

          {/* Active Section Viewport */}
          <main
            className={`flex-1 px-4 py-6 transition-opacity duration-300 sm:px-6 lg:px-8 ${
              isInitializing ? 'opacity-80' : 'opacity-100'
            }`}
          >
            <div className="mx-auto max-w-7xl">
              {activeSection === 'home' && (
                <HomeDashboard
                  reading={reading}
                  assessment={assessment}
                  history={history}
                  alerts={alerts}
                  scenario={scenario}
                  isManualOverride={isManualOverride}
                  isStreaming={isStreaming}
                  isSpeaking={isSpeaking}
                  isBuzzing={isBuzzing}
                  onSelectScenario={handleSelectScenario}
                  onTriggerVoiceAlert={() => triggerVoiceAlert('Voice Test')}
                  onTriggerBuzzer={() => triggerBuzzer('hazard')}
                  onNavigate={setActiveSection}
                />
              )}

              {activeSection === 'live' && (
                <LiveMonitoring
                  reading={reading}
                  assessment={assessment}
                  history={history}
                  isStreaming={isStreaming}
                  isManualOverride={isManualOverride}
                  manualValues={manualValues}
                  onToggleStream={() => setIsStreaming((s) => !s)}
                  onToggleManualOverride={setIsManualOverride}
                  onManualChange={handleManualChange}
                  onResetToNormal={handleResetNormal}
                />
              )}

              {activeSection === 'hazard' && (
                <HazardDetection
                  reading={reading}
                  assessment={assessment}
                  onSelectScenario={handleSelectScenario}
                />
              )}

              {activeSection === 'voice' && (
                <VoiceAlerts
                  settings={voiceSettings}
                  isSpeaking={isSpeaking}
                  isBuzzing={isBuzzing}
                  lastSpokenPhrase={lastSpokenPhrase}
                  onUpdateSettings={(patch) =>
                    setVoiceSettings((prev) => ({ ...prev, ...patch }))
                  }
                  onTestVoiceAlert={() => triggerVoiceAlert('Voice Test')}
                  onTestBuzzer={triggerBuzzer}
                  onStopAllAudio={stopAllAudio}
                />
              )}

              {activeSection === 'analytics' && <SensorAnalytics history={history} />}

              {activeSection === 'history' && (
                <AlertHistory
                  alerts={alerts}
                  onClearHistory={() => setAlerts([])}
                  onRestoreDemoHistory={() => setAlerts(createInitialSampleAlerts())}
                />
              )}

              {activeSection === 'about' && <AboutShockSafe />}
            </div>
          </main>

          {/* Clean Professional Footer */}
          <footer className="border-t border-slate-200/80 bg-white/60 px-4 py-4 text-xs text-slate-500 backdrop-blur-md dark:border-cyan-500/10 dark:bg-[#050B1A]/60 dark:text-slate-400 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  SHOCKSAFE AI
                </span>{' '}
                · Intelligent Electrical Hazard Detection & Voice Alert System
              </div>
              <div>
                Low-voltage educational demonstration using simulated sensors — not a certified electrical safety system.
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
