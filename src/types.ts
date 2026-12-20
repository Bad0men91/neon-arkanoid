/**
 * Core type definitions for Neon Arkanoid 80s
 */

export type GameMode =
  | 'arcade'
  | 'endless'
  | 'daily'
  | 'coop'
  | 'tutorial'
  | 'boss_rush'
  | 'invaders'
  | 'cyber_run'
  | 'galaga';

export interface CyberPerk {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: 'rare' | 'epic' | 'legendary' | 'corrupted';
  color: string;
  statEffect: string;
  category: 'ball' | 'paddle' | 'combat' | 'pinball' | 'risk_reward';
}

export interface RogueRunState {
  activePerks: CyberPerk[];
  sector: number;
  draftChoices: CyberPerk[];
  isDrafting: boolean;
  corruptionLevel: number;
  rerollsLeft: number;
}

export interface DropTarget {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  targetIndex: number; // 1, 2, 3
  isDown: boolean;
  color: string;
  label: string;
}

export interface SuperchargerSlingshot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number; // in radians
  side: 'left' | 'right';
  bounceForce: number;
  lastHitTimer: number;
  color: string;
}

export interface MultiStageBossState {
  bossType: 'FIREWALL_CORE' | 'NEO_BRAIN' | 'GLITCH_PHANTOM';
  name: string;
  phase: 1 | 2 | 3;
  maxPhases: 3;
  hp: number;
  maxHp: number;
  shieldRingAngle: number;
  shieldsRemaining: number;
  isInvulnerable: boolean;
  teleportTimer: number;
  parryableMissiles: Array<{
    id: string;
    x: number;
    y: number;
    vx: number;
    vy: number;
    isReflected: boolean;
    radius: number;
    color: string;
  }>;
  illusionBalls: Array<{
    id: string;
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    alpha: number;
  }>;
}

export interface SquadRaidState {
  id: string;
  title: string;
  description: string;
  bossTargetName: string;
  targetBricks: number;
  currentBricks: number;
  timeRemainingHours: number;
  personalContribution: number;
  isCompleted: boolean;
  rewards: {
    skinId: string;
    skinName: string;
    auraId: string;
    auraName: string;
    credits: number;
  };
}

export type PowerUpType =
  | 'MULTIBALL'
  | 'LASER'
  | 'FIREBALL'
  | 'STICKY'
  | 'EXPAND'
  | 'SLOW_MO'
  | 'SHIELD'
  | 'BOMB'
  | 'EXTRA_LIFE'
  | 'COIN'
  | 'RAINBOW_ORB'
  | 'TESLA_ARC'
  | 'GRAVITY_WELL'
  | 'QUANTUM_SPLIT'
  | 'MAGNETIC_REPULSOR'
  | 'TIME_FREEZE_CHARGE'
  | 'BOUNCY_BARRIER'
  | 'MISSILE_BARRAGE'
  | 'VORTEX_BOMB'
  | 'FORCEFIELD_WAVE'
  | 'CHRONO_DILATION'
  | 'GRAVITY_SINGULARITY'
  | 'QUAD_CANNONS'
  | 'BLACK_HOLE_SUPERNOVA'
  | 'HYPER_SPLIT_OVERLOAD'
  | 'CHAIN_LIGHTNING'
  | 'PADDLE_LASER_SWORD'
  | 'EMP_SHOCK_PULSE'
  | 'DUAL_FIGHTER';

export interface WarpPortal {
  id: string;
  x?: number;
  y?: number;
  targetPortalId?: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  radius: number;
  color?: string;
  color1?: string;
  color2?: string;
  cooldown: number;
  rotation: number;
}

export interface ActiveSynergy {
  id: string;
  name: string;
  desc?: string;
  description?: string;
  color: string;
  icon: string;
  tier?: number;
  duration?: number;
  effectType?: string;
}

export interface GhostSample {
  timeMs?: number;
  timeOffset?: number;
  paddleX?: number;
  paddleWidth?: number;
  x?: number;
  width?: number;
  score?: number;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  vy: number;
  type: PowerUpType;
  color: string;
  duration?: number;
  icon: string;
  size: number;
}

export interface Ball {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  isStuck: boolean;
  stuckOffset: number;
  isFireball: boolean;
  isRainbow?: boolean;
  isQuantumPhase?: boolean;
  isFrozenCharged?: boolean;
  isTeslaCharged?: boolean;
  isVortexCharged?: boolean;
  isPlasmaComet?: boolean;
  archetypeId?: string;
  massGravity?: number;
  drag?: number;
  pierceArmor?: boolean;
  curveSeeking?: boolean;
  wallSpeedBoost?: number;
  color: string;
  trail: Array<{ x: number; y: number; alpha: number; radius: number; color?: string }>;
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  targetX: number;
  speed: number;
  color: string;
  isLaserActive: boolean;
  isStickyActive: boolean;
  laserCooldown: number;
  skinId: string;
}

