import { Achievement, PlayerProfile } from '../types';

export const ACHIEVEMENTS_LIST: Achievement[] = [
  // --- COMBAT & DESTRUCTION ---
  {
    id: 'first_shatter',
    title: 'First Shatter',
    description: 'Destroy your first neon brick in any game mode.',
    category: 'combat',
    icon: '⚡',
    rewardCredits: 50,
    maxProgress: 1,
  },
  {
    id: 'bricks_100',
    title: 'Demolition Recruit',
    description: 'Demolish 100 total bricks across your career.',
    category: 'combat',
    icon: '🧱',
    rewardCredits: 100,
    maxProgress: 100,
  },
  {
    id: 'bricks_500',
    title: 'Kinetic Obliterator',
    description: 'Shatter 500 total neon barriers.',
    category: 'combat',
    icon: '💥',
    rewardCredits: 250,
    maxProgress: 500,
  },
  {
    id: 'bricks_2000',
    title: 'Arcade Titan Crusher',
    description: 'Obliterate 2,000 total bricks.',
    category: 'combat',
    icon: '👑',
    rewardCredits: 600,
    maxProgress: 2000,
  },

  // --- MASTERY & STREAKS ---
  {
    id: 'streak_10',
    title: 'Combo Spark',
    description: 'Maintain a 10x hit streak without losing ball momentum.',
    category: 'mastery',
    icon: '🔥',
    rewardCredits: 75,
    maxProgress: 10,
  },
  {
    id: 'streak_30',
    title: 'Hypersonic Rhythm',
    description: 'Achieve an unbroken 30x hit streak.',
    category: 'mastery',
    icon: '⚡',
    rewardCredits: 200,
    maxProgress: 30,
  },
  {
    id: 'streak_60',
    title: 'Omnipresent Vector',
    description: 'Reach a legendary 60x hit combo streak.',
    category: 'mastery',
    icon: '🌟',
    rewardCredits: 500,
    maxProgress: 60,
  },

  // --- POWER-UPS & ARSENAL ---
  {
    id: 'powerups_15',
    title: 'Armory Collector',
    description: 'Collect 15 tactical power-up pods.',
    category: 'collection',
    icon: '🚀',
    rewardCredits: 100,
    maxProgress: 15,
  },
  {
    id: 'powerups_75',
    title: 'Cyber Supercharged',
    description: 'Catch 75 tactical power-up upgrades.',
    category: 'collection',
    icon: '🔋',
    rewardCredits: 250,
    maxProgress: 75,
  },
  {
    id: 'singularity_pilot',
    title: 'Event Horizon Master',
    description: 'Deploy a Singularity Gravity Well power-up.',
    category: 'mastery',
    icon: '🌌',
    rewardCredits: 120,
    maxProgress: 1,
  },

  // --- CAMPAIGN & BOSS PROGRESSION ---
  {
    id: 'sector_1_boss',
    title: 'Dreadnought Slayer',
    description: 'Vanquish Boss 1: Cyber Dreadnought MK-I (Sector 1).',
    category: 'progression',
    icon: '🛡️',
    rewardCredits: 200,
    maxProgress: 1,
  },
  {
    id: 'sector_2_boss',
    title: 'Glitch Mecha-Crab Extractor',
    description: 'Defeat Boss 2: Glitch Mecha-Crustacean (Sector 2).',
    category: 'progression',
    icon: '🦀',
    rewardCredits: 300,
    maxProgress: 1,
  },
  {
    id: 'sector_3_boss',
    title: 'Hydra Core Severer',
    description: 'Shatter Boss 3: Chrono Hydra Tri-Core (Sector 3).',
    category: 'progression',
    icon: '🐉',
    rewardCredits: 400,
    maxProgress: 1,
  },
  {
    id: 'sector_4_boss',
    title: 'Bio-Hazard Purger',
    description: 'Neutralize Boss 4: Bio-Slime Monolith Titan (Sector 4).',
    category: 'progression',
    icon: '☣️',
    rewardCredits: 500,
    maxProgress: 1,
  },
  {
    id: 'campaign_victor',
    title: 'Omega Retro Overlord',
    description: 'Conquer all 25 Campaign Sectors and conquer the Final Boss Titan.',
    category: 'progression',
    icon: '🏆',
    rewardCredits: 1000,
    maxProgress: 25,
  },

  // --- ENDLESS & DAILY MODES ---
  {
    id: 'endless_wave_5',
    title: 'Deep Space Voyager',
    description: 'Survive to Wave 5 in Endless Neon Rush.',
    category: 'progression',
    icon: '🌠',
    rewardCredits: 150,
    maxProgress: 5,
  },
  {
    id: 'endless_wave_15',
    title: 'Infinite Vanguard',
    description: 'Reach Wave 15 in Endless Neon Rush.',
    category: 'progression',
    icon: '🪐',
    rewardCredits: 400,
    maxProgress: 15,
  },
  {
    id: 'daily_mission_done',
    title: 'Daily Operative',
    description: 'Complete a Daily Mission challenge protocol.',
    category: 'progression',
    icon: '📅',
    rewardCredits: 200,
    maxProgress: 1,
  },

  // --- CUSTOMIZATION & STORE ---
  {
    id: 'spikes_equipped',
    title: 'Spiked Out Defense',
    description: 'Equip Cyber Spikes or another custom paddle attachment.',
    category: 'collection',
    icon: '⚔️',
    rewardCredits: 100,
    maxProgress: 1,
  },
  {
    id: 'store_unlock_3',
    title: 'Cyber Stylist',
    description: 'Unlock 3 distinct items in the Cosmetic Armory.',
    category: 'collection',
    icon: '🎨',
    rewardCredits: 150,
    maxProgress: 3,
  },
  {
    id: 'store_unlock_8',
    title: 'Armory Elite',
    description: 'Unlock 8 or more custom skins, attachments, or palettes.',
    category: 'collection',
    icon: '💎',
    rewardCredits: 400,
    maxProgress: 8,
  },
  {
    id: 'coop_veteran',
    title: 'Dual Synergy',
    description: 'Score at least 2,500 points in 2-Player Co-Op mode.',
    category: 'mastery',
    icon: '👥',
    rewardCredits: 200,
    maxProgress: 1,
  },
];

