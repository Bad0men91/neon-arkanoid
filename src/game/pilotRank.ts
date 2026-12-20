import { CyberBounty, PilotRankInfo, PilotTrophy, PlayerProfile } from '../types';

export interface PilotTitleMilestone {
  unlockLevel: number;
  title: string;
  badge: string;
  tagline: string;
  perkDescription: string;
  discountPct: number;
  glowColor: string;
}

export const TITLE_MILESTONES: PilotTitleMilestone[] = [
  { unlockLevel: 1, title: 'CADET PILOT', badge: '🔰', tagline: 'Rookie Matrix Cadet', perkDescription: 'Standard Access', discountPct: 0, glowColor: '#94a3b8' },
  { unlockLevel: 50, title: 'NEON STRIKER', badge: '⚡', tagline: 'Speed & Rhythm Specialist', perkDescription: '-4% Store Discount', discountPct: 4, glowColor: '#06b6d4' },
  { unlockLevel: 100, title: 'GRID REAPER', badge: '🕹️', tagline: 'Precision Brick Annihilator', perkDescription: '-6% Store Discount', discountPct: 6, glowColor: '#10b981' },
  { unlockLevel: 150, title: 'CYBER VANGUARD', badge: '🛡️', tagline: 'Shield Defense Tactician', perkDescription: '-8% Store Discount', discountPct: 8, glowColor: '#3b82f6' },
  { unlockLevel: 200, title: 'VECTOR OVERLORD', badge: '🚀', tagline: 'Hyperspace Trajectory Master', perkDescription: '-10% Store Discount', discountPct: 10, glowColor: '#a855f7' },
  { unlockLevel: 250, title: 'SYNTH ACE', badge: '👑', tagline: 'Synthwave Harmonic Ace', perkDescription: '-12% Store Discount', discountPct: 12, glowColor: '#ec4899' },
  { unlockLevel: 300, title: 'QUANTUM DOMINATOR', badge: '🌌', tagline: 'Sub-Atomic Rift Manipulator', perkDescription: '-14% Store Discount', discountPct: 14, glowColor: '#8b5cf6' },
  { unlockLevel: 350, title: 'MATRIX TITAN', badge: '💎', tagline: 'Unbreakable Defense Colossus', perkDescription: '-16% Store Discount', discountPct: 16, glowColor: '#06b6d4' },
  { unlockLevel: 400, title: 'COSMIC SENTINEL', badge: '🪐', tagline: 'Outer-Rim Sector Guardian', perkDescription: '-18% Store Discount', discountPct: 18, glowColor: '#eab308' },
  { unlockLevel: 450, title: 'HYPER ARCHON', badge: '🏆', tagline: 'Overclocked Reflex Champion', perkDescription: '-20% Store Discount', discountPct: 20, glowColor: '#f97316' },
  { unlockLevel: 500, title: 'SINGULARITY EMPEROR', badge: '🌀', tagline: 'Gravitational Warp Master', perkDescription: '-22% Store Discount', discountPct: 22, glowColor: '#6366f1' },
  { unlockLevel: 550, title: 'VOID CRUSHER', badge: '⚔️', tagline: 'Dark Matter Executioner', perkDescription: '-24% Store Discount', discountPct: 24, glowColor: '#ef4444' },
  { unlockLevel: 600, title: 'PLASMA DEITY', badge: '🔮', tagline: 'High-Energy Fusion God', perkDescription: '-26% Store Discount', discountPct: 26, glowColor: '#d946ef' },
  { unlockLevel: 650, title: 'SUPERNOVA WARLORD', badge: '🔥', tagline: 'Stellar Burst Commander', perkDescription: '-28% Store Discount', discountPct: 28, glowColor: '#f43f5e' },
  { unlockLevel: 700, title: 'CHRONO WANDERER', badge: '⏳', tagline: 'Temporal Timeline Pilot', perkDescription: '-30% Store Discount', discountPct: 30, glowColor: '#14b8a6' },
  { unlockLevel: 750, title: 'ASTRAL CONQUEROR', badge: '🌠', tagline: 'Constellation Conqueror', perkDescription: '-31% Store Discount', discountPct: 31, glowColor: '#fbbf24' },
  { unlockLevel: 800, title: 'OMEGA ANOMALY', badge: '🧬', tagline: 'Beyond Dimension Sovereign', perkDescription: '-32% Store Discount', discountPct: 32, glowColor: '#ec4899' },
  { unlockLevel: 850, title: 'GALAXY BREAKER', badge: '💥', tagline: 'Cosmic Structure Shatterer', perkDescription: '-33% Store Discount', discountPct: 33, glowColor: '#f97316' },
  { unlockLevel: 900, title: 'INFINITE TRANSCENDENT', badge: '🛸', tagline: 'Transcended Matrix Entity', perkDescription: '-34% Store Discount', discountPct: 34, glowColor: '#a855f7' },
  { unlockLevel: 950, title: 'MULTIVERSE OVERLORD', badge: '🌐', tagline: 'Ruler of Infinite Realities', perkDescription: '-35% Store Discount', discountPct: 35, glowColor: '#06b6d4' },
  { unlockLevel: 999, title: 'OMNIPOTENT SYNTHARK GOD', badge: '👑✨', tagline: 'Supreme Eternal Deity of Arkanoid', perkDescription: '-35% Store Discount (MAX)', discountPct: 35, glowColor: '#fbbf24' },
];

