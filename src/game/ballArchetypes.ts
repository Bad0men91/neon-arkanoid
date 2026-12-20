export type BallArchetypeId =
  | 'ball_heavy_iron'
  | 'ball_bouncy_rubber'
  | 'ball_homing_seeker'
  | 'ball_quantum_phase'
  | 'ball_cryo_subzero'
  | 'ball_plasma_comet'
  | 'ball_tesla_storm'
  | 'ball_acid_bio'
  | 'ball_golden_wealth'
  | 'ball_black_hole_singularity';

export interface BallArchetypeDefinition {
  id: BallArchetypeId;
  name: string;
  tagline: string;
  icon: string;
  color: string;
  glowColor: string;
  description: string;
  speedMultiplier: number;
  radius: number;
  massGravity: number; // Downward gravity bias per frame (0 for normal, 0.08 for heavy)
  drag: number; // Velocity retention (e.g. 0.999 or 1.0)
  pierceArmor: boolean; // Breaks directly through armored or cracked bricks without bounce
  curveSeeking: boolean; // Magnetically bends towards nearest cluster of bricks
  wallSpeedBoost: number; // Speed increase when bouncing off side walls
  trailColor: string;
  specialEffect: 'none' | 'shockwave_hit' | 'acid_drip' | 'tesla_sparks' | 'frost_shards' | 'coin_sparks' | 'ghost_phase' | 'gravity_pull';
}

