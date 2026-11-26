import {
  ChannelEvaluation,
  HazardAssessment,
  SafetyStatus,
  SafetyZoneLabel,
  SensorReading,
  SimulationScenario,
} from '../types/sensor';

export const HAZARD_THRESHOLDS = {
  voltage: {
    normalMin: 205,
    normalMax: 240,
    cautionMin: 185,
    cautionMax: 252,
  },
  current: {
    normalMax: 10.5,
    cautionMax: 15.0,
  },
  proximity: {
    cautionBelowCm: 100,
    hazardBelowCm: 45,
  },
} as const;

export function getZoneLabel(status: SafetyStatus): SafetyZoneLabel {
  switch (status) {
    case 'HAZARD':
      return 'Danger Zone';
    case 'WARNING':
      return 'Caution Zone';
    default:
      return 'Safe Zone';
  }
}

export function evaluateHazard(reading: SensorReading): HazardAssessment {
  const { voltage, current, proximity } = reading;

  // 1. Voltage evaluation
  let voltageStatus: SafetyStatus = 'NORMAL';
  let voltageReason = 'Line potential within nominal 205–240 V envelope';
  if (voltage > HAZARD_THRESHOLDS.voltage.cautionMax) {
    voltageStatus = 'HAZARD';
    voltageReason = `Critical overvoltage surge (${voltage.toFixed(1)} V > 252 V)`;
  } else if (voltage < HAZARD_THRESHOLDS.voltage.cautionMin) {
    voltageStatus = 'HAZARD';
    voltageReason = `Severe undervoltage sag (${voltage.toFixed(1)} V < 185 V)`;
  } else if (voltage > HAZARD_THRESHOLDS.voltage.normalMax) {
    voltageStatus = 'WARNING';
    voltageReason = `Elevated voltage swell (${voltage.toFixed(1)} V > 240 V)`;
  } else if (voltage < HAZARD_THRESHOLDS.voltage.normalMin) {
    voltageStatus = 'WARNING';
    voltageReason = `Moderate brownout dip (${voltage.toFixed(1)} V < 205 V)`;
  }

  // 2. Current evaluation
  let currentStatus: SafetyStatus = 'NORMAL';
  let currentReason = 'Circuit load nominal below 10.5 A threshold';
  if (current > HAZARD_THRESHOLDS.current.cautionMax) {
    currentStatus = 'HAZARD';
    currentReason = `Overcurrent fault detected (${current.toFixed(2)} A > 15.0 A)`;
  } else if (current > HAZARD_THRESHOLDS.current.normalMax) {
    currentStatus = 'WARNING';
    currentReason = `High load current approaching limit (${current.toFixed(2)} A)`;
  }

  // 3. Proximity evaluation
  let proximityStatus: SafetyStatus = 'NORMAL';
  let proximityReason = 'Clear perimeter beyond 100 cm safety radius';
  let proximityLabel: HazardAssessment['proximityLabel'] = 'Perimeter Clear';
  if (proximity < HAZARD_THRESHOLDS.proximity.hazardBelowCm) {
    proximityStatus = 'HAZARD';
    proximityReason = `Object or person inside danger radius (${proximity.toFixed(0)} cm < 45 cm)`;
    proximityLabel = 'Danger Zone Breach';
  } else if (proximity <= HAZARD_THRESHOLDS.proximity.cautionBelowCm) {
    proximityStatus = 'WARNING';
    proximityReason = `Person approaching enclosure (${proximity.toFixed(0)} cm <= 100 cm)`;
    proximityLabel = 'Person Approaching';
  }

  const channels: ChannelEvaluation[] = [
    {
      channel: 'voltage',
      label: 'Line Voltage (ZMPT101B Sim)',
      valueText: `${voltage.toFixed(1)} V`,
      status: voltageStatus,
      ruleSummary: 'Normal 205–240 V · Caution 185–204 / 241–252 V · Hazard <185 or >252 V',
      reason: voltageReason,
    },
    {
      channel: 'current',
      label: 'Load Current (ACS712 Sim)',
      valueText: `${current.toFixed(2)} A`,
      status: currentStatus,
      ruleSummary: 'Normal ≤10.5 A · Caution 10.6–15.0 A · Hazard >15.0 A',
      reason: currentReason,
    },
    {
      channel: 'proximity',
      label: 'Ultrasonic Proximity (HC-SR04 Sim)',
      valueText: `${proximity.toFixed(0)} cm`,
      status: proximityStatus,
      ruleSummary: 'Normal >100 cm · Caution 45–100 cm · Hazard <45 cm',
      reason: proximityReason,
    },
  ];

  // Composite classification
  let overallStatus: SafetyStatus = 'NORMAL';
  if (
    voltageStatus === 'HAZARD' ||
    currentStatus === 'HAZARD' ||
    proximityStatus === 'HAZARD'
  ) {
    overallStatus = 'HAZARD';
  } else if (currentStatus === 'WARNING' && proximityStatus === 'WARNING') {
    overallStatus = 'HAZARD';
  } else if (
    voltageStatus === 'WARNING' ||
    currentStatus === 'WARNING' ||
    proximityStatus === 'WARNING'
  ) {
    overallStatus = 'WARNING';
  }

  const priorityChannel =
    channels.find((c) => c.status === 'HAZARD') ||
    channels.find((c) => c.status === 'WARNING');

  const primaryTrigger =
    overallStatus === 'HAZARD' &&
    currentStatus === 'WARNING' &&
    proximityStatus === 'WARNING' &&
    !channels.some((c) => c.status === 'HAZARD')
      ? 'Combined high load current + human proximity inside caution perimeter'
      : priorityChannel
        ? priorityChannel.reason
        : 'All simulated electrical & proximity parameters nominal';

  return {
    overallStatus,
    zoneLabel: getZoneLabel(overallStatus),
    relayTripped: overallStatus === 'HAZARD',
    proximityLabel,
    primaryTrigger,
    channels,
  };
}

