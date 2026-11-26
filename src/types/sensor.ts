export type SafetyStatus = 'NORMAL' | 'WARNING' | 'HAZARD';

export type SafetyZoneLabel = 'Safe Zone' | 'Caution Zone' | 'Danger Zone';

export type SimulationScenario =
  | 'normal'
  | 'caution_overload'
  | 'caution_approach'
  | 'hazard_surge'
  | 'hazard_breach';

export type AppSection =
  | 'home'
  | 'live'
  | 'hazard'
  | 'voice'
  | 'analytics'
  | 'history'
  | 'about';

export interface SensorReading {
  voltage: number; // Volts (V)
  current: number; // Amperes (A)
  proximity: number; // Centimeters (cm)
  power: number; // Apparent Power (W)
  frequency: number; // Grid Frequency (Hz)
  leakageMa: number; // Simulated ground leakage (mA)
  timestamp: number;
}

export interface TelemetryPoint extends SensorReading {
  timeLabel: string;
  status: SafetyStatus;
}

export interface ChannelEvaluation {
  channel: 'voltage' | 'current' | 'proximity';
  label: string;
  valueText: string;
  status: SafetyStatus;
  ruleSummary: string;
  reason: string;
}

export interface HazardAssessment {
  overallStatus: SafetyStatus;
  zoneLabel: SafetyZoneLabel;
  relayTripped: boolean;
  proximityLabel: 'Perimeter Clear' | 'Person Approaching' | 'Danger Zone Breach';
  primaryTrigger: string;
  channels: ChannelEvaluation[];
}

export interface AlertEvent {
  id: string;
  timestamp: number;
  timeLabel: string;
  status: SafetyStatus;
  zoneLabel: SafetyZoneLabel;
  trigger: string;
  voltage: number;
  current: number;
  proximity: number;
  source: 'Simulated Stream' | 'Manual Override' | 'Voice Test' | 'Scenario Preset';
}

export interface VoiceSettings {
  autoSpeakOnHazard: boolean;
  autoBuzzerOnHazard: boolean;
  rate: number;
  pitch: number;
  volume: number;
  customPhrase: string;
}