export const BALL_ARCHETYPES: BallArchetypeDefinition[] = [
  {
    id: 'ball_heavy_iron',
    name: 'HEAVY TITANIUM INGOT',
    tagline: 'Armor-Crusher with High Gravitational Mass',
    icon: '⚙️',
    color: '#94a3b8',
    glowColor: '#e2e8f0',
    description: 'Crushes directly through multi-hit bricks without bouncing, but accelerates downwards faster due to heavy simulated mass.',
    speedMultiplier: 0.92,
    radius: 9.5,
    massGravity: 0.075,
    drag: 0.998,
    pierceArmor: true,
    curveSeeking: false,
    wallSpeedBoost: 1.0,
    trailColor: 'rgba(148, 163, 184, 0.45)',
    specialEffect: 'shockwave_hit',
  },
  {
    id: 'ball_bouncy_rubber',
    name: 'CYBER-RUBBER SUPERBALL',
    tagline: 'Hyper-Elastic Rebound Kinetic Booster',
    icon: '⚡',
    color: '#f43f5e',
    glowColor: '#fb7185',
    description: 'Gains instant speed bursts on side-wall and bumper bounces, carving chaotic high-velocity angles through dense clusters.',
    speedMultiplier: 1.15,
    radius: 7.0,
    massGravity: 0.0,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.12,
    trailColor: 'rgba(244, 63, 94, 0.45)',
    specialEffect: 'none',
  },
  {
    id: 'ball_homing_seeker',
    name: 'QUANTUM SEEKER ORB',
    tagline: 'Trajectory Homing Neural Gyro',
    icon: '🎯',
    color: '#06b6d4',
    glowColor: '#22d3ee',
    description: 'Subtly curves its trajectory towards the densest remaining brick clusters, preventing frustrating dead-zone bounces.',
    speedMultiplier: 1.02,
    radius: 7.5,
    massGravity: 0.0,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: true,
    wallSpeedBoost: 1.0,
    trailColor: 'rgba(6, 182, 212, 0.5)',
    specialEffect: 'ghost_phase',
  },
  {
    id: 'ball_quantum_phase',
    name: 'PHASE SHIFTER MATRIX',
    tagline: 'Quantum Tunneling Micro-Singularity',
    icon: '🔮',
    color: '#c084fc',
    glowColor: '#e879f9',
    description: 'Occasionally phases through frontline unbreakable blocks to strike valuable backrow vaults and drop targets directly.',
    speedMultiplier: 1.05,
    radius: 7.2,
    massGravity: 0.0,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.02,
    trailColor: 'rgba(192, 132, 252, 0.5)',
    specialEffect: 'ghost_phase',
  },
  {
    id: 'ball_cryo_subzero',
    name: 'CRYO FROST CRYSTAL',
    tagline: 'Thermal Freezing Fracture Core',
    icon: '❄️',
    color: '#67e8f9',
    glowColor: '#a5f3fc',
    description: 'Shatters adjacent bricks with brittle freezing mists and lowers falling hazard projectile velocities.',
    speedMultiplier: 0.98,
    radius: 8.0,
    massGravity: 0.02,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.0,
    trailColor: 'rgba(103, 232, 249, 0.5)',
    specialEffect: 'frost_shards',
  },
  {
    id: 'ball_plasma_comet',
    name: 'PLASMA SOLAR COMET',
    tagline: 'High-Temperature Incinerator',
    icon: '🔥',
    color: '#f97316',
    glowColor: '#fb923c',
    description: 'Surrounded by blazing solar corona flares, detonating explosive TNT bricks on graze proximity.',
    speedMultiplier: 1.08,
    radius: 8.5,
    massGravity: 0.015,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.04,
    trailColor: 'rgba(249, 115, 22, 0.55)',
    specialEffect: 'shockwave_hit',
  },
  {
    id: 'ball_tesla_storm',
    name: 'TESLA LIGHTNING SPHERE',
    tagline: 'High-Voltage Arc Emitter',
    icon: '🌩️',
    color: '#38bdf8',
    glowColor: '#60a5fa',
    description: 'Emits persistent electrical lightning arcs that zap nearby bricks upon each paddle and wall rebound.',
    speedMultiplier: 1.04,
    radius: 7.5,
    massGravity: 0.0,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.03,
    trailColor: 'rgba(56, 189, 248, 0.5)',
    specialEffect: 'tesla_sparks',
  },
  {
    id: 'ball_acid_bio',
    name: 'TOXIC BIO-SLIME CORE',
    tagline: 'Corrosive Nanite Goo Dropper',
    icon: '🧪',
    color: '#84cc16',
    glowColor: '#a3e635',
    description: 'Drips corrosive lime droplets on flight path that slowly melt down armored shields.',
    speedMultiplier: 0.96,
    radius: 8.0,
    massGravity: 0.03,
    drag: 0.999,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.0,
    trailColor: 'rgba(132, 204, 22, 0.5)',
    specialEffect: 'acid_drip',
  },
  {
    id: 'ball_golden_wealth',
    name: 'MIDAS GOLD CHIP',
    tagline: 'Arcade Credit Multiplier Magnet',
    icon: '🪙',
    color: '#facc15',
    glowColor: '#fde047',
    description: 'Converts damaged bricks into bonus Cyber Coins and yields +50% extra score per destroyed cluster.',
    speedMultiplier: 1.0,
    radius: 7.8,
    massGravity: 0.01,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.0,
    trailColor: 'rgba(250, 204, 21, 0.55)',
    specialEffect: 'coin_sparks',
  },
  {
    id: 'ball_black_hole_singularity',
    name: 'DARK MATTER SINGULARITY',
    tagline: 'Cosmic Event Horizon Pull',
    icon: '🕳️',
    color: '#1e1b4b',
    glowColor: '#a855f7',
    description: 'Dense dark matter core with accretion disc that exerts a micro gravitational pull on falling power-ups and credits.',
    speedMultiplier: 1.02,
    radius: 9.0,
    massGravity: 0.025,
    drag: 1.0,
    pierceArmor: false,
    curveSeeking: false,
    wallSpeedBoost: 1.0,
    trailColor: 'rgba(168, 85, 247, 0.5)',
    specialEffect: 'gravity_pull',
  },
];

/**
 * Picks a random ball archetype for each new stage.
 */
export function getRandomBallArchetype(): BallArchetypeDefinition {
  const index = Math.floor(Math.random() * BALL_ARCHETYPES.length);
  return BALL_ARCHETYPES[index];
}

export function getBallArchetypeById(id?: string): BallArchetypeDefinition {
  const found = BALL_ARCHETYPES.find((b) => b.id === id);
  return found || BALL_ARCHETYPES[0];
}