/**
 * Calculates cumulative XP required for a specific level from 1 to 999
 */
export function getXpRequiredForLevel(lvl: number): number {
  if (lvl <= 1) return 0;
  if (lvl === 2) return 500;
  if (lvl === 3) return 1200;
  if (lvl === 4) return 2200;
  if (lvl === 5) return 3500;
  if (lvl <= 10) {
    return Math.floor(250 * Math.pow(lvl - 1, 1.6));
  }
  // Smooth progressive curve for levels 11 to 999
  return Math.floor(180 * Math.pow(lvl - 1, 1.82) + (lvl - 1) * 200);
}

/**
 * Returns the highest unlocked title milestone for a given level
 */
export function getTitleMilestoneForLevel(lvl: number): PilotTitleMilestone {
  const safeLvl = Math.min(999, Math.max(1, Math.floor(lvl)));
  let active = TITLE_MILESTONES[0];
  for (const milestone of TITLE_MILESTONES) {
    if (safeLvl >= milestone.unlockLevel) {
      active = milestone;
    } else {
      break;
    }
  }
  return active;
}

/**
 * Returns the next upcoming title milestone unlock
 */
export function getNextTitleMilestone(lvl: number): PilotTitleMilestone | null {
  const safeLvl = Math.min(999, Math.max(1, Math.floor(lvl)));
  for (const milestone of TITLE_MILESTONES) {
    if (milestone.unlockLevel > safeLvl) {
      return milestone;
    }
  }
  return null;
}

/**
 * Converts total cumulative XP into a Level from 1 to 999
 */
