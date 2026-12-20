/**
 * Adaptive Skill Tracking & Health Scaling Engine
 * Tracks the player's skills across 20-level milestones and dynamically adapts
 * the sector matrix challenge, void hazards, and brick resilience.
 */

export interface SkillProfile {
  levelsPlayed: number;
  totalBricksDestroyed: number;
  totalBallsLost: number;
  highestComboStreak: number;
  avgLevelDurationSec: number;
  powerUpsCollected: number;
  skillScore: number; // 0 to 100
  skillTier: 'RECRUIT' | 'OPERATIVE' | 'CYBER_ACE' | 'HYPER_OVERLORD';
  hazardScalingFactor: number;
  maxRecommendedBrickHits: number;
}

const STORAGE_KEY = 'arkanoid_skill_profile_v1';

export function loadSkillProfile(): SkillProfile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Fallback to initial
  }

  return {
    levelsPlayed: 0,
    totalBricksDestroyed: 0,
    totalBallsLost: 0,
    highestComboStreak: 0,
    avgLevelDurationSec: 35,
    powerUpsCollected: 0,
    skillScore: 35, // Starts friendly & testing
    skillTier: 'RECRUIT',
    hazardScalingFactor: 1.0,
    maxRecommendedBrickHits: 15,
  };
}

export function saveSkillProfile(profile: SkillProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignored in sandbox
  }
}

/**
 * Updates player metrics and evaluates skill tier after every sector or 20-level cohort
 */
export function recordSectorCompletion(
  current: SkillProfile,
  sectorData: {
    level: number;
    bricksCleared: number;
    ballsLost: number;
    maxCombo: number;
    durationSec: number;
    powerUpsCaught: number;
  }
): SkillProfile {
  const updated: SkillProfile = {
    ...current,
    levelsPlayed: current.levelsPlayed + 1,
    totalBricksDestroyed: current.totalBricksDestroyed + sectorData.bricksCleared,
    totalBallsLost: current.totalBallsLost + sectorData.ballsLost,
    highestComboStreak: Math.max(current.highestComboStreak, sectorData.maxCombo),
    powerUpsCollected: current.powerUpsCollected + sectorData.powerUpsCaught,
    avgLevelDurationSec: (current.avgLevelDurationSec * 4 + sectorData.durationSec) / 5,
  };

  // Evaluate 20-level cohorts
  const cohort = Math.floor(sectorData.level / 20); // 0 (1-19), 1 (20-39), 2 (40-59), etc.

  // Skill Score calculation based on combo consistency, low ball loss, and quick clear speed
  const comboBonus = Math.min(30, (updated.highestComboStreak / 15) * 20);
  const efficiencyBonus = Math.max(0, Math.min(30, (45 - updated.avgLevelDurationSec) * 1.2));
  const survivalBonus = Math.max(0, Math.min(40, 40 - (sectorData.ballsLost * 8)));

  const calculatedSkillScore = Math.round(Math.max(10, Math.min(100, comboBonus + efficiencyBonus + survivalBonus)));
  updated.skillScore = Math.round((current.skillScore * 3 + calculatedSkillScore) / 4);

  // Determine Tier
  if (updated.skillScore < 40 || cohort === 0 && sectorData.level <= 10) {
    updated.skillTier = 'RECRUIT';
    updated.hazardScalingFactor = 0.85;
    updated.maxRecommendedBrickHits = Math.min(25, 5 + Math.floor(sectorData.level * 1.2));
  } else if (updated.skillScore < 65) {
    updated.skillTier = 'OPERATIVE';
    updated.hazardScalingFactor = 1.15;
    updated.maxRecommendedBrickHits = Math.min(60, 15 + Math.floor(sectorData.level * 1.8));
  } else if (updated.skillScore < 85) {
    updated.skillTier = 'CYBER_ACE';
    updated.hazardScalingFactor = 1.45;
    updated.maxRecommendedBrickHits = Math.min(100, 30 + Math.floor(sectorData.level * 2.2));
  } else {
    updated.skillTier = 'HYPER_OVERLORD';
    updated.hazardScalingFactor = 1.85;
    updated.maxRecommendedBrickHits = Math.min(250, 50 + Math.floor(sectorData.level * 3.0));
  }

  saveSkillProfile(updated);
  return updated;
}

/**
 * Computes safe, scaled brick hitpoints for any level.
 * Early levels (1-15): max 15-25 hits.
 * Growing every 10-15 levels as the game learns the player's skills.
 * Never gives absurd 999 hits early!
 */
export function getScaledBrickHits(
  level: number,
  baseHits: number,
  brickType: string,
  profile?: SkillProfile
): number {
  if (brickType === 'unbreakable') {
    // Unbreakable blocks shouldn't display impossible numbers; scaled titanium hits or locked
    if (level < 15) return Math.min(15, 8 + Math.floor(level / 2));
    if (level < 30) return Math.min(35, 18 + Math.floor(level * 0.8));
    if (level < 50) return Math.min(75, 30 + Math.floor(level * 1.1));
    return Math.min(150, 60 + Math.floor(level * 1.5));
  }

  if (brickType === 'boss') {
    if (level <= 5) return 20; // Level 5 Boss 1 = 20 hits total
    if (level <= 10) return 35;
    if (level <= 15) return 50;
    if (level <= 20) return 75;
    if (level <= 25) return 100;
    // Ultra high endgame sectors (30+) scale up gracefully
    return Math.min(300, 100 + (level - 25) * 8);
  }

  if (brickType === 'armored') {
    if (level <= 10) return Math.min(3, baseHits);
    if (level <= 20) return Math.min(5, baseHits + 1);
    if (level <= 35) return Math.min(8, baseHits + 2);
    return Math.min(16, baseHits + Math.floor(level / 5));
  }

  return baseHits;
}
