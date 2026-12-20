import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Ball,
  Paddle,
  Brick,
  PowerUp,
  Particle,
  LaserBullet,
  Shockwave,
  FloatingText,
  GameMode,
  PowerUpType,
  EnemyHazard,
  GravityWellObj,
  PinballBumper,
  HomingMissile,
  Achievement,
  PlayerProfile,
  WarpPortal,
  ActiveSynergy,
  GhostSample,
  CyberPerk,
  DropTarget,
  SuperchargerSlingshot,
  MultiStageBossState,
} from '../types';
import {
  ARCADE_LEVELS,
  BOSS_RUSH_LEVELS,
  createBricksForLevel,
  generateEndlessWave,
  generateDailyLevel,
  generateInvadersWave,
  generateGalagaWave,
  generateCyberRunSector,
  getStageHazards,
  getCampaignLevel,
} from './levels';
import { getRandomPerkDraft } from './cyberRunPerks';
import { synth } from '../audio/synthEngine';
import { checkNewAchievements } from './achievements';
import { initBackgroundState, renderLevelBackground, BackgroundState } from './backgroundRenderer';
import { PADDLE_SKINS, BALL_STYLES, renderCustomPaddle } from './cosmetics';
import { LevelTransitionModal } from '../components/LevelTransitionModal';
import { TrollVictoryModal } from '../components/TrollVictoryModal';
import { AchievementToast } from '../components/AchievementToast';
import { SynthwaveJukebox } from '../components/SynthwaveJukebox';
import { CyberRunDraftModal } from '../components/CyberRunDraftModal';
import { SavageTauntBanner } from '../components/SavageTauntBanner';
import { SavageTaunt, getSavageLevelTaunt, getSavageVictoryTaunt } from './savageTaunts';
import { createBrickExplosion, createBrickHitSparks } from './particleEffects';
import { Play, Pause, Zap, Shield, Flame, Volume2, VolumeX, ChevronLeft, ChevronRight, Crosshair, Sparkles, Trophy, Radio, Music } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameCanvasProps {
  mode: GameMode;
  equippedShape?: string;
  equippedSkin: string;
  equippedBall: string;
  equippedPalette: string;
  equippedAttachment?: string;
  equippedAura?: string;
  playerName?: string;
  callsign?: string;
  currentArcadeLevel?: number;
  initialLevel?: number;
  highestArcadeLevel?: number;
  unlockedAchievements?: string[];
  crtScanlines: boolean;
  screenShakeEnabled: boolean;
  hapticFeedbackEnabled: boolean;
  touchSensitivity: number;
  controlMode: 'touch-direct' | 'relative-drag' | 'buttons';
  onGameOver: (score: number, level: number, maxStreak: number) => void;
  onVictory: (score: number, level: number, maxStreak: number) => void;
  onEarnCredits: (amount: number) => void;
  onRecordStats: (bricks: number, powerUps: number, invaders?: number, motherships?: number, galaga?: number, bossGalagas?: number) => void;
  onUnlockAchievement?: (achievement: Achievement) => void;
  onLevelClear?: (level: number) => void;
  triggerHaptic: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
  onExit: () => void;
  dailySeed?: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  mode,
  equippedShape = 'shape_classic_capsule',
  equippedSkin,
  equippedBall,
  equippedPalette,
  equippedAttachment = 'attach_none',
  equippedAura = 'aura_none',
  playerName = 'PILOT',
  callsign = 'CYBER-ACE',
  initialLevel = 1,
  highestArcadeLevel = 1,
  unlockedAchievements = [],
  crtScanlines,
  screenShakeEnabled,
  hapticFeedbackEnabled,
  touchSensitivity,
  controlMode,
  onGameOver,
  onVictory,
  onEarnCredits,
  onRecordStats,
  onUnlockAchievement,
  onLevelClear,
  onSaveReplay,
  triggerHaptic,
  onExit,
  dailySeed = 2026,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bgStateRef = useRef<BackgroundState>(initBackgroundState(360, 640));

  // Game state references (for 60fps canvas loop)
  const currentLevelIndexRef = useRef(Math.max(0, (initialLevel || 1) - 1));
  const scoreRef = useRef(0);
  const livesRef = useRef(5);
  const comboRef = useRef(0);
  const maxStreakRef = useRef(0);
  const currentStreakRef = useRef(0);
  const isPausedRef = useRef(false);
  const isGameOverRef = useRef(false);
  const isVictoryRef = useRef(false);
  const isTransitioningRef = useRef(false);
  const sessionBricksRef = useRef(0);
  const sessionPowerUpsRef = useRef(0);
  const sessionInvadersDestroyedRef = useRef(0);
  const sessionMothershipsDestroyedRef = useRef(0);
  const sessionGalagaDestroyedRef = useRef(0);
  const sessionBossGalagasDestroyedRef = useRef(0);

  // Active power-up timers
  const powerUpTimersRef = useRef<{
    laser: number;
    sticky: number;
    expand: number;
    slowMo: number;
    shieldHits: number;
    magneticRepulsor: number;
    timeFreeze: number;
    chronoDilation: number;
    gravitySingularity: number;
    quadCannons: number;
    chainLightning: number;
    laserSword: number;
    blackHole: number;
    dualFighter: number;
  }>({
    laser: 0,
    sticky: 0,
    expand: 0,
    slowMo: 0,
    shieldHits: 0,
    magneticRepulsor: 0,
    timeFreeze: 0,
    chronoDilation: 0,
    gravitySingularity: 0,
    quadCannons: 0,
    chainLightning: 0,
    laserSword: 0,
    blackHole: 0,
    dualFighter: 0,
  });

  // Neon Galaga Swarm Engine Refs
  const galagaWaveRef = useRef<number>(1);
  const galagaDiveCooldownRef = useRef<number>(120);
  const galagaEntranceTimerRef = useRef<number>(0);
  const isDualFighterRef = useRef<boolean>(false);
  const dualFighterTimeLeftRef = useRef<number>(0);
  const challengingStageHitsRef = useRef<number>(0);
  const challengingStageTotalRef = useRef<number>(0);

  // Feature 1: Hyper Overdrive Adrenaline Rush Engine
  const overdriveMeterRef = useRef(0); // 0 to 100
  const isOverdriveActiveRef = useRef(false);
  const overdriveTimeLeftRef = useRef(0);

  // Entities
  const paddleRef = useRef<Paddle>({
    x: 150,
    y: 520,
    width: 80,
    height: 14,
    targetX: 150,
    speed: 14,
    color: '#06b6d4',
    isLaserActive: false,
    isStickyActive: false,
    laserCooldown: 0,
    skinId: equippedSkin,
  });

  const ballsRef = useRef<Ball[]>([]);
  const bricksRef = useRef<Brick[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lasersRef = useRef<LaserBullet[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const enemyHazardsRef = useRef<EnemyHazard[]>([]);
  const gravityWellsRef = useRef<GravityWellObj[]>([]);
  const bumpersRef = useRef<PinballBumper[]>([]);
  const missilesRef = useRef<HomingMissile[]>([]);
  const warpPortalsRef = useRef<WarpPortal[]>([]);
  const activeSynergiesRef = useRef<ActiveSynergy[]>([]);
  const knownSynergiesSetRef = useRef<Set<string>>(new Set());

  // Ghost Run Recording & Playback
  const levelStartTimeRef = useRef<number>(Date.now());
  const ghostRecordingRef = useRef<GhostSample[]>([]);
  const ghostPlaybackRef = useRef<GhostSample[]>([]);
  const ghostPaddleRef = useRef<{ x: number; width: number; visible: boolean }>({ x: 0, width: 80, visible: false });
  const frameCounterRef = useRef<number>(0);
  const sessionStartTimeRef = useRef<number>(Date.now());

  // Space Invaders Grid Descent State
  const invaderDirectionRef = useRef<1 | -1>(1);
  const invaderStepTimerRef = useRef<number>(0);
  const invaderStepCountRef = useRef<number>(0);
  const invaderWaveRef = useRef<number>(1);
  const ufoRef = useRef<{ active: boolean; x: number; y: number; vx: number; hp: number; maxHp: number; points: number } | null>(null);
  const ufoSpawnTimerRef = useRef<number>(650);
  const gridBreachTriggeredRef = useRef<boolean>(false);

  // Cyber Run Rogue-Lite Draft & Perk Deck States
  const cyberPerksRef = useRef<CyberPerk[]>([]);
  const cyberRunSectorRef = useRef<number>(1);
  const draftRerollsRef = useRef<number>(2);
  const [draftModalData, setDraftModalData] = useState<{
    sector: number;
    choices: CyberPerk[];
    activePerks: CyberPerk[];
    rerollsLeft: number;
  } | null>(null);
  const [hudPerks, setHudPerks] = useState<CyberPerk[]>([]);

  // Pinball Drop Targets & Kinetic Supercharger Slingshots
  const dropTargetsRef = useRef<DropTarget[]>([]);
  const superchargerSlingshotsRef = useRef<SuperchargerSlingshot[]>([]);
  const jackpotFrenzyTimerRef = useRef<number>(0);

  // Dynamic Multi-Stage Cyber Boss State
  const multiStageBossRef = useRef<MultiStageBossState | null>(null);

  // Real-Time Asynchronous Ghost Rival Telemetry
  const ghostRivalScoreRef = useRef<number>(0);
  const [hudGhostDelta, setHudGhostDelta] = useState<number>(0);

  // Boss Rush Gauntlet Timer
  const bossRushStartTimeRef = useRef<number>(0);
  const [bossRushElapsedSec, setBossRushElapsedSec] = useState<number>(0);

  // Screen shake
  const shakeIntensityRef = useRef(0);

  // Touch control tracking
  const touchStateRef = useRef<{ isTouching: boolean; lastTouchX: number; activePointerId: number | null }>({
    isTouching: false,
    lastTouchX: 0,
    activePointerId: null,
  });

  // UI state for React overlays
  const [hudScore, setHudScore] = useState(0);
  const [hudLives, setHudLives] = useState(5);
  const [hudStreak, setHudStreak] = useState(0);
  const [hudLevelName, setHudLevelName] = useState('');
  const [hudRemainingBricks, setHudRemainingBricks] = useState(0);
  const [hudTotalBricks, setHudTotalBricks] = useState(1);
  const [isBossLevel, setIsBossLevel] = useState(false);
  const [bossHp, setBossHp] = useState<{ current: number; max: number; name: string } | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [activeBuffs, setActiveBuffs] = useState<string[]>([]);
  const [activeSynergyList, setActiveSynergyList] = useState<ActiveSynergy[]>([]);
  const [activeSynergyBanner, setActiveSynergyBanner] = useState<ActiveSynergy | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Hyper Overdrive & Jukebox States
  const [hudOverdriveMeter, setHudOverdriveMeter] = useState(0);
  const [isOverdriveActive, setIsOverdriveActive] = useState(false);
  const [overdriveTimeLeft, setOverdriveTimeLeft] = useState(0);
  const [isJukeboxOpen, setIsJukeboxOpen] = useState(false);
  const [savageTaunt, setSavageTaunt] = useState<SavageTaunt | null>(null);
  const levelTauntShownRef = useRef<number>(-1);
  const handleDismissTaunt = useCallback(() => {
    setSavageTaunt(null);
  }, []);

  // Level Progression Transition Modal State
  const [levelTransition, setLevelTransition] = useState<{
    levelCleared: number;
    nextLevel: number;
    score: number;
    creditsEarned: number;
    maxStreak: number;
  } | null>(null);

  // 80s Cheesy Troll Victory Modal State (Level 25)
  const [trollModalData, setTrollModalData] = useState<{
    score: number;
    creditsEarned: number;
    maxStreak: number;
  } | null>(null);

  // Real-time In-Game Achievement Toast State
  const [activeAchievementToast, setActiveAchievementToast] = useState<Achievement | null>(null);

  // Trigger real-time achievement evaluations
  const triggerAchievementCheck = useCallback(
    (eventType: string, extraData: Record<string, unknown> = {}) => {
      if (!onUnlockAchievement) return;

      const dummyProfile: PlayerProfile = {
        id: 'local',
        playerName: 'PILOT',
        avatar: '🕹️',
        credits: 0,
        highScores: {
          arcade: scoreRef.current,
          endless: scoreRef.current,
          daily: scoreRef.current,
          coop: scoreRef.current,
        },
        highestStreak: maxStreakRef.current,
        totalBricksDestroyed: sessionBricksRef.current,
        totalGamesPlayed: 1,
        powerUpsCollected: sessionPowerUpsRef.current,
        highestArcadeLevel: currentLevelIndexRef.current + 1,
        equippedSkin,
        equippedBall,
        equippedPalette,
        equippedSound: 'sound_retro_chiptune',
        equippedAttachment,
        unlockedSkins: [equippedSkin],
        unlockedBalls: [equippedBall],
        unlockedPalettes: [equippedPalette],
        unlockedSounds: ['sound_retro_chiptune'],
        unlockedAttachments: [equippedAttachment],
        unlockedAchievements,
      };

      const newUnlocks = checkNewAchievements(dummyProfile, {
        eventType: eventType as any,
        levelReached: currentLevelIndexRef.current + 1,
        score: scoreRef.current,
        streak: currentStreakRef.current,
        bricksDestroyedTotal: sessionBricksRef.current,
        powerUpsTotal: sessionPowerUpsRef.current,
        attachmentId: equippedAttachment,
        ...extraData,
      });

      if (newUnlocks.length > 0) {
        newUnlocks.forEach((ach) => {
          onUnlockAchievement(ach);
          setActiveAchievementToast(ach);
          synth.playPowerUpCollect();
          triggerHaptic('heavy');
          setTimeout(() => {
            setActiveAchievementToast((prev) => (prev?.id === ach.id ? null : prev));
          }, 4000);
        });
      }
    },
    [
      onUnlockAchievement,
      equippedSkin,
      equippedBall,
      equippedPalette,
      equippedAttachment,
      unlockedAchievements,
      triggerHaptic,
    ]
  );

  // Ball Skin Color Config
  const getBallColor = useCallback(() => {
    const item = BALL_STYLES.find((b) => b.id === equippedBall);
    if (item) {
      return { core: item.previewColor || '#ffffff', glow: item.accentColor || '#38bdf8' };
    }
    return { core: '#ffffff', glow: '#38bdf8' };
  }, [equippedBall]);

  // Reset ball position on paddle
  const spawnBall = useCallback(
    (isStuck = true) => {
      const p = paddleRef.current;
      const colors = getBallColor();
      const baseSpeed = 5.4 * (ARCADE_LEVELS[currentLevelIndexRef.current]?.baseSpeedMultiplier || 1.0);

      const newBall: Ball = {
        id: `ball_${Date.now()}_${Math.random()}`,
        x: p.x + p.width / 2,
        y: p.y - 10,
        vx: (Math.random() - 0.5) * 2,
        vy: -baseSpeed,
        radius: 7.5,
        speed: baseSpeed,
        isStuck,
        stuckOffset: p.width / 2,
        isFireball: false,
        isQuantumPhase: false,
        color: colors.glow,
        trail: [],
      };
      return newBall;
    },
    [getBallColor]
  );

  // Initialize level
  const initLevel = useCallback(
    (levelIndex: number) => {
      isTransitioningRef.current = false;
      currentLevelIndexRef.current = levelIndex;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const w = canvas.width;
      const h = canvas.height;

      // Setup paddle with level scaling width
      let levelWidthRatio = 1.0;
      let isBoss = false;

      if (mode === 'arcade') {
        const lvl = getCampaignLevel(levelIndex);
        setHudLevelName(lvl.name);
        levelWidthRatio = lvl.paddleWidthRatio;
        isBoss = !!lvl.isBossLevel;
        setIsBossLevel(isBoss);

        if (isBoss) {
          setBossHp({
            current: lvl.bossHealth || (40 + Math.floor(levelIndex * 2.5)),
            max: lvl.bossHealth || (40 + Math.floor(levelIndex * 2.5)),
            name: lvl.bossName || `OVERLORD TITAN SECTOR ${levelIndex + 1}`,
          });
        } else {
          setBossHp(null);
        }

        bricksRef.current = createBricksForLevel(lvl, w, h);
      } else if (mode === 'boss_rush') {
        const lvl = BOSS_RUSH_LEVELS[levelIndex] || BOSS_RUSH_LEVELS[0];
        setHudLevelName(`BOSS GAUNTLET [${levelIndex + 1}/5]: ${lvl.bossName || 'OVERLORD'}`);
        levelWidthRatio = lvl.paddleWidthRatio;
        setIsBossLevel(true);
        setBossHp({
          current: lvl.bossHealth || 40,
          max: lvl.bossHealth || 40,
          name: lvl.bossName || 'OVERLORD TITAN',
        });
        bricksRef.current = createBricksForLevel(lvl, w, h);
        if (levelIndex === 0 && bossRushStartTimeRef.current === 0) {
          bossRushStartTimeRef.current = Date.now();
        }
      } else if (mode === 'endless') {
        setHudLevelName(`ENDLESS WAVE ${levelIndex + 1}`);
        levelWidthRatio = Math.max(0.68, 1.0 - levelIndex * 0.02);
        setIsBossLevel(false);
        setBossHp(null);
        bricksRef.current = generateEndlessWave(levelIndex + 1, w, h);
      } else if (mode === 'invaders') {
        const invWave = levelIndex + 1;
        invaderWaveRef.current = invWave;
        setHudLevelName(`👾 NEON INVADERS // WAVE ${invWave}`);
        levelWidthRatio = 0.95;
        setIsBossLevel(false);
        setBossHp(null);
        bricksRef.current = generateInvadersWave(invWave, w, h);
        invaderDirectionRef.current = 1;
        invaderStepTimerRef.current = 0;
        invaderStepCountRef.current = 0;
        gridBreachTriggeredRef.current = false;
        ufoRef.current = null;
        ufoSpawnTimerRef.current = 500;
      } else if (mode === 'galaga') {
        const gWave = levelIndex + 1;
        galagaWaveRef.current = gWave;
        const isChallenging = gWave % 3 === 0;
        setHudLevelName(
          isChallenging
            ? `🚀 CHALLENGING STAGE // STAGE 0${gWave}`
            : `🚀 NEON GALAGA // STAGE 0${gWave}`
        );
        levelWidthRatio = 0.95;
        setIsBossLevel(false);
        setBossHp(null);
        bricksRef.current = generateGalagaWave(gWave, w, h);
        galagaEntranceTimerRef.current = 80;
        galagaDiveCooldownRef.current = isChallenging ? 30 : 100;
        challengingStageHitsRef.current = 0;
        challengingStageTotalRef.current = bricksRef.current.length;
        if (isChallenging) {
          synth.playGalagaChallengingStage();
        }
      } else if (mode === 'daily') {
        setHudLevelName(`DAILY CYBER SECTOR`);
        levelWidthRatio = 0.88;
        setIsBossLevel(false);
        setBossHp(null);
        bricksRef.current = generateDailyLevel(dailySeed, w, h);
      } else if (mode === 'cyber_run') {
        const sectorNum = cyberRunSectorRef.current;
        const isBossSector = sectorNum % 5 === 0;
        setHudLevelName(`⚔️ CYBER RUN // SECTOR 0${sectorNum}${isBossSector ? ' [TITAN BOSS]' : ''}`);
        levelWidthRatio = Math.max(0.72, 1.05 - sectorNum * 0.02);
        isBoss = isBossSector;
        setIsBossLevel(isBoss);

        if (isBoss) {
          const bossHealth = 35 + sectorNum * 10;
          setBossHp({
            current: bossHealth,
            max: bossHealth,
            name: `CYBER TITAN SECTOR 0${sectorNum}`,
          });
        } else {
          setBossHp(null);
        }

        bricksRef.current = generateCyberRunSector(sectorNum, w, h);
      } else {
        // Tutorial
        setHudLevelName(`ACADEMY SIMULATOR`);
        levelWidthRatio = 1.1;
        setIsBossLevel(false);
        setBossHp(null);
        bricksRef.current = createBricksForLevel(ARCADE_LEVELS[0], w, h);
      }

      // Initialize Dynamic Multi-Stage Boss State Machine if Boss Level
      if (isBoss) {
        const initialMaxHp = 40 + levelIndex * 8;
        multiStageBossRef.current = {
          currentPhase: 1,
          phaseName: 'PHASE 1: THE FIREWALL CORE',
          bossType: 'firewall_core',
          maxHp: initialMaxHp,
          currentHp: initialMaxHp,
          shieldRingAngle: 0,
          shieldCount: 6,
          shieldRadius: 55,
          thermalVentAngle: 0,
          missileTimer: 160,
          teleportTimer: 200,
          parryableMissiles: [],
          illusionBalls: [],
          x: w / 2,
          y: 95,
          width: 58,
          height: 38,
          vx: 1.4,
        };
      } else {
        multiStageBossRef.current = null;
      }

      // Pinball Arena Mechanics: 3 Reactive Drop Targets (1, 2, 3) at top wings
      dropTargetsRef.current = [
        { id: 'dt_1', x: Math.floor(w * 0.16), y: 32, width: 22, height: 12, isHit: false, step: 1, points: 250, label: '1' },
        { id: 'dt_2', x: Math.floor(w * 0.5 - 11), y: 32, width: 22, height: 12, isHit: false, step: 2, points: 250, label: '2' },
        { id: 'dt_3', x: Math.floor(w * 0.84 - 22), y: 32, width: 22, height: 12, isHit: false, step: 3, points: 250, label: '3' },
      ];

      // Pinball Arena Mechanics: Dual Kinetic Supercharger Slingshots on Gutter Walls
      const slingBaseY = h - Math.max(75, Math.min(105, h * 0.16));
      superchargerSlingshotsRef.current = [
        {
          id: 'slingshot_left',
          side: 'left',
          x1: 4,
          y1: slingBaseY - 35,
          x2: 24,
          y2: slingBaseY,
          x3: 4,
          y3: slingBaseY + 35,
          bounceMultiplier: 1.4,
          flashTimer: 0,
        },
        {
          id: 'slingshot_right',
          side: 'right',
          x1: w - 4,
          y1: slingBaseY - 35,
          x2: w - 24,
          y2: slingBaseY,
          x3: w - 4,
          y3: slingBaseY + 35,
          bounceMultiplier: 1.4,
          flashTimer: 0,
        },
      ];

      const clearable = bricksRef.current.filter((b) => b.hitsLeft > 0 && b.type !== 'unbreakable');
      setHudTotalBricks(Math.max(1, clearable.length));
      setHudRemainingBricks(clearable.length);

      const basePaddleWidth = Math.min(110, w * 0.25) * levelWidthRatio;
      // Precision vertical positioning placed clearly within viewport
      const paddleY = Math.floor(h - Math.max(38, Math.min(52, h * 0.08)));

      paddleRef.current = {
        x: w / 2 - basePaddleWidth / 2,
        y: paddleY,
        width: basePaddleWidth,
        height: 14,
        targetX: w / 2 - basePaddleWidth / 2,
        speed: 16,
        color: PADDLE_SKINS.find((s) => s.id === equippedSkin)?.previewColor || '#06b6d4',
        isLaserActive: false,
        isStickyActive: false,
        laserCooldown: 0,
        skinId: equippedSkin,
      };

      // Reset Power-Ups & dynamic objects
      powerUpTimersRef.current = {
        laser: 0,
        sticky: 0,
        expand: 0,
        slowMo: 0,
        shieldHits: 0,
        magneticRepulsor: 0,
        timeFreeze: 0,
      };
      powerUpsRef.current = [];
      lasersRef.current = [];
      enemyHazardsRef.current = [];

      // Stage Hazards (Warp Portals, Pinball Bumpers, Gravity Anomaly)
      const stageHazards = getStageHazards(levelIndex + 1, w, h, mode);
      warpPortalsRef.current = stageHazards.portals;
      bumpersRef.current = stageHazards.bumpers;
      gravityWellsRef.current = stageHazards.gravityWells;
      missilesRef.current = [];
      ballsRef.current = [spawnBall(true)];
      comboRef.current = 0;

      // 15-Level Milestone Heart Restoration: Players get +1 heart if they lost one to keep going!
      const currentLevelNumber = levelIndex + 1;
      if (currentLevelNumber > 1 && currentLevelNumber % 15 === 0) {
        if (livesRef.current < 5) {
          livesRef.current = Math.min(5, livesRef.current + 1);
          setHudLives(livesRef.current);
          synth.play1Up();
          addFloatingText(w / 2, h * 0.45, '❤️ SECTOR 15 MILESTONE: +1 EXTRA HEART RECOVERED! ❤️', '#ec4899', 1.8);
          addScreenShake(6);
        }
      }

      // Trigger enemy AI taunt ONCE per level when entering the sector
      if (levelTauntShownRef.current !== currentLevelNumber) {
        levelTauntShownRef.current = currentLevelNumber;
        const taunt = getSavageLevelTaunt(currentLevelNumber, isBoss);
        setSavageTaunt(taunt);
      }

      // Ghost Run PB Playback & Recording
      levelStartTimeRef.current = Date.now();
      ghostRecordingRef.current = [];
      try {
        const ghostKey = `neon_arkanoid_ghost_pb_${mode}_lvl${levelIndex}`;
        const savedGhost = localStorage.getItem(ghostKey);
        if (savedGhost) {
          ghostPlaybackRef.current = JSON.parse(savedGhost);
        } else {
          ghostPlaybackRef.current = [];
        }
      } catch {
        ghostPlaybackRef.current = [];
      }
    },
    [mode, dailySeed, equippedSkin, spawnBall]
  );

  // Trigger screen shake
  const addScreenShake = (intensity = 8) => {
    if (screenShakeEnabled) {
      shakeIntensityRef.current = Math.max(shakeIntensityRef.current, intensity);
    }
  };

  // Trigger floating text popup
  const addFloatingText = (x: number, y: number, text: string, color = '#22d3ee', scale = 1.0) => {
    floatingTextsRef.current.push({
      id: `float_${Date.now()}_${Math.random()}`,
      x,
      y,
      text,
      color,
      alpha: 1.0,
      scale,
    });
  };

  // Trigger Hyper Overdrive Mode (Automated on 100% meter)
  const triggerOverdrive = useCallback(() => {
    if (isOverdriveActiveRef.current) return;
    isOverdriveActiveRef.current = true;
    overdriveTimeLeftRef.current = 840; // 14 seconds
    overdriveMeterRef.current = 0;
    setIsOverdriveActive(true);
    setHudOverdriveMeter(0);
    synth.playOverdriveActivate();
    synth.playRainbowBallTransform();
    triggerHaptic('heavy');
    addScreenShake(20);

    // Transform ALL existing balls into blazing Chromatic Rainbow Orbs!
    ballsRef.current.forEach((b) => {
      b.isRainbow = true;
      b.isFireball = true;
      b.isTeslaCharged = true;
    });

    // Spawn 2 bonus Rainbow Balls if fewer than 4 balls
    if (ballsRef.current.length < 4) {
      const p = paddleRef.current;
      const b1 = spawnBall(false);
      b1.x = Math.max(20, p.x + p.width * 0.3);
      b1.vx = -4.2;
      b1.vy = -6.5;
      b1.isRainbow = true;
      b1.isFireball = true;
      b1.isTeslaCharged = true;

      const b2 = spawnBall(false);
      b2.x = Math.min(380, p.x + p.width * 0.7);
      b2.vx = 4.2;
      b2.vy = -6.5;
      b2.isRainbow = true;
      b2.isFireball = true;
      b2.isTeslaCharged = true;

      ballsRef.current.push(b1, b2);
    }

    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : 400;
    const h = canvas ? canvas.height : 600;
    addFloatingText(w / 2, h * 0.42, '🌈 AUTO-OVERDRIVE ENGAGED (3X SCORE + RAINBOW ORBS)! 🌈', '#ec4899', 1.5);
  }, [triggerHaptic, spawnBall]);

  // Launch stuck balls or shoot laser / missiles / trigger overdrive
  const handleAction = useCallback(() => {
    // Check if Overdrive ready
    if (overdriveMeterRef.current >= 100 && !isOverdriveActiveRef.current) {
      triggerOverdrive();
      return;
    }

    // Launch stuck balls
    let launched = false;
    ballsRef.current.forEach((b) => {
      if (b.isStuck) {
        b.isStuck = false;
        const p = paddleRef.current;
        const normalizedOffset = (b.stuckOffset - p.width / 2) / (p.width / 2);
        const angle = (normalizedOffset * 52 * Math.PI) / 180;
        b.vx = Math.sin(angle) * b.speed;
        b.vy = -Math.cos(angle) * b.speed;
        launched = true;
      }
    });

    if (launched) {
      synth.playPaddleHit(0);
      triggerHaptic('light');
    }

    // Shoot lasers if active
    if (powerUpTimersRef.current.laser > 0 && paddleRef.current.laserCooldown <= 0) {
      const p = paddleRef.current;
      lasersRef.current.push(
        { id: `l_${Date.now()}_1`, x: p.x + 8, y: p.y - 6, vy: -13, width: 4, height: 16, color: '#f43f5e' },
        { id: `l_${Date.now()}_2`, x: p.x + p.width - 12, y: p.y - 6, vy: -13, width: 4, height: 16, color: '#f43f5e' }
      );
      paddleRef.current.laserCooldown = 11;
      synth.playLaserShot();
      triggerHaptic('light');
      addScreenShake(3);
    }
  }, [triggerHaptic, triggerOverdrive]);

  // Activate power-up (all 19 types)
  const activatePowerUp = (type: PowerUpType) => {
    sessionPowerUpsRef.current += 1;
    synth.playPowerUpCollect();
    triggerHaptic('medium');

    // Charge Overdrive meter on power-up collection (Auto-triggers at 100%)
    if (!isOverdriveActiveRef.current) {
      overdriveMeterRef.current = Math.min(100, overdriveMeterRef.current + 12);
      setHudOverdriveMeter(Math.round(overdriveMeterRef.current));
      if (overdriveMeterRef.current >= 100) {
        triggerOverdrive();
      }
    }

    const p = paddleRef.current;
    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : 400;
    const h = canvas ? canvas.height : 600;

    switch (type) {
      case 'RAINBOW_ORB': {
        synth.playRainbowBallTransform();
        triggerHaptic('heavy');
        addScreenShake(14);
        ballsRef.current.forEach((b) => {
          b.isRainbow = true;
          b.isFireball = true;
          b.isTeslaCharged = true;
        });
        if (ballsRef.current.length < 3) {
          const extra = spawnBall(false);
          extra.isRainbow = true;
          extra.isFireball = true;
          extra.isTeslaCharged = true;
          ballsRef.current.push(extra);
        }
        addFloatingText(p.x + p.width / 2, p.y - 25, '🌈 CHROMATIC RAINBOW BALLS! 🌈', '#ec4899', 1.4);
        break;
      }
      case 'TESLA_ARC': {
        synth.playTeslaArcZap();
        triggerHaptic('medium');
        ballsRef.current.forEach((b) => {
          b.isTeslaCharged = true;
        });
        addFloatingText(p.x + p.width / 2, p.y - 20, '⚡ TESLA LIGHTNING ARCS! ⚡', '#38bdf8', 1.3);
        break;
      }
      case 'CHRONO_DILATION': {
        powerUpTimersRef.current.chronoDilation = 720; // 12 seconds
        synth.playChronoDilation();
        addFloatingText(p.x + p.width / 2, p.y - 20, 'CHRONO DILATION (TIME WARP)!', '#06b6d4', 1.3);
        break;
      }
      case 'GRAVITY_SINGULARITY': {
        powerUpTimersRef.current.gravitySingularity = 720;
        gravityWellsRef.current.push({
          x: w / 2,
          y: h * 0.28,
          radius: 120,
          strength: 1.8,
          duration: 720,
          maxDuration: 720,
          color: '#8b5cf6',
          rotation: 0,
        });
        synth.playGravityPulse();
        addScreenShake(8);
        addFloatingText(w / 2, h * 0.28 - 25, 'GRAVITATIONAL VORTEX!', '#a855f7', 1.3);
        break;
      }
      case 'QUAD_CANNONS': {
        powerUpTimersRef.current.quadCannons = 720; // 12 seconds
        synth.playQuadCannonShot();
        addFloatingText(p.x + p.width / 2, p.y - 20, 'QUAD HEAVY CANNONS!', '#38bdf8', 1.3);
        break;
      }
      case 'MULTIBALL': {
        const newBalls: Ball[] = [];
        ballsRef.current.forEach((b) => {
          if (!b.isStuck) {
            newBalls.push(
              { ...b, id: `mb_${Date.now()}_1`, vx: b.vx * 0.8 - b.vy * 0.4, vy: b.vy * 0.8 + b.vx * 0.4 },
              { ...b, id: `mb_${Date.now()}_2`, vx: b.vx * 0.8 + b.vy * 0.4, vy: b.vy * 0.8 - b.vx * 0.4 }
            );
          }
        });
        if (newBalls.length > 0) {
          ballsRef.current.push(...newBalls.slice(0, 4));
          addFloatingText(p.x + p.width / 2, p.y - 20, 'MULTIBALL x3!', '#38bdf8', 1.2);
        }
        break;
      }
      case 'LASER': {
        powerUpTimersRef.current.laser = 600; // 10 seconds
        addFloatingText(p.x + p.width / 2, p.y - 20, 'LASER CANNONS!', '#f43f5e', 1.2);
        break;
      }
      case 'FIREBALL': {
        ballsRef.current.forEach((b) => (b.isFireball = true));
        setTimeout(() => {
          ballsRef.current.forEach((b) => (b.isFireball = false));
        }, 8500);
        addFloatingText(p.x + p.width / 2, p.y - 20, 'PLASMA FIREBALL!', '#f97316', 1.3);
        break;
      }
      case 'STICKY': {
        powerUpTimersRef.current.sticky = 500;
        addFloatingText(p.x + p.width / 2, p.y - 20, 'MAGNETIC CATCH!', '#10b981', 1.2);
        break;
      }
      case 'EXPAND': {
        powerUpTimersRef.current.expand = 600;
        p.width = Math.min(w * 0.48, p.width * 1.4);
        addFloatingText(p.x + p.width / 2, p.y - 20, 'WIDE PADDLE!', '#a855f7', 1.2);
        break;
      }
      case 'SLOW_MO': {
        powerUpTimersRef.current.slowMo = 480;
        ballsRef.current.forEach((b) => {
          b.vx *= 0.65;
          b.vy *= 0.65;
        });
        addFloatingText(p.x + p.width / 2, p.y - 20, 'SLOW-MO TIME WARP', '#06b6d4', 1.2);
        break;
      }
      case 'SHIELD': {
        powerUpTimersRef.current.shieldHits = 3;
        addFloatingText(p.x + p.width / 2, p.y - 20, 'DEFENSE SHIELD x3', '#3b82f6', 1.2);
        break;
      }
      case 'BOMB': {
        shockwavesRef.current.push({
          x: p.x + p.width / 2,
          y: p.y - 80,
          radius: 10,
          maxRadius: 200,
          alpha: 1.0,
          color: '#ff0055',
        });
        synth.playExplosion();
        addScreenShake(14);
        triggerHaptic('heavy');
        addFloatingText(p.x + p.width / 2, p.y - 50, 'SECTOR BLAST!', '#ff0055', 1.4);

        const lowestRow = Math.max(...bricksRef.current.map((b) => b.row));
        bricksRef.current.forEach((b) => {
          if (b.row >= lowestRow - 1 && b.type !== 'unbreakable') {
            b.hitsLeft = 0;
            scoreRef.current += b.points;
            sessionBricksRef.current += 1;
          }
        });
        break;
      }
      case 'EXTRA_LIFE': {
        livesRef.current = Math.min(5, livesRef.current + 1);
        setHudLives(livesRef.current);
        addFloatingText(p.x + p.width / 2, p.y - 20, '+1 EXTRA LIFE', '#ec4899', 1.3);
        break;
      }
        case 'COIN': {
          onEarnCredits(15); // Balanced coin grind reward
          addFloatingText(p.x + p.width / 2, p.y - 20, '+15 CREDITS', '#eab308', 1.2);
          break;
        }

        // --- 5 NEW PHYSICS-BASED POWER-UPS ---
        case 'GRAVITY_WELL': {
          // Gravitational singularity in the arena center
          gravityWellsRef.current.push({
            x: w / 2,
            y: h * 0.42,
            radius: 90,
            strength: 1.4,
            duration: 600, // 10 seconds
            maxDuration: 600,
            color: '#a855f7',
            rotation: 0,
          });
          synth.playGravityPulse();
          addScreenShake(8);
          addFloatingText(w / 2, h * 0.42 - 30, 'SINGULARITY GRAVITY WELL!', '#c084fc', 1.3);
          break;
        }

        case 'QUANTUM_SPLIT': {
          // Quantum phase shift for balls
          ballsRef.current.forEach((b) => {
            b.isQuantumPhase = true;
            b.color = '#e879f9';
          });
          setTimeout(() => {
            ballsRef.current.forEach((b) => {
              b.isQuantumPhase = false;
              b.color = getBallColor().glow;
            });
          }, 9000);
          synth.playLaserShot();
          addFloatingText(p.x + p.width / 2, p.y - 20, 'QUANTUM PHASE TUNNEL!', '#e879f9', 1.3);
          break;
        }

        case 'MAGNETIC_REPULSOR': {
          powerUpTimersRef.current.magneticRepulsor = 600;
          synth.playMagneticRepulse();
          addFloatingText(p.x + p.width / 2, p.y - 20, 'ELECTROMAGNETIC REPULSOR!', '#22d3ee', 1.3);
          break;
        }

        case 'TIME_FREEZE_CHARGE': {
          powerUpTimersRef.current.timeFreeze = 150; // 2.5 seconds freeze
          synth.playTimeFreeze();
          ballsRef.current.forEach((b) => {
            b.isFrozenCharged = true;
          });
          addFloatingText(w / 2, h * 0.5, 'CHRONO TIME STASIS CHARGE!', '#67e8f9', 1.4);
          break;
        }

        case 'BOUNCY_BARRIER': {
          // Spawn 3 neon pinball bumpers
          bumpersRef.current = [
            { id: `bump_${Date.now()}_1`, x: w * 0.28, y: h * 0.38, radius: 24, points: 250, pulseTimer: 0, color: '#f43f5e' },
            { id: `bump_${Date.now()}_2`, x: w * 0.72, y: h * 0.38, radius: 24, points: 250, pulseTimer: 0, color: '#f43f5e' },
            { id: `bump_${Date.now()}_3`, x: w * 0.5, y: h * 0.48, radius: 26, points: 350, pulseTimer: 0, color: '#fbbf24' },
          ];
          synth.playBumperBounce();
          addFloatingText(w / 2, h * 0.35, 'NEON PINBALL BUMPERS!', '#f43f5e', 1.3);
          break;
        }

        case 'MISSILE_BARRAGE': {
          // Launch 4 homing micro-missiles
          synth.playMissileLaunch();
          const activeBricks = bricksRef.current.filter((b) => b.hitsLeft > 0 && b.type !== 'unbreakable');
          for (let m = 0; m < 4; m++) {
            const target = activeBricks[m % activeBricks.length];
            missilesRef.current.push({
              id: `missile_${Date.now()}_${m}`,
              x: p.x + (m + 1) * (p.width / 5),
              y: p.y - 8,
              vx: (m - 1.5) * 2,
              vy: -7,
              targetBrickId: target ? target.id : null,
              speed: 9,
              color: '#f97316',
              trail: [],
            });
          }
          addFloatingText(p.x + p.width / 2, p.y - 20, 'HOMING MISSILES ARMED!', '#f97316', 1.3);
          break;
        }

        case 'BLACK_HOLE_SUPERNOVA': {
          // Spawn massive cosmic black hole vortex that pulls and detonates
          gravityWellsRef.current.push({
            id: `supernova_${Date.now()}`,
            x: w * 0.5,
            y: h * 0.35,
            strength: 0.8,
            radius: 120,
            duration: 360,
            color: '#a855f7',
          });
          powerUpTimersRef.current.blackHole = 360;
          synth.playSupernovaExplosion();
          addScreenShake(12);
          shockwavesRef.current.push({
            x: w * 0.5,
            y: h * 0.35,
            radius: 10,
            maxRadius: 280,
            alpha: 1.0,
            color: '#d946ef',
          });
          // Deal 1 damage to all non-unbreakable bricks instantly
          bricksRef.current.forEach((b) => {
            if (b.hitsLeft > 0 && b.type !== 'unbreakable') {
              b.hitsLeft = Math.max(0, b.hitsLeft - 1);
              b.shakeTimer = 8;
            }
          });
          addFloatingText(w * 0.5, h * 0.35, 'BLACK HOLE SUPERNOVA!', '#a855f7', 1.6);
          break;
        }

        case 'HYPER_SPLIT_OVERLOAD': {
          // Multiply all balls by 3
          synth.playHyperSplit();
          const currentBalls = [...ballsRef.current];
          if (currentBalls.length === 0) {
            currentBalls.push({
              x: p.x + p.width / 2,
              y: p.y - 12,
              vx: 3,
              vy: -5,
              radius: 6,
              speed: 6,
              color: '#ec4899',
              trail: [],
            });
          }
          currentBalls.forEach((parent) => {
            for (let s = 0; s < 2; s++) {
              if (ballsRef.current.length < 24) {
                const angle = Math.atan2(parent.vy, parent.vx) + (s === 0 ? 0.35 : -0.35);
                const spd = Math.hypot(parent.vx, parent.vy);
                ballsRef.current.push({
                  ...parent,
                  vx: Math.cos(angle) * spd,
                  vy: Math.sin(angle) * spd,
                  color: '#f43f5e',
                  isFireball: parent.isFireball,
                });
              }
            }
          });
          addFloatingText(p.x + p.width / 2, p.y - 25, 'HYPER-SPLIT OVERLOAD x3!', '#ec4899', 1.5);
          break;
        }

        case 'CHAIN_LIGHTNING': {
          powerUpTimersRef.current.chainLightning = 600; // 10 seconds
          synth.playChainLightning();
          addFloatingText(p.x + p.width / 2, p.y - 20, 'CHAIN LIGHTNING CHARGE!', '#38bdf8', 1.4);
          break;
        }

        case 'PADDLE_LASER_SWORD': {
          powerUpTimersRef.current.laserSword = 600; // 10 seconds
          synth.playLaserSwordSwing();
          addFloatingText(p.x + p.width / 2, p.y - 20, 'PLASMA KATANA SWORDS!', '#10b981', 1.4);
          break;
        }

        case 'EMP_SHOCK_PULSE': {
          synth.playEmpBlast();
          addScreenShake(10);
          shockwavesRef.current.push({
            x: p.x + p.width / 2,
            y: p.y,
            radius: 5,
            maxRadius: 400,
            alpha: 1.0,
            color: '#38bdf8',
          });
          // Annihilate all falling enemy hazards & break shields
          enemyHazardsRef.current = [];
          bricksRef.current.forEach((b) => {
            if (b.hitsLeft > 0 && b.type !== 'unbreakable') {
              if (b.type === 'shield_barrier' || b.type === 'laser_turret' || b.type === 'turret_spitter') {
                b.hitsLeft = 0; // instantly destroy enemy defenses
              } else {
                b.hitsLeft = Math.max(0, b.hitsLeft - 1);
              }
              b.shakeTimer = 10;
            }
          });
          addFloatingText(w * 0.5, h * 0.5, 'EMP SHOCK PULSE ACTIVATED!', '#38bdf8', 1.5);
          break;
        }

        case 'DUAL_FIGHTER': {
          isDualFighterRef.current = true;
          dualFighterTimeLeftRef.current = 1500; // 25 seconds of dual fighter
          powerUpTimersRef.current.dualFighter = 1500;
          powerUpTimersRef.current.laser = 1500;
          p.width = Math.min(w * 0.44, Math.max(120, p.width * 1.5));
          synth.playGalagaDualFighterUnlock();
          triggerHaptic('heavy');
          addScreenShake(14);
          shockwavesRef.current.push({
            x: p.x + p.width / 2,
            y: p.y,
            radius: 5,
            maxRadius: 300,
            alpha: 1.0,
            color: '#38bdf8',
          });
          addFloatingText(p.x + p.width / 2, p.y - 25, '🚀 DUAL FIGHTER ONLINE! 🚀', '#38bdf8', 1.6);
          break;
        }
      }

      // Check Active Synergies (Feature 2)
      evaluateSynergies();
    };

    const evaluateSynergies = () => {
      const activeSyns: ActiveSynergy[] = [];
      const hasLaser = powerUpTimersRef.current.laser > 0;
      const hasMultiball = ballsRef.current.length >= 3;
      const hasFireball = ballsRef.current.some((b) => b.isFireball);
      const hasGravity = gravityWellsRef.current.length > 0;
      const hasExpand = powerUpTimersRef.current.expand > 0;
      const hasShield = powerUpTimersRef.current.shieldHits > 0;
      const hasSlowMo = powerUpTimersRef.current.slowMo > 0;
      const hasFreeze = powerUpTimersRef.current.timeFreeze > 0;
      const hasMissiles = missilesRef.current.length > 0;

      // 1. Scattershot Barrage (Multiball + Laser)
      if (hasLaser && hasMultiball) {
        activeSyns.push({
          id: 'scattershot',
          name: 'SCATTERSHOT BARRAGE',
          description: 'All active balls fire upward micro-lasers!',
          color: '#ec4899',
          icon: 'Zap',
          duration: Math.min(powerUpTimersRef.current.laser, 400),
          effectType: 'scatter_lasers',
        });
      }

      // 2. Solar Singularity (Fireball + Gravity Well)
      if (hasFireball && hasGravity) {
        activeSyns.push({
          id: 'solar_singularity',
          name: 'SOLAR SINGULARITY',
          description: 'Gravity singularity erupts with thermonuclear pulse!',
          color: '#f97316',
          icon: 'Flame',
          duration: 450,
          effectType: 'solar_gravity',
        });
      }

      // 3. Titan Aegis (Expand Paddle + Defense Shield)
      if (hasExpand && hasShield) {
        activeSyns.push({
          id: 'titan_aegis',
          name: 'TITAN AEGIS',
          description: 'Electrified front energy deflector with shockwave blast!',
          color: '#06b6d4',
          icon: 'Shield',
          duration: 500,
          effectType: 'titan_shield',
        });
      }

      // 4. Chrono Nova (Slow-Mo + Time Freeze)
      if (hasSlowMo && hasFreeze) {
        activeSyns.push({
          id: 'chrono_nova',
          name: 'CHRONO NOVA',
          description: 'Time warp stasis with amplified brick destruction!',
          color: '#38bdf8',
          icon: 'Sparkles',
          duration: 350,
          effectType: 'chrono_warp',
        });
      }

      // 5. Omega Swarm (Missiles + Multiball)
      if (hasMissiles && hasMultiball) {
        activeSyns.push({
          id: 'omega_swarm',
          name: 'OMEGA SWARM',
          description: 'Dual missile volleys tracking priority targets!',
          color: '#fbbf24',
          icon: 'Crosshair',
          duration: 300,
          effectType: 'omega_missiles',
        });
      }

      activeSynergiesRef.current = activeSyns;
      setActiveSynergyList(activeSyns);

      // Trigger announcement banner on newly discovered synergy
      activeSyns.forEach((syn) => {
        if (!knownSynergiesSetRef.current.has(syn.id)) {
          knownSynergiesSetRef.current.add(syn.id);
          synth.playSynergyUnlock();
          triggerHaptic('heavy');
          setActiveSynergyBanner(syn);
          addFloatingText(paddleRef.current.x + paddleRef.current.width / 2, paddleRef.current.y - 45, `SYNERGY: ${syn.name}!`, syn.color, 1.4);
          setTimeout(() => {
            setActiveSynergyBanner((prev) => (prev?.id === syn.id ? null : prev));
          }, 3500);
        }
      });
    };

  // Main Canvas Animation Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const updateDimensions = () => {
      const container = canvasContainerRef.current || containerRef.current;
      if (container && canvas) {
        const rect = container.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (w > 0 && h > 0) {
          canvas.width = w;
          canvas.height = h;
          initLevel(currentLevelIndexRef.current);
        }
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    // Frame update & render
    const render = () => {
      if (!isPausedRef.current && !isGameOverRef.current && !isVictoryRef.current && !isTransitioningRef.current) {
        const w = canvas.width;
        const h = canvas.height;
        const paddle = paddleRef.current;

        // 1. Update Paddle Smooth Movement
        paddle.x += (paddle.targetX - paddle.x) * 0.35;
        paddle.x = Math.max(4, Math.min(w - paddle.width - 4, paddle.x));

        // Cooldowns & Timers
        if (paddle.laserCooldown > 0) paddle.laserCooldown--;
        if (powerUpTimersRef.current.laser > 0) powerUpTimersRef.current.laser--;
        if (powerUpTimersRef.current.sticky > 0) powerUpTimersRef.current.sticky--;
        if (powerUpTimersRef.current.slowMo > 0) powerUpTimersRef.current.slowMo--;
        if (powerUpTimersRef.current.magneticRepulsor > 0) powerUpTimersRef.current.magneticRepulsor--;
        if (powerUpTimersRef.current.timeFreeze > 0) powerUpTimersRef.current.timeFreeze--;
        if (powerUpTimersRef.current.chronoDilation > 0) powerUpTimersRef.current.chronoDilation--;
        if (powerUpTimersRef.current.gravitySingularity > 0) powerUpTimersRef.current.gravitySingularity--;
        if (powerUpTimersRef.current.quadCannons > 0) powerUpTimersRef.current.quadCannons--;
        if (powerUpTimersRef.current.chainLightning > 0) powerUpTimersRef.current.chainLightning--;
        if (powerUpTimersRef.current.laserSword > 0) powerUpTimersRef.current.laserSword--;
        if (powerUpTimersRef.current.blackHole > 0) powerUpTimersRef.current.blackHole--;

        // Plasma Katana Sword Slicing: Slices nearby hazards and bricks colliding with paddle wings
        if (powerUpTimersRef.current.laserSword > 0) {
          const bladeLeft = paddle.x - 28;
          const bladeRight = paddle.x + paddle.width + 28;

          // Slice falling enemy hazards
          for (let hIdx = enemyHazardsRef.current.length - 1; hIdx >= 0; hIdx--) {
            const haz = enemyHazardsRef.current[hIdx];
            if (haz.y >= paddle.y - 10 && haz.y <= paddle.y + paddle.height + 10 && haz.x >= bladeLeft && haz.x <= bladeRight) {
              enemyHazardsRef.current.splice(hIdx, 1);
              synth.playLaserSwordSwing();
              triggerHaptic('medium');
              addFloatingText(haz.x, paddle.y - 15, 'KATANA SLICE!', '#10b981', 1.1);
              for (let pI = 0; pI < 6; pI++) {
                particlesRef.current.push({
                  x: haz.x,
                  y: paddle.y,
                  vx: (Math.random() - 0.5) * 6,
                  vy: -Math.random() * 4,
                  size: 3,
                  color: '#10b981',
                  alpha: 1,
                  decay: 0.08,
                });
              }
            }
          }
        }

        // Hyper Overdrive Processing
        if (isOverdriveActiveRef.current) {
          overdriveTimeLeftRef.current--;
          if (frameCounterRef.current % 10 === 0) {
            setOverdriveTimeLeft(Math.ceil(overdriveTimeLeftRef.current / 60));
          }
          // Rapid Quad Overdrive Lasers
          if (frameCounterRef.current % 9 === 0) {
            lasersRef.current.push(
              { id: `od_l1_${Date.now()}`, x: paddle.x + 4, y: paddle.y - 6, vy: -15, width: 4, height: 18, color: '#f43f5e' },
              { id: `od_l2_${Date.now()}`, x: paddle.x + 14, y: paddle.y - 6, vy: -15, width: 4, height: 18, color: '#f59e0b' },
              { id: `od_l3_${Date.now()}`, x: paddle.x + paddle.width - 18, y: paddle.y - 6, vy: -15, width: 4, height: 18, color: '#f59e0b' },
              { id: `od_l4_${Date.now()}`, x: paddle.x + paddle.width - 8, y: paddle.y - 6, vy: -15, width: 4, height: 18, color: '#f43f5e' }
            );
            synth.playLaserShot();
          }
          if (overdriveTimeLeftRef.current <= 0) {
            isOverdriveActiveRef.current = false;
            setIsOverdriveActive(false);
          }
        }

        // Quad Cannons Power-Up Auto-Fire
        if (powerUpTimersRef.current.quadCannons > 0 && frameCounterRef.current % 13 === 0) {
          lasersRef.current.push(
            { id: `qc_1_${Date.now()}`, x: paddle.x + 2, y: paddle.y - 6, vy: -14, width: 5, height: 16, color: '#38bdf8' },
            { id: `qc_2_${Date.now()}`, x: paddle.x + 14, y: paddle.y - 6, vy: -14, width: 5, height: 16, color: '#38bdf8' },
            { id: `qc_3_${Date.now()}`, x: paddle.x + paddle.width - 18, y: paddle.y - 6, vy: -14, width: 5, height: 16, color: '#38bdf8' },
            { id: `qc_4_${Date.now()}`, x: paddle.x + paddle.width - 6, y: paddle.y - 6, vy: -14, width: 5, height: 16, color: '#38bdf8' }
          );
          synth.playQuadCannonShot();
        }

        // Phase Hologram Brick Periodic Solid/Ethereal Oscillations
        bricksRef.current.forEach((brick) => {
          if (brick.type === 'phase_hologram') {
            brick.isPhaseVisible = (frameCounterRef.current % 220) < 140;
          }
        });

        if (powerUpTimersRef.current.expand > 0) {
          powerUpTimersRef.current.expand--;
          if (powerUpTimersRef.current.expand <= 0) {
            paddle.width =
              Math.min(110, w * 0.25) * (ARCADE_LEVELS[currentLevelIndexRef.current]?.paddleWidthRatio || 1.0);
          }
        }

        // Magnetic Repulsor Field physics check on balls
        if (powerUpTimersRef.current.magneticRepulsor > 0) {
          ballsRef.current.forEach((ball) => {
            const paddleCenter = paddle.x + paddle.width / 2;
            const dist = Math.hypot(ball.x - paddleCenter, ball.y - paddle.y);
            if (dist < 95 && ball.vy > 0) {
              ball.vy = -Math.abs(ball.vy) * 1.05;
              ball.vx += (ball.x - paddleCenter) * 0.08;
              synth.playMagneticRepulse();
              triggerHaptic('light');

              // Repulsor ring particle
              shockwavesRef.current.push({
                x: ball.x,
                y: ball.y,
                radius: 4,
                maxRadius: 40,
                alpha: 0.9,
                color: '#22d3ee',
              });
            }
          });
        }

        // Active buffs for HUD
        const buffs: string[] = [];
        if (isOverdriveActiveRef.current) buffs.push(`🔥 OVERDRIVE 3X: ${Math.ceil(overdriveTimeLeftRef.current / 60)}s`);
        if (powerUpTimersRef.current.laser > 0) buffs.push(`LASER: ${Math.ceil(powerUpTimersRef.current.laser / 60)}s`);
        if (powerUpTimersRef.current.quadCannons > 0) buffs.push(`QUAD CANNONS: ${Math.ceil(powerUpTimersRef.current.quadCannons / 60)}s`);
        if (powerUpTimersRef.current.chainLightning > 0) buffs.push(`⚡ LIGHTNING: ${Math.ceil(powerUpTimersRef.current.chainLightning / 60)}s`);
        if (powerUpTimersRef.current.laserSword > 0) buffs.push(`⚔️ KATANA: ${Math.ceil(powerUpTimersRef.current.laserSword / 60)}s`);
        if (powerUpTimersRef.current.blackHole > 0) buffs.push(`🌀 SUPERNOVA: ${Math.ceil(powerUpTimersRef.current.blackHole / 60)}s`);
        if (powerUpTimersRef.current.chronoDilation > 0) buffs.push(`CHRONO DILATION: ${Math.ceil(powerUpTimersRef.current.chronoDilation / 60)}s`);
        if (powerUpTimersRef.current.gravitySingularity > 0) buffs.push(`SINGULARITY: ${Math.ceil(powerUpTimersRef.current.gravitySingularity / 60)}s`);
        if (powerUpTimersRef.current.expand > 0) buffs.push(`WIDE: ${Math.ceil(powerUpTimersRef.current.expand / 60)}s`);
        if (powerUpTimersRef.current.slowMo > 0) buffs.push(`SLOW: ${Math.ceil(powerUpTimersRef.current.slowMo / 60)}s`);
        if (powerUpTimersRef.current.shieldHits > 0) buffs.push(`SHIELD: ${powerUpTimersRef.current.shieldHits}`);
        if (powerUpTimersRef.current.magneticRepulsor > 0) buffs.push(`MAGNET: ${Math.ceil(powerUpTimersRef.current.magneticRepulsor / 60)}s`);
        if (powerUpTimersRef.current.timeFreeze > 0) buffs.push(`FREEZE: ${Math.ceil(powerUpTimersRef.current.timeFreeze / 60)}s`);
        setActiveBuffs(buffs);

        // 2. Update Gravity Wells
        for (let g = gravityWellsRef.current.length - 1; g >= 0; g--) {
          const gw = gravityWellsRef.current[g];
          gw.duration--;
          gw.rotation += 0.06;

          // Pull all balls towards singularity
          ballsRef.current.forEach((ball) => {
            if (ball.isStuck) return;
            const dx = gw.x - ball.x;
            const dy = gw.y - ball.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 10 && dist < 220) {
              const force = (gw.strength * 40) / (dist * 0.9);
              ball.vx += (dx / dist) * force * 0.07;
              ball.vy += (dy / dist) * force * 0.07;
            }
          });

          // Accretion disk particles
          if (Math.random() < 0.3) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * 50 + 20;
            particlesRef.current.push({
              x: gw.x + Math.cos(angle) * r,
              y: gw.y + Math.sin(angle) * r,
              vx: -Math.sin(angle) * 3,
              vy: Math.cos(angle) * 3,
              size: 2.5,
              color: '#c084fc',
              alpha: 0.8,
              decay: 0.05,
            });
          }

          if (gw.duration <= 0) {
            gravityWellsRef.current.splice(g, 1);
          }
        }

        // 2.5 Update Warp Portals (Hazard Teleporters)
        warpPortalsRef.current.forEach((portal) => {
          portal.rotation += 0.05;
          if (portal.cooldown > 0) portal.cooldown--;

          if (portal.cooldown <= 0) {
            ballsRef.current.forEach((ball) => {
              if (ball.isStuck) return;
              const dist = Math.hypot(ball.x - portal.x, ball.y - portal.y);
              if (dist < portal.radius + ball.radius) {
                // Teleport to target portal
                const targetPortal = warpPortalsRef.current.find((p) => p.id === portal.targetPortalId);
                if (targetPortal) {
                  ball.x = targetPortal.x;
                  ball.y = targetPortal.y;
                  // Emerge with speed boost
                  ball.vx *= 1.1;
                  ball.vy *= 1.1;
                  portal.cooldown = 45;
                  targetPortal.cooldown = 45;
                  synth.playPortalWarp();
                  triggerHaptic('medium');
                  addFloatingText(targetPortal.x, targetPortal.y - 20, 'WARP JUMP!', '#38bdf8', 1.2);

                  // Warp shockwaves
                  shockwavesRef.current.push(
                    { x: portal.x, y: portal.y, radius: 5, maxRadius: 40, alpha: 1, color: portal.color },
                    { x: targetPortal.x, y: targetPortal.y, radius: 5, maxRadius: 40, alpha: 1, color: targetPortal.color }
                  );
                }
              }
            });
          }
        });

        // 2.8 Ghost Run Recording (every 3 frames)
        frameCounterRef.current++;
        if (frameCounterRef.current % 3 === 0) {
          const timeOffset = Date.now() - levelStartTimeRef.current;
          ghostRecordingRef.current.push({
            timeOffset,
            x: paddle.x,
            width: paddle.width,
          });

          // Playback PB Ghost
          if (ghostPlaybackRef.current.length > 0) {
            const pbSample = ghostPlaybackRef.current.find((s) => Math.abs(s.timeOffset - timeOffset) < 50);
            if (pbSample) {
              ghostPaddleRef.current = { x: pbSample.x, width: pbSample.width, visible: true };
            }
          }
        }

        // 2.9 Boss Rush Gauntlet Stopwatch
        if (mode === 'boss_rush' && bossRushStartTimeRef.current > 0) {
          const elapsed = Math.floor((Date.now() - bossRushStartTimeRef.current) / 1000);
          setBossRushElapsedSec(elapsed);
        }

        // 2.10 Scattershot Barrage Active Synergy Logic
        const hasScattershot = activeSynergiesRef.current.some((s) => s.id === 'scattershot');
        if (hasScattershot && frameCounterRef.current % 28 === 0) {
          ballsRef.current.forEach((ball) => {
            lasersRef.current.push({
              x: ball.x - 3,
              y: ball.y - 10,
              width: 6,
              height: 14,
              vy: -10,
              color: '#ec4899',
            });
          });
          synth.playLaserShot();
        }

        // 2.11 Adaptive Procedural Audio Sequencer Real-Time State Sync
        if (frameCounterRef.current % 18 === 0) {
          const combo = comboRef.current || currentStreakRef.current || 0;
          const isCritical = livesRef.current <= 1;
          const isBoss = mode === 'boss_rush' || Boolean(bossHp);
          const isOverdrive = isOverdriveActiveRef.current || overdriveMeterRef.current >= 100;
          synth.setAdaptiveGameState(combo, isCritical, isBoss, isOverdrive);
        }

        // 3. Update Pinball Bumpers
        bumpersRef.current.forEach((bmp) => {
          if (bmp.pulseTimer > 0) bmp.pulseTimer--;

          ballsRef.current.forEach((ball) => {
            const dx = ball.x - bmp.x;
            const dy = ball.y - bmp.y;
            const dist = Math.hypot(dx, dy);
            if (dist < bmp.radius + ball.radius) {
              const nx = dx / dist;
              const ny = dy / dist;
              ball.vx = nx * ball.speed * 1.15;
              ball.vy = ny * ball.speed * 1.15;
              bmp.pulseTimer = 10;
              scoreRef.current += bmp.points;
              synth.playBumperBounce();
              triggerHaptic('medium');
              addFloatingText(bmp.x, bmp.y - 10, `+${bmp.points}`, bmp.color, 1.1);

              shockwavesRef.current.push({
                x: bmp.x,
                y: bmp.y,
                radius: bmp.radius,
                maxRadius: bmp.radius + 30,
                alpha: 1,
                color: bmp.color,
              });
            }
          });
        });

        // 3.1 Update Pinball Drop Targets & Frenzy Reset
        if (jackpotFrenzyTimerRef.current > 0) {
          jackpotFrenzyTimerRef.current--;
          if (jackpotFrenzyTimerRef.current <= 0) {
            dropTargetsRef.current.forEach((t) => (t.isHit = false));
          }
        }

        // 3.2 Update Supercharger Slingshots
        superchargerSlingshotsRef.current.forEach((sling) => {
          if (sling.flashTimer > 0) sling.flashTimer--;
        });

        // 3.4 Dynamic Multi-Stage Boss Loop
        if (multiStageBossRef.current && multiStageBossRef.current.currentHp > 0) {
          const boss = multiStageBossRef.current;

          // Horizontal oscillation
          boss.x += boss.vx;
          if (boss.x - boss.width / 2 < 30 || boss.x + boss.width / 2 > w - 30) {
            boss.vx = -boss.vx;
          }

          // Phase 1: Firewall Core Shield Ring Rotation
          if (boss.currentPhase === 1) {
            boss.shieldRingAngle += 0.024;
          }

          // Phase 2: NEO-BRAIN AI Overlord Parryable Missiles
          if (boss.currentPhase === 2) {
            boss.missileTimer--;
            if (boss.missileTimer <= 0) {
              boss.missileTimer = 145;
              boss.parryableMissiles.push({
                id: `pm_${Date.now()}_${Math.random()}`,
                x: boss.x + (Math.random() - 0.5) * 25,
                y: boss.y + 22,
                vx: (paddle.x + paddle.width / 2 - boss.x) / 50,
                vy: 3.4,
                isReflected: false,
                radius: 6,
                color: '#f59e0b',
              });
              synth.playLaserShot();
            }
          }

          // Update and check Parryable Missiles
          for (let pmI = boss.parryableMissiles.length - 1; pmI >= 0; pmI--) {
            const pm = boss.parryableMissiles[pmI];
            pm.x += pm.vx;
            pm.y += pm.vy;

            if (!pm.isReflected) {
              // Check paddle parry hit!
              if (
                pm.y >= paddle.y - 8 &&
                pm.y <= paddle.y + paddle.height + 4 &&
                pm.x >= paddle.x &&
                pm.x <= paddle.x + paddle.width
              ) {
                pm.isReflected = true;
                pm.vy = -12;
                pm.vx = (pm.x - (paddle.x + paddle.width / 2)) * 0.18;
                pm.color = '#38bdf8';
                synth.playMissileParry();
                triggerHaptic('heavy');
                addScreenShake(10);
                addFloatingText(paddle.x + paddle.width / 2, paddle.y - 18, 'PARRIED! 💥 4X DAMAGE', '#fbbf24', 1.4);
              } else if (pm.y > h + 15) {
                boss.parryableMissiles.splice(pmI, 1);
              }
            } else {
              // Reflected missile strikes boss!
              if (
                pm.x >= boss.x - boss.width / 2 &&
                pm.x <= boss.x + boss.width / 2 &&
                pm.y <= boss.y + boss.height / 2 &&
                pm.y >= boss.y - boss.height / 2
              ) {
                boss.currentHp = Math.max(0, boss.currentHp - 4);
                setBossHp((prev) => (prev ? { ...prev, current: boss.currentHp } : null));
                synth.playExplosion();
                triggerHaptic('heavy');
                addScreenShake(12);
                addFloatingText(boss.x, boss.y - 18, 'MISSILE PARRY REBOUND -4 HP! 💥', '#fbbf24', 1.4);
                boss.parryableMissiles.splice(pmI, 1);

                if (boss.currentPhase === 2 && boss.currentHp <= boss.maxHp * 0.33) {
                  boss.currentPhase = 3;
                  boss.phaseName = 'PHASE 3: GLITCH PHANTOM';
                  boss.bossType = 'glitch_phantom';
                  synth.playBossPhaseShift();
                  synth.playGlitchStatic();
                  triggerHaptic('heavy');
                  addScreenShake(18);
                  addFloatingText(w / 2, h * 0.35, '👁️ PHASE 3: GLITCH PHANTOM UNLEASHED! 👁️', '#ec4899', 1.6);
                }
              } else if (pm.y < -25) {
                boss.parryableMissiles.splice(pmI, 1);
              }
            }
          }

          // Phase 3: Glitch Phantom Teleportation
          if (boss.currentPhase === 3) {
            boss.teleportTimer--;
            if (boss.teleportTimer <= 0) {
              boss.teleportTimer = 180;
              boss.x = 55 + Math.random() * (w - 110);
              boss.y = 65 + Math.random() * 80;
              synth.playGlitchStatic();
              addScreenShake(8);
              addFloatingText(boss.x, boss.y - 15, 'PHANTOM WARP!', '#ec4899', 1.2);
            }
          }
        }

        // 4. Update Homing Missiles
        for (let m = missilesRef.current.length - 1; m >= 0; m--) {
          const missile = missilesRef.current[m];
          missile.trail.push({ x: missile.x, y: missile.y, alpha: 0.8 });
          if (missile.trail.length > 6) missile.trail.shift();

          const target = bricksRef.current.find((b) => b.id === missile.targetBrickId && b.hitsLeft > 0);
          if (target) {
            const targetX = target.x + target.width / 2;
            const targetY = target.y + target.height / 2;
            const dx = targetX - missile.x;
            const dy = targetY - missile.y;
            const angle = Math.atan2(dy, dx);
            missile.vx = Math.cos(angle) * missile.speed;
            missile.vy = Math.sin(angle) * missile.speed;
          }

          missile.x += missile.vx;
          missile.y += missile.vy;

          // Check brick collision
          let hit = false;
          for (let bIdx = 0; bIdx < bricksRef.current.length; bIdx++) {
            const brick = bricksRef.current[bIdx];
            if (
              brick.hitsLeft > 0 &&
              missile.x >= brick.x &&
              missile.x <= brick.x + brick.width &&
              missile.y >= brick.y &&
              missile.y <= brick.y + brick.height
            ) {
              hit = true;
              brick.hitsLeft -= 2;
              synth.playExplosion();
              triggerHaptic('heavy');
              addScreenShake(7);

              shockwavesRef.current.push({
                x: missile.x,
                y: missile.y,
                radius: 4,
                maxRadius: 50,
                alpha: 1,
                color: '#f97316',
              });

              if (brick.hitsLeft <= 0) {
                scoreRef.current += brick.points;
                sessionBricksRef.current++;
                const exp = createBrickExplosion(brick, {
                  scaleMultiplier: 1.25,
                  isOverdrive: isOverdriveActiveRef.current,
                });
                particlesRef.current.push(...exp.particles);
                shockwavesRef.current.push(...exp.shockwaves);
              } else {
                particlesRef.current.push(...createBrickHitSparks(missile.x, missile.y, brick.glowColor, 8));
              }
              break;
            }
          }

          if (hit || missile.y < -20 || missile.y > h + 20) {
            missilesRef.current.splice(m, 1);
          }
        }

        // 5. Update Turret Spitters & Enemy Hazards
        bricksRef.current.forEach((brick) => {
          if (brick.hitsLeft <= 0) return;

          // Turret Spitter firing logic
          if (brick.type === 'turret_spitter') {
            if (brick.turretCooldown === undefined) brick.turretCooldown = 180;
            brick.turretCooldown--;
            if (brick.turretCooldown <= 0) {
              brick.turretCooldown = 220 + Math.floor(Math.random() * 80);
              enemyHazardsRef.current.push({
                id: `hazard_${Date.now()}_${Math.random()}`,
                x: brick.x + brick.width / 2,
                y: brick.y + brick.height + 4,
                vx: (Math.random() - 0.5) * 1.5,
                vy: 3.2,
                radius: 5,
                color: '#f43f5e',
                type: 'turret_plasma',
              });
            }
          }

          // Advanced Laser Turret Defense: Rapid target-locked plasma shots
          if (brick.type === 'laser_turret' && brick.hitsLeft > 0) {
            if (brick.turretCooldown === undefined) brick.turretCooldown = 140;
            brick.turretCooldown--;
            if (brick.turretCooldown <= 0) {
              brick.turretCooldown = 130 + Math.floor(Math.random() * 60);
              const targetAimX = (paddle.x + paddle.width / 2 - (brick.x + brick.width / 2)) / 50;
              enemyHazardsRef.current.push({
                id: `turret_laser_${Date.now()}_${Math.random()}`,
                x: brick.x + brick.width / 2,
                y: brick.y + brick.height + 4,
                vx: Math.max(-2.5, Math.min(2.5, targetAimX)),
                vy: 5.2,
                radius: 4.5,
                color: '#fb7185',
                type: 'turret_plasma',
              });
              synth.playTurretShoot();
            }
          }

          // Nanite Regenerator Defense: periodic area repair pulse
          if (brick.type === 'nanite_regen' && brick.hitsLeft > 0) {
            if (brick.nanitePulse === undefined) brick.nanitePulse = 240;
            brick.nanitePulse--;
            if (brick.nanitePulse <= 0) {
              brick.nanitePulse = 240;
              synth.playNaniteHeal();
              shockwavesRef.current.push({
                x: brick.x + brick.width / 2,
                y: brick.y + brick.height / 2,
                radius: 2,
                maxRadius: 55,
                alpha: 0.9,
                color: '#10b981',
              });
              // Heal adjacent damaged non-unbreakable bricks within 80px
              bricksRef.current.forEach((neighbor) => {
                if (neighbor.id !== brick.id && neighbor.hitsLeft > 0 && neighbor.hitsLeft < neighbor.maxHits && neighbor.type !== 'unbreakable') {
                  neighbor.hitsLeft = Math.min(neighbor.maxHits, neighbor.hitsLeft + 1);
                  neighbor.shakeTimer = 3;
                  addFloatingText(neighbor.x + neighbor.width / 2, neighbor.y - 10, '+1 HP REGEN', '#34d399', 0.9);
                }
              });
            }
          }

          // Alien Goo Regeneration logic
          if (brick.type === 'alien_goo' && brick.hitsLeft < brick.maxHits) {
            if (brick.regenTimer === undefined) brick.regenTimer = 360;
            brick.regenTimer--;
            if (brick.regenTimer <= 0) {
              brick.hitsLeft++;
              brick.regenTimer = 360;
              addFloatingText(brick.x + brick.width / 2, brick.y, 'GOO REGEN', '#84cc16', 0.9);
            }
          }

          // Stealth Ghost Phasing logic
          if (brick.type === 'stealth_ghost') {
            brick.isPhaseVisible = Math.floor(Date.now() / 900) % 2 === 0;
          }
        });

        // Space Invaders Mode: Real-time Marching & Grid Descent
        if (mode === 'invaders' && !gridBreachTriggeredRef.current) {
          const activeInvaders = bricksRef.current.filter((b) => b.hitsLeft > 0);

          if (activeInvaders.length > 0) {
            // Find perimeter extremes
            let minX = Infinity;
            let maxX = -Infinity;
            let maxBottomY = -Infinity;

            activeInvaders.forEach((b) => {
              if (b.x < minX) minX = b.x;
              if (b.x + b.width > maxX) maxX = b.x + b.width;
              if (b.y + b.height > maxBottomY) maxBottomY = b.y + b.height;
            });

            // Space Invaders Danger Line is at (paddle.y - 12)
            const dangerLineY = paddle.y - 12;

            // 1. Check Critical Grid Breach (Game Over condition)
            if (maxBottomY >= dangerLineY) {
              gridBreachTriggeredRef.current = true;
              synth.playGridBreachAlarm();
              addScreenShake(28);
              triggerHaptic('heavy');
              addFloatingText(w / 2, h * 0.45, '⚠️ CRITICAL GRID BREACH! PERIMETER COMPROMISED! ⚠️', '#ef4444', 1.5);

              setTimeout(() => {
                livesRef.current = 0;
                setHudLives(0);
                isGameOverRef.current = true;
                onRecordStats(
                  sessionBricksRef.current,
                  sessionPowerUpsRef.current,
                  sessionInvadersDestroyedRef.current,
                  sessionMothershipsDestroyedRef.current
                );
                onGameOver(scoreRef.current, invaderWaveRef.current, maxStreakRef.current);
              }, 750);
            } else {
              // 2. Step Cadence: speeds up as invaders decrease
              const stepDelay = Math.max(10, Math.min(42, Math.floor(activeInvaders.length * 0.9)));
              invaderStepTimerRef.current++;

              if (invaderStepTimerRef.current >= stepDelay) {
                invaderStepTimerRef.current = 0;
                invaderStepCountRef.current++;
                synth.playInvaderStep(invaderStepCountRef.current);

                // Wall bounce and drop down
                const wallMargin = 16;
                let mustDrop = false;

                if (invaderDirectionRef.current === 1 && maxX >= w - wallMargin) {
                  invaderDirectionRef.current = -1;
                  mustDrop = true;
                } else if (invaderDirectionRef.current === -1 && minX <= wallMargin) {
                  invaderDirectionRef.current = 1;
                  mustDrop = true;
                }

                if (mustDrop) {
                  const dropDistance = 18;
                  bricksRef.current.forEach((b) => {
                    b.y += dropDistance;
                  });
                  addScreenShake(3);
                } else {
                  const horizStep = invaderDirectionRef.current * 9;
                  bricksRef.current.forEach((b) => {
                    b.x += horizStep;
                  });
                }
              }

              // 3. Alien Retaliation Shots from invaders
              if (frameCounterRef.current % 110 === 0 && activeInvaders.length > 0) {
                const randomInvader = activeInvaders[Math.floor(Math.random() * activeInvaders.length)];
                enemyHazardsRef.current.push({
                  id: `invader_plasma_${Date.now()}_${Math.random()}`,
                  x: randomInvader.x + randomInvader.width / 2,
                  y: randomInvader.y + randomInvader.height + 4,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: 4.2 + invaderWaveRef.current * 0.2,
                  radius: 5,
                  color: '#fb7185',
                  type: 'turret_plasma',
                });
                synth.playTurretShoot();
              }
            }
          }

          // 4. Mothership UFO Logic
          ufoSpawnTimerRef.current--;
          if (ufoSpawnTimerRef.current <= 0 && !ufoRef.current) {
            ufoRef.current = {
              active: true,
              x: -60,
              y: 42,
              vx: 2.2,
              hp: 3,
              maxHp: 3,
              points: 1500,
            };
            synth.playInvaderUFO();
            ufoSpawnTimerRef.current = 900 + Math.floor(Math.random() * 600);
          }

          if (ufoRef.current && ufoRef.current.active) {
            ufoRef.current.x += ufoRef.current.vx;
            if (ufoRef.current.x > w + 80) {
              ufoRef.current = null;
            }
          }
        }

        // 5b. NEON GALAGA SWARM ENGINE (Diving Attacks, Formation Breathing, Tractor Beams, Dual-Fighter)
        if (mode === 'galaga') {
          const activeGalagas = bricksRef.current.filter((b) => b.hitsLeft > 0 && b.isGalaga);
          const isChallenging = galagaWaveRef.current % 3 === 0;

          // 1. Formation Breathing Motion
          const swayAmount = Math.sin(frameCounterRef.current * 0.04) * 0.75;
          bricksRef.current.forEach((b) => {
            if (b.isGalaga && !b.isDiving && b.baseX !== undefined) {
              b.baseX += swayAmount;
              b.x = b.baseX;
            }
          });

          // 2. Dual Fighter Active Engine Update
          if (isDualFighterRef.current) {
            dualFighterTimeLeftRef.current--;
            if (dualFighterTimeLeftRef.current <= 0) {
              isDualFighterRef.current = false;
              paddle.width = Math.min(110, w * 0.25);
              addFloatingText(paddle.x + paddle.width / 2, paddle.y - 15, 'DUAL FIGHTER OFFLINE', '#94a3b8', 1.0);
            } else {
              // Rapid Auto-Pulse Twin Heavy Lasers (Overdrive Firepower)
              if (frameCounterRef.current % 9 === 0) {
                const laserY = paddle.y - 8;
                // Left Fighter Gun
                lasersRef.current.push({
                  x: paddle.x + 8,
                  y: laserY,
                  vy: -13,
                  width: 3.5,
                  height: 16,
                  color: '#38bdf8',
                });
                // Right Fighter Gun
                lasersRef.current.push({
                  x: paddle.x + paddle.width - 12,
                  y: laserY,
                  vy: -13,
                  width: 3.5,
                  height: 16,
                  color: '#38bdf8',
                });
                // Inner Twin Heavy Pulses
                lasersRef.current.push({
                  x: paddle.x + paddle.width / 2 - 6,
                  y: laserY,
                  vy: -14,
                  width: 4,
                  height: 18,
                  color: '#ec4899',
                });
                lasersRef.current.push({
                  x: paddle.x + paddle.width / 2 + 3,
                  y: laserY,
                  vy: -14,
                  width: 4,
                  height: 18,
                  color: '#ec4899',
                });
                synth.playLaserShot();
              }

              // Auto-Lock Micro-Missiles
              if (frameCounterRef.current % 40 === 0 && activeGalagas.length > 0) {
                const randomTarget = activeGalagas[Math.floor(Math.random() * activeGalagas.length)];
                missilesRef.current.push({
                  id: `dual_missile_${Date.now()}_1`,
                  x: paddle.x + 4,
                  y: paddle.y - 10,
                  vx: -2.5,
                  vy: -7,
                  targetBrickId: randomTarget.id,
                  speed: 10,
                  color: '#f97316',
                  trail: [],
                });
                missilesRef.current.push({
                  id: `dual_missile_${Date.now()}_2`,
                  x: paddle.x + paddle.width - 4,
                  y: paddle.y - 10,
                  vx: 2.5,
                  vy: -7,
                  targetBrickId: randomTarget.id,
                  speed: 10,
                  color: '#f97316',
                  trail: [],
                });
                synth.playMissileLaunch();
              }
            }
          }

          // 3. Diving Attack Dispatcher
          galagaDiveCooldownRef.current--;
          if (galagaDiveCooldownRef.current <= 0 && activeGalagas.length > 0) {
            const availableNonDiving = activeGalagas.filter((b) => !b.isDiving);
            if (availableNonDiving.length > 0) {
              const diveCount = isChallenging ? Math.min(3, availableNonDiving.length) : Math.random() < 0.35 ? 2 : 1;
              for (let d = 0; d < diveCount; d++) {
                const diver = availableNonDiving[Math.floor(Math.random() * availableNonDiving.length)];
                if (diver && !diver.isDiving) {
                  diver.isDiving = true;
                  diver.diveProgress = 0;
                  diver.diveSpeed = (isChallenging ? 0.014 : 0.009) + galagaWaveRef.current * 0.0008;
                  diver.diveCurveParam = (Math.random() - 0.5) * 160;
                  diver.diveTargetX = paddle.x + paddle.width / 2 + (Math.random() - 0.5) * 100;
                  synth.playGalagaSwoop();

                  if (diver.galagaType === 'boss' && !isChallenging && Math.random() < 0.45) {
                    diver.hasTractorBeam = true;
                    diver.tractorTimer = 180;
                    synth.playGalagaTractorBeam();
                    addFloatingText(diver.x + diver.width / 2, diver.y - 12, '⚡ TRACTOR BEAM ACTIVE! ⚡', '#38bdf8', 1.3);
                  }
                }
              }
              galagaDiveCooldownRef.current = isChallenging ? 25 : Math.max(45, 120 - galagaWaveRef.current * 8);
            }
          }

          // 4. Update Diving Enemies Trajectory, Tractor Beam, and Plasma Fire
          bricksRef.current.forEach((b) => {
            if (b.isGalaga && b.isDiving && b.hitsLeft > 0) {
              b.diveProgress = (b.diveProgress || 0) + (b.diveSpeed || 0.01);
              const prog = b.diveProgress;

              if (prog < 1.0) {
                const startX = b.baseX ?? b.x;
                const startY = b.baseY ?? b.y;
                const midX = (startX + (b.diveTargetX ?? paddle.x)) / 2 + (b.diveCurveParam ?? 60);
                const midY = h * 0.55;
                const endX = (b.diveTargetX ?? paddle.x) + (b.diveCurveParam ?? 0) * 0.5;
                const endY = h + 40;

                const t = prog;
                const u = 1 - t;
                b.x = u * u * startX + 2 * u * t * midX + t * t * endX;
                b.y = u * u * startY + 2 * u * t * midY + t * t * endY;

                if (frameCounterRef.current % 32 === 0 && Math.random() < 0.45 && !isChallenging) {
                  enemyHazardsRef.current.push({
                    id: `galaga_bolt_${Date.now()}_${Math.random()}`,
                    x: b.x + b.width / 2,
                    y: b.y + b.height + 2,
                    vx: ((paddle.x + paddle.width / 2) - (b.x + b.width / 2)) * 0.012,
                    vy: 4.8 + galagaWaveRef.current * 0.15,
                    radius: 5,
                    color: b.galagaType === 'boss' ? '#38bdf8' : '#f43f5e',
                    type: 'turret_plasma',
                  });
                  synth.playTurretShoot();
                }

                if (b.hasTractorBeam && b.y > h * 0.25 && b.y < h * 0.75) {
                  b.tractorTimer = (b.tractorTimer || 0) - 1;
                  const beamLeft = b.x + b.width / 2 - (b.y - 50) * 0.35;
                  const beamRight = b.x + b.width / 2 + (b.y - 50) * 0.35;
                  const paddleCenter = paddle.x + paddle.width / 2;

                  if (paddleCenter >= beamLeft && paddleCenter <= beamRight) {
                    paddle.targetX += (b.x + b.width / 2 - paddleCenter) * 0.04;
                    overdriveMeterRef.current = Math.min(100, overdriveMeterRef.current + 0.35);
                    setHudOverdriveMeter(overdriveMeterRef.current);
                    if (frameCounterRef.current % 12 === 0) {
                      triggerHaptic('light');
                    }
                  }
                }
              } else {
                b.isDiving = false;
                b.hasTractorBeam = false;
                b.diveProgress = 0;
                b.x = b.baseX ?? b.x;
                b.y = b.baseY ?? b.y;
              }
            }
          });
        }

        // 6. Update Enemy Hazards (Projectiles falling from turrets/goo)
        for (let hIdx = enemyHazardsRef.current.length - 1; hIdx >= 0; hIdx--) {
          const haz = enemyHazardsRef.current[hIdx];
          haz.x += haz.vx;
          haz.y += haz.vy;

          // Check paddle hit
          if (
            haz.y + haz.radius >= paddle.y &&
            haz.y - haz.radius <= paddle.y + paddle.height &&
            haz.x + haz.radius >= paddle.x &&
            haz.x - haz.radius <= paddle.x + paddle.width
          ) {
            enemyHazardsRef.current.splice(hIdx, 1);
            synth.playArmorClink();
            triggerHaptic('heavy');
            addScreenShake(6);
            addFloatingText(paddle.x + paddle.width / 2, paddle.y - 15, 'SYSTEM GLITCH -50', '#f43f5e', 1.0);
            scoreRef.current = Math.max(0, scoreRef.current - 50);
            setHudScore(scoreRef.current);
            continue;
          }

          if (haz.y > h + 30) {
            enemyHazardsRef.current.splice(hIdx, 1);
          }
        }

        // 7. Update Lasers
        for (let i = lasersRef.current.length - 1; i >= 0; i--) {
          const l = lasersRef.current[i];
          l.y += l.vy;

          let hit = false;
          for (let bIdx = 0; bIdx < bricksRef.current.length; bIdx++) {
            const brick = bricksRef.current[bIdx];
            if (
              brick.hitsLeft > 0 &&
              l.x + l.width >= brick.x &&
              l.x <= brick.x + brick.width &&
              l.y <= brick.y + brick.height &&
              l.y + l.height >= brick.y
            ) {
              hit = true;
              brick.shakeTimer = 4;

              // Shield barrier absorbs laser hits first
              if (brick.type === 'shield_barrier' && brick.shieldHp && brick.shieldHp > 0) {
                brick.shieldHp--;
                if (brick.shieldHp <= 0) {
                  synth.playShieldBreak();
                  addFloatingText(brick.x + brick.width / 2, brick.y - 10, 'SHIELD BROKEN!', '#38bdf8', 1.1);
                } else {
                  synth.playShieldDeflect();
                  addFloatingText(brick.x + brick.width / 2, brick.y - 10, 'SHIELD ABSORB', '#06b6d4', 0.9);
                }
                break;
              }

              brick.hitsLeft--;
              synth.playBrickDestroy(brick.type, comboRef.current);
              triggerHaptic('light');

              if (brick.hitsLeft <= 0) {
                const exp = createBrickExplosion(brick, {
                  impactVy: l.vy,
                  isOverdrive: isOverdriveActiveRef.current,
                });
                particlesRef.current.push(...exp.particles);
                shockwavesRef.current.push(...exp.shockwaves);

                let pts = brick.points;
                if (brick.isGalaga) {
                  sessionGalagaDestroyedRef.current++;
                  if (brick.isDiving) {
                    pts *= 2; // Double points for shooting diving Galaga enemy!
                    synth.playGalagaDiveIntercept();
                    addFloatingText(brick.x + brick.width / 2, brick.y - 12, `🚀 DIVE INTERCEPT! +${pts}`, '#38bdf8', 1.4);
                  }
                  if (brick.galagaType === 'boss') {
                    sessionBossGalagasDestroyedRef.current++;
                    // Boss Galaga always drops Dual Fighter power-up!
                    powerUpsRef.current.push({
                      id: `drop_galaga_dual_${Date.now()}`,
                      x: brick.x + brick.width / 2,
                      y: brick.y + brick.height / 2,
                      vy: 2.2,
                      type: 'DUAL_FIGHTER',
                      color: '#38bdf8',
                      icon: '🚀',
                      size: 20,
                    });
                  }
                }

                scoreRef.current += pts;
                sessionBricksRef.current++;
                if (brick.powerUpDrop && brick.galagaType !== 'boss') {
                  powerUpsRef.current.push({
                    id: `drop_${Date.now()}_${Math.random()}`,
                    x: brick.x + brick.width / 2,
                    y: brick.y + brick.height / 2,
                    vy: 2.2,
                    type: brick.powerUpDrop,
                    color: '#22d3ee',
                    icon: brick.powerUpDrop[0],
                    size: 18,
                  });
                }
              }
              break;
            }
          }

          // Laser vs UFO Mothership
          if (!hit && ufoRef.current && ufoRef.current.active) {
            const ufo = ufoRef.current;
            if (
              l.x + l.width >= ufo.x - 22 &&
              l.x <= ufo.x + 22 &&
              l.y <= ufo.y + 12 &&
              l.y + l.height >= ufo.y - 12
            ) {
              hit = true;
              ufo.hp--;
              synth.playArmorClink();
              triggerHaptic('medium');
              if (ufo.hp <= 0) {
                ufo.active = false;
                sessionMothershipsDestroyedRef.current++;
                scoreRef.current += ufo.points;
                setHudScore(scoreRef.current);
                synth.playRainbowBallExplode();
                addFloatingText(ufo.x, ufo.y, `🛸 UFO DOWN! +${ufo.points} PTS! 🌈`, '#fde047', 1.5);
                powerUpsRef.current.push({
                  id: `drop_ufo_${Date.now()}`,
                  x: ufo.x,
                  y: ufo.y + 10,
                  vy: 2.2,
                  type: 'RAINBOW_ORB',
                  color: '#ec4899',
                  icon: '🌈',
                  size: 22,
                });
                ufoRef.current = null;
              }
            }
          }

          if (hit || l.y < -20) {
            lasersRef.current.splice(i, 1);
          }
        }

        // 8. Update Power-Up Drops
        for (let i = powerUpsRef.current.length - 1; i >= 0; i--) {
          const pUp = powerUpsRef.current[i];
          pUp.y += pUp.vy;

          if (
            pUp.y + pUp.size >= paddle.y &&
            pUp.y <= paddle.y + paddle.height &&
            pUp.x + pUp.size >= paddle.x &&
            pUp.x <= paddle.x + paddle.width
          ) {
            activatePowerUp(pUp.type);
            powerUpsRef.current.splice(i, 1);
            continue;
          }

          if (pUp.y > h + 30) {
            powerUpsRef.current.splice(i, 1);
          }
        }

        // 9. Update Balls & Collisions
        const isFrozen = powerUpTimersRef.current.timeFreeze > 0;

        for (let i = ballsRef.current.length - 1; i >= 0; i--) {
          const ball = ballsRef.current[i];

          if (ball.isStuck) {
            ball.x = paddle.x + ball.stuckOffset;
            ball.y = paddle.y - ball.radius - 2;
            continue;
          }

          if (isFrozen) {
            // Pulse stasis sparks
            if (Math.random() < 0.2) {
              particlesRef.current.push({
                x: ball.x + (Math.random() - 0.5) * 16,
                y: ball.y + (Math.random() - 0.5) * 16,
                vx: 0,
                vy: -1,
                size: 2,
                color: '#67e8f9',
                alpha: 1,
                decay: 0.08,
              });
            }
            continue;
          }

          // Ball trail
          ball.trail.push({ x: ball.x, y: ball.y, alpha: 0.8, radius: ball.radius });
          if (ball.trail.length > 8) ball.trail.shift();

          const speedDilation = powerUpTimersRef.current.chronoDilation > 0 ? 0.52 : 1.0;
          ball.x += ball.vx * speedDilation;
          ball.y += ball.vy * speedDilation;

          // Wall bounces
          if (ball.x - ball.radius <= 0) {
            ball.x = ball.radius;
            ball.vx = Math.abs(ball.vx);
            synth.playPaddleHit(0);
            triggerHaptic('light');
          } else if (ball.x + ball.radius >= w) {
            ball.x = w - ball.radius;
            ball.vx = -Math.abs(ball.vx);
            synth.playPaddleHit(0);
            triggerHaptic('light');
          }

          if (ball.y - ball.radius <= 0) {
            ball.y = ball.radius;
            ball.vy = Math.abs(ball.vy);
            synth.playPaddleHit(0);
            triggerHaptic('light');
          }

          // Bottom Shield Bounce
          if (powerUpTimersRef.current.shieldHits > 0 && ball.y + ball.radius >= h - 14) {
            ball.vy = -Math.abs(ball.vy);
            powerUpTimersRef.current.shieldHits--;
            synth.playArmorClink();
            triggerHaptic('medium');
            addScreenShake(6);
            addFloatingText(ball.x, h - 30, 'SHIELD DEFLECT!', '#3b82f6', 1.1);
            continue;
          }

          // Paddle Collision
          if (
            ball.y + ball.radius >= paddle.y &&
            ball.y - ball.radius <= paddle.y + paddle.height &&
            ball.x + ball.radius >= paddle.x &&
            ball.x - ball.radius <= paddle.x + paddle.width &&
            ball.vy > 0
          ) {
            if (powerUpTimersRef.current.sticky > 0) {
              ball.isStuck = true;
              ball.stuckOffset = ball.x - paddle.x;
              synth.playPaddleHit(0);
              continue;
            }

            const hitOffset = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
            const clampedOffset = Math.max(-0.92, Math.min(0.92, hitOffset));
            const bounceAngle = clampedOffset * ((72 * Math.PI) / 180);

            ball.speed = Math.min(13.5, ball.speed + 0.08);
            ball.vx = Math.sin(bounceAngle) * ball.speed;
            ball.vy = -Math.cos(bounceAngle) * ball.speed;
            ball.y = paddle.y - ball.radius - 1;

            comboRef.current = 0;
            synth.playPaddleHit(clampedOffset);
            triggerHaptic('light');
            addScreenShake(3);

            for (let pIdx = 0; pIdx < 8; pIdx++) {
              particlesRef.current.push({
                x: ball.x,
                y: paddle.y,
                vx: (Math.random() - 0.5) * 8,
                vy: -Math.random() * 6 - 2,
                size: Math.random() * 3 + 1,
                color: paddle.color,
                alpha: 1,
                decay: 0.06,
              });
            }
          }

          // Ball vs Drop Targets (Pinball 1-2-3 Sequence)
          for (let dtIdx = 0; dtIdx < dropTargetsRef.current.length; dtIdx++) {
            const dt = dropTargetsRef.current[dtIdx];
            if (
              !dt.isHit &&
              ball.x + ball.radius >= dt.x &&
              ball.x - ball.radius <= dt.x + dt.width &&
              ball.y + ball.radius >= dt.y &&
              ball.y - ball.radius <= dt.y + dt.height
            ) {
              dt.isHit = true;
              ball.vy = Math.abs(ball.vy);
              scoreRef.current += dt.points;
              setHudScore(scoreRef.current);
              synth.playDropTargetHit(dt.step);
              triggerHaptic('medium');
              addFloatingText(dt.x + dt.width / 2, dt.y - 10, `TARGET ${dt.label} HIT!`, '#eab308', 1.2);

              if (dropTargetsRef.current.every((t) => t.isHit)) {
                synth.playSuperJackpot();
                triggerHaptic('heavy');
                addScreenShake(14);
                jackpotFrenzyTimerRef.current = 1800; // 30 seconds
                addFloatingText(w / 2, h * 0.42, '★ SUPER JACKPOT 5X MULTIBALL FRENZY! ★', '#eab308', 1.8);
                for (let sB = 0; sB < 3; sB++) {
                  const extraBall = spawnBall(false);
                  extraBall.x = w / 2 + (sB - 1) * 25;
                  extraBall.y = h * 0.48;
                  extraBall.vx = (sB - 1) * 3.5;
                  extraBall.vy = -6;
                  ballsRef.current.push(extraBall);
                }
              }
            }
          }

          // Ball vs Supercharger Slingshots (Kinetic Gutter Boosters)
          superchargerSlingshotsRef.current.forEach((sling) => {
            const isLeft = sling.side === 'left';
            if (
              isLeft
                ? ball.x - ball.radius <= sling.x2 && ball.y >= sling.y1 && ball.y <= sling.y3 && ball.vx < 0
                : ball.x + ball.radius >= sling.x2 && ball.y >= sling.y1 && ball.y <= sling.y3 && ball.vx > 0
            ) {
              ball.vx = isLeft ? Math.abs(ball.vx) + 2.5 : -(Math.abs(ball.vx) + 2.5);
              ball.vy = -Math.abs(ball.vy) * sling.bounceMultiplier;
              sling.flashTimer = 16;
              synth.playSlingshotBounce();
              triggerHaptic('medium');
              scoreRef.current += 200;
              setHudScore(scoreRef.current);
              addFloatingText(sling.x2, sling.y2 - 12, 'KINETIC SLINGSHOT! ⚡', '#f59e0b', 1.2);
            }
          });

          // Multi-Stage Boss Physics & Deflection
          if (multiStageBossRef.current && multiStageBossRef.current.currentHp > 0) {
            const boss = multiStageBossRef.current;
            const bCenterX = boss.x;
            const bCenterY = boss.y;

            if (boss.currentPhase === 1) {
              const dToBoss = Math.hypot(ball.x - bCenterX, ball.y - bCenterY);
              if (dToBoss < boss.shieldRadius + ball.radius && dToBoss > boss.shieldRadius - 20) {
                const angle = Math.atan2(ball.y - bCenterY, ball.x - bCenterX);
                const normAngle = (angle - boss.shieldRingAngle + Math.PI * 4) % (Math.PI * 2);
                const segment = (normAngle / (Math.PI * 2)) * boss.shieldCount;
                const frac = segment - Math.floor(segment);

                if (frac < 0.75) {
                  ball.vx = Math.cos(angle) * (ball.speed * 1.1);
                  ball.vy = Math.sin(angle) * (ball.speed * 1.1);
                  synth.playShieldDeflect();
                  triggerHaptic('medium');
                  addFloatingText(ball.x, ball.y - 12, 'SHIELD DEFLECT', '#06b6d4', 0.9);
                } else {
                  boss.currentHp = Math.max(0, boss.currentHp - 1);
                  setBossHp((prev) => (prev ? { ...prev, current: boss.currentHp } : null));
                  synth.playExplosion();
                  triggerHaptic('heavy');
                  addScreenShake(8);
                  ball.vy = Math.abs(ball.vy);
                  addFloatingText(ball.x, ball.y - 15, 'THERMAL VENT CRITICAL! 💥', '#ef4444', 1.3);

                  if (boss.currentHp <= boss.maxHp * 0.66) {
                    boss.currentPhase = 2;
                    boss.phaseName = 'PHASE 2: THE AI OVERLORD (NEO-BRAIN)';
                    boss.bossType = 'neo_brain';
                    synth.playBossPhaseShift();
                    triggerHaptic('heavy');
                    addScreenShake(16);
                    addFloatingText(w / 2, h * 0.35, '🤖 PHASE 2: NEO-BRAIN AI AWAKENED! 🤖', '#a855f7', 1.6);
                  }
                }
              }
            } else if (boss.currentPhase === 2 || boss.currentPhase === 3) {
              if (
                ball.x + ball.radius >= boss.x - boss.width / 2 &&
                ball.x - ball.radius <= boss.x + boss.width / 2 &&
                ball.y + ball.radius >= boss.y - boss.height / 2 &&
                ball.y - ball.radius <= boss.y + boss.height / 2
              ) {
                boss.currentHp = Math.max(0, boss.currentHp - 1);
                setBossHp((prev) => (prev ? { ...prev, current: boss.currentHp } : null));
                synth.playExplosion();
                triggerHaptic('heavy');
                addScreenShake(7);
                ball.vy = Math.abs(ball.vy);

                if (boss.currentPhase === 2 && boss.currentHp <= boss.maxHp * 0.33) {
                  boss.currentPhase = 3;
                  boss.phaseName = 'PHASE 3: GLITCH PHANTOM';
                  boss.bossType = 'glitch_phantom';
                  synth.playBossPhaseShift();
                  synth.playGlitchStatic();
                  triggerHaptic('heavy');
                  addScreenShake(18);
                  addFloatingText(w / 2, h * 0.35, '👁️ PHASE 3: GLITCH PHANTOM UNLEASHED! 👁️', '#ec4899', 1.6);
                }
              }
            }
          }

          // Ball vs UFO Mothership Collision
          if (ufoRef.current && ufoRef.current.active) {
            const ufo = ufoRef.current;
            const ufoW = 48;
            const ufoH = 24;
            if (
              ball.x + ball.radius >= ufo.x - ufoW / 2 &&
              ball.x - ball.radius <= ufo.x + ufoW / 2 &&
              ball.y + ball.radius >= ufo.y - ufoH / 2 &&
              ball.y - ball.radius <= ufo.y + ufoH / 2
            ) {
              ufo.hp--;
              synth.playArmorClink();
              triggerHaptic('heavy');
              addScreenShake(8);
              ball.vy = Math.abs(ball.vy);

              if (ufo.hp <= 0) {
                ufo.active = false;
                scoreRef.current += ufo.points;
                setHudScore(scoreRef.current);
                synth.playRainbowBallExplode();
                addFloatingText(ufo.x, ufo.y, `🛸 UFO DESTROYED! +${ufo.points} PTS! 🌈`, '#fde047', 1.5);
                powerUpsRef.current.push({
                  id: `drop_ufo_${Date.now()}`,
                  x: ufo.x,
                  y: ufo.y + 10,
                  vy: 2.2,
                  type: 'RAINBOW_ORB',
                  color: '#ec4899',
                  icon: '🌈',
                  size: 22,
                });
                ufoRef.current = null;
              }
            }
          }

          // Tesla Arc Ball: Electric lightning zap to closest brick
          if (ball.isTeslaCharged && frameCounterRef.current % 7 === 0) {
            const nearby = bricksRef.current
              .filter((b) => b.hitsLeft > 0 && b.type !== 'unbreakable')
              .find((b) => Math.hypot(b.x + b.width / 2 - ball.x, b.y + b.height / 2 - ball.y) < 75);

            if (nearby) {
              nearby.hitsLeft = Math.max(0, nearby.hitsLeft - 1);
              nearby.shakeTimer = 5;
              scoreRef.current += 100;
              synth.playTeslaArcZap();
              for (let z = 0; z < 5; z++) {
                particlesRef.current.push({
                  x: ball.x + (nearby.x + nearby.width / 2 - ball.x) * (z / 5) + (Math.random() - 0.5) * 8,
                  y: ball.y + (nearby.y + nearby.height / 2 - ball.y) * (z / 5) + (Math.random() - 0.5) * 8,
                  vx: (Math.random() - 0.5) * 2,
                  vy: (Math.random() - 0.5) * 2,
                  size: 2.5,
                  color: '#38bdf8',
                  alpha: 1,
                  decay: 0.15,
                });
              }
            }
          }

          // UFO Mothership Ball Collision
          if (ufoRef.current && ufoRef.current.active) {
            const ufo = ufoRef.current;
            const nearestX = Math.max(ufo.x - 22, Math.min(ball.x, ufo.x + 22));
            const nearestY = Math.max(ufo.y - 12, Math.min(ball.y, ufo.y + 12));
            const distX = ball.x - nearestX;
            const distY = ball.y - nearestY;
            if (distX * distX + distY * distY < ball.radius * ball.radius) {
              ufo.hp--;
              synth.playArmorClink();
              triggerHaptic('heavy');
              ball.vy = -Math.abs(ball.vy);
              if (ufo.hp <= 0) {
                ufo.active = false;
                sessionMothershipsDestroyedRef.current++;
                scoreRef.current += ufo.points;
                setHudScore(scoreRef.current);
                synth.playRainbowBallExplode();
                addFloatingText(ufo.x, ufo.y, `🛸 UFO DOWN! +${ufo.points} PTS! 🌈`, '#fde047', 1.5);
                powerUpsRef.current.push({
                  id: `drop_ufo_${Date.now()}`,
                  x: ufo.x,
                  y: ufo.y + 10,
                  vy: 2.2,
                  type: 'RAINBOW_ORB',
                  color: '#ec4899',
                  icon: '🌈',
                  size: 22,
                });
                ufoRef.current = null;
              }
            }
          }

          // Brick Collisions
          for (let bIdx = 0; bIdx < bricksRef.current.length; bIdx++) {
            const brick = bricksRef.current[bIdx];
            if (brick.hitsLeft <= 0) continue;

            // Skip stealth ghost or phase hologram when cloaked/ethereal
            if (brick.type === 'stealth_ghost' && !brick.isPhaseVisible) continue;
            if (brick.type === 'phase_hologram' && !brick.isPhaseVisible) continue;

            const nearestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
            const nearestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
            const distX = ball.x - nearestX;
            const distY = ball.y - nearestY;
            const distSquared = distX * distX + distY * distY;

            if (distSquared < ball.radius * ball.radius) {
              comboRef.current++;
              currentStreakRef.current++;
              if (currentStreakRef.current > maxStreakRef.current) {
                maxStreakRef.current = currentStreakRef.current;
              }
              setHudStreak(currentStreakRef.current);

              // Special Case: 10x or 18x Streak automatically transforms active balls to Rainbow Orbs!
              if (comboRef.current === 10 || comboRef.current === 18) {
                synth.playRainbowBallTransform();
                ballsRef.current.forEach((b) => {
                  b.isRainbow = true;
                  b.isFireball = true;
                  b.isTeslaCharged = true;
                });
                addFloatingText(ball.x, ball.y - 25, `🌈 ${comboRef.current}X STREAK: RAINBOW ORB SURGE! 🌈`, '#ec4899', 1.5);
              }

              // Charge Overdrive adrenaline meter on brick strike (Auto-triggers at 100%)
              if (!isOverdriveActiveRef.current) {
                overdriveMeterRef.current = Math.min(100, overdriveMeterRef.current + 3.2 + comboRef.current * 0.6);
                setHudOverdriveMeter(Math.round(overdriveMeterRef.current));
                if (overdriveMeterRef.current >= 100) {
                  triggerOverdrive();
                }
              }

              // Special Rainbow Ball Superpower: Radial Shockwave Blast + Radiant Laser Sparks
              if (ball.isRainbow) {
                synth.playRainbowBallExplode();
                triggerHaptic('heavy');
                addScreenShake(7);

                // Shockwave damage to adjacent bricks within 65px radius
                bricksRef.current.forEach((nb) => {
                  if (nb.id !== brick.id && nb.hitsLeft > 0 && nb.type !== 'unbreakable') {
                    const d = Math.hypot(nb.x + nb.width / 2 - ball.x, nb.y + nb.height / 2 - ball.y);
                    if (d < 65) {
                      nb.hitsLeft = Math.max(0, nb.hitsLeft - 1);
                      nb.shakeTimer = 6;
                      scoreRef.current += 150;
                    }
                  }
                });

                // 8-way radiating rainbow spark laser particles
                const hues = [0, 45, 90, 140, 200, 260, 300, 340];
                hues.forEach((hue, hIdx) => {
                  const angle = (hIdx / hues.length) * Math.PI * 2;
                  particlesRef.current.push({
                    x: ball.x,
                    y: ball.y,
                    vx: Math.cos(angle) * 7.5,
                    vy: Math.sin(angle) * 7.5,
                    size: 3.5,
                    color: `hsl(${hue}, 100%, 65%)`,
                    alpha: 1,
                    decay: 0.05,
                  });
                });
              }

              // Advanced Defense: Shield Barrier Deflects Ball Without Losing Health while Shield is Active
              if (brick.type === 'shield_barrier' && brick.shieldHp && brick.shieldHp > 0) {
                brick.shieldHp--;
                brick.shakeTimer = 5;
                if (brick.shieldHp <= 0) {
                  synth.playShieldBreak();
                  triggerHaptic('heavy');
                  addScreenShake(6);
                  addFloatingText(brick.x + brick.width / 2, brick.y - 12, 'SHIELD DESTROYED!', '#38bdf8', 1.2);
                } else {
                  synth.playShieldDeflect();
                  triggerHaptic('medium');
                  addScreenShake(3);
                  addFloatingText(brick.x + brick.width / 2, brick.y - 12, 'SHIELD ABSORB!', '#06b6d4', 1.0);
                }

                // Bounce ball off barrier
                if (Math.abs(distX) > Math.abs(distY)) {
                  ball.vx = distX > 0 ? Math.abs(ball.vx) : -Math.abs(ball.vx);
                } else {
                  ball.vy = distY > 0 ? Math.abs(ball.vy) : -Math.abs(ball.vy);
                }
                continue;
              }

              // Advanced Defense: Mirror Prism 45-Degree Turbo Rebound
              if (brick.type === 'mirror_prism') {
                synth.playPrismBounce();
                triggerHaptic('medium');
                ball.speed = Math.min(14, ball.speed * 1.08);
                const sX = ball.vx >= 0 ? 1 : -1;
                const sY = ball.vy >= 0 ? 1 : -1;
                ball.vx = sX * ball.speed * 0.707;
                ball.vy = -sY * ball.speed * 0.707;
                addFloatingText(brick.x + brick.width / 2, brick.y - 15, 'TURBO 45° PRISM!', '#f472b6', 1.25);
                for (let pIdx = 0; pIdx < 8; pIdx++) {
                  particlesRef.current.push({
                    x: ball.x,
                    y: ball.y,
                    vx: (Math.random() - 0.5) * 8,
                    vy: (Math.random() - 0.5) * 8,
                    size: 3,
                    color: '#ec4899',
                    alpha: 1,
                    decay: 0.05,
                  });
                }
              }

              // Interactive Synth Soundtrack "Rhythm Overdrive" (BPM-Synced Destruction Multiplier)
              const beatOffset = frameCounterRef.current % 28;
              const isPerfectSync = beatOffset <= 3 || beatOffset >= 25;
              let rhythmMultiplier = 1;
              if (isPerfectSync) {
                rhythmMultiplier = 2;
                synth.playPerfectSyncStab();
                addFloatingText(ball.x, ball.y - 18, '🎵 PERFECT BPM SYNC! 2X', '#22d3ee', 1.25);
              }

              // Corrupted Glitch Bricks: Volatile Risk/Reward Node (EMP Credits Burst)
              if (brick.type === 'corrupted_glitch') {
                const creditsAward = cyberPerksRef.current.some((p) => p.id === 'perk_corrupted_deal') ? 200 : 100;
                onEarnCredits(creditsAward);
                synth.playGlitchStatic();
                triggerHaptic('heavy');
                addScreenShake(8);
                addFloatingText(
                  brick.x + brick.width / 2,
                  brick.y - 15,
                  `⚡ GLITCH OVERCLOCK: +${creditsAward} CREDITS!`,
                  '#84cc16',
                  1.35
                );
              }

              // Cyber Run Perk Deck: Chain EMP Shockwaves
              if (cyberPerksRef.current.some((p) => p.id === 'perk_chain_emp')) {
                bricksRef.current.forEach((nb) => {
                  if (nb.id !== brick.id && nb.hitsLeft > 0 && nb.type !== 'unbreakable') {
                    const dist = Math.hypot(nb.x + nb.width / 2 - ball.x, nb.y + nb.height / 2 - ball.y);
                    if (dist < 55) {
                      nb.hitsLeft = Math.max(0, nb.hitsLeft - 1);
                      nb.shakeTimer = 5;
                      scoreRef.current += 100;
                    }
                  }
                });
              }

              const overdriveMultiplier = isOverdriveActiveRef.current ? 3 : 1;
              const comboMultiplier = Math.min(5, 1 + Math.floor(comboRef.current / 4) * 0.5);
              const jackpotMultiplier = jackpotFrenzyTimerRef.current > 0 ? 5 : 1;
              const galagaMultiplier = brick.isGalaga && brick.isDiving ? 2 : 1;
              let pointsEarned = Math.round(
                brick.points * comboMultiplier * overdriveMultiplier * rhythmMultiplier * jackpotMultiplier * galagaMultiplier
              );
              scoreRef.current += pointsEarned;
              setHudScore(scoreRef.current);

              brick.hitsLeft--;
              brick.shakeTimer = 5;

              // Chain Lightning Power-Up: Jumps electric arcs to 3 adjacent bricks
              if (powerUpTimersRef.current.chainLightning > 0) {
                synth.playChainLightning();
                const nearbyBricks = bricksRef.current
                  .filter((b) => b.id !== brick.id && b.hitsLeft > 0 && b.type !== 'unbreakable')
                  .sort((a, b) => Math.hypot(a.x - brick.x, a.y - brick.y) - Math.hypot(b.x - brick.x, b.y - brick.y))
                  .slice(0, 3);

                nearbyBricks.forEach((nb) => {
                  nb.hitsLeft = Math.max(0, nb.hitsLeft - 1);
                  nb.shakeTimer = 6;
                  scoreRef.current += 100;
                  shockwavesRef.current.push({
                    x: nb.x + nb.width / 2,
                    y: nb.y + nb.height / 2,
                    radius: 3,
                    maxRadius: 32,
                    alpha: 0.9,
                    color: '#38bdf8',
                  });
                  for (let step = 0; step < 6; step++) {
                    const lx = brick.x + brick.width / 2 + (nb.x - brick.x) * (step / 6);
                    const ly = brick.y + brick.height / 2 + (nb.y - brick.y) * (step / 6) + (Math.random() - 0.5) * 14;
                    particlesRef.current.push({
                      x: lx,
                      y: ly,
                      vx: (Math.random() - 0.5) * 2,
                      vy: (Math.random() - 0.5) * 2,
                      size: 2.5,
                      color: '#38bdf8',
                      alpha: 1,
                      decay: 0.12,
                    });
                  }
                });
              }

              // Sound effects per brick archetype
              if (brick.type === 'ice') synth.playIceShatter();
              else if (brick.type === 'alien_goo') synth.playGooSplat();
              else synth.playBrickDestroy(brick.type, comboRef.current);

              // Update Boss HP bar
              if (brick.type === 'boss' && bossHp) {
                setBossHp((prev) => (prev ? { ...prev, current: Math.max(0, prev.current - 1) } : null));
              }

              // Feature 2: Quantum Warp Brick Teleportation
              if (brick.type === 'quantum_warp') {
                const otherWarp = bricksRef.current.find(
                  (b) => b.type === 'quantum_warp' && b.id !== brick.id && b.hitsLeft > 0
                );
                if (otherWarp) {
                  ball.x = otherWarp.x + otherWarp.width / 2;
                  ball.y = otherWarp.y + otherWarp.height + ball.radius + 4;
                  ball.vy = Math.abs(ball.vy) * 1.1;
                  synth.playPortalWarp();
                  triggerHaptic('medium');
                  addFloatingText(otherWarp.x, otherWarp.y - 15, 'QUANTUM WARP!', '#22d3ee', 1.3);
                  shockwavesRef.current.push({
                    x: otherWarp.x + otherWarp.width / 2,
                    y: otherWarp.y + otherWarp.height / 2,
                    radius: 4,
                    maxRadius: 50,
                    alpha: 1,
                    color: '#06b6d4',
                  });
                }
              }

              if (brick.hitsLeft <= 0) {
                sessionBricksRef.current++;
                if (mode === 'invaders') {
                  sessionInvadersDestroyedRef.current++;
                }
                if (brick.isGalaga) {
                  sessionGalagaDestroyedRef.current++;
                  if (brick.isDiving) {
                    synth.playGalagaDiveIntercept();
                  }
                  if (brick.galagaType === 'boss') {
                    sessionBossGalagasDestroyedRef.current++;
                  }
                }
                triggerHaptic(brick.type === 'explosive' || brick.type === 'mega_cluster' || brick.type === 'boss' ? 'heavy' : 'light');

                addFloatingText(
                  brick.x + brick.width / 2,
                  brick.y,
                  `+${pointsEarned}${brick.isDiving ? ' (DIVE BONUS!)' : ''}${isOverdriveActiveRef.current ? ' (3X OVERDRIVE!)' : comboRef.current > 2 ? ` (x${comboMultiplier})` : ''}`,
                  isOverdriveActiveRef.current ? '#f43f5e' : brick.glowColor,
                  1.0 + Math.min(0.5, comboRef.current * 0.05)
                );

                // Rich Multi-Layered Visual Particle Explosion
                const explosion = createBrickExplosion(brick, {
                  combo: comboRef.current,
                  isOverdrive: isOverdriveActiveRef.current,
                  isRainbow: ball.isRainbow,
                  impactVx: ball.vx,
                  impactVy: ball.vy,
                });
                particlesRef.current.push(...explosion.particles);
                shockwavesRef.current.push(...explosion.shockwaves);

                // Explosive TNT Chain-Reaction
                if (brick.type === 'explosive') {
                  synth.playExplosion();
                  addScreenShake(12);
                  shockwavesRef.current.push({
                    x: brick.x + brick.width / 2,
                    y: brick.y + brick.height / 2,
                    radius: 5,
                    maxRadius: 110,
                    alpha: 1,
                    color: '#ff0055',
                  });

                  bricksRef.current.forEach((neighbor) => {
                    if (neighbor.hitsLeft > 0 && neighbor.id !== brick.id && neighbor.type !== 'unbreakable') {
                      const dX = neighbor.x + neighbor.width / 2 - (brick.x + brick.width / 2);
                      const dY = neighbor.y + neighbor.height / 2 - (brick.y + brick.height / 2);
                      if (Math.hypot(dX, dY) < 95) {
                        neighbor.hitsLeft = 0;
                        scoreRef.current += neighbor.points * overdriveMultiplier;
                        sessionBricksRef.current++;
                        const nExp = createBrickExplosion(neighbor, {
                          isOverdrive: isOverdriveActiveRef.current,
                          scaleMultiplier: 0.85,
                        });
                        particlesRef.current.push(...nExp.particles);
                        shockwavesRef.current.push(...nExp.shockwaves);
                      }
                    }
                  });
                }

                // Feature 2: Mega Cluster 150px Radius Detonator
                if (brick.type === 'mega_cluster') {
                  synth.playExplosion();
                  addScreenShake(16);
                  shockwavesRef.current.push({
                    x: brick.x + brick.width / 2,
                    y: brick.y + brick.height / 2,
                    radius: 6,
                    maxRadius: 150,
                    alpha: 1,
                    color: '#fb7185',
                  });

                  bricksRef.current.forEach((neighbor) => {
                    if (neighbor.hitsLeft > 0 && neighbor.id !== brick.id && neighbor.type !== 'unbreakable') {
                      const dX = neighbor.x + neighbor.width / 2 - (brick.x + brick.width / 2);
                      const dY = neighbor.y + neighbor.height / 2 - (brick.y + brick.height / 2);
                      if (Math.hypot(dX, dY) < 135) {
                        neighbor.hitsLeft = 0;
                        scoreRef.current += neighbor.points * overdriveMultiplier;
                        sessionBricksRef.current++;
                        const nExp = createBrickExplosion(neighbor, {
                          isOverdrive: isOverdriveActiveRef.current,
                          scaleMultiplier: 0.95,
                        });
                        particlesRef.current.push(...nExp.particles);
                        shockwavesRef.current.push(...nExp.shockwaves);
                      }
                    }
                  });
                }

                // Drop Power-Up
                if (brick.powerUpDrop) {
                  powerUpsRef.current.push({
                    id: `drop_${Date.now()}_${Math.random()}`,
                    x: brick.x + brick.width / 2,
                    y: brick.y + brick.height / 2,
                    vy: 2.2,
                    type: brick.powerUpDrop,
                    color: brick.glowColor,
                    icon: brick.powerUpDrop[0],
                    size: 18,
                  });
                }
              }

              // Fireball, Quantum Phase & Rainbow penetration physics
              if ((!ball.isFireball && !ball.isQuantumPhase && !ball.isRainbow) || brick.type === 'unbreakable') {
                const prevX = ball.x - ball.vx;
                const prevY = ball.y - ball.vy;

                if (prevX + ball.radius <= brick.x || prevX - ball.radius >= brick.x + brick.width) {
                  ball.vx = -ball.vx;
                } else {
                  ball.vy = -ball.vy;
                }
              }
              break;
            }
          }

          // Ball Dropped off bottom
          if (ball.y - ball.radius > h) {
            ballsRef.current.splice(i, 1);
          }
        }

        // 10. Check Life Lost
        if (ballsRef.current.length === 0) {
          livesRef.current--;
          setHudLives(livesRef.current);
          currentStreakRef.current = 0;
          setHudStreak(0);
          synth.playLifeLost();
          triggerHaptic('double');
          addScreenShake(10);

          if (livesRef.current <= 0) {
            isGameOverRef.current = true;
            onRecordStats(
              sessionBricksRef.current,
              sessionPowerUpsRef.current,
              sessionInvadersDestroyedRef.current,
              sessionMothershipsDestroyedRef.current,
              sessionGalagaDestroyedRef.current,
              sessionBossGalagasDestroyedRef.current
            );
            onGameOver(scoreRef.current, currentLevelIndexRef.current + 1, maxStreakRef.current);
          } else {
            ballsRef.current = [spawnBall(true)];
          }
        }

        // 11. Check Level Victory
        const remainingClearableBricks = bricksRef.current.filter((b) => b.hitsLeft > 0 && b.type !== 'unbreakable');
        setHudRemainingBricks(remainingClearableBricks.length);

        if (remainingClearableBricks.length === 0 && bricksRef.current.length > 0 && !isTransitioningRef.current && !isVictoryRef.current) {
          isTransitioningRef.current = true;
          synth.playLevelClear();
          triggerHaptic('double');

          // Subtle, lightweight single spritz of confetti (gentle on mobile CPUs/GPUs)
          try {
            confetti({
              particleCount: 22,
              spread: 45,
              startVelocity: 20,
              ticks: 50,
              origin: { y: 0.6 },
              disableForReducedMotion: true,
              colors: ['#06b6d4', '#ec4899', '#eab308'],
            });
          } catch {
            // Safe fallback for iframe sandbox
          }

          const levelNum = currentLevelIndexRef.current + 1;
          onLevelClear?.(levelNum);
          triggerAchievementCheck('level_clear', { level: levelNum });

          // Save PB Ghost run to local storage
          try {
            const ghostKey = `neon_arkanoid_ghost_pb_${mode}_lvl${currentLevelIndexRef.current}`;
            if (ghostRecordingRef.current.length > 10) {
              localStorage.setItem(ghostKey, JSON.stringify(ghostRecordingRef.current));
            }
          } catch {
            // Local storage safe
          }

          if (mode === 'arcade') {
            if (levelNum === 25) {
              // Trigger the 80s Cheesy Troll Ending cutscene as iconic milestone!
              const creditsEarned = 500;
              onEarnCredits(creditsEarned);
              onRecordStats(
                sessionBricksRef.current,
                sessionPowerUpsRef.current,
                sessionInvadersDestroyedRef.current,
                sessionMothershipsDestroyedRef.current,
                sessionGalagaDestroyedRef.current,
                sessionBossGalagasDestroyedRef.current
              );
              setTrollModalData({
                score: scoreRef.current,
                creditsEarned,
                maxStreak: maxStreakRef.current,
              });
            } else {
              // Endless Neon Arkanoid Progression with Milestone Bonuses every 25/100 levels
              const isGrandMilestone = levelNum % 100 === 0;
              const isSectorMilestone = levelNum % 25 === 0;
              const creditsEarned = isGrandMilestone
                ? 2500
                : isSectorMilestone
                ? 500
                : 25 + Math.min(250, levelNum * 5);

              onEarnCredits(creditsEarned);
              setLevelTransition({
                levelCleared: levelNum,
                nextLevel: levelNum + 1,
                score: scoreRef.current,
                creditsEarned,
                maxStreak: maxStreakRef.current,
              });
            }
          } else if (mode === 'boss_rush') {
            if (currentLevelIndexRef.current < BOSS_RUSH_LEVELS.length - 1) {
              const creditsEarned = 60 + levelNum * 25;
              onEarnCredits(creditsEarned);
              setLevelTransition({
                levelCleared: levelNum,
                nextLevel: levelNum + 1,
                score: scoreRef.current,
                creditsEarned,
                maxStreak: maxStreakRef.current,
              });
            } else {
              isVictoryRef.current = true;
              isTransitioningRef.current = false;
              onRecordStats(
                sessionBricksRef.current,
                sessionPowerUpsRef.current,
                sessionInvadersDestroyedRef.current,
                sessionMothershipsDestroyedRef.current,
                sessionGalagaDestroyedRef.current,
                sessionBossGalagasDestroyedRef.current
              );
              onEarnCredits(200);
              onVictory(scoreRef.current, levelNum, maxStreakRef.current);
            }
          } else if (mode === 'cyber_run') {
            isTransitioningRef.current = true;
            const currentSector = cyberRunSectorRef.current;
            const sectorReward = 60 + currentSector * 20;
            onEarnCredits(sectorReward);
            const perks = getRandomPerkDraft(cyberPerksRef.current.map((p) => p.id));
            setDraftModalData({
              sector: currentSector,
              choices: perks,
              activePerks: [...cyberPerksRef.current],
              rerollsLeft: draftRerollsRef.current,
            });
          } else if (mode === 'galaga') {
            isTransitioningRef.current = false;
            const nextStage = galagaWaveRef.current + 1;
            const wasChallenging = galagaWaveRef.current % 3 === 0;
            const stageReward = 75 + nextStage * 20 + (wasChallenging ? 250 : 0);
            if (wasChallenging) {
              scoreRef.current += 10000;
              setHudScore(scoreRef.current);
              synth.playIntroFanfare();
              addFloatingText(w / 2, h * 0.35, '🚀 PERFECT CHALLENGING STAGE! +10,000 PTS! 🚀', '#38bdf8', 1.7);
            }
            onEarnCredits(stageReward);
            addFloatingText(w / 2, h * 0.45, `🚀 STAGE 0${nextStage} INCOMING! +${stageReward} CREDITS 🚀`, '#38bdf8', 1.4);
            initLevel(currentLevelIndexRef.current + 1);
          } else if (mode === 'endless' || mode === 'invaders') {
            isTransitioningRef.current = false;
            const nextWave = (mode === 'invaders' ? invaderWaveRef.current : currentLevelIndexRef.current) + 1;
            const waveReward = 50 + nextWave * 15;
            onEarnCredits(waveReward);
            addFloatingText(w / 2, h * 0.4, `👾 WAVE ${nextWave} INCOMING! +${waveReward} CREDITS 👾`, '#a855f7', 1.4);
            initLevel(currentLevelIndexRef.current + 1);
          } else {
            isVictoryRef.current = true;
            isTransitioningRef.current = false;
            onRecordStats(
              sessionBricksRef.current,
              sessionPowerUpsRef.current,
              sessionInvadersDestroyedRef.current,
              sessionMothershipsDestroyedRef.current,
              sessionGalagaDestroyedRef.current,
              sessionBossGalagasDestroyedRef.current
            );
            onVictory(scoreRef.current, levelNum, maxStreakRef.current);
          }
        }

        // 12. Update Particles & Shockwaves
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const p = particlesRef.current[i];
          p.x += p.vx;
          p.y += p.vy;
          const drag = p.drag ?? 0.96;
          p.vx *= drag;
          p.vy *= drag;
          p.vy += p.gravity ?? 0.15;
          p.alpha -= p.decay;

          if (p.maxSize && p.size < p.maxSize) {
            p.size += 0.35;
          }
          if (p.particleType === 'spark' && p.size > 0.8) {
            p.size *= 0.97;
          }
          if (p.rotation !== undefined && p.vRot !== undefined) {
            p.rotation += p.vRot;
          }
          if (p.alpha <= 0) particlesRef.current.splice(i, 1);
        }

        for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
          const sw = shockwavesRef.current[i];
          sw.radius += 6;
          sw.alpha -= 0.04;
          if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) shockwavesRef.current.splice(i, 1);
        }

        for (let i = floatingTextsRef.current.length - 1; i >= 0; i--) {
          const ft = floatingTextsRef.current[i];
          ft.y -= 1.2;
          ft.alpha -= 0.02;
          if (ft.alpha <= 0) floatingTextsRef.current.splice(i, 1);
        }
      }

      // --- RENDERING CANVAS ---
      ctx.save();

      if (shakeIntensityRef.current > 0) {
        const shakeX = (Math.random() - 0.5) * shakeIntensityRef.current;
        const shakeY = (Math.random() - 0.5) * shakeIntensityRef.current;
        ctx.translate(shakeX, shakeY);
        shakeIntensityRef.current *= 0.88;
        if (shakeIntensityRef.current < 0.2) shakeIntensityRef.current = 0;
      }

      const w = canvas.width;
      const h = canvas.height;

      // Render Dynamic Per-Level Background (Sector specific wireframes, auroras, bio-spores, tesla arcs, singularities)
      renderLevelBackground(
        ctx,
        w,
        h,
        currentLevelIndexRef.current,
        mode,
        equippedPalette,
        bgStateRef.current,
        {
          streak: currentStreakRef.current,
          combo: comboRef.current,
          shake: shakeIntensityRef.current,
          isOverdrive: isOverdriveActiveRef.current,
          destructionsCount: sessionBricksRef.current,
        }
      );

      // Render Gravity Wells (Singularities)
      gravityWellsRef.current.forEach((gw) => {
        ctx.save();
        ctx.translate(gw.x, gw.y);
        ctx.rotate(gw.rotation);

        const radial = ctx.createRadialGradient(0, 0, 4, 0, 0, gw.radius);
        radial.addColorStop(0, '#000000');
        radial.addColorStop(0.3, '#581c87');
        radial.addColorStop(0.8, '#a855f7');
        radial.addColorStop(1, 'transparent');

        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(0, 0, gw.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.stroke();
        ctx.restore();
      });

      // Render Pinball Bumpers
      bumpersRef.current.forEach((bmp) => {
        ctx.save();
        ctx.shadowColor = bmp.color;
        ctx.shadowBlur = bmp.pulseTimer > 0 ? 24 : 14;

        ctx.fillStyle = bmp.pulseTimer > 0 ? '#ffffff' : '#1e1b4b';
        ctx.strokeStyle = bmp.color;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(bmp.x, bmp.y, bmp.radius + (bmp.pulseTimer > 0 ? 3 : 0), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = bmp.color;
        ctx.font = 'bold 11px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BUMP', bmp.x, bmp.y);
        ctx.restore();
      });

      // Render Warp Portals (Swirling elliptical wormhole gates)
      warpPortalsRef.current.forEach((portal) => {
        ctx.save();
        ctx.translate(portal.x, portal.y);
        ctx.rotate(portal.rotation);
        ctx.shadowColor = portal.color;
        ctx.shadowBlur = portal.cooldown > 0 ? 8 : 20;

        // Outer neon aura
        const pGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, portal.radius);
        pGrad.addColorStop(0, '#ffffff');
        pGrad.addColorStop(0.4, portal.color);
        pGrad.addColorStop(0.9, '#1e1b4b');
        pGrad.addColorStop(1, 'transparent');

        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, portal.radius, portal.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 4]);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('WARP', 0, 0);
        ctx.restore();
      });

      // Render Bottom Shield Barrier
      if (powerUpTimersRef.current.shieldHits > 0) {
        ctx.save();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.moveTo(0, h - 8);
        ctx.lineTo(w, h - 8);
        ctx.stroke();
        ctx.restore();
      }

      // Render Bricks with special textures for Ice, Goo, Stealth, Turrets, Boss, and Galaga
      bricksRef.current.forEach((brick) => {
        if (brick.hitsLeft <= 0) return;

        ctx.save();
        let drawX = brick.x;
        let drawY = brick.y;

        if (brick.shakeTimer && brick.shakeTimer > 0) {
          drawX += (Math.random() - 0.5) * 4;
          drawY += (Math.random() - 0.5) * 4;
          brick.shakeTimer--;
        }

        // Stealth Ghost & Phase Hologram Alpha
        if (brick.type === 'stealth_ghost' || brick.type === 'phase_hologram') {
          ctx.globalAlpha = brick.isPhaseVisible ? 0.95 : 0.22;
        }

        // Galaga Alien Vector Render Mode
        if (brick.isGalaga) {
          const cx = drawX + brick.width / 2;
          const cy = drawY + brick.height / 2;
          const bw = brick.width;
          const bh = brick.height;

          // 1. Tractor Beam Visual Cone (if Boss Galaga is projecting)
          if (brick.hasTractorBeam && brick.y > 60) {
            ctx.save();
            const beamGrad = ctx.createLinearGradient(cx, cy, cx, h);
            beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.7)');
            beamGrad.addColorStop(0.3, 'rgba(6, 182, 212, 0.35)');
            beamGrad.addColorStop(1, 'rgba(14, 165, 233, 0.05)');

            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy + 8);
            ctx.lineTo(cx + 8, cy + 8);
            ctx.lineTo(cx + 65, h);
            ctx.lineTo(cx - 65, h);
            ctx.closePath();
            ctx.fill();

            // Animated scanning ripples inside beam
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.5;
            for (let r = 0; r < 4; r++) {
              const rY = cy + 20 + ((Date.now() * 0.15 + r * 60) % (h - cy));
              const spread = (rY - cy) * 0.18;
              ctx.beginPath();
              ctx.moveTo(cx - spread, rY);
              ctx.lineTo(cx + spread, rY);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 2. Diving Motion Afterburner Streak
          if (brick.isDiving) {
            ctx.save();
            ctx.strokeStyle = brick.glowColor;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx, cy - 24);
            ctx.stroke();
            ctx.restore();
          }

          ctx.shadowColor = brick.glowColor;
          ctx.shadowBlur = brick.isDiving ? 18 : 10;

          if (brick.galagaType === 'boss') {
            // Boss Galaga / Flagship (Cyan / Royal Blue / Yellow)
            ctx.fillStyle = brick.hitsLeft > 1 ? '#0284c7' : '#0369a1';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;

            // Main Hull
            ctx.beginPath();
            ctx.moveTo(cx, cy - bh * 0.45);
            ctx.lineTo(cx + bw * 0.35, cy - bh * 0.1);
            ctx.lineTo(cx + bw * 0.45, cy + bh * 0.35);
            ctx.lineTo(cx + bw * 0.2, cy + bh * 0.45);
            ctx.lineTo(cx, cy + bh * 0.2);
            ctx.lineTo(cx - bw * 0.2, cy + bh * 0.45);
            ctx.lineTo(cx - bw * 0.45, cy + bh * 0.35);
            ctx.lineTo(cx - bw * 0.35, cy - bh * 0.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Antenna Horns
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.moveTo(cx - bw * 0.25, cy - bh * 0.4);
            ctx.lineTo(cx - bw * 0.2, cy - bh * 0.7);
            ctx.lineTo(cx - bw * 0.1, cy - bh * 0.35);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(cx + bw * 0.25, cy - bh * 0.4);
            ctx.lineTo(cx + bw * 0.2, cy - bh * 0.7);
            ctx.lineTo(cx + bw * 0.1, cy - bh * 0.35);
            ctx.closePath();
            ctx.fill();

            // Glowing Core Eye
            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (brick.galagaType === 'butterfly') {
            // Red Butterfly Fighter
            ctx.fillStyle = '#e11d48';
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 1.5;

            // Swept Wings
            ctx.beginPath();
            ctx.moveTo(cx, cy - bh * 0.4);
            ctx.lineTo(cx + bw * 0.48, cy - bh * 0.2);
            ctx.lineTo(cx + bw * 0.4, cy + bh * 0.4);
            ctx.lineTo(cx, cy + bh * 0.15);
            ctx.lineTo(cx - bw * 0.4, cy + bh * 0.4);
            ctx.lineTo(cx - bw * 0.48, cy - bh * 0.2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // White Wing Accents
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cx - bw * 0.3, cy - 2, 4, 4);
            ctx.fillRect(cx + bw * 0.3 - 4, cy - 2, 4, 4);
          } else {
            // Yellow Worker Bee
            ctx.fillStyle = '#ca8a04';
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 1.5;

            // Diamond Thorax Hull
            ctx.beginPath();
            ctx.moveTo(cx, cy - bh * 0.45);
            ctx.lineTo(cx + bw * 0.38, cy);
            ctx.lineTo(cx, cy + bh * 0.45);
            ctx.lineTo(cx - bw * 0.38, cy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Cyan Optical Eyes
            ctx.fillStyle = '#22d3ee';
            ctx.beginPath();
            ctx.arc(cx - 5, cy - 2, 2, 0, Math.PI * 2);
            ctx.arc(cx + 5, cy - 2, 2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          return;
        }

        ctx.shadowColor = brick.glowColor;
        ctx.shadowBlur = brick.type === 'explosive' || brick.type === 'mega_cluster' || brick.type === 'boss' ? 16 : 8;

        const grad = ctx.createLinearGradient(drawX, drawY, drawX, drawY + brick.height);
        grad.addColorStop(0, brick.color);
        grad.addColorStop(1, '#000000');

        ctx.fillStyle = grad;
        ctx.fillRect(drawX, drawY, brick.width, brick.height);

        ctx.strokeStyle = brick.glowColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(drawX, drawY, brick.width, brick.height);

        // Brick Archetype Decorators
        if (brick.type === 'mega_cluster') {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`💥 CLUSTER`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'quantum_warp') {
          ctx.fillStyle = '#67e8f9';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`🌀 WARP`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'phase_hologram') {
          ctx.fillStyle = '#c084fc';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`💠 PHASE`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'ice') {
          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`❄️ ${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'alien_goo') {
          ctx.fillStyle = '#bef264';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`☣️ ${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'stealth_ghost') {
          ctx.fillStyle = '#f5d0fe';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('👻', drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'turret_spitter') {
          ctx.fillStyle = '#fecdd3';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🎯 CANNON', drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'shield_barrier') {
          // Render energy shield forcefield bubble if active
          if (brick.shieldHp && brick.shieldHp > 0) {
            ctx.save();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 2]);
            ctx.strokeRect(drawX - 2, drawY - 2, brick.width + 4, brick.height + 4);
            ctx.restore();
          }
          ctx.fillStyle = '#67e8f9';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`🛡️ ${brick.shieldHp && brick.shieldHp > 0 ? `SHIELD ${brick.shieldHp}` : brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'laser_turret') {
          ctx.fillStyle = '#fda4af';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`🔴 LASER ${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'nanite_regen') {
          ctx.fillStyle = '#6ee7b7';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`⚙️ REGEN ${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'mirror_prism') {
          ctx.fillStyle = '#f472b6';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`💎 PRISM 45°`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'boss') {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`👑 ${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'armored') {
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`🛡️ ${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'explosive') {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡TNT', drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'coin') {
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🪙', drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.type === 'unbreakable') {
          ctx.fillStyle = '#334155';
          ctx.fillRect(drawX + 2, drawY + 2, brick.width - 4, brick.height - 4);
          ctx.fillStyle = '#94a3b8';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔒 LOCKED', drawX + brick.width / 2, drawY + brick.height / 2);
        } else if (brick.hitsLeft > 1) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`x${brick.hitsLeft}`, drawX + brick.width / 2, drawY + brick.height / 2);
        }

        ctx.restore();
      });

      // Render Space Invaders Danger Line & Warning Perimeter
      if (mode === 'invaders') {
        ctx.save();
        const dangerY = paddleRef.current.y - 12;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#f87171';
        ctx.shadowBlur = 12;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(0, dangerY);
        ctx.lineTo(w, dangerY);
        ctx.stroke();

        // Pulsing warning banner
        ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
        ctx.fillRect(0, dangerY, w, 14);
        ctx.fillStyle = '#fca5a5';
        ctx.font = 'bold 9px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚠️ DEFENSE PERIMETER // DO NOT LET INVADERS BREACH ⚠️', w / 2, dangerY + 7);
        ctx.restore();
      }

      // Render Mothership UFO in Space Invaders Mode
      if (ufoRef.current && ufoRef.current.active) {
        const ufo = ufoRef.current;
        ctx.save();
        ctx.translate(ufo.x, ufo.y);

        // Saucer Neon Glow
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 20;

        // Dome
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.ellipse(0, -6, 12, 9, 0, Math.PI, 0);
        ctx.fill();

        // Saucer Hull
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Flashing Nav Lights
        const lightColors = ['#fde047', '#22d3ee', '#ec4899'];
        for (let li = -2; li <= 2; li++) {
          const lColor = lightColors[(Math.abs(li) + Math.floor(frameCounterRef.current / 6)) % lightColors.length];
          ctx.fillStyle = lColor;
          ctx.beginPath();
          ctx.arc(li * 8, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // UFO HP Bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(-16, -18, 32, 4);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-16, -18, (32 * ufo.hp) / ufo.maxHp, 4);

        ctx.restore();
      }

      // Render Enemy Hazards
      enemyHazardsRef.current.forEach((haz) => {
        ctx.save();
        ctx.shadowColor = haz.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = haz.color;
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, haz.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Render Lasers
      lasersRef.current.forEach((l) => {
        ctx.save();
        ctx.fillStyle = l.color;
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 12;
        ctx.fillRect(l.x, l.y, l.width, l.height);
        ctx.restore();
      });

      // Render Homing Missiles
      missilesRef.current.forEach((m) => {
        ctx.save();
        m.trail.forEach((t) => {
          ctx.beginPath();
          ctx.arc(t.x, t.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(249, 115, 22, ${t.alpha * 0.4})`;
          ctx.fill();
        });

        ctx.shadowColor = m.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(m.x - 2, m.y - 6, 4, 12);
        ctx.restore();
      });

      // Render Power-Up Drops
      powerUpsRef.current.forEach((pUp) => {
        ctx.save();
        ctx.translate(pUp.x, pUp.y);
        ctx.shadowColor = pUp.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = pUp.color;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(0, 0, pUp.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pUp.type.substring(0, 2), 0, 0);
        ctx.restore();
      });

      // Render Pinball Drop Targets (1-2-3 Banks)
      dropTargetsRef.current.forEach((dt) => {
        ctx.save();
        ctx.shadowColor = dt.isHit ? '#22c55e' : '#eab308';
        ctx.shadowBlur = dt.isHit ? 6 : 14;
        ctx.fillStyle = dt.isHit ? 'rgba(34, 197, 94, 0.25)' : '#1e1b4b';
        ctx.fillRect(dt.x, dt.y, dt.width, dt.height);
        ctx.strokeStyle = dt.isHit ? '#4ade80' : '#facc15';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(dt.x, dt.y, dt.width, dt.height);

        ctx.fillStyle = dt.isHit ? '#86efac' : '#fef08a';
        ctx.font = 'bold 9px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dt.isHit ? '✓' : `[${dt.label}]`, dt.x + dt.width / 2, dt.y + dt.height / 2);
        ctx.restore();
      });

      // Render Pinball Supercharger Slingshots (Left & Right Kinetic Gutters)
      superchargerSlingshotsRef.current.forEach((sling) => {
        ctx.save();
        const isFlashing = sling.flashTimer > 0;
        const color = isFlashing ? '#ffffff' : '#f59e0b';
        ctx.shadowColor = color;
        ctx.shadowBlur = isFlashing ? 22 : 12;

        ctx.beginPath();
        ctx.moveTo(sling.x1, sling.y1);
        ctx.lineTo(sling.x2, sling.y2);
        ctx.lineTo(sling.x3, sling.y3);
        ctx.closePath();

        ctx.fillStyle = isFlashing ? 'rgba(245, 158, 11, 0.6)' : 'rgba(245, 158, 11, 0.18)';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = isFlashing ? 3 : 2;
        ctx.stroke();

        // Kinetic coil indicator
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sling.x2, sling.y2, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Render Dynamic Multi-Stage Cyber Boss
      if (multiStageBossRef.current && multiStageBossRef.current.currentHp > 0) {
        const boss = multiStageBossRef.current;
        ctx.save();
        ctx.translate(boss.x, boss.y);

        if (boss.currentPhase === 1) {
          // Phase 1: Firewall Core & Rotating Shield Ring
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 18;

          // Inner Core
          ctx.fillStyle = '#082f49';
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 9px Orbitron, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('FIREWALL', 0, 0);

          // Rotating Shield Ring with Thermal Exhaust Vents
          for (let sIdx = 0; sIdx < boss.shieldCount; sIdx++) {
            const segAngle = boss.shieldRingAngle + (sIdx / boss.shieldCount) * Math.PI * 2;
            const isVent = sIdx === 0;
            ctx.save();
            ctx.rotate(segAngle);
            if (isVent) {
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 2;
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.arc(0, 0, boss.shieldRadius, -0.35, 0.35);
              ctx.stroke();
            } else {
              ctx.strokeStyle = '#06b6d4';
              ctx.lineWidth = 4;
              ctx.shadowColor = '#22d3ee';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.arc(0, 0, boss.shieldRadius, -0.35, 0.35);
              ctx.stroke();
            }
            ctx.restore();
          }
        } else if (boss.currentPhase === 2) {
          // Phase 2: NEO-BRAIN AI Overlord
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 24;

          ctx.fillStyle = '#3b0764';
          ctx.beginPath();
          ctx.ellipse(0, 0, 28, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Cybernetic glowing optics
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(-9, -4, 4, 0, Math.PI * 2);
          ctx.arc(9, -4, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px Orbitron, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('NEO-BRAIN', 0, 8);
        } else if (boss.currentPhase === 3) {
          // Phase 3: Glitch Phantom (Chromatic Aberration & Teleport Glitch)
          ctx.shadowColor = '#ec4899';
          ctx.shadowBlur = 30;

          // Red offset shadow
          ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
          ctx.beginPath();
          ctx.ellipse(-3, 0, 26, 18, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cyan offset shadow
          ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
          ctx.beginPath();
          ctx.ellipse(3, 0, 26, 18, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.ellipse(0, 0, 24, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#fbcfe8';
          ctx.font = 'bold 8px Orbitron, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('👁️ PHANTOM', 0, 0);
        }

        ctx.restore();

        // Render Parryable Boss Missiles
        boss.parryableMissiles.forEach((pm) => {
          ctx.save();
          ctx.shadowColor = pm.color;
          ctx.shadowBlur = 14;
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(pm.x, pm.y, pm.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pm.isReflected ? '💥' : '⚡', pm.x, pm.y);
          ctx.restore();
        });
      }

      // Render Ghost Phantom Paddle (PB Replay)
      const ghost = ghostPaddleRef.current;
      if (ghost.visible) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 10;
        ctx.strokeRect(ghost.x, paddleRef.current.y, ghost.width, paddleRef.current.height);

        ctx.fillStyle = '#06b6d4';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PB GHOST', ghost.x + ghost.width / 2, paddleRef.current.y + 9);
        ctx.restore();
      }

      // Reference Paddle & Render Full Custom Chassis, Skin, Attachment and Aura
      const paddle = paddleRef.current;
      renderCustomPaddle(
        ctx,
        {
          x: paddle.x,
          y: paddle.y,
          width: paddle.width,
          height: paddle.height,
          isLaserActive: paddle.isLaserActive,
          isStickyActive: paddle.isStickyActive,
        },
        paddle.skinId || equippedSkin,
        equippedShape || 'shape_classic_capsule',
        equippedAttachment || 'attach_none',
        equippedAura || 'aura_none',
        false,
        Date.now()
      );

      // Magnetic Repulsor visual field arc above paddle
      if (powerUpTimersRef.current.magneticRepulsor > 0) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(paddle.x + paddle.width / 2, paddle.y - 12, paddle.width * 0.6, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }

      // Dual Fighter Galaga Twin Starfighter Cockpits & Wings
      if (isDualFighterRef.current || powerUpTimersRef.current.dualFighter > 0) {
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 18;

        const leftCenter = paddle.x + paddle.width * 0.25;
        const rightCenter = paddle.x + paddle.width * 0.75;
        const fighterY = paddle.y - 4;

        [leftCenter, rightCenter].forEach((fcx) => {
          // Fighter Body
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(fcx, fighterY - 14);
          ctx.lineTo(fcx + 10, fighterY + 6);
          ctx.lineTo(fcx + 6, fighterY + 12);
          ctx.lineTo(fcx - 6, fighterY + 12);
          ctx.lineTo(fcx - 10, fighterY + 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Fighter Wings
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.moveTo(fcx - 10, fighterY + 6);
          ctx.lineTo(fcx - 16, fighterY + 14);
          ctx.lineTo(fcx - 8, fighterY + 12);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(fcx + 10, fighterY + 6);
          ctx.lineTo(fcx + 16, fighterY + 14);
          ctx.lineTo(fcx + 8, fighterY + 12);
          ctx.closePath();
          ctx.fill();

          // Cyan Cockpit Canopy
          ctx.fillStyle = '#06b6d4';
          ctx.beginPath();
          ctx.ellipse(fcx, fighterY - 4, 3.5, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          // Afterburner Blue Thrust Plume
          const plumeH = 6 + Math.sin(Date.now() * 0.05 + fcx) * 4;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(fcx - 3, fighterY + 12);
          ctx.lineTo(fcx, fighterY + 12 + plumeH);
          ctx.lineTo(fcx + 3, fighterY + 12);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      }

      // Laser Cannons attachment
      if (powerUpTimersRef.current.laser > 0) {
        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 10;
        ctx.fillRect(paddle.x + 4, paddle.y - 6, 6, 8);
        ctx.fillRect(paddle.x + paddle.width - 10, paddle.y - 6, 6, 8);
      }

      // Plasma Katana Blades on paddle wings
      if (powerUpTimersRef.current.laserSword > 0) {
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 18;

        const swordPulse = Math.sin(Date.now() * 0.02) * 3;
        // Left Katana Blade
        ctx.beginPath();
        ctx.moveTo(paddle.x, paddle.y + 2);
        ctx.lineTo(paddle.x - 26 - swordPulse, paddle.y - 8);
        ctx.lineTo(paddle.x - 28 - swordPulse, paddle.y + paddle.height / 2);
        ctx.lineTo(paddle.x, paddle.y + paddle.height - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Right Katana Blade
        ctx.beginPath();
        ctx.moveTo(paddle.x + paddle.width, paddle.y + 2);
        ctx.lineTo(paddle.x + paddle.width + 26 + swordPulse, paddle.y - 8);
        ctx.lineTo(paddle.x + paddle.width + 28 + swordPulse, paddle.y + paddle.height / 2);
        ctx.lineTo(paddle.x + paddle.width, paddle.y + paddle.height - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Chain Lightning Electric Arcs around paddle
      if (powerUpTimersRef.current.chainLightning > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#60a5fa';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let arc = 0; arc < paddle.width; arc += 14) {
          const arcY = paddle.y + (Math.sin(Date.now() * 0.03 + arc) * 6);
          if (arc === 0) ctx.moveTo(paddle.x + arc, arcY);
          else ctx.lineTo(paddle.x + arc, arcY);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Render Balls
      ballsRef.current.forEach((ball) => {
        ctx.save();

        const isRainbow = ball.isRainbow;
        const rainbowHue = (frameCounterRef.current * 7 + (ballsRef.current.indexOf(ball) || 0) * 60) % 360;

        ball.trail.forEach((t, tIdx) => {
          ctx.beginPath();
          ctx.arc(t.x, t.y, (t.radius * (tIdx + 1)) / ball.trail.length, 0, Math.PI * 2);
          ctx.fillStyle = isRainbow
            ? `hsla(${(rainbowHue + tIdx * 30) % 360}, 100%, 65%, ${t.alpha * 0.6})`
            : ball.isFireball
            ? `rgba(249, 115, 22, ${t.alpha * 0.4})`
            : ball.isQuantumPhase
            ? `rgba(232, 121, 249, ${t.alpha * 0.45})`
            : `rgba(56, 189, 248, ${t.alpha * 0.35})`;
          ctx.fill();
        });

        // Tesla Charged Electric Sparks
        if (ball.isTeslaCharged) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.shadowColor = '#0ea5e9';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          for (let spk = 0; spk < 4; spk++) {
            const spkAngle = (Date.now() * 0.015 + spk * 1.57) % (Math.PI * 2);
            ctx.moveTo(ball.x, ball.y);
            ctx.lineTo(ball.x + Math.cos(spkAngle) * (ball.radius + 7), ball.y + Math.sin(spkAngle) * (ball.radius + 7));
          }
          ctx.stroke();
        }

        // Quantum clone phantom visuals
        if (ball.isQuantumPhase) {
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = '#e879f9';
          ctx.beginPath();
          ctx.arc(ball.x - 8, ball.y, ball.radius * 0.8, 0, Math.PI * 2);
          ctx.arc(ball.x + 8, ball.y, ball.radius * 0.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.shadowColor = isRainbow
          ? `hsl(${rainbowHue}, 100%, 65%)`
          : ball.isFireball
          ? '#ea580c'
          : ball.isQuantumPhase
          ? '#c084fc'
          : ball.color;
        ctx.shadowBlur = isRainbow ? 28 : ball.isFireball ? 24 : 16;

        if (isRainbow) {
          // Outer Radiant Prism Aura
          const rGrad = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, ball.radius * 1.8);
          rGrad.addColorStop(0, '#ffffff');
          rGrad.addColorStop(0.3, `hsl(${rainbowHue}, 100%, 70%)`);
          rGrad.addColorStop(0.7, `hsl(${(rainbowHue + 120) % 360}, 100%, 60%)`);
          rGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius * 1.6, 0, Math.PI * 2);
          ctx.fill();

          // Core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fill();

          // Rotating 4-point Diamond Star Ray
          ctx.save();
          ctx.translate(ball.x, ball.y);
          ctx.rotate(frameCounterRef.current * 0.08);
          ctx.strokeStyle = `hsl(${(rainbowHue + 180) % 360}, 100%, 80%)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -ball.radius * 1.7);
          ctx.lineTo(0, ball.radius * 1.7);
          ctx.moveTo(-ball.radius * 1.7, 0);
          ctx.lineTo(ball.radius * 1.7, 0);
          ctx.stroke();
          ctx.restore();
        } else if (equippedBall === 'ball_pixel_8bit') {
          ctx.fillStyle = ball.color;
          ctx.fillRect(ball.x - ball.radius, ball.y - ball.radius, ball.radius * 2, ball.radius * 2);
        } else if (equippedBall === 'ball_shuriken') {
          // Spinning quad-blade shuriken
          ctx.save();
          ctx.translate(ball.x, ball.y);
          ctx.rotate(Date.now() * 0.02);
          ctx.fillStyle = ball.color;
          for (let sp = 0; sp < 4; sp++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(ball.radius * 1.4, 0);
            ctx.lineTo(ball.radius * 0.4, ball.radius * 0.4);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        } else if (equippedBall === 'ball_golden_coin') {
          ctx.fillStyle = '#eab308';
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#713f12';
          ctx.font = 'bold 8px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('$', ball.x, ball.y);
        } else if (equippedBall === 'ball_black_hole') {
          // Dark singularity core with glowing accretion disk
          const bgGrad = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, ball.radius * 1.5);
          bgGrad.addColorStop(0, '#000000');
          bgGrad.addColorStop(0.5, '#581c87');
          bgGrad.addColorStop(1, '#a855f7');
          ctx.fillStyle = bgGrad;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = ball.isFireball ? '#ffedd5' : '#ffffff';
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        if (ball.isStuck) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ball.x, ball.y);
          ctx.lineTo(ball.x, ball.y - 50);
          ctx.stroke();
        }

        ctx.restore();
      });

      // Render Particles
      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        const glow = p.glowColor || p.color;
        ctx.shadowColor = glow;
        ctx.shadowBlur = p.particleType === 'spark' ? 12 : p.particleType === 'smoke' ? 8 : 6;

        if (p.particleType === 'spark') {
          // Directional high-speed neon spark line / streak
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1.2, p.size * 0.8);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8);
          ctx.stroke();

          // Bright glowing pinpoint head
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.particleType === 'smoke') {
          // Soft billowing cloud / fireball puff
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(1, p.size));
          grad.addColorStop(0, p.color);
          grad.addColorStop(0.7, p.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, p.size), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.particleType === 'glitch') {
          // Digital pixel matrix voxel with high-tech outline
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        } else if (p.particleType === 'star') {
          // 4-point shining star cross
          ctx.translate(p.x, p.y);
          if (p.rotation !== undefined) ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.3, -p.size * 0.3);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 0.3, p.size * 0.3);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.3, p.size * 0.3);
          ctx.lineTo(-p.size, 0);
          ctx.lineTo(-p.size * 0.3, -p.size * 0.3);
          ctx.closePath();
          ctx.fill();
        } else if (p.particleType === 'goo') {
          // Slime / Acid viscous droplet
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#bef264';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (p.isShard || p.particleType === 'shard') {
          ctx.translate(p.x, p.y);
          if (p.rotation !== undefined) ctx.rotate(p.rotation);
          const aspect = p.aspectRatio || 0.6;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, (-p.size * aspect) / 2, p.size, p.size * aspect);
          ctx.strokeStyle = glow;
          ctx.lineWidth = 1;
          ctx.strokeRect(-p.size / 2, (-p.size * aspect) / 2, p.size, p.size * aspect);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Render Shockwaves
      shockwavesRef.current.forEach((sw) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Render Floating Texts
      floatingTextsRef.current.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 10;
        ctx.font = `bold ${Math.round(14 * ft.scale)}px 'Rajdhani', sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      // CRT Scanlines Shader
      if (crtScanlines) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let y = 0; y < h; y += 3) {
          ctx.fillRect(0, y, w, 1);
        }
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', updateDimensions);
    };
  }, [crtScanlines, equippedPalette, initLevel, triggerHaptic]);

  // Touch & Mouse Handlers for Paddle Movement
  const handlePointerDown = (e: React.PointerEvent) => {
    touchStateRef.current.isTouching = true;
    touchStateRef.current.lastTouchX = e.clientX;
    touchStateRef.current.activePointerId = e.pointerId;

    if (controlMode === 'touch-direct') {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x = e.clientX - rect.left;
        paddleRef.current.targetX = x - paddleRef.current.width / 2;
      }
    }

    handleAction();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!touchStateRef.current.isTouching) return;

    if (controlMode === 'touch-direct') {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x = e.clientX - rect.left;
        paddleRef.current.targetX = x - paddleRef.current.width / 2;
      }
    } else if (controlMode === 'relative-drag') {
      const deltaX = (e.clientX - touchStateRef.current.lastTouchX) * touchSensitivity;
      touchStateRef.current.lastTouchX = e.clientX;
      paddleRef.current.targetX += deltaX;
    }
  };

  const handlePointerUp = () => {
    touchStateRef.current.isTouching = false;
    touchStateRef.current.activePointerId = null;
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        paddleRef.current.targetX -= 45 * touchSensitivity;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        paddleRef.current.targetX += 45 * touchSensitivity;
      } else if (e.code === 'Space' || e.code === 'ArrowUp') {
        handleAction();
      } else if (e.code === 'KeyP') {
        togglePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAction, touchSensitivity]);

  const togglePause = () => {
    isPausedRef.current = !isPausedRef.current;
    setIsPaused(isPausedRef.current);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black flex flex-col justify-between overflow-hidden select-none font-['Rajdhani',sans-serif]"
    >
      {/* Savage Enemy Boss Roast Banner */}
      <SavageTauntBanner taunt={savageTaunt} onDismiss={handleDismissTaunt} />

      {/* Streamlined Minimal Non-Obstructing Top HUD */}
      <div className="z-20 flex items-center justify-between px-3 py-1 bg-slate-950/90 backdrop-blur-md border-b border-purple-500/30 text-white h-10">
        {/* Score & Controls */}
        <div className="flex items-center gap-2">
          <button
            id="btn-pause-game"
            onClick={togglePause}
            className="p-1 rounded-lg bg-purple-900/60 hover:bg-purple-800 text-purple-300 border border-purple-400/40"
            title="Pause Game"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-[8px] text-cyan-400 font-mono uppercase">SCORE</span>
            <span className="text-sm font-black font-['Orbitron',sans-serif] text-white">
              {(hudScore || 0).toLocaleString()}
            </span>
          </div>

          {(hudStreak || 0) > 1 && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-500/60 text-pink-300 text-[10px] font-bold animate-pulse">
              <Zap className="w-3 h-3 text-yellow-400" /> {hudStreak}x
            </div>
          )}
        </div>

        {/* Hyper Overdrive HUD Meter & Activator */}
        <div className="flex items-center gap-1.5">
          {isOverdriveActive ? (
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600/90 border border-yellow-300 text-yellow-200 text-[10px] font-black font-['Orbitron',sans-serif] animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.8)]">
              <span>🔥 OVERDRIVE</span>
              <span className="font-mono text-white bg-black/50 px-1 py-0.5 rounded text-[9px]">
                {overdriveTimeLeft}s
              </span>
            </div>
          ) : hudOverdriveMeter >= 100 ? (
            <button
              id="btn-trigger-overdrive"
              onClick={triggerOverdrive}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-500 via-pink-500 to-amber-500 border border-yellow-300 text-white text-[10px] font-black font-['Orbitron',sans-serif] animate-bounce shadow-[0_0_14px_rgba(244,63,94,0.9)] cursor-pointer"
            >
              🔥 OVERDRIVE!
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-900/40 border border-purple-500/30 text-[10px] font-mono text-purple-300">
              <span className="text-pink-400 font-bold">⚡</span>
              <div className="w-10 h-1 bg-black/60 rounded-full overflow-hidden border border-purple-500/40">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(0, hudOverdriveMeter))}%` }}
                />
              </div>
              <span className="text-[9px] text-cyan-300">{hudOverdriveMeter}%</span>
            </div>
          )}

          {/* Level Badge */}
          <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-cyan-300">
            <span className="px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-400/50 text-[10px] text-cyan-300">
              {mode === 'arcade'
                ? `SEC ${Math.ceil((currentLevelIndexRef.current + 1) / 5)} • LVL ${currentLevelIndexRef.current + 1}`
                : mode === 'invaders'
                ? `WAVE ${invaderWaveRef.current}`
                : mode === 'boss_rush'
                ? `BOSS ${currentLevelIndexRef.current + 1}/5`
                : hudLevelName}
            </span>
          </div>
        </div>

        {/* Lives Counter & Sound Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 bg-red-950/60 px-1.5 py-0.5 rounded border border-red-500/40">
            <span className="text-xs text-red-400">❤️</span>
            <span className="text-xs font-mono font-bold text-red-200">{hudLives || 0}</span>
          </div>

          <button
            id="btn-jukebox-toggle"
            onClick={() => setIsJukeboxOpen(true)}
            className="p-1 rounded-lg bg-pink-950/70 border border-pink-500/50 text-pink-300 hover:text-white hover:bg-pink-900 shadow-[0_0_8px_rgba(236,72,153,0.4)] flex items-center gap-1 text-[10px] font-mono font-bold"
            title="Synthwave Cassette Jukebox"
          >
            <Radio className="w-3 h-3 text-pink-400" />
            <span className="hidden md:inline">JUKEBOX</span>
          </button>

          <button
            id="btn-sound-toggle"
            onClick={() => {
              setIsMuted(!isMuted);
              if (!isMuted) synth.setVolumes(0, 0);
              else synth.setVolumes(0.8, 0.6);
            }}
            className="p-1 text-purple-300 hover:text-white"
            title="Toggle Sound"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Boss Health Bar Overlay (Every 5 Levels) */}
      {isBossLevel && bossHp && (
        <div className="z-20 px-4 py-1.5 bg-red-950/70 border-b border-red-500/40 flex flex-col items-center">
          <div className="flex justify-between w-full max-w-md text-[11px] font-mono text-red-300 font-bold mb-0.5">
            <span>⚠️ {bossHp.name || 'SECTOR BOSS'}</span>
            <span>
              {Math.max(
                0,
                Math.min(100, Math.round(((bossHp.current || 0) / Math.max(1, bossHp.max || 1)) * 100))
              )}
              % HP
            </span>
          </div>
          <div className="w-full max-w-md h-2 bg-black/80 rounded-full border border-red-500/50 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 transition-all duration-200"
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, ((bossHp.current || 0) / Math.max(1, bossHp.max || 1)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Active Buffs Floating Chips */}
      {(activeBuffs.length > 0 || activeSynergyList.length > 0) && (
        <div className="z-20 absolute top-16 left-4 flex flex-wrap gap-1.5 pointer-events-none max-w-sm">
          {activeSynergyList.map((syn) => (
            <span
              key={syn.id}
              style={{ borderColor: syn.color, color: syn.color }}
              className="px-2.5 py-0.5 rounded bg-black/90 border font-mono text-[11px] font-bold shadow-[0_0_12px_rgba(236,72,153,0.5)] flex items-center gap-1 animate-pulse"
            >
              ⚡ {syn.name}
            </span>
          ))}
          {activeBuffs.map((buff, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-400/60 text-[11px] font-mono text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
            >
              {buff}
            </span>
          ))}
        </div>
      )}

      {/* Active Cyber Run Perks Deck Chips */}
      {mode === 'cyber_run' && hudPerks.length > 0 && (
        <div className="z-20 absolute top-16 right-4 flex flex-col items-end gap-1 pointer-events-none max-w-xs">
          <div className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest">
            PERK DECK ({hudPerks.length})
          </div>
          <div className="flex flex-wrap justify-end gap-1">
            {hudPerks.map((perk) => (
              <span
                key={perk.id}
                className="px-2 py-0.5 rounded bg-black/85 border border-cyan-500/50 text-[10px] font-mono text-cyan-300 flex items-center gap-1 shadow-[0_0_8px_rgba(6,182,212,0.3)]"
              >
                <span>{perk.icon}</span>
                <span>{perk.name}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Synergy Announcement Banner */}
      {activeSynergyBanner && (
        <div className="z-30 absolute top-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl bg-black/90 border-2 border-pink-500 shadow-[0_0_30px_rgba(236,72,153,0.7)] flex flex-col items-center pointer-events-none animate-bounce">
          <div className="text-[11px] font-mono text-pink-400 font-bold tracking-widest uppercase">
            ⚡ POWER-UP SYNERGY ACTIVATED ⚡
          </div>
          <div className="text-xl font-black font-['Orbitron',sans-serif] text-white tracking-wider">
            {activeSynergyBanner.name}
          </div>
          <div className="text-xs text-purple-200 font-sans mt-0.5">
            {activeSynergyBanner.description}
          </div>
        </div>
      )}

      {/* Main Game Interactive Canvas Container */}
      <div ref={canvasContainerRef} className="relative flex-1 w-full min-h-0 overflow-hidden">
        <canvas
          id="arcade-game-canvas"
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block cursor-pointer touch-none"
        />
      </div>

      {/* On-Screen Touch Buttons (If button control mode is selected) */}
      {controlMode === 'buttons' && (
        <div className="z-20 flex justify-between items-center px-4 py-3 bg-purple-950/50 backdrop-blur-sm border-t border-purple-500/20">
          <button
            id="btn-move-left"
            onPointerDown={() => (paddleRef.current.targetX -= 40 * touchSensitivity)}
            className="p-4 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 active:bg-cyan-800"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <button
            id="btn-action-fire"
            onClick={handleAction}
            className="px-8 py-3 rounded-xl bg-pink-600 border border-pink-400 text-white font-bold tracking-widest active:scale-95"
          >
            FIRE / LAUNCH
          </button>

          <button
            id="btn-move-right"
            onPointerDown={() => (paddleRef.current.targetX += 40 * touchSensitivity)}
            className="p-4 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 active:bg-cyan-800"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      )}

      {/* Level Transition Progression Modal */}
      {levelTransition && (
        <LevelTransitionModal
          levelCleared={levelTransition.levelCleared}
          nextLevel={levelTransition.nextLevel}
          score={levelTransition.score}
          creditsEarned={levelTransition.creditsEarned}
          maxStreak={levelTransition.maxStreak}
          onContinue={() => {
            const nextLvl = levelTransition.nextLevel - 1;
            setLevelTransition(null);
            initLevel(nextLvl);
          }}
          triggerHaptic={triggerHaptic}
        />
      )}

      {/* 80s Cheesy Troll Victory Modal (Triggered on Level 25 Clear) */}
      {trollModalData && (
        <TrollVictoryModal
          score={trollModalData.score}
          creditsEarned={trollModalData.creditsEarned}
          maxStreak={trollModalData.maxStreak}
          onContinueToOvertime={() => {
            setTrollModalData(null);
            isTransitioningRef.current = false;
            initLevel(25); // Launch infinite Sector 26!
          }}
          onReturnToMenu={() => {
            setTrollModalData(null);
            isTransitioningRef.current = false;
            onExit();
          }}
        />
      )}

      {/* Rogue-Lite Cyber Run Sector Draft Modal */}
      {draftModalData && (
        <CyberRunDraftModal
          isOpen={true}
          sector={draftModalData.sector}
          choices={draftModalData.choices}
          activePerks={draftModalData.activePerks}
          rerollsLeft={draftModalData.rerollsLeft}
          onSelectPerk={(perk) => {
            cyberPerksRef.current.push(perk);
            setHudPerks([...cyberPerksRef.current]);
            if (perk.id === 'perk_bionic_plating') {
              powerUpTimersRef.current.shieldHits = 3;
            }
            synth.playLevelClear();
            triggerHaptic('heavy');
            setDraftModalData(null);
            isTransitioningRef.current = false;
            cyberRunSectorRef.current++;
            initLevel(cyberRunSectorRef.current - 1);
          }}
          onReroll={() => {
            if (draftRerollsRef.current <= 0) return;
            draftRerollsRef.current--;
            const newChoices = getRandomPerkDraft(cyberPerksRef.current.map((p) => p.id));
            setDraftModalData((prev) =>
              prev
                ? {
                    ...prev,
                    choices: newChoices,
                    rerollsLeft: draftRerollsRef.current,
                  }
                : null
            );
            synth.playButtonClick();
          }}
        />
      )}

      {/* Real-Time Achievement Unlock Toast Notification */}
      <AchievementToast
        achievement={activeAchievementToast}
        onClose={() => setActiveAchievementToast(null)}
      />

      {/* Pause Modal */}
      {isPaused && (
        <div className="z-30 absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
          <div className="p-8 rounded-2xl bg-purple-950/80 border border-purple-500/50 max-w-sm w-full shadow-[0_0_40px_rgba(236,72,153,0.3)]">
            <h2 className="text-3xl font-black font-['Orbitron',sans-serif] text-cyan-400 mb-2">
              GAME PAUSED
            </h2>
            <p className="text-sm text-purple-300 font-mono mb-6">
              Sector status frozen in time warp
            </p>

            <div className="flex flex-col gap-3">
              <button
                id="btn-resume-game"
                onClick={togglePause}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold tracking-wider uppercase shadow-[0_0_20px_rgba(6,182,212,0.5)]"
              >
                RESUME PLAY
              </button>

              <button
                id="btn-restart-level"
                onClick={() => {
                  initLevel(currentLevelIndexRef.current);
                  togglePause();
                }}
                className="w-full py-3 rounded-xl bg-purple-900/60 border border-purple-500/40 text-purple-200 font-bold tracking-wider uppercase hover:bg-purple-800"
              >
                RESTART SECTOR
              </button>

              <button
                id="btn-exit-to-menu"
                onClick={onExit}
                className="w-full py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-semibold tracking-wider hover:bg-slate-800"
              >
                ABORT TO MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feature 5: In-Game 80s Synthwave Cassette Deck Jukebox */}
      <SynthwaveJukebox
        isOpen={isJukeboxOpen}
        onClose={() => setIsJukeboxOpen(false)}
      />
    </div>
  );
};