export function generateScenarioReading(
  scenario: SimulationScenario,
  tick: number
): SensorReading {
  const wave = Math.sin(tick * 0.45);
  const microNoise = (Math.random() - 0.5) * 0.8;

  let voltage = 229.5 + wave * 2.2 + microNoise;
  let current = 4.6 + Math.cos(tick * 0.35) * 0.7 + (Math.random() - 0.5) * 0.25;
  let proximity = 148 + Math.sin(tick * 0.2) * 14;
  let leakageMa = 1.8 + Math.random() * 0.6;

  switch (scenario) {
    case 'caution_overload':
      voltage = 244.5 + wave * 2.4 + microNoise;
      current = 12.6 + Math.sin(tick * 0.5) * 0.9;
      proximity = 118 + Math.cos(tick * 0.25) * 8;
      leakageMa = 8.4 + Math.random() * 1.4;
      break;
    case 'caution_approach':
      voltage = 231.0 + wave * 1.8;
      current = 6.2 + Math.sin(tick * 0.3) * 0.5;
      proximity = 72 + Math.sin(tick * 0.6) * 12;
      leakageMa = 2.4 + Math.random() * 0.5;
      break;
    case 'hazard_surge':
      voltage = 264.0 + wave * 4.5 + microNoise;
      current = 18.9 + Math.sin(tick * 0.8) * 1.4;
      proximity = 84 + Math.cos(tick * 0.3) * 10;
      leakageMa = 32.5 + Math.random() * 4.2;
      break;
    case 'hazard_breach':
      voltage = 233.2 + wave * 2.5;
      current = 11.4 + Math.sin(tick * 0.5) * 1.2;
      proximity = 26 + Math.sin(tick * 0.7) * 7;
      leakageMa = 14.2 + Math.random() * 2.5;
      break;
    case 'normal':
    default:
      break;
  }

  voltage = Math.max(0, Math.min(285, Number(voltage.toFixed(1))));
  current = Math.max(0, Math.min(26, Number(current.toFixed(2))));
  proximity = Math.max(5, Math.min(200, Math.round(proximity)));
  const power = Math.round(voltage * current * 0.96);
  const frequency = Number((50 + Math.sin(tick * 0.25) * 0.08).toFixed(2));

  return {
    voltage,
    current,
    proximity,
    power,
    frequency,
    leakageMa: Number(leakageMa.toFixed(1)),
    timestamp: Date.now(),
  };
}

export function formatTimeLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