export interface Brick {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  row: number;
  col: number;
  hitsLeft: number;
  maxHits: number;
  points: number;
  color: string;
  glowColor: string;
  type:
    | 'standard'
    | 'normal'
    | 'coin'
    | 'armored'
    | 'unbreakable'
    | 'explosive'
    | 'glass'
    | 'boss'
    | 'moving'
    | 'mega_cluster'
    | 'quantum_warp'
    | 'phase_hologram'
    | 'ice'
    | 'alien_goo'
    | 'stealth_ghost'
    | 'turret_spitter'
    | 'shield_barrier'
    | 'laser_turret'
    | 'nanite_regen'
    | 'mirror_prism'
    | 'corrupted_glitch';
  powerUpDrop?: PowerUpType;
  shakeTimer?: number;
  isPhased?: boolean;
  isPhaseVisible?: boolean;
  phaseTimer?: number;
  turretTimer?: number;
  turretCooldown?: number;
  shieldHp?: number;
  maxShieldHp?: number;
  regenTimer?: number;
  nanitePulse?: number;
  laserChargeTimer?: number;
  laserBeamTimer?: number;
  isGalaga?: boolean;
  galagaType?: 'boss' | 'butterfly' | 'hornet' | 'drone';
  isDiving?: boolean;
  diveProgress?: number;
  divePath?: 'loop_left' | 'loop_right' | 'dive_center' | 'tractor_beam';
  diveAngle?: number;
  diveStartX?: number;
  diveStartY?: number;
  hasTractorBeam?: boolean;
  tractorTimer?: number;
  originalGridX?: number;
  originalGridY?: number;
  wingAngle?: number;
}

export interface EnemyHazard {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  hp: number;
  maxHp: number;
  points: number;
}

export interface PinballBumper {
  id: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  pulseTimer: number;
  points: number;
}

export interface GravityWell {
  x: number;
  y: number;
  radius: number;
  strength: number;
  duration: number;
  maxDuration: number;
  color: string;
  rotation: number;
}

export type GravityWellObj = GravityWell;

export interface HomingMissile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetBrickId: string;
  speed: number;
  color: string;
  trail: Array<{ x: number; y: number; alpha: number }>;
}

export type ParticleType = 'shard' | 'spark' | 'smoke' | 'glitch' | 'star' | 'ring' | 'goo';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  isShard?: boolean;
  particleType?: ParticleType;
  rotation?: number;
  vRot?: number;
  gravity?: number;
  drag?: number;
  glowColor?: string;
  maxSize?: number;
  aspectRatio?: number;
}

export interface LaserBullet {
  id: string;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  playerNum?: 1 | 2;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  scale: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  mode: GameMode;
  levelReached: number;
  maxStreak: number;
  avatar: string;
  timestamp: number;
  isCoop?: boolean;
  partnerName?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'combat' | 'progression' | 'mastery' | 'collection' | 'secret';
  icon: string;
  rewardCredits: number;
  currentProgress?: number;
  maxProgress: number;
  isSecret?: boolean;
}

export interface CyberBounty {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardCredits: number;
  rewardXp: number;
  icon: string;
  isCompleted: boolean;
  isClaimed: boolean;
  category: 'combo' | 'shields' | 'overclock' | 'bosses' | 'tokens' | 'levels';
}

export interface PilotTrophy {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: 'campaign' | 'combat' | 'endurance' | 'wealth' | 'mastery';
  tier: 'bronze' | 'silver' | 'gold' | 'quantum';
  icon: string;
  glowColor: string;
  requirement: string;
  isUnlocked: boolean;
  isClaimed?: boolean;
  rewardCredits: number;
  rewardXp: number;
  unlockedAt?: number;
}

export interface PilotRankInfo {
  rankLevel: number;
  rankTitle: string;
  badge: string;
  currentXp: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  progressPct: number;
  discountPct: number;
  callsignCode: string;
  nextTitleUnlockLevel?: number;
  nextTitleName?: string;
  highestTitleLevel?: number;
  tagline?: string;
}