export interface AchievementCheckEvent {
  eventType:
    | 'brick_hit'
    | 'streak_update'
    | 'powerup_collect'
    | 'level_clear'
    | 'game_over'
    | 'store_purchase'
    | 'attachment_equip'
    | 'daily_complete'
    | 'coop_score';
  bricksDestroyedTotal?: number;
  streak?: number;
  powerUpsTotal?: number;
  levelReached?: number;
  bossDefeated?: number; // 5, 10, 15, 20, 25
  endlessWave?: number;
  score?: number;
  unlockedCount?: number;
  attachmentId?: string;
}

/**
 * Returns an array of newly unlocked achievement objects based on event data
 */
export function checkNewAchievements(
  profile: PlayerProfile,
  event: AchievementCheckEvent
): Achievement[] {
  const currentUnlocked = new Set(profile.unlockedAchievements || []);
  const newlyUnlocked: Achievement[] = [];

  for (const ach of ACHIEVEMENTS_LIST) {
    if (currentUnlocked.has(ach.id)) continue;

    let isMet = false;

    switch (ach.id) {
      case 'first_shatter':
        if ((profile.totalBricksDestroyed || 0) >= 1 || (event.bricksDestroyedTotal || 0) >= 1) isMet = true;
        break;
      case 'bricks_100':
        if ((profile.totalBricksDestroyed || 0) >= 100 || (event.bricksDestroyedTotal || 0) >= 100) isMet = true;
        break;
      case 'bricks_500':
        if ((profile.totalBricksDestroyed || 0) >= 500 || (event.bricksDestroyedTotal || 0) >= 500) isMet = true;
        break;
      case 'bricks_2000':
        if ((profile.totalBricksDestroyed || 0) >= 2000 || (event.bricksDestroyedTotal || 0) >= 2000) isMet = true;
        break;
      case 'streak_10':
        if ((profile.highestStreak || 0) >= 10 || (event.streak || 0) >= 10) isMet = true;
        break;
      case 'streak_30':
        if ((profile.highestStreak || 0) >= 30 || (event.streak || 0) >= 30) isMet = true;
        break;
      case 'streak_60':
        if ((profile.highestStreak || 0) >= 60 || (event.streak || 0) >= 60) isMet = true;
        break;
      case 'powerups_15':
        if ((profile.powerUpsCollected || 0) >= 15 || (event.powerUpsTotal || 0) >= 15) isMet = true;
        break;
      case 'powerups_75':
        if ((profile.powerUpsCollected || 0) >= 75 || (event.powerUpsTotal || 0) >= 75) isMet = true;
        break;
      case 'singularity_pilot':
        if (event.eventType === 'powerup_collect') isMet = true;
        break;
      case 'sector_1_boss':
        if (event.bossDefeated === 5 || (profile.highestArcadeLevel || 0) >= 6) isMet = true;
        break;
      case 'sector_2_boss':
        if (event.bossDefeated === 10 || (profile.highestArcadeLevel || 0) >= 11) isMet = true;
        break;
      case 'sector_3_boss':
        if (event.bossDefeated === 15 || (profile.highestArcadeLevel || 0) >= 16) isMet = true;
        break;
      case 'sector_4_boss':
        if (event.bossDefeated === 20 || (profile.highestArcadeLevel || 0) >= 21) isMet = true;
        break;
      case 'campaign_victor':
        if (event.bossDefeated === 25 || (profile.highestArcadeLevel || 0) >= 25) isMet = true;
        break;
      case 'endless_wave_5':
        if ((event.endlessWave || 0) >= 5 || (profile.highScores.endless || 0) >= 5000) isMet = true;
        break;
      case 'endless_wave_15':
        if ((event.endlessWave || 0) >= 15 || (profile.highScores.endless || 0) >= 20000) isMet = true;
        break;
      case 'daily_mission_done':
        if (event.eventType === 'daily_complete' || profile.lastDailyDate) isMet = true;
        break;
      case 'spikes_equipped':
        if (
          event.attachmentId &&
          event.attachmentId !== 'attach_none' &&
          event.attachmentId !== ''
        ) {
          isMet = true;
        } else if (profile.equippedAttachment && profile.equippedAttachment !== 'attach_none') {
          isMet = true;
        }
        break;
      case 'store_unlock_3': {
        const totalItems =
          (profile.unlockedSkins?.length || 1) +
          (profile.unlockedBalls?.length || 1) +
          (profile.unlockedPalettes?.length || 1) +
          (profile.unlockedSounds?.length || 1) +
          (profile.unlockedAttachments?.length || 0);
        if (totalItems >= 7) isMet = true; // 4 are defaults, so 3 new unlocks = 7
        break;
      }
      case 'store_unlock_8': {
        const totalItems =
          (profile.unlockedSkins?.length || 1) +
          (profile.unlockedBalls?.length || 1) +
          (profile.unlockedPalettes?.length || 1) +
          (profile.unlockedSounds?.length || 1) +
          (profile.unlockedAttachments?.length || 0);
        if (totalItems >= 12) isMet = true;
        break;
      }
      case 'coop_veteran':
        if ((event.score || 0) >= 2500 || (profile.highScores.coop || 0) >= 2500) isMet = true;
        break;
    }

    if (isMet) {
      newlyUnlocked.push(ach);
    }
  }

  return newlyUnlocked;
}

