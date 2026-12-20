export type StageHazardType =
  | 'none'
  | 'solar_flare'
  | 'zero_gravity'
  | 'corrupted_lasers'
  | 'emp_storm'
  | 'wormhole_vortex';

export interface DynamicStageHazard {
  id: string;
  type: StageHazardType;
  name: string;
  tagline: string;
  icon: string;
  bannerColor: string;
  description: string;
  timer: number;
  duration: number;
  isActive: boolean;
  intensity: number; // 0 to 1
  // Specific hazard properties
  solarFlareRays?: Array<{ x: number; width: number; alpha: number; warningTimer: number }>;
  corruptedTripwires?: Array<{ y: number; gapX: number; gapWidth: number; speed: number; dir: number }>;
  empShockwaveActive?: boolean;
}

export function pickStageAnomalyForLevel(levelNumber: number): StageHazardType {
  // Every 2-3 levels has a dynamic environmental anomaly
  if (levelNumber === 1) return 'none';
  const roll = levelNumber % 5;
  switch (roll) {
    case 1:
      return 'solar_flare';
    case 2:
      return 'zero_gravity';
    case 3:
      return 'corrupted_lasers';
    case 4:
      return 'emp_storm';
    case 0:
      return 'wormhole_vortex';
    default:
      return 'none';
  }
}

export function getHazardInfo(type: StageHazardType) {
  switch (type) {
    case 'solar_flare':
      return {
        name: '☀️ SOLAR FLARE CORONA',
        tagline: 'Descending fiery plasma beams sweep across sectors!',
        icon: '☀️',
        bannerColor: '#f97316',
        description: 'Blazing thermal plasma beams ignite across columns—dodge the red warning markers!',
      };
    case 'zero_gravity':
      return {
        name: '🌌 ZERO-G QUANTUM ANOMALY',
        tagline: 'Ball floats in microgravity with high orbital drift!',
        icon: '🌌',
        bannerColor: '#38bdf8',
        description: 'Gravitational dampeners active: ball floats gracefully until struck with paddle torque!',
      };
    case 'corrupted_lasers':
      return {
        name: '⚡ CORRUPTED LASER TRIPWIRES',
        tagline: 'Moving laser barriers block direct ball flight paths!',
        icon: '⚡',
        bannerColor: '#ec4899',
        description: 'High-voltage laser tripwires glide horizontally with moving gaps. Time your bank shots!',
      };
    case 'emp_storm':
      return {
        name: '🌩️ IONOSPHERIC EMP STORM',
        tagline: 'Electromagnetic static surges through the sector!',
        icon: '🌩️',
        bannerColor: '#a855f7',
        description: 'Disables weapon turrets and supercharges ball rebounds with high-frequency voltage!',
      };
    case 'wormhole_vortex':
      return {
        name: '🌀 WORMHOLE GRAVITY SLINGSHOT',
        tagline: 'Singularity vortices pull nearby projectiles!',
        icon: '🌀',
        bannerColor: '#06b6d4',
        description: 'Twin spatial vortices bend ball trajectories into high-speed orbital slingshots!',
      };
    default:
      return {
        name: 'STANDARD STADIUM GRID',
        tagline: 'Clear atmosphere',
        icon: '✨',
        bannerColor: '#22d3ee',
        description: 'Standard atmospheric stadium conditions.',
      };
  }
}