export interface PlayerProfile {
  id: string;
  playerName: string;
  avatar: string;
  credits: number;
  pilotXp?: number;
  callsign?: string;
  licenseNumber?: string;
  claimedTrophies?: string[];
  unlockedTrophies?: string[];
  friends?: string[];
  totalPlayTimeSeconds?: number;
  bossesDefeated?: number;
  highScores: {
    arcade: number;
    endless: number;
    daily: number;
    coop: number;
    boss_rush?: number;
    invaders?: number;
    cyber_run?: number;
    galaga?: number;
  };
  highestStreak: number;
  highestInvadersWave?: number;
  totalInvadersDestroyed?: number;
  mothershipsDestroyed?: number;
  highestGalagaWave?: number;
  totalGalagaDestroyed?: number;
  bossGalagasDestroyed?: number;
  totalBricksDestroyed: number;
  totalGamesPlayed: number;
  powerUpsCollected: number;
  currentArcadeLevel?: number;
  highestArcadeLevel: number;
  unlockedSkins: string[];
  unlockedShapes?: string[];
  unlockedBalls: string[];
  unlockedPalettes: string[];
  unlockedSounds: string[];
  unlockedAttachments: string[];
  unlockedAuras?: string[];
  unlockedAchievements: string[];
  equippedSkin: string;
  equippedShape?: string;
  equippedBall: string;
  equippedPalette: string;
  equippedSound: string;
  equippedAttachment: string;
  equippedAura?: string;
  bounties?: CyberBounty[];
  augments?: Record<string, number>; // augmentId -> level (1-3)
  pilotClass?: 'striker' | 'acrobat' | 'technomancer';
  pilotClassPerks?: Record<string, boolean>; // perkNodeId -> boolean
  squadId?: string;
  squadRole?: 'leader' | 'officer' | 'pilot';
  lastBountiesDate?: string;
  lastDailyDate?: string;
  lastDailyStashClaimDate?: string;
  lastSyncedAt?: number;
}

export type AugmentBranch = 'tactical' | 'defense' | 'economy';

export interface AugmentDefinition {
  id: string;
  name: string;
  branch: AugmentBranch;
  description: string;
  icon: string;
  tier: 1 | 2 | 3;
  maxLevel: number;
  costPerLevel: number;
  requiresAugmentId?: string;
  statsBonus: string;
  glowColor: string;
}

export interface SquadMember {
  playerId: string;
  playerName: string;
  callsign: string;
  avatar: string;
  role: 'leader' | 'officer' | 'pilot';
  pilotRank: number;
  contributedXp: number;
  highScore: number;
  isOnline: boolean;
  joinedAt: number;
}

export interface SquadMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: string;
  message: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface Squad {
  id: string;
  name: string;
  tag: string; // e.g. [NEON]
  description: string;
  motto: string;
  badgeIcon: string;
  bannerGradient: string;
  level: number;
  squadXp: number;
  totalBricksSmashed: number;
  squadTrophies: number;
  leaderId: string;
  leaderName: string;
  members: SquadMember[];
  messages: SquadMessage[];
  createdAt: number;
}

export interface PilotRadioEmote {
  id: string;
  label: string;
  icon: string;
  color: string;
  synthChirp: string;
}

export interface NetworkPlayer {
  id: string;
  playerName: string;
  callsign: string;
  avatar: string;
  rankLevel: number;
  rankTitle: string;
  rankBadge: string;
  pilotXp: number;
  highScore: number;
  highestLevel: number;
  hoursPlayed: number;
  totalBricks: number;
  highestStreak: number;
  isOnline: boolean;
  statusText: string;
  equippedSkin?: string;
  equippedShape?: string;
  equippedAura?: string;
  lastActive: string;
}

export interface GameInvite {
  id: string;
  fromPlayerId: string;
  fromPlayerName: string;
  fromCallsign: string;
  fromAvatar: string;
  mode: 'coop';
  roomCode: string;
  timestamp: number;
}

export interface StoreItem {
  id: string;
  name: string;
  category: 'skin' | 'shape' | 'attachment' | 'aura' | 'ball' | 'palette' | 'sound';
  price: number;
  description: string;
  previewColor: string;
  accentColor: string;
  iconName?: string;
  patternType?: 'solid' | 'stripes' | 'hex' | 'circuit' | 'carbon' | 'flame' | 'scales' | 'glitch' | 'gold' | 'neon';
  rarity?: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
}

export interface GameSettings {
  crtScanlines: boolean;
  screenShake: boolean;
  hapticFeedback: boolean;
  ghostPaddleEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  touchSensitivity: number;
  controlMode: 'touch-direct' | 'relative-drag' | 'buttons';
  themeMode: 'neon-dark' | 'synth-high-contrast';
  notificationsEnabled: boolean;
}

export interface DailyChallenge {
  dateStr: string;
  title: string;
  modifier: string;
  targetScore: number;
  rewardCredits: number;
  levelLayoutSeed: number;
  completed: boolean;
}