/**
 * Checks if achievement is unlocked
 */
export function isAchievementUnlocked(profile: PlayerProfile, achievementId: string): boolean {
  return (profile.unlockedAchievements || []).includes(achievementId);
}

/**
 * Calculates current progress for an achievement
 */
export function getAchievementCurrentProgress(profile: PlayerProfile, achievement: Achievement): number {
  switch (achievement.id) {
    case 'first_shatter':
    case 'bricks_100':
    case 'bricks_500':
    case 'bricks_2000':
      return Math.min(achievement.maxProgress, profile.totalBricksDestroyed || 0);
    case 'streak_10':
    case 'streak_30':
    case 'streak_60':
      return Math.min(achievement.maxProgress, profile.highestStreak || 0);
    case 'powerups_15':
    case 'powerups_75':
      return Math.min(achievement.maxProgress, profile.powerUpsCollected || 0);
    case 'campaign_victor':
      return Math.min(achievement.maxProgress, profile.highestArcadeLevel || 1);
    case 'endless_wave_5':
    case 'endless_wave_15':
      return Math.min(achievement.maxProgress, Math.floor((profile.highScores?.endless || 0) / 1000));
    case 'store_unlock_3':
    case 'store_unlock_8': {
      const unlockedCount = Math.max(
        0,
        (profile.unlockedSkins?.length || 1) +
          (profile.unlockedBalls?.length || 1) +
          (profile.unlockedPalettes?.length || 1) +
          (profile.unlockedSounds?.length || 1) +
          (profile.unlockedAttachments?.length || 0) -
        4
      );
      return Math.min(achievement.maxProgress, unlockedCount);
    }
    default:
      return profile.unlockedAchievements?.includes(achievement.id) ? achievement.maxProgress : 0;
  }
}

export const getAchievementProgress = getAchievementCurrentProgress;