export function getLevelFromXp(totalXp: number): number {
  const xp = Math.max(0, Math.floor(totalXp));
  let low = 1;
  let high = 999;
  let result = 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (getXpRequiredForLevel(mid) <= xp) {
      result = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return Math.min(999, Math.max(1, result));
}

export const RANK_TIERS = TITLE_MILESTONES.map((tm) => ({
  level: tm.unlockLevel,
  title: tm.title,
  badge: tm.badge,
  xpRequired: getXpRequiredForLevel(tm.unlockLevel),
  discountPct: tm.discountPct,
}));

export const PILOT_TROPHIES: Omit<PilotTrophy, 'isUnlocked'>[] = [
  {
    id: 'trophy_sector_champion',
    title: 'Grand Sector Champion',
    subtitle: 'Campaign Mastery Crest',
    description: 'Conquer all 25 main campaign sectors and defeat the Sector Overlords.',
    category: 'campaign',
    tier: 'quantum',
    icon: '👑',
    glowColor: '#ec4899',
    requirement: 'Reach or beat Sector Level 25',
    rewardCredits: 1000,
    rewardXp: 1200,
  },
  {
    id: 'trophy_titan_slayer',
    title: 'Titan Slayer Aegis',
    subtitle: 'Megaboss Annihilation',
    description: 'Destroy 5 Megaboss Dreadnoughts across Campaign, Boss Rush, or Endless.',
    category: 'combat',
    tier: 'gold',
    icon: '⚔️',
    glowColor: '#f59e0b',
    requirement: 'Defeat at least 5 Megabosses',
    rewardCredits: 600,
    rewardXp: 750,
  },
  {
    id: 'trophy_sonic_velocity',
    title: 'Sonic Velocity Medal',
    subtitle: 'Hyper Rhythm Combo',
    description: 'Maintain an unbroken rhythm combo streak of 35x without letting a ball drop.',
    category: 'mastery',
    tier: 'gold',
    icon: '⚡',
    glowColor: '#06b6d4',
    requirement: 'Achieve a 35x+ Combo Streak',
    rewardCredits: 500,
    rewardXp: 600,
  },
  {
    id: 'trophy_laser_sniper',
    title: 'Plasma Beam Cross',
    subtitle: 'Precision Destruction',
    description: 'Incinerate 250 bricks using paddle-mounted photon laser cannons.',
    category: 'combat',
    tier: 'silver',
    icon: '🎯',
    glowColor: '#ef4444',
    requirement: '250+ Bricks laser-vaporized',
    rewardCredits: 350,
    rewardXp: 450,
  },
  {
    id: 'trophy_black_hole_singularity',
    title: 'Supernova Prism',
    subtitle: 'Cosmic Anomaly Trigger',
    description: 'Deploy the Black Hole Supernova or Singularity power-up 10 times.',
    category: 'combat',
    tier: 'silver',
    icon: '🌌',
    glowColor: '#8b5cf6',
    requirement: '10 Singularity / Supernova activations',
    rewardCredits: 300,
    rewardXp: 400,
  },
  {
    id: 'trophy_immortal_run',
    title: 'Immortal Grid Star',
    subtitle: 'Flawless Flight Record',
    description: 'Score over 30,000 points in a single session without losing a single life.',
    category: 'endurance',
    tier: 'quantum',
    icon: '⭐',
    glowColor: '#10b981',
    requirement: '30,000+ pts single session flawless run',
    rewardCredits: 800,
    rewardXp: 950,
  },
  {
    id: 'trophy_arcade_millionaire',
    title: 'Arcade Plutocrat Relic',
    subtitle: 'Treasury Overflow',
    description: 'Amass a total bankroll of over 3,000 Cyber Credits in your vault.',
    category: 'wealth',
    tier: 'gold',
    icon: '🪙',
    glowColor: '#eab308',
    requirement: 'Hold 3,000+ total credits',
    rewardCredits: 400,
    rewardXp: 500,
  },
  {
    id: 'trophy_endless_survivor',
    title: 'Infinity Overdrive Badge',
    subtitle: 'Endless Sector Pioneer',
    description: 'Survive and clear past Wave 15 in Endless Overdrive Mode.',
    category: 'endurance',
    tier: 'silver',
    icon: '🚀',
    glowColor: '#3b82f6',
    requirement: 'Reach Wave 15+ in Endless Mode',
    rewardCredits: 450,
    rewardXp: 550,
  },
  {
    id: 'trophy_quantum_voyager',
    title: 'Quantum Portal Crest',
    subtitle: 'Sub-Space Navigation',
    description: 'Warp through tactical hyperspace portals 30 times.',
    category: 'mastery',
    tier: 'bronze',
    icon: '🌀',
    glowColor: '#06b6d4',
    requirement: '30 Sub-space portal warps',
    rewardCredits: 200,
    rewardXp: 250,
  },
];

export function calculatePilotRank(totalXp: number = 0, profileId: string = 'pilot'): PilotRankInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const currentLevel = getLevelFromXp(safeXp);
  const activeMilestone = getTitleMilestoneForLevel(currentLevel);
  const nextMilestone = getNextTitleMilestone(currentLevel);

  const isMax = currentLevel >= 999;
  const xpBase = getXpRequiredForLevel(currentLevel);
  const xpTarget = isMax ? xpBase : getXpRequiredForLevel(currentLevel + 1);
  const range = isMax ? 1 : Math.max(1, xpTarget - xpBase);
  const progressInLevel = isMax ? 1 : Math.min(1, Math.max(0, (safeXp - xpBase) / range));

  // Generate consistent callsign code (e.g. SA-2026-X94)
  const hash = Math.abs(profileId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 1984)) % 900 + 100;
  const callsignCode = `SA-2026-${hash}`;

  return {
    rankLevel: currentLevel,
    rankTitle: activeMilestone.title,
    badge: activeMilestone.badge,
    currentXp: safeXp,
    xpForCurrentLevel: xpBase,
    xpForNextLevel: xpTarget,
    progressPct: isMax ? 100 : Math.min(100, Math.max(0, Math.floor(progressInLevel * 100))),
    discountPct: activeMilestone.discountPct,
    callsignCode,
    nextTitleUnlockLevel: nextMilestone ? nextMilestone.unlockLevel : 999,
    nextTitleName: nextMilestone ? nextMilestone.title : 'MAX TITLE UNLOCKED',
    highestTitleLevel: activeMilestone.unlockLevel,
    tagline: activeMilestone.tagline,
  };
}

