import { AugmentDefinition, AugmentBranch } from '../types';

export const CYBER_AUGMENTS: AugmentDefinition[] = [
  // --- TACTICAL / OFFENSE BRANCH ---
  {
    id: 'aug_laser_overclock',
    name: 'Overclocked Emitters',
    branch: 'tactical',
    tier: 1,
    maxLevel: 3,
    costPerLevel: 75,
    description: 'Increases laser beam width, speed, and armor penetration damage.',
    icon: '⚡',
    statsBonus: '+20% Laser Velocity & Width per Level',
    glowColor: '#06b6d4',
  },
  {
    id: 'aug_chain_resonance',
    name: 'Chain Resonance',
    branch: 'tactical',
    tier: 2,
    maxLevel: 3,
    costPerLevel: 140,
    requiresAugmentId: 'aug_laser_overclock',
    description: 'Explosive bricks and Tesla lightning arcs arc to +1 additional nearby brick.',
    icon: '💥',
    statsBonus: '+1 Chain Target & +25% Blast Radius per Level',
    glowColor: '#ec4899',
  },
  {
    id: 'aug_katana_hyperdrive',
    name: 'Plasma Katana Overdrive',
    branch: 'tactical',
    tier: 3,
    maxLevel: 3,
    costPerLevel: 250,
    requiresAugmentId: 'aug_chain_resonance',
    description: 'Paddle laser sword extension launches balls with fiery overdrive momentum and breaks through armored bricks.',
    icon: '⚔️',
    statsBonus: '+15% Sword Arc Reach & Penetration',
    glowColor: '#eab308',
  },

  // --- DEFENSE / UTILITY BRANCH ---
  {
    id: 'aug_magnetic_harvest',
    name: 'Nanite Vacuum Matrix',
    branch: 'defense',
    tier: 1,
    maxLevel: 3,
    costPerLevel: 75,
    description: 'Attracts power-up capsules and credit tokens toward your paddle when nearby.',
    icon: '🧲',
    statsBonus: '+60px Magnetic Attraction Radius per Level',
    glowColor: '#10b981',
  },
  {
    id: 'aug_emergency_forcefield',
    name: 'Emergency Citadel',
    branch: 'defense',
    tier: 2,
    maxLevel: 3,
    costPerLevel: 150,
    requiresAugmentId: 'aug_magnetic_harvest',
    description: 'Automatically deploys a protective bottom baseline shield when down to your final remaining life.',
    icon: '🛡️',
    statsBonus: 'Deploy Citadel Shield at 1 Life (Recharges after 3 Levels)',
    glowColor: '#3b82f6',
  },
  {
    id: 'aug_chrono_cushion',
    name: 'Chrono Dilator Buffer',
    branch: 'defense',
    tier: 3,
    maxLevel: 3,
    costPerLevel: 260,
    requiresAugmentId: 'aug_emergency_forcefield',
    description: 'Extends Slow-Mo and Time Freeze power-up duration, and cushions supersonic ball bounces.',
    icon: '⏳',
    statsBonus: '+3.5s Power-Up Duration & 15% Ball Cushioning',
    glowColor: '#8b5cf6',
  },

  // --- ECONOMY / MULTIPLIER BRANCH ---
  {
    id: 'aug_credit_multiplier',
    name: 'Quantum Bounty Siphon',
    branch: 'economy',
    tier: 1,
    maxLevel: 3,
    costPerLevel: 60,
    description: 'Extracts extra Cyber Credits from every destroyed brick and completed game.',
    icon: '💰',
    statsBonus: '+20% Credit Yield from Bricks & Matches',
    glowColor: '#f59e0b',
  },
  {
    id: 'aug_streak_preserver',
    name: 'Neural Combo Buffer',
    branch: 'economy',
    tier: 2,
    maxLevel: 3,
    costPerLevel: 130,
    requiresAugmentId: 'aug_credit_multiplier',
    description: 'Combo decay timer is doubled, allowing you to maintain massive score streaks between bounces.',
    icon: '🔥',
    statsBonus: '+50% Combo Decay Window per Level',
    glowColor: '#f43f5e',
  },
  {
    id: 'aug_pilot_xp_matrix',
    name: 'Pilot License Accelerator',
    branch: 'economy',
    tier: 3,
    maxLevel: 3,
    costPerLevel: 220,
    requiresAugmentId: 'aug_streak_preserver',
    description: 'Multiplies all earned Pilot License XP, unlocking Sovereign ranks and store discounts rapidly.',
    icon: '👑',
    statsBonus: '+30% Pilot Rank XP from all game modes',
    glowColor: '#a855f7',
  },
];

export function getAugmentLevel(augments: Record<string, number> | undefined, augmentId: string): number {
  if (!augments) return 0;
  return augments[augmentId] || 0;
}

export function canUpgradeAugment(
  augments: Record<string, number> | undefined,
  augment: AugmentDefinition,
  credits: number
): { canUpgrade: boolean; reason?: string } {
  const currentLevel = getAugmentLevel(augments, augment.id);
  if (currentLevel >= augment.maxLevel) {
    return { canUpgrade: false, reason: 'MAX LEVEL' };
  }

  if (augment.requiresAugmentId) {
    const parentLevel = getAugmentLevel(augments, augment.requiresAugmentId);
    if (parentLevel < 1) {
      const parent = CYBER_AUGMENTS.find((a) => a.id === augment.requiresAugmentId);
      return { canUpgrade: false, reason: `Requires ${parent?.name || 'Prerequisite'} Level 1+` };
    }
  }

  const cost = augment.costPerLevel * (currentLevel + 1);
  if (credits < cost) {
    return { canUpgrade: false, reason: `Insufficient Credits (Need ${cost} CR)` };
  }

  return { canUpgrade: true };
}

export function getActiveAugmentEffects(augments: Record<string, number> | undefined) {
  const laserLevel = getAugmentLevel(augments, 'aug_laser_overclock');
  const chainLevel = getAugmentLevel(augments, 'aug_chain_resonance');
  const katanaLevel = getAugmentLevel(augments, 'aug_katana_hyperdrive');
  const magnetLevel = getAugmentLevel(augments, 'aug_magnetic_harvest');
  const shieldLevel = getAugmentLevel(augments, 'aug_emergency_forcefield');
  const chronoLevel = getAugmentLevel(augments, 'aug_chrono_cushion');
  const creditLevel = getAugmentLevel(augments, 'aug_credit_multiplier');
  const streakLevel = getAugmentLevel(augments, 'aug_streak_preserver');
  const xpLevel = getAugmentLevel(augments, 'aug_pilot_xp_matrix');

  return {
    laserWidthBonus: laserLevel * 3,
    laserSpeedMultiplier: 1 + laserLevel * 0.15,
    chainExtraTargets: chainLevel,
    katanaReachBonus: katanaLevel * 10,
    magneticRadius: magnetLevel * 75,
    hasEmergencyShield: shieldLevel > 0,
    chronoBonusDurationMs: chronoLevel * 3000,
    creditMultiplier: 1 + creditLevel * 0.25,
    streakBufferMultiplier: 1 + streakLevel * 0.5,
    xpMultiplier: 1 + xpLevel * 0.3,
  };
}