export function evaluateTrophies(profile: PlayerProfile): PilotTrophy[] {
  const unlockedSet = new Set(profile.unlockedTrophies || []);

  return PILOT_TROPHIES.map((trophy) => {
    let isUnlocked = unlockedSet.has(trophy.id);

    // Auto-check conditions based on stats
    if (!isUnlocked) {
      switch (trophy.id) {
        case 'trophy_sector_champion':
          isUnlocked = (profile.highestArcadeLevel || 1) >= 25;
          break;
        case 'trophy_titan_slayer':
          isUnlocked = (profile.totalGamesPlayed || 0) >= 5 && (profile.highestArcadeLevel || 1) >= 5;
          break;
        case 'trophy_sonic_velocity':
          isUnlocked = (profile.highestStreak || 0) >= 35;
          break;
        case 'trophy_laser_sniper':
          isUnlocked = (profile.totalBricksDestroyed || 0) >= 250;
          break;
        case 'trophy_black_hole_singularity':
          isUnlocked = (profile.powerUpsCollected || 0) >= 20;
          break;
        case 'trophy_immortal_run':
          isUnlocked = (profile.highScores?.arcade || 0) >= 30000;
          break;
        case 'trophy_arcade_millionaire':
          isUnlocked = (profile.credits || 0) >= 3000;
          break;
        case 'trophy_endless_survivor':
          isUnlocked = (profile.highScores?.endless || 0) >= 25000;
          break;
        case 'trophy_quantum_voyager':
          isUnlocked = (profile.totalGamesPlayed || 0) >= 10;
          break;
      }
    }

    const isClaimed = (profile.claimedTrophies || []).includes(trophy.id);

    return {
      ...trophy,
      isUnlocked,
      isClaimed,
    };
  });
}

export function generateDailyBounties(dateStr: string): CyberBounty[] {
  // Simple deterministic seed from date
  const seed = dateStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const bountyTemplates = [
    {
      id: 'bounty_combo',
      title: 'Matrix Overdrive Combo',
      description: 'Achieve a 20x Combo Streak in a single sector run.',
      target: 20,
      rewardCredits: 120,
      rewardXp: 150,
      icon: '🔥',
      category: 'combo' as const,
    },
    {
      id: 'bounty_shields',
      title: 'Shield Penetrator Protocol',
      description: 'Shatter 15 Tactical Energy Shields or Armored Bricks.',
      target: 15,
      rewardCredits: 150,
      rewardXp: 180,
      icon: '🛡️',
      category: 'shields' as const,
    },
    {
      id: 'bounty_overclock',
      title: 'Hyper-Drive Overclock Trigger',
      description: 'Activate Hyper-Drive Overdrive Mode 3 times.',
      target: 3,
      rewardCredits: 180,
      rewardXp: 220,
      icon: '⚡',
      category: 'overclock' as const,
    },
    {
      id: 'bounty_boss',
      title: 'Synth Titan Annihilator',
      description: 'Inflict damage and defeat any Megaboss encounter.',
      target: 1,
      rewardCredits: 250,
      rewardXp: 300,
      icon: '👑',
      category: 'bosses' as const,
    },
    {
      id: 'bounty_tokens',
      title: 'Retro Coin Harvester',
      description: 'Catch 8 Golden SynthArk Arcade Token drops with your paddle.',
      target: 8,
      rewardCredits: 140,
      rewardXp: 160,
      icon: '🪙',
      category: 'tokens' as const,
    },
    {
      id: 'bounty_levels',
      title: 'Sector Vector Clearance',
      description: 'Successfully clear 5 Campaign or Endless sectors.',
      target: 5,
      rewardCredits: 200,
      rewardXp: 250,
      icon: '🚀',
      category: 'levels' as const,
    },
  ];

  // Pick 4 based on deterministic rotation
  const selected: CyberBounty[] = [];
  const count = 4;
  for (let i = 0; i < count; i++) {
    const idx = (seed + i * 2) % bountyTemplates.length;
    const template = bountyTemplates[idx];
    if (!selected.some((s) => s.id === template.id)) {
      selected.push({
        ...template,
        current: 0,
        isCompleted: false,
        isClaimed: false,
      });
    }
  }

  // Ensure 4 items
  while (selected.length < count) {
    const remaining = bountyTemplates.find((t) => !selected.some((s) => s.id === t.id));
    if (remaining) {
      selected.push({
        ...remaining,
        current: 0,
        isCompleted: false,
        isClaimed: false,
      });
    } else {
      break;
    }
  }

  return selected;
}

export function updateBounties(
  existingBounties: CyberBounty[] = [],
  category: 'combo' | 'shields' | 'overclock' | 'bosses' | 'tokens' | 'levels',
  amount: number = 1
): { updated: CyberBounty[]; newlyCompleted: CyberBounty[] } {
  const newlyCompleted: CyberBounty[] = [];

  const updated = existingBounties.map((bounty) => {
    if (bounty.category !== category || bounty.isCompleted) {
      return bounty;
    }

    const nextVal = bounty.category === 'combo' ? Math.max(bounty.current, amount) : bounty.current + amount;
    const isCompleted = nextVal >= bounty.target;

    if (isCompleted && !bounty.isCompleted) {
      newlyCompleted.push({
        ...bounty,
        current: Math.min(bounty.target, nextVal),
        isCompleted: true,
      });
    }

    return {
      ...bounty,
      current: Math.min(bounty.target, nextVal),
      isCompleted,
    };
  });

  return { updated, newlyCompleted };
}
