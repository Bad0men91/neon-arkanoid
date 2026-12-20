import React, { useRef, useEffect, useState, useCallback } from 'react';
import { PlayerProfile, GameMode, PowerUpType, GameSettings, Brick } from '../types';
import { synth } from '../audio/synthEngine';
import { renderCustomPaddle, PADDLE_SHAPES, PADDLE_SKINS, PADDLE_ATTACHMENTS, PADDLE_AURAS } from '../game/cosmetics';
import { ARCADE_LEVELS, getCampaignLevel, createBricksForLevel } from '../game/levels';
import { renderLevelBackground, initBackgroundState, BackgroundState } from '../game/backgroundRenderer';
import { SavageTauntBanner } from './SavageTauntBanner';
import { SavageTaunt, getSavageLevelTaunt, getSavageDeathTaunt, getSavageVictoryTaunt } from '../game/savageTaunts';
import {
  ArrowLeft,
  Users,
  Copy,
  Check,
  Zap,
  Shield,
  Flame,
  Bot,
  Trophy,
  Sparkles,
  Share2,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Target,
  Heart,
  Send,
  Sliders,
  Infinity,
  Award,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CoopGameViewProps {
  profile: PlayerProfile;
  settings?: GameSettings;
  roomCode?: string;
  onBack: () => void;
  onSubmitScore: (score: number, mode: GameMode, level: number, maxStreak: number, partnerName?: string) => void;
  onRecordStats: (bricks: number, powerUps: number) => void;
  onAddCredits: (amount: number) => void;
  onAddPilotXp: (amount: number) => void;
  onOpenFriendsDirectory?: () => void;
  triggerHaptic?: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface BouncingCombatText {
  id: string;
  text: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  color: string;
  alpha: number;
  scale: number;
  bounceCount: number;
}

interface CoopPowerUp {
  id: string;
  type: PowerUpType;
  x: number;
  y: number;
  icon: string;
  size: number;
  duration: number;
  vy: number;
  color: string;
}

interface CoopLaser {
  id: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  playerNum: 1 | 2;
}

interface Missile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  color: string;
}

interface HazardBullet {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

interface BallEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  isStuck: boolean;
  stuckOffset: number;
  stuckPlayer: 1 | 2;
  color: string;
  isFireball: boolean;
  isQuantum: boolean;
  trail: { x: number; y: number; alpha: number }[];
}

export interface AiWingmanProfile {
  id: string;
  name: string;
  callsign: string;
  avatar: string;
  rankTitle: string;
  rankBadge: string;
  personalityType: 'ROGUE' | 'SENTINEL' | 'SUPPORT' | 'TRICKSTER' | 'BERSERKER';
  trait: string;
  traitDescription: string;
  skin: string;
  shape: string;
  attachment: string;
  aura: string;
  reactionDelayFrames: number;
  aimJitter: number;
  mistakeChance: number;
  laserAggressiveness: number;
  synergyBonusMultiplier: number;
}

// Procedural AI Pilot Generator with rich distinct personalities
function generateUniqueAiWingman(forcedPersonality?: AiWingmanProfile['personalityType']): AiWingmanProfile {
  const CALLSIGNS = [
    'VALKYRIE-7',
    'CYBER-GHOST',
    'NEO-VIPER',
    'SYNTH-TITAN',
    'VECTOR-ACE',
    'AURORA-9',
    'CHRONO-PILOT',
    'PHOENIX-PRIME',
    'SHADOW-RUNNER',
    'GLITCH-BLADE',
    'STAR-DEFENDER',
    'NOVA-STRIKER',
    'ZERO-COOL',
    'NIGHT-HAWK',
    'COSMIC-WOLF',
    'QUANTUM-FOX',
    'RAZOR-WING',
    'APEX-HUNTER',
  ];
  const AVATARS = ['🤖', '🛸', '⚡', '🦅', '🦊', '🐉', '👾', '🎯', '🚀', '🔮', '🦁', '🐺'];
  const RANKS = [
    { title: 'WING COMMANDER', badge: '🎖️ L12' },
    { title: 'CYBER ACE', badge: '⭐ L15' },
    { title: 'FLIGHT CAPTAIN', badge: '🏅 L18' },
    { title: 'DUALITY MASTER', badge: '👑 L22' },
    { title: 'HYPER VANGUARD', badge: '💎 L25' },
  ];

  const PERSONALITY_CONFIGS: Record<
    AiWingmanProfile['personalityType'],
    {
      trait: string;
      desc: string;
      laserAgg: number;
      synergy: number;
      delay: number;
      mistake: number;
    }
  > = {
    ROGUE: {
      trait: '🔥 ROGUE MAVERICK',
      desc: 'Independent trick-shot artist! Bold ricochets, rogue banter & aggressive lasers.',
      laserAgg: 1.4,
      synergy: 1.1,
      delay: 4,
      mistake: 0.08,
    },
    SENTINEL: {
      trait: '🛡️ TACTICAL SENTINEL',
      desc: 'Disciplined defender! Obeys tactical orders, sweeps the line & intercepts corner hazards.',
      laserAgg: 0.85,
      synergy: 1.3,
      delay: 3,
      mistake: 0.03,
    },
    SUPPORT: {
      trait: '⚡ OVERDRIVE CATALYST',
      desc: 'Synergy specialist! Rescues power-up capsules & charges Supernova 35% faster.',
      laserAgg: 1.0,
      synergy: 1.45,
      delay: 4,
      mistake: 0.05,
    },
    TRICKSTER: {
      trait: '🔮 QUANTUM TRICKSTER',
      desc: 'Angles balls into cluster nodes, explosive TNTs & void anomalies.',
      laserAgg: 1.1,
      synergy: 1.2,
      delay: 5,
      mistake: 0.06,
    },
    BERSERKER: {
      trait: '💥 HYPER BERSERKER',
      desc: 'Max velocity laser cannonades, aggressive edge cuts and high-speed passes.',
      laserAgg: 1.6,
      synergy: 1.15,
      delay: 3,
      mistake: 0.07,
    },
  };

  const personalityKeys: AiWingmanProfile['personalityType'][] = [
    'ROGUE',
    'SENTINEL',
    'SUPPORT',
    'TRICKSTER',
    'BERSERKER',
  ];
  const chosenType = forcedPersonality || personalityKeys[Math.floor(Math.random() * personalityKeys.length)];
  const cfg = PERSONALITY_CONFIGS[chosenType];

  const callsign = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  const rank = RANKS[Math.floor(Math.random() * RANKS.length)];

  const shape = PADDLE_SHAPES[Math.floor(Math.random() * PADDLE_SHAPES.length)]?.id || 'shape_twin_hull';
  const skin = PADDLE_SKINS[Math.floor(Math.random() * PADDLE_SKINS.length)]?.id || 'skin_delorean_grid';
  const attachment = PADDLE_ATTACHMENTS[Math.floor(Math.random() * PADDLE_ATTACHMENTS.length)]?.id || 'attach_wings';
  const aura = PADDLE_AURAS[Math.floor(Math.random() * PADDLE_AURAS.length)]?.id || 'aura_tesla_lightning';

  return {
    id: `ai_${Date.now()}_${Math.random()}`,
    name: `AI WINGMAN [${callsign}]`,
    callsign,
    avatar,
    rankTitle: rank.title,
    rankBadge: rank.badge,
    personalityType: chosenType,
    trait: cfg.trait,
    traitDescription: cfg.desc,
    shape,
    skin,
    attachment,
    aura,
    reactionDelayFrames: cfg.delay,
    aimJitter: (Math.random() - 0.5) * 14,
    mistakeChance: cfg.mistake,
    laserAggressiveness: cfg.laserAgg,
    synergyBonusMultiplier: cfg.synergy,
  };
}

export const CoopGameView: React.FC<CoopGameViewProps> = ({
  profile,
  settings = {
    crtScanlines: true,
    screenShake: true,
    hapticFeedback: true,
    touchSensitivity: 1,
    controlMode: 'touch-direct',
    sfxVolume: 0.8,
    bgmVolume: 0.5,
    autoLaunchBall: false,
    speedMultiplier: 1,
    laserAutoFire: false,
  },
  roomCode = '',
  onBack,
  onSubmitScore,
  onRecordStats,
  onAddCredits,
  onAddPilotXp,
  triggerHaptic,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bgStateRef = useRef<BackgroundState>(initBackgroundState(480, 720));

  // Generated Unique AI Wingman per match
  const [aiWingman, setAiWingman] = useState<AiWingmanProfile>(() => generateUniqueAiWingman());

  // Network & Lobby State
  const [lobbyTab, setLobbyTab] = useState<'ai' | 'room'>('ai');
  const [activeRoomCode, setActiveRoomCode] = useState<string>(
    roomCode || `COOP-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [playerNum, setPlayerNum] = useState<1 | 2>(1);
  const [players, setPlayers] = useState<
    {
      playerNum: 1 | 2;
      name: string;
      callsign: string;
      avatar: string;
      skin: string;
      shape?: string;
      aura: string;
      attachment: string;
    }[]
  >([]);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [copiedCode, setCopiedCode] = useState(false);
  const [aiWingmanEnabled, setAiWingmanEnabled] = useState(true);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const wsRef = useRef<WebSocket | null>(null);

  // Match State
  const [gameStarted, setGameStarted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [level, setLevel] = useState(1);
  const [levelName, setLevelName] = useState('SECTOR 01: NEON HORIZON');
  const [combo, setCombo] = useState(0);
  const [synergyMeter, setSynergyMeter] = useState(0);
  const [bossHp, setBossHp] = useState<{ current: number; max: number; name: string } | null>(null);
  const [lastPing, setLastPing] = useState<{ sender: string; text: string; color: string } | null>(null);
  const [customMsgInput, setCustomMsgInput] = useState('');
  const [savageTaunt, setSavageTaunt] = useState<SavageTaunt | null>(null);
  const levelTauntShownRef = useRef<number>(-1);
  const handleDismissTaunt = useCallback(() => {
    setSavageTaunt(null);
  }, []);

  // Sector Complete Modal / Fanfare
  const [sectorPassModal, setSectorPassModal] = useState<{
    isOpen: boolean;
    sectorNum: number;
    sectorName: string;
    scoreEarned: number;
    bricksCleared: number;
    synergyRating: string;
    aiRemark: string;
    countdown: number;
  } | null>(null);

  // Simulation Refs
  const gameStateRef = useRef<{
    p1: { x: number; targetX: number; width: number; height: number; laserTimer: number; stickyTimer: number; isFiringLaser: boolean; expandTimer: number };
    p2: { x: number; targetX: number; width: number; height: number; laserTimer: number; stickyTimer: number; isFiringLaser: boolean; expandTimer: number; aiTargetDelayHistory: number[]; aiJitterOffset: number; aiLaserCooldown: number };
    balls: BallEntity[];
    bricks: Brick[];
    powerUps: CoopPowerUp[];
    lasers: CoopLaser[];
    missiles: Missile[];
    hazards: HazardBullet[];
    particles: Particle[];
    combatTexts: BouncingCombatText[];
    defenseShieldActive: boolean;
    defenseShieldHp: number;
    shakeIntensity: number;
    shakeDecay: number;
    score: number;
    lives: number;
    level: number;
    combo: number;
    maxCombo: number;
    synergy: number;
    bricksDestroyedInSector: number;
    frameCounter: number;
  }>({
    p1: { x: 120, targetX: 120, width: 88, height: 14, laserTimer: 0, stickyTimer: 0, isFiringLaser: false, expandTimer: 0 },
    p2: { x: 260, targetX: 260, width: 88, height: 14, laserTimer: 0, stickyTimer: 0, isFiringLaser: false, expandTimer: 0, aiTargetDelayHistory: [], aiJitterOffset: 0, aiLaserCooldown: 0 },
    balls: [],
    bricks: [],
    powerUps: [],
    lasers: [],
    missiles: [],
    hazards: [],
    particles: [],
    combatTexts: [],
    defenseShieldActive: false,
    defenseShieldHp: 0,
    shakeIntensity: 0,
    shakeDecay: 0.9,
    score: 0,
    lives: 5,
    level: 1,
    combo: 0,
    maxCombo: 0,
    synergy: 0,
    bricksDestroyedInSector: 0,
    frameCounter: 0,
  });

  // Spawn Combat Floating Text with Bouncing Physics
  const spawnCombatText = (x: number, y: number, text: string, color = '#22d3ee', scale = 1.0) => {
    gameStateRef.current.combatTexts.push({
      id: `ct_${Date.now()}_${Math.random()}`,
      text,
      x,
      y,
      vx: (Math.random() - 0.5) * 3,
      vy: -4 - Math.random() * 2,
      gravity: 0.2,
      color,
      alpha: 1.0,
      scale,
      bounceCount: 0,
    });
  };

  // Trigger Screen Shake
  const addScreenShake = (intensity = 6) => {
    if (settings.screenShake) {
      gameStateRef.current.shakeIntensity = Math.min(22, gameStateRef.current.shakeIntensity + intensity);
    }
  };

  // Spawn Particle Bursts
  const spawnExplosion = (x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 1.5;
      gameStateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 3 + 1,
        color,
        alpha: 1,
        life: 0,
        maxLife: Math.floor(Math.random() * 25 + 15),
      });
    }
  };

// High-Density Co-Op Sector Brick Generator
function generateCoopSectorBricks(
  lvlIndex: number,
  arenaWidth: number,
  arenaHeight: number
): Brick[] {
  // Co-op 2-player mode requires high brick density (11-13 columns, 8-10 rows, 70-110 bricks)
  const cols = 11;
  const rows = Math.min(10, 8 + Math.floor((lvlIndex - 1) / 4));
  const paddingTop = 76;
  const paddingSide = 10;
  const availableWidth = arenaWidth - paddingSide * 2;
  const brickGap = 3;
  const brickWidth = (availableWidth - (cols - 1) * brickGap) / cols;
  const brickHeight = Math.min(19, (arenaHeight * 0.43) / rows);

  const themeColors = [
    { c: '#ef4444', g: '#f87171' }, // Red
    { c: '#3b82f6', g: '#60a5fa' }, // Blue
    { c: '#10b981', g: '#34d399' }, // Green
    { c: '#ec4899', g: '#f472b6' }, // Pink
    { c: '#06b6d4', g: '#22d3ee' }, // Cyan
    { c: '#f59e0b', g: '#fbbf24' }, // Amber
    { c: '#a855f7', g: '#c084fc' }, // Purple
    { c: '#f97316', g: '#fb923c' }, // Orange
  ];

  const bricks: Brick[] = [];
  const isBoss = lvlIndex % 5 === 0;

  for (let r = 0; r < rows; r++) {
    const rowColor = themeColors[(r + lvlIndex) % themeColors.length];
    for (let c = 0; c < cols; c++) {
      // Shape patterns: keep formations full and dense for high action
      const isCornerCut = r === 0 && (c === 0 || c === cols - 1) && lvlIndex % 2 === 0;
      const isBottomCut = r === rows - 1 && (c === 0 || c === cols - 1 || c === Math.floor(cols / 2)) && lvlIndex % 3 === 0;
      if (isCornerCut || isBottomCut) continue;

      const x = paddingSide + c * (brickWidth + brickGap);
      const y = paddingTop + r * (brickHeight + brickGap);

      let type: Brick['type'] = 'normal';
      let hits = 1;
      let points = 100 + lvlIndex * 15;
      let color = rowColor.c;
      let glowColor = rowColor.g;
      let powerDrop: PowerUpType | undefined;

      // Special Co-op Tactical Formations:
      if (isBoss && r < 2 && c >= 3 && c <= cols - 4) {
        type = 'boss';
        hits = 4 + Math.floor(lvlIndex / 5);
        points = 800;
        color = '#fbbf24';
        glowColor = '#f59e0b';
      } else if ((r === 1 || r === 3) && (c === 2 || c === cols - 3)) {
        // Dual-flank Coin Stashes for P1 and P2
        type = 'coin';
        points = 400;
        color = '#eab308';
        glowColor = '#facc15';
        powerDrop = 'COIN';
      } else if ((r === 2 || r === 4) && (c === 0 || c === cols - 1 || c === Math.floor(cols / 2))) {
        // Explosive TNT Blocks for chain explosions
        type = 'explosive';
        points = 250;
        color = '#ff0055';
        glowColor = '#ff3377';
        powerDrop = (r + c + lvlIndex) % 2 === 0 ? 'BOMB' : 'MULTIBALL';
      } else if (r === 0 && (c === 2 || c === cols - 3)) {
        // Shield Battery
        type = 'shield_barrier';
        hits = 1;
        points = 300;
        color = '#06b6d4';
        glowColor = '#22d3ee';
        powerDrop = 'SHIELD';
      } else if (r % 3 === 1 && (c === 1 || c === cols - 2)) {
        // Armored Brick
        type = 'armored';
        hits = 2;
        points = 220;
        color = '#94a3b8';
        glowColor = '#cbd5e1';
      } else {
        // High rate of co-op power-ups for maximum 2-player fun
        const seedVal = (r * 13 + c * 37 + lvlIndex * 101) % 100;
        if (seedVal < 18) {
          const drops: PowerUpType[] = [
            'MULTIBALL',
            'EXPAND',
            'LASER',
            'FIREBALL',
            'MISSILE_BARRAGE',
            'QUANTUM_SPLIT',
            'QUAD_CANNONS',
            'CHRONO_DILATION',
          ];
          powerDrop = drops[(r + c + lvlIndex) % drops.length];
        }
      }

      bricks.push({
        id: `coop_b_${lvlIndex}_${r}_${c}`,
        x,
        y,
        width: brickWidth,
        height: brickHeight,
        row: r,
        col: c,
        hitsLeft: hits,
        maxHits: hits,
        points,
        color,
        glowColor,
        type,
        powerUpDrop: powerDrop,
      });
    }
  }

  return bricks;
}

  // Build / Load Campaign Sector in Co-op
  const loadSectorLevel = useCallback((lvlIndex: number) => {
    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : 480;
    const h = canvas ? canvas.height : 720;
    const cfg = getCampaignLevel(lvlIndex);
    const bricks = generateCoopSectorBricks(lvlIndex, w, h);

    gameStateRef.current.bricks = bricks;
    gameStateRef.current.level = lvlIndex;
    gameStateRef.current.bricksDestroyedInSector = 0;
    setLevel(lvlIndex);
    setLevelName(cfg.name.toUpperCase());

    // Check if boss level
    if (cfg.isBossLevel) {
      setBossHp({
        current: 50 + lvlIndex * 15,
        max: 50 + lvlIndex * 15,
        name: `SECTOR OVERLORD // PROTOCOL-${lvlIndex}`,
      });
    } else {
      setBossHp(null);
    }

    // Trigger enemy AI taunt ONCE per sector level on entering
    if (levelTauntShownRef.current !== lvlIndex) {
      levelTauntShownRef.current = lvlIndex;
      const taunt = getSavageLevelTaunt(lvlIndex, cfg.isBossLevel);
      setSavageTaunt(taunt);
    }

    // Reset ball
    gameStateRef.current.balls = [
      {
        id: 'ball_init_1',
        x: w * 0.35,
        y: h - 90,
        vx: 3,
        vy: -5.5,
        radius: 6,
        speed: 6.2,
        isStuck: false,
        stuckOffset: 0,
        stuckPlayer: 1,
        color: '#ffffff',
        isFireball: false,
        isQuantum: false,
        trail: [],
      },
      {
        id: 'ball_init_2',
        x: w * 0.65,
        y: h - 90,
        vx: -3,
        vy: -5.5,
        radius: 6,
        speed: 6.2,
        isStuck: false,
        stuckOffset: 0,
        stuckPlayer: 2,
        color: '#38bdf8',
        isFireball: false,
        isQuantum: false,
        trail: [],
      },
    ];

    // Reset paddles
    const padW = Math.min(95, w * 0.22);
    gameStateRef.current.p1.width = padW;
    gameStateRef.current.p2.width = padW;
    gameStateRef.current.p1.x = w * 0.25 - padW / 2;
    gameStateRef.current.p1.targetX = w * 0.25 - padW / 2;
    gameStateRef.current.p2.x = w * 0.75 - padW / 2;
    gameStateRef.current.p2.targetX = w * 0.75 - padW / 2;
  }, []);

  // Initialize Match
  const startCoopMatch = () => {
    synth.playIntroFanfare();
    triggerHaptic?.('heavy');
    const newAi = generateUniqueAiWingman();
    setAiWingman(newAi);

    gameStateRef.current.score = 0;
    gameStateRef.current.lives = 5;
    gameStateRef.current.combo = 0;
    gameStateRef.current.synergy = 0;
    setScore(0);
    setLives(5);
    setCombo(0);
    setSynergyMeter(0);
    setIsGameOver(false);
    setIsVictory(false);
    setSectorPassModal(null);

    loadSectorLevel(1);
    setGameStarted(true);
  };

  // Next Sector Advance
  const advanceToNextSector = () => {
    const nextLvl = gameStateRef.current.level + 1;
    setSectorPassModal(null);
    synth.playIntroFanfare();
    triggerHaptic?.('heavy');

    // Grant +1 Life every 15 levels
    if (nextLvl % 15 === 0) {
      gameStateRef.current.lives += 1;
      setLives(gameStateRef.current.lives);
      spawnCombatText(canvasRef.current?.width ? canvasRef.current.width / 2 : 240, 200, '❤️ +1 EXTRA LIFE AWARDED!', '#f43f5e', 1.4);
    }

    loadSectorLevel(nextLvl);
    spawnCombatText(canvasRef.current?.width ? canvasRef.current.width / 2 : 240, 160, `WARP COMPLETE: SECTOR ${nextLvl}!`, '#22d3ee', 1.5);
  };

  // Co-Op Synergy Supernova Blast
  const triggerCoopSupernova = () => {
    if (gameStateRef.current.synergy < 100) return;
    gameStateRef.current.synergy = 0;
    setSynergyMeter(0);
    synth.playSuperJackpot();
    triggerHaptic?.('heavy');
    addScreenShake(18);

    const w = canvasRef.current ? canvasRef.current.width : 480;
    const h = canvasRef.current ? canvasRef.current.height : 720;

    // Destroy random 50% of active bricks
    gameStateRef.current.bricks.forEach((b) => {
      if (b.hitsLeft > 0 && b.type !== 'unbreakable' && Math.random() < 0.55) {
        b.hitsLeft = 0;
        spawnExplosion(b.x + b.width / 2, b.y + b.height / 2, b.color, 16);
        gameStateRef.current.score += b.points * 2;
      }
    });
    setScore(gameStateRef.current.score);

    spawnCombatText(w / 2, h * 0.4, '⭐ CO-OP SUPERNOVA OVERDRIVE! ⭐', '#eab308', 2.0);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
  };

  // Setup Canvas & Resize Observer
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);
      if (w > 0 && h > 0) {
        canvas.width = w;
        canvas.height = h;
        bgStateRef.current = initBackgroundState(w, h);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Main Co-Op Game Loop (Physics, AI, Abilities, Voids, Shields & Rendering)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const gameLoop = (timestamp: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const state = gameStateRef.current;
      state.frameCounter++;

      // 1. Dynamic Animated Level Background
      renderLevelBackground(
        ctx,
        w,
        h,
        state.level - 1,
        'coop',
        profile.equippedTheme || 'theme_neon_synth',
        bgStateRef.current,
        {
          streak: Math.max(1, Math.floor(state.combo / 3)),
          combo: state.combo,
          shake: state.shakeIntensity,
          isOverdrive: state.synergy >= 100,
          destructionsCount: state.bricksDestroyedInSector,
        }
      );

      // CRT Scanlines
      if (settings.crtScanlines) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let y = 0; y < h; y += 4) {
          ctx.fillRect(0, y, w, 1.5);
        }
      }

      // Screen Shake
      ctx.save();
      if (state.shakeIntensity > 0.5) {
        const ox = (Math.random() - 0.5) * state.shakeIntensity;
        const oy = (Math.random() - 0.5) * state.shakeIntensity;
        ctx.translate(ox, oy);
        state.shakeIntensity *= state.shakeDecay;
      }

      // 2. Active Brick Mechanics (Regen, Spitters, Voids)
      if (gameStarted && !isGameOver && !isVictory && !isPaused && !sectorPassModal?.isOpen) {
        state.bricks.forEach((brick) => {
          if (brick.hitsLeft <= 0) return;

          // Nanite Regeneration
          if (brick.type === 'nanite_regen' && state.frameCounter % 540 === 0) {
            if (brick.hitsLeft < brick.maxHits) {
              brick.hitsLeft++;
              spawnCombatText(brick.x + brick.width / 2, brick.y, '+1 REGEN ⚙️', '#10b981', 1.0);
            }
          }

          // Alien Goo Regeneration
          if (brick.type === 'alien_goo' && state.frameCounter % 480 === 0) {
            if (brick.hitsLeft < brick.maxHits) {
              brick.hitsLeft++;
              spawnCombatText(brick.x + brick.width / 2, brick.y, '+1 BIO REGEN ☣️', '#84cc16', 1.0);
            }
          }

          // Phase Hologram Solid / Ghost Oscillation
          if (brick.type === 'phase_hologram') {
            brick.isPhaseVisible = (state.frameCounter % 240) < 160;
          }

          // Turret Spitter / Laser Turret Hazard Projectiles
          if (brick.type === 'turret_spitter' || brick.type === 'laser_turret') {
            if (brick.turretCooldown && brick.turretCooldown > 0) {
              brick.turretCooldown--;
            } else {
              brick.turretCooldown = 180 + Math.floor(Math.random() * 120);
              state.hazards.push({
                id: `haz_${Date.now()}_${Math.random()}`,
                x: brick.x + brick.width / 2,
                y: brick.y + brick.height + 4,
                vx: (Math.random() - 0.5) * 1.5,
                vy: 3.5,
                radius: 4,
                color: brick.type === 'laser_turret' ? '#f43f5e' : '#fb7185',
              });
              synth.playLaserShot();
            }
          }

          // Quantum Void Gravity Well Effect on nearby balls
          if (brick.type === 'quantum_warp') {
            const bCenterX = brick.x + brick.width / 2;
            const bCenterY = brick.y + brick.height / 2;
            state.balls.forEach((ball) => {
              const dx = bCenterX - ball.x;
              const dy = bCenterY - ball.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 85 && dist > 10) {
                // Apply slight gravitational curve
                const pull = 0.14 / (dist / 35);
                ball.vx += (dx / dist) * pull;
                ball.vy += (dy / dist) * pull;
              }
            });
          }
        });

        // 3. Intelligent Dynamic AI Wingman Control Logic
        if (aiWingmanEnabled && playerNum === 1) {
          const p2 = state.p2;

          // Auto-launch any ball stuck on AI paddle after brief hesitation
          state.balls.forEach((b) => {
            if (b.isStuck && b.stuckPlayer === 2) {
              if (Math.random() < 0.08) {
                b.isStuck = false;
                b.vy = -6.5;
                b.vx = (Math.random() - 0.5) * 5;
                synth.playPaddleHit(0);
              }
            }
          });

          // Track danger balls across the ENTIRE arena (prioritize balls heading towards bottom and closest to missing)
          let bestBall: BallEntity | null = null;
          let highestThreat = -Infinity;

          state.balls.forEach((b) => {
            if (b.vy > 0) {
              // Predict x intercept at paddle baseline (h - 60)
              const timeToReach = (h - 60 - b.y) / b.vy;
              let predictedX = b.x + b.vx * timeToReach;
              // Bounce prediction off side walls
              while (predictedX < 0 || predictedX > w) {
                if (predictedX < 0) predictedX = -predictedX;
                if (predictedX > w) predictedX = 2 * w - predictedX;
              }

              // Threat rating: low y + high speed + distance from player 1
              const p1DistToLanding = Math.abs(state.p1.x + state.p1.width / 2 - predictedX);
              const threat = (b.y / h) * 100 + (p1DistToLanding > 90 ? 50 : 0);

              if (threat > highestThreat) {
                highestThreat = threat;
                bestBall = b;
              }
            }
          });

          // Strategy-specific targeting:
          if (bestBall) {
            const bb = bestBall as BallEntity;
            const timeToReach = Math.max(1, (h - 60 - bb.y) / bb.vy);
            let predictedX = bb.x + bb.vx * timeToReach;
            while (predictedX < 0 || predictedX > w) {
              if (predictedX < 0) predictedX = -predictedX;
              if (predictedX > w) predictedX = 2 * w - predictedX;
            }

            p2.aiTargetDelayHistory.push(predictedX);
            if (p2.aiTargetDelayHistory.length > aiWingman.reactionDelayFrames) {
              const delayedX = p2.aiTargetDelayHistory.shift() || predictedX;

              // Personality-based hit angle adjustments
              let angleOffset = 0;
              if (aiWingman.personalityType === 'ROGUE' || aiWingman.personalityType === 'BERSERKER') {
                // Aggressive angled cut shots using paddle edge
                angleOffset = Math.sin(state.frameCounter * 0.05) * (p2.width * 0.38);
              } else if (aiWingman.personalityType === 'SENTINEL') {
                // Centered safe hits
                angleOffset = (Math.random() - 0.5) * 4;
              } else if (aiWingman.personalityType === 'TRICKSTER') {
                // Unpredictable dynamic ricochets
                angleOffset = (Math.sin(state.frameCounter * 0.1) - 0.5) * (p2.width * 0.3);
              }

              // Mistake factor on ultra-fast balls
              const isHighSpeed = bb.speed > 9.5;
              const mistakeFactor = isHighSpeed && Math.random() < aiWingman.mistakeChance ? (Math.random() - 0.5) * 40 : 0;

              // Target coordinate across full arena
              p2.targetX = Math.max(
                4,
                Math.min(w - p2.width - 4, delayedX - p2.width / 2 + angleOffset + mistakeFactor)
              );
            }
          } else if (state.powerUps.length > 0 && (aiWingman.personalityType === 'SUPPORT' || Math.random() < 0.7)) {
            // Chase falling tactical powerups when no balls are in immediate danger
            const nearPowerUp = state.powerUps.reduce((prev, curr) => (curr.y > prev.y ? curr : prev), state.powerUps[0]);
            if (nearPowerUp && nearPowerUp.y > 60) {
              p2.targetX = Math.max(4, Math.min(w - p2.width - 4, nearPowerUp.x - p2.width / 2));
            }
          } else {
            // Smooth tactical patrol across right/center quadrant
            const patrolBase = aiWingman.personalityType === 'SUPPORT' ? state.p1.x + 80 : w * 0.65;
            p2.targetX = Math.max(4, Math.min(w - p2.width - 4, patrolBase + Math.sin(state.frameCounter * 0.03) * 50 - p2.width / 2));
          }

          // AI Laser Cannonade Volleys
          if (p2.laserTimer > 0) {
            if (p2.aiLaserCooldown > 0) {
              p2.aiLaserCooldown--;
            } else {
              p2.aiLaserCooldown = Math.floor(16 / aiWingman.laserAggressiveness);
              state.lasers.push(
                { id: `ai_l1_${Date.now()}`, x: p2.x + 8, y: h - 75, vy: -12, color: '#f43f5e', playerNum: 2 },
                { id: `ai_l2_${Date.now()}`, x: p2.x + p2.width - 8, y: h - 75, vy: -12, color: '#f43f5e', playerNum: 2 }
              );
              synth.playLaserShot();
            }
          }
        }
      }

      // Smooth Paddle Movement (P1 & P2) - FULL SCREEN PASS-THROUGH
      const p1 = state.p1;
      const p2 = state.p2;
      p1.x += (p1.targetX - p1.x) * 0.34;
      p2.x += (p2.targetX - p2.x) * 0.30;

      // Both paddles can freely traverse the entire width of the arena without artificial boundary blocks
      p1.x = Math.max(4, Math.min(w - p1.width - 4, p1.x));
      p2.x = Math.max(4, Math.min(w - p2.width - 4, p2.x));

      const p1Y = h - 60;
      const p2Y = h - 60;

      // 4. Update Hazard Projectiles
      if (gameStarted && !isGameOver && !isVictory && !isPaused) {
        for (let hIdx = state.hazards.length - 1; hIdx >= 0; hIdx--) {
          const haz = state.hazards[hIdx];
          haz.x += haz.vx;
          haz.y += haz.vy;

          // Check collision with P1
          if (
            haz.y >= p1Y &&
            haz.y <= p1Y + p1.height &&
            haz.x >= p1.x &&
            haz.x <= p1.x + p1.width
          ) {
            state.hazards.splice(hIdx, 1);
            synth.playExplosion();
            triggerHaptic?.('medium');
            addScreenShake(5);
            spawnCombatText(p1.x + p1.width / 2, p1Y - 12, 'HAZARD HIT! ⚡', '#f43f5e', 1.1);
            continue;
          }

          // Check collision with P2
          if (
            haz.y >= p2Y &&
            haz.y <= p2Y + p2.height &&
            haz.x >= p2.x &&
            haz.x <= p2.x + p2.width
          ) {
            state.hazards.splice(hIdx, 1);
            synth.playExplosion();
            triggerHaptic?.('medium');
            addScreenShake(5);
            spawnCombatText(p2.x + p2.width / 2, p2Y - 12, 'WINGMAN HIT! ⚡', '#fb7185', 1.1);
            continue;
          }

          if (haz.y > h + 20) {
            state.hazards.splice(hIdx, 1);
          }
        }
      }

      // 5. Update Missiles & Lasers
      state.lasers.forEach((laser, lIdx) => {
        laser.y += laser.vy;

        state.bricks.forEach((brick) => {
          if (brick.hitsLeft <= 0) return;
          if (
            laser.x >= brick.x &&
            laser.x <= brick.x + brick.width &&
            laser.y >= brick.y &&
            laser.y <= brick.y + brick.height
          ) {
            laser.y = -100;
            // Handle shield barrier
            if (brick.shieldHp && brick.shieldHp > 0) {
              brick.shieldHp--;
              spawnCombatText(laser.x, brick.y, 'SHIELD -1', '#38bdf8', 0.9);
              synth.playShieldDeflect();
            } else {
              brick.hitsLeft--;
              spawnCombatText(laser.x, brick.y, '-1', '#f43f5e', 0.9);
              synth.playLaserShot();
            }

            if (brick.hitsLeft <= 0) {
              spawnExplosion(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 12);
              state.score += brick.points;
              setScore(state.score);
              onRecordStats(1, 0);
            }
          }
        });
      });
      state.lasers = state.lasers.filter((l) => l.y > -20);

      // 6. Update Power-Ups
      state.powerUps.forEach((pu, puIdx) => {
        pu.y += pu.vy;

        // Collect by P1
        if (
          pu.y + pu.size >= p1Y &&
          pu.y <= p1Y + p1.height &&
          pu.x >= p1.x - 10 &&
          pu.x <= p1.x + p1.width + 10
        ) {
          applyCoopPowerUp(pu.type, 1);
          state.powerUps.splice(puIdx, 1);
          return;
        }

        // Collect by P2
        if (
          pu.y + pu.size >= p2Y &&
          pu.y <= p2Y + p2.height &&
          pu.x >= p2.x - 10 &&
          pu.x <= p2.x + p2.width + 10
        ) {
          applyCoopPowerUp(pu.type, 2);
          state.powerUps.splice(puIdx, 1);
          return;
        }
      });
      state.powerUps = state.powerUps.filter((pu) => pu.y < h + 30);

      // 7. Update Balls Physics & Brick Collisions
      if (gameStarted && !isGameOver && !isVictory && !isPaused && !sectorPassModal?.isOpen) {
        state.balls.forEach((ball) => {
          if (ball.isStuck) {
            if (ball.stuckPlayer === 1) {
              ball.x = p1.x + ball.stuckOffset;
              ball.y = p1Y - ball.radius - 2;
            } else {
              ball.x = p2.x + ball.stuckOffset;
              ball.y = p2Y - ball.radius - 2;
            }
          } else {
            ball.x += ball.vx;
            ball.y += ball.vy;

            // Trail
            ball.trail.push({ x: ball.x, y: ball.y, alpha: 0.8 });
            if (ball.trail.length > 8) ball.trail.shift();

            // Wall Collisions
            if (ball.x - ball.radius <= 0) {
              ball.x = ball.radius;
              ball.vx = Math.abs(ball.vx);
              synth.playPaddleHit(0);
            }
            if (ball.x + ball.radius >= w) {
              ball.x = w - ball.radius;
              ball.vx = -Math.abs(ball.vx);
              synth.playPaddleHit(0);
            }
            if (ball.y - ball.radius <= 35) {
              ball.y = 35 + ball.radius;
              ball.vy = Math.abs(ball.vy);
              synth.playPaddleHit(0);
            }

            // Paddle 1 Collision
            if (
              ball.vy > 0 &&
              ball.y + ball.radius >= p1Y &&
              ball.y - ball.radius <= p1Y + p1.height &&
              ball.x >= p1.x - 4 &&
              ball.x <= p1.x + p1.width + 4
            ) {
              const hitOffset = (ball.x - (p1.x + p1.width / 2)) / (p1.width / 2);
              const clampedOffset = Math.max(-0.9, Math.min(0.9, hitOffset));
              const bounceAngle = clampedOffset * ((72 * Math.PI) / 180);

              ball.speed = Math.min(13, ball.speed + 0.08);
              ball.vx = Math.sin(bounceAngle) * ball.speed;
              ball.vy = -Math.cos(bounceAngle) * ball.speed;
              ball.y = p1Y - ball.radius - 1;

              synth.playPaddleHit(clampedOffset);
              triggerHaptic?.('light');
              addScreenShake(3);

              // Synergy Charge
              state.synergy = Math.min(100, state.synergy + 8 * aiWingman.synergyBonusMultiplier);
              setSynergyMeter(Math.floor(state.synergy));
              spawnCombatText(ball.x, p1Y - 14, '+8 SYNERGY ⚡', '#38bdf8', 1.0);
            }

            // Paddle 2 Collision
            if (
              ball.vy > 0 &&
              ball.y + ball.radius >= p2Y &&
              ball.y - ball.radius <= p2Y + p2.height &&
              ball.x >= p2.x - 4 &&
              ball.x <= p2.x + p2.width + 4
            ) {
              const hitOffset = (ball.x - (p2.x + p2.width / 2)) / (p2.width / 2);
              const clampedOffset = Math.max(-0.9, Math.min(0.9, hitOffset));
              const bounceAngle = clampedOffset * ((72 * Math.PI) / 180);

              ball.speed = Math.min(13, ball.speed + 0.08);
              ball.vx = Math.sin(bounceAngle) * ball.speed;
              ball.vy = -Math.cos(bounceAngle) * ball.speed;
              ball.y = p2Y - ball.radius - 1;

              synth.playPaddleHit(clampedOffset);
              triggerHaptic?.('light');
              addScreenShake(3);

              // Synergy Charge
              state.synergy = Math.min(100, state.synergy + 8 * aiWingman.synergyBonusMultiplier);
              setSynergyMeter(Math.floor(state.synergy));
              spawnCombatText(ball.x, p2Y - 14, '+8 SYNERGY ⚡', '#f43f5e', 1.0);
            }

            // Bottom Defense Shield Collision
            if (state.defenseShieldActive && ball.y + ball.radius >= h - 18 && ball.vy > 0) {
              ball.vy = -Math.abs(ball.vy);
              state.defenseShieldHp--;
              synth.playShieldDeflect();
              spawnCombatText(ball.x, h - 30, 'DEFENSE SHIELD BOUNCE! 🛡️', '#06b6d4', 1.2);
              if (state.defenseShieldHp <= 0) {
                state.defenseShieldActive = false;
              }
            }

            // Brick Collisions
            state.bricks.forEach((brick) => {
              if (brick.hitsLeft <= 0) return;
              if (
                ball.x + ball.radius >= brick.x &&
                ball.x - ball.radius <= brick.x + brick.width &&
                ball.y + ball.radius >= brick.y &&
                ball.y - ball.radius <= brick.y + brick.height
              ) {
                // Phase Hologram Ethereal check
                if (brick.type === 'phase_hologram' && !brick.isPhaseVisible) {
                  return; // Ball passes through phantom
                }

                // Ball Ricochet
                if (!ball.isFireball) {
                  const prevX = ball.x - ball.vx;
                  const prevY = ball.y - ball.vy;
                  if (prevX < brick.x || prevX > brick.x + brick.width) {
                    ball.vx = -ball.vx;
                  } else {
                    ball.vy = -ball.vy;
                  }
                }

                // Handle Shield Barrier Protection
                if (brick.shieldHp && brick.shieldHp > 0) {
                  brick.shieldHp--;
                  synth.playShieldDeflect();
                  triggerHaptic?.('medium');
                  spawnCombatText(ball.x, brick.y, 'SHIELD BLOCKED 🛡️', '#38bdf8', 1.1);
                  return;
                }

                // Damage Brick
                brick.hitsLeft--;
                synth.playBrickDestroy(brick.type, state.combo);
                triggerHaptic?.('medium');
                addScreenShake(4);

                // Spawn Bouncing Damage Number
                const isCrit = state.combo > 3 || ball.isFireball;
                const dmgText = isCrit ? `CRIT! +${brick.points * 2}` : `+${brick.points}`;
                spawnCombatText(brick.x + brick.width / 2, brick.y, dmgText, isCrit ? '#f59e0b' : '#22d3ee', isCrit ? 1.3 : 1.0);

                if (brick.hitsLeft <= 0) {
                  state.score += brick.points * (1 + Math.floor(state.combo / 4));
                  state.combo++;
                  state.bricksDestroyedInSector++;
                  setScore(state.score);
                  setCombo(state.combo);
                  onRecordStats(1, 0);

                  spawnExplosion(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 16);

                  // Mega Cluster / Explosive Detonation
                  if (brick.type === 'explosive' || brick.type === 'mega_cluster') {
                    synth.playExplosion();
                    addScreenShake(10);
                    state.bricks.forEach((nb) => {
                      if (nb.hitsLeft > 0 && Math.hypot(nb.x - brick.x, nb.y - brick.y) < 70) {
                        nb.hitsLeft = 0;
                        state.score += nb.points;
                        spawnExplosion(nb.x + nb.width / 2, nb.y + nb.height / 2, nb.color, 12);
                      }
                    });
                  }

                  // Drop Power-Up
                  if (brick.powerUpDrop) {
                    state.powerUps.push({
                      id: `pu_${Date.now()}_${Math.random()}`,
                      type: brick.powerUpDrop,
                      x: brick.x + brick.width / 2 - 12,
                      y: brick.y,
                      icon: getPowerUpIcon(brick.powerUpDrop),
                      size: 24,
                      duration: 600,
                      vy: 2.2,
                      color: brick.glowColor,
                    });
                  }
                }
              }
            });
          }
        });

        // 8. Ball Out of Bounds Check
        const liveBalls = state.balls.filter((b) => b.y < h + 30);
        if (liveBalls.length === 0) {
          state.lives--;
          setLives(state.lives);
          synth.playLifeLost();
          triggerHaptic?.('heavy');
          addScreenShake(12);

          state.combo = 0;
          setCombo(0);

          if (state.lives <= 0) {
            setIsGameOver(true);
            synth.playLifeLost();
            onSubmitScore(state.score, 'coop', state.level, state.maxCombo, aiWingman.name);
          } else {
            // Respawn balls
            state.balls = [
              {
                id: `ball_respawn_1`,
                x: w * 0.35,
                y: h - 90,
                vx: 3,
                vy: -5.5,
                radius: 6,
                speed: 6.2,
                isStuck: false,
                stuckOffset: 0,
                stuckPlayer: 1,
                color: '#ffffff',
                isFireball: false,
                isQuantum: false,
                trail: [],
              },
              {
                id: `ball_respawn_2`,
                x: w * 0.65,
                y: h - 90,
                vx: -3,
                vy: -5.5,
                radius: 6,
                speed: 6.2,
                isStuck: false,
                stuckOffset: 0,
                stuckPlayer: 2,
                color: '#38bdf8',
                isFireball: false,
                isQuantum: false,
                trail: [],
              },
            ];
          }
        } else {
          state.balls = liveBalls;
        }

        // 9. Check Sector Victory / Completion
        const remainingDestroyable = state.bricks.filter(
          (b) => b.hitsLeft > 0 && b.type !== 'unbreakable'
        );
        if (remainingDestroyable.length === 0 && !sectorPassModal?.isOpen) {
          synth.playIntroFanfare();
          triggerHaptic?.('heavy');
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.5 } });

          // Show Sector Pass Fanfare Modal
          const synergyRating = state.synergy > 80 ? 'S-RANK OVERDRIVE' : state.synergy > 50 ? 'A-RANK DUALITY' : 'B-RANK TACTICAL';
          const remarks = [
            `Outstanding formation flying! Matrix stabilized.`,
            `Dual synch frequency at 100%! Ready for warp jump.`,
            `Clean sweep pilot! Next sector defenses armed.`,
          ];
          const chosenRemark = remarks[Math.floor(Math.random() * remarks.length)];

          // Trigger defeated boss salty reaction
          const victoryTaunt = getSavageVictoryTaunt(state.level, state.level % 5 === 0);

          setSectorPassModal({
            isOpen: true,
            sectorNum: state.level,
            sectorName: levelName,
            scoreEarned: state.score,
            bricksCleared: state.bricksDestroyedInSector,
            synergyRating,
            aiRemark: `${aiWingman.callsign}: "${chosenRemark}"`,
            countdown: 4,
          });
        }
      }

      // 10. Render Bricks with Full Abilities & Shields
      state.bricks.forEach((brick) => {
        if (brick.hitsLeft <= 0) return;

        // Phase Hologram Opacity
        ctx.save();
        if (brick.type === 'phase_hologram' && !brick.isPhaseVisible) {
          ctx.globalAlpha = 0.25;
        }

        // Base Brick Gradient
        const grad = ctx.createLinearGradient(brick.x, brick.y, brick.x, brick.y + brick.height);
        grad.addColorStop(0, brick.color);
        grad.addColorStop(1, '#000000');
        ctx.fillStyle = grad;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);

        // Brick Border Glow
        ctx.strokeStyle = brick.glowColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);

        // Render Energy Shield Forcefield Bubble
        if (brick.shieldHp && brick.shieldHp > 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 2]);
          ctx.strokeRect(brick.x - 3, brick.y - 3, brick.width + 6, brick.height + 6);
          ctx.setLineDash([]);
        }

        // Quantum Void Singularity Vortex Ring
        if (brick.type === 'quantum_warp') {
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(
            brick.x + brick.width / 2,
            brick.y + brick.height / 2,
            Math.min(brick.width, brick.height) * 0.45,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // Ability Text Badges & Hits Indicators
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const cx = brick.x + brick.width / 2;
        const cy = brick.y + brick.height / 2;

        if (brick.shieldHp && brick.shieldHp > 0) {
          ctx.fillStyle = '#67e8f9';
          ctx.fillText(`🛡️ SHIELD ${brick.shieldHp}`, cx, cy);
        } else if (brick.type === 'quantum_warp') {
          ctx.fillStyle = '#67e8f9';
          ctx.fillText(`🌀 VOID`, cx, cy);
        } else if (brick.type === 'phase_hologram') {
          ctx.fillStyle = '#c084fc';
          ctx.fillText(`💠 PHASE`, cx, cy);
        } else if (brick.type === 'ice') {
          ctx.fillStyle = '#e0f2fe';
          ctx.fillText(`❄️ ${brick.hitsLeft}`, cx, cy);
        } else if (brick.type === 'alien_goo') {
          ctx.fillStyle = '#bef264';
          ctx.fillText(`☣️ ${brick.hitsLeft}`, cx, cy);
        } else if (brick.type === 'stealth_ghost') {
          ctx.fillStyle = '#f5d0fe';
          ctx.fillText(`👻`, cx, cy);
        } else if (brick.type === 'turret_spitter') {
          ctx.fillStyle = '#fecdd3';
          ctx.fillText(`🎯 TURRET`, cx, cy);
        } else if (brick.type === 'laser_turret') {
          ctx.fillStyle = '#fda4af';
          ctx.fillText(`🔴 LASER ${brick.hitsLeft}`, cx, cy);
        } else if (brick.type === 'nanite_regen') {
          ctx.fillStyle = '#6ee7b7';
          ctx.fillText(`⚙️ REGEN ${brick.hitsLeft}`, cx, cy);
        } else if (brick.type === 'mirror_prism') {
          ctx.fillStyle = '#f472b6';
          ctx.fillText(`💎 PRISM`, cx, cy);
        } else if (brick.type === 'boss') {
          ctx.fillStyle = '#fde047';
          ctx.fillText(`👑 ${brick.hitsLeft}`, cx, cy);
        } else if (brick.type === 'armored') {
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`🛡️ x${brick.hitsLeft}`, cx, cy);
        } else if (brick.type === 'explosive') {
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`⚡ TNT`, cx, cy);
        } else if (brick.type === 'mega_cluster') {
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`💥 CLUSTER`, cx, cy);
        } else if (brick.type === 'coin') {
          ctx.fillStyle = '#fef08a';
          ctx.fillText(`🪙`, cx, cy);
        } else if (brick.type === 'unbreakable') {
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`🔒 LOCKED`, cx, cy);
        } else if (brick.hitsLeft > 1) {
          // Explicit multi-hit indicator (e.g. x7, x5, x3, x2) with crisp shadow
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = '#000000';
          ctx.shadowBlur = 4;
          ctx.font = 'black 10px "Orbitron", monospace';
          ctx.fillText(`x${brick.hitsLeft}`, cx, cy);
          ctx.restore();
        } else if (brick.powerUpDrop) {
          // Subtle power-up glow dot
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(brick.x + brick.width - 4, brick.y + 4, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // 11. Render Bottom Defense Shield
      if (state.defenseShieldActive) {
        ctx.save();
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(0, h - 18);
        ctx.lineTo(w, h - 18);
        ctx.stroke();
        ctx.restore();
      }

      // 12. Render Hazard Bullets
      state.hazards.forEach((haz) => {
        ctx.save();
        ctx.fillStyle = haz.color;
        ctx.shadowColor = haz.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(haz.x, haz.y, haz.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 13. Render Lasers
      state.lasers.forEach((l) => {
        ctx.save();
        ctx.fillStyle = l.color;
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 10;
        ctx.fillRect(l.x - 2, l.y, 4, 14);
        ctx.restore();
      });

      // 14. Render Power-Up Capsules
      state.powerUps.forEach((pu) => {
        ctx.save();
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = pu.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = pu.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(pu.x, pu.y, pu.size, pu.size, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pu.icon, pu.x + pu.size / 2, pu.y + pu.size / 2);
        ctx.restore();
      });

      // 15. Render Balls
      state.balls.forEach((ball) => {
        // Trail
        ball.trail.forEach((t) => {
          ctx.beginPath();
          ctx.arc(t.x, t.y, ball.radius * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(56, 189, 248, ${t.alpha * 0.4})`;
          ctx.fill();
        });

        // Ball Body
        ctx.save();
        ctx.fillStyle = ball.isFireball ? '#f97316' : ball.color;
        ctx.shadowColor = ball.isFireball ? '#f97316' : '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 15.5 Render Dual Plasma Synergy Lightning Arc between Paddles
      const distPaddles = Math.abs(p1.x + p1.width / 2 - (p2.x + p2.width / 2));
      if (distPaddles < 190) {
        ctx.save();
        ctx.strokeStyle = distPaddles < 80 ? '#f472b6' : '#38bdf8';
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const startX = p1.x + p1.width / 2;
        const endX = p2.x + p2.width / 2;
        const midX = (startX + endX) / 2;
        const midY = p1Y + p1.height / 2 + (Math.random() - 0.5) * 16;
        ctx.moveTo(startX, p1Y + p1.height / 2);
        ctx.quadraticCurveTo(midX, midY, endX, p2Y + p2.height / 2);
        ctx.stroke();

        // Synergy Spark particle burst
        if (state.frameCounter % 3 === 0) {
          state.particles.push({
            x: midX + (Math.random() - 0.5) * 24,
            y: midY + (Math.random() - 0.5) * 12,
            vx: (Math.random() - 0.5) * 3,
            vy: (Math.random() - 0.5) * 3 - 1,
            radius: Math.random() * 2.5 + 1,
            color: Math.random() > 0.5 ? '#38bdf8' : '#f472b6',
            alpha: 1,
            life: 0,
            maxLife: 16,
          });
        }
        ctx.restore();
      }

      // 16. Render Custom Paddles (Player 1 & Player 2 / AI Wingman)
      // Render P1
      renderCustomPaddle(
        ctx,
        {
          x: p1.x,
          y: p1Y,
          width: p1.width,
          height: p1.height,
          isLaserActive: p1.laserTimer > 0,
          isStickyActive: p1.stickyTimer > 0,
        },
        profile.equippedSkin || 'skin_default',
        profile.equippedShape || 'shape_classic_capsule',
        profile.equippedAttachment || 'attach_none',
        profile.equippedAura || 'aura_none',
        false,
        Date.now()
      );

      // Render P2 (AI Wingman unique cosmetics loadout)
      renderCustomPaddle(
        ctx,
        {
          x: p2.x,
          y: p2Y,
          width: p2.width,
          height: p2.height,
          isLaserActive: p2.laserTimer > 0,
          isStickyActive: p2.stickyTimer > 0,
        },
        aiWingman.skin,
        aiWingman.shape,
        aiWingman.attachment,
        aiWingman.aura,
        true,
        Date.now()
      );

      // 17. Render Particles
      for (let pIdx = state.particles.length - 1; pIdx >= 0; pIdx--) {
        const p = state.particles[pIdx];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        const alpha = 1 - p.life / p.maxLife;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife) {
          state.particles.splice(pIdx, 1);
        }
      }
      ctx.globalAlpha = 1.0;

      // 18. Render Bouncing Combat Numbers
      for (let ctIdx = state.combatTexts.length - 1; ctIdx >= 0; ctIdx--) {
        const ct = state.combatTexts[ctIdx];
        ct.x += ct.vx;
        ct.y += ct.vy;
        ct.vy += ct.gravity;
        ct.alpha -= 0.016;

        // Bounce on bottom line
        if (ct.y > h - 40 && ct.bounceCount < 2) {
          ct.y = h - 40;
          ct.vy = -ct.vy * 0.55;
          ct.bounceCount++;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, ct.alpha);
        ctx.fillStyle = ct.color;
        ctx.shadowColor = ct.color;
        ctx.shadowBlur = 6;
        ctx.font = `bold ${Math.floor(11 * ct.scale)}px 'Orbitron', monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(ct.text, ct.x, ct.y);
        ctx.restore();

        if (ct.alpha <= 0) {
          state.combatTexts.splice(ctIdx, 1);
        }
      }

      ctx.restore(); // Restore shake
      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [gameStarted, isGameOver, isVictory, isPaused, aiWingmanEnabled, playerNum, aiWingman, sectorPassModal, profile]);

  // Apply Power-Ups
  const applyCoopPowerUp = (type: PowerUpType, pNum: 1 | 2) => {
    synth.playPowerUpCollect();
    triggerHaptic?.('medium');
    const state = gameStateRef.current;
    const pad = pNum === 1 ? state.p1 : state.p2;

    switch (type) {
      case 'MULTIBALL':
        const currentBalls = [...state.balls];
        currentBalls.forEach((b) => {
          state.balls.push({
            ...b,
            id: `ball_split_${Date.now()}_${Math.random()}`,
            vx: b.vx * 1.2 + 2,
            vy: b.vy,
            trail: [],
          });
        });
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, 'MULTIBALL! ⚡', '#38bdf8', 1.3);
        break;
      case 'LASER':
      case 'QUAD_CANNONS':
        pad.laserTimer = 480;
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, 'LASER CANNONS! 🔴', '#f43f5e', 1.3);
        break;
      case 'FIREBALL':
        state.balls.forEach((b) => (b.isFireball = true));
        setTimeout(() => {
          state.balls.forEach((b) => (b.isFireball = false));
        }, 8000);
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, 'FIREBALL OVERLOAD! 🔥', '#f97316', 1.3);
        break;
      case 'SHIELD':
      case 'BOUNCY_BARRIER':
        state.defenseShieldActive = true;
        state.defenseShieldHp = 3;
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, 'DEFENSE BARRIER! 🛡️', '#06b6d4', 1.3);
        break;
      case 'EXPAND':
        pad.width = Math.min(130, pad.width * 1.35);
        setTimeout(() => {
          pad.width = Math.min(95, (canvasRef.current ? canvasRef.current.width : 480) * 0.22);
        }, 9000);
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, 'EXPANDED HULL! 📐', '#10b981', 1.2);
        break;
      case 'EXTRA_LIFE':
        state.lives += 1;
        setLives(state.lives);
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, '+1 EXTRA LIFE! ❤️', '#ec4899', 1.4);
        break;
      case 'COIN':
        state.score += 500;
        setScore(state.score);
        onAddCredits(10);
        spawnCombatText(pad.x + pad.width / 2, canvasRef.current ? canvasRef.current.height - 80 : 600, '+500 CR BONUS! 🪙', '#eab308', 1.3);
        break;
      default:
        state.synergy = Math.min(100, state.synergy + 20);
        setSynergyMeter(Math.floor(state.synergy));
        break;
    }
  };

  // Helper: PowerUp Icons
  const getPowerUpIcon = (t: PowerUpType) => {
    switch (t) {
      case 'MULTIBALL':
        return '⚡';
      case 'LASER':
      case 'QUAD_CANNONS':
        return '🔴';
      case 'FIREBALL':
        return '🔥';
      case 'SHIELD':
      case 'BOUNCY_BARRIER':
        return '🛡️';
      case 'EXPAND':
        return '📐';
      case 'EXTRA_LIFE':
        return '❤️';
      case 'COIN':
        return '🪙';
      case 'BOMB':
        return '💣';
      default:
        return '⭐';
    }
  };

  // Pointer / Touch Drag Controls
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!gameStarted || isGameOver || isVictory || isPaused) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const pointerX = e.clientX - rect.left;
    if (playerNum === 1) {
      gameStateRef.current.p1.targetX = pointerX - gameStateRef.current.p1.width / 2;
    } else {
      gameStateRef.current.p2.targetX = pointerX - gameStateRef.current.p2.width / 2;
    }
  };

  // Pointer Tap Action (Launch stuck balls / Fire lasers)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!gameStarted || isGameOver || isVictory || isPaused) return;
    handlePointerMove(e);

    // Launch any stuck balls
    gameStateRef.current.balls.forEach((b) => {
      if (b.isStuck && b.stuckPlayer === playerNum) {
        b.isStuck = false;
        b.vy = -6.5;
        b.vx = (Math.random() - 0.5) * 4;
        synth.playPaddleHit(0);
      }
    });

    // Fire laser if active
    if (gameStateRef.current.p1.laserTimer > 0 && playerNum === 1) {
      const p1 = gameStateRef.current.p1;
      gameStateRef.current.lasers.push(
        { id: `p1_l1_${Date.now()}`, x: p1.x + 8, y: canvasRef.current ? canvasRef.current.height - 75 : 600, vy: -12, color: '#06b6d4', playerNum: 1 },
        { id: `p1_l2_${Date.now()}`, x: p1.x + p1.width - 8, y: canvasRef.current ? canvasRef.current.height - 75 : 600, vy: -12, color: '#06b6d4', playerNum: 1 }
      );
      synth.playLaserShot();
    }
  };

  const handleSendPing = (msg: string) => {
    synth.playButtonClick();
    setLastPing({
      sender: profile.callsign || profile.playerName,
      text: msg,
      color: '#38bdf8',
    });
    setTimeout(() => {
      setLastPing((prev) => (prev?.sender === (profile.callsign || profile.playerName) ? null : prev));
    }, 3000);

    // AI Wingman Radio Chat Response if enabled
    if (aiWingmanEnabled) {
      setTimeout(() => {
        let aiReply = 'Copy that, Commander!';
        if (aiWingman.personalityType === 'ROGUE') {
          if (msg.includes('NICE SAVE')) aiReply = "All in a day's work! Watch this ricochet!";
          else if (msg.includes('POWER-UP')) aiReply = 'Leave the lasers to me, I’ll light ‘em up!';
          else if (msg.includes('SYNERGY')) aiReply = 'Supernova primed! Time to cook!';
          else aiReply = 'Going full throttle! Hold onto your seat!';
        } else if (aiWingman.personalityType === 'SENTINEL') {
          if (msg.includes('NICE SAVE')) aiReply = 'Defensive perimeter intact. Ready!';
          else if (msg.includes('POWER-UP')) aiReply = 'Strategic asset detected. Proceeding!';
          else if (msg.includes('SYNERGY')) aiReply = 'Synergy threshold reached. Engaging!';
          else aiReply = 'Holding tactical position. Six is covered!';
        } else if (aiWingman.personalityType === 'SUPPORT') {
          if (msg.includes('NICE SAVE')) aiReply = 'Great reflexes, Wing Leader! Boosting shield!';
          else if (msg.includes('POWER-UP')) aiReply = 'Capsule collected for team!';
          else if (msg.includes('SYNERGY')) aiReply = '35% synergy boost active! Fire away!';
          else aiReply = 'Right by your side!';
        } else if (aiWingman.personalityType === 'TRICKSTER') {
          if (msg.includes('NICE SAVE')) aiReply = 'Calculated bounce! Physics who?';
          else if (msg.includes('POWER-UP')) aiReply = 'Ooh, let me test this glitch cannon!';
          else if (msg.includes('SYNERGY')) aiReply = 'Quantum cascade ready!';
          else aiReply = 'Warping angle to cluster node!';
        } else {
          if (msg.includes('NICE SAVE')) aiReply = 'AGGRESSIVE INTERCEPT! KEEP SMASHING!';
          else if (msg.includes('POWER-UP')) aiReply = 'MORE FIREPOWER! MORE LASERS!';
          else if (msg.includes('SYNERGY')) aiReply = 'TOTAL MATRIX DESTRUCTION READY!';
          else aiReply = 'CHARGE THE BREACH!';
        }

        setLastPing({
          sender: aiWingman.callsign,
          text: aiReply,
          color: '#ec4899',
        });
        setTimeout(() => setLastPing(null), 3500);
      }, 700);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      className="relative w-full h-full bg-slate-950 text-white flex flex-col justify-between select-none overflow-hidden touch-none font-['Rajdhani',sans-serif]"
    >
      {/* 2D Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-0" />

      {/* Savage Enemy Boss In-Game Roast Banner */}
      <SavageTauntBanner taunt={savageTaunt} onDismiss={handleDismissTaunt} />

      {/* Streamlined Minimal Non-Obstructing Top Match HUD */}
      <div className="z-10 flex items-center justify-between px-3 py-1.5 bg-gradient-to-b from-slate-950/95 via-slate-950/80 to-transparent backdrop-blur-md border-b border-cyan-500/30 h-10">
        {/* Left: Back + Sector Level Info + Compact Pilot Tags */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              synth.playButtonClick();
              onBack();
            }}
            className="p-1 rounded-lg bg-slate-900/90 border border-cyan-500/40 hover:bg-slate-800 text-cyan-300 transition-all flex items-center gap-1 text-[11px] font-mono font-bold"
            title="Exit to Menu"
          >
            <ArrowLeft className="w-3 h-3" />
            <span className="hidden sm:inline">MENU</span>
          </button>
          <div className="flex items-center gap-1.5 leading-none">
            <span className="text-xs font-['Orbitron',sans-serif] font-black text-cyan-300">
              {levelName}
            </span>
            <span className="text-[10px] font-mono font-bold text-pink-400 bg-pink-950/60 px-1.5 py-0.5 rounded border border-pink-500/30">
              SEC {level}
            </span>
          </div>
        </div>

        {/* Center: Sleek Compact Supernova / Synergy Pill */}
        <div className="flex items-center">
          <button
            onClick={triggerCoopSupernova}
            disabled={synergyMeter < 100}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border transition-all ${
              synergyMeter >= 100
                ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-cyan-400 border-yellow-300 text-black font-black shadow-[0_0_18px_rgba(245,158,11,0.8)] animate-pulse cursor-pointer'
                : 'bg-slate-900/80 border-cyan-500/30 text-cyan-300'
            }`}
          >
            <Zap className={`w-3 h-3 ${synergyMeter >= 100 ? 'fill-current animate-spin text-black' : 'text-cyan-400'}`} />
            <span className="text-[9px] font-['Orbitron',sans-serif] font-bold">
              {synergyMeter >= 100 ? 'SUPERNOVA' : `${synergyMeter}%`}
            </span>
          </button>
        </div>

        {/* Right: Score & Lives */}
        <div className="flex items-center gap-2">
          <div className="text-right flex items-center gap-1">
            <span className="text-[8px] font-mono text-cyan-400 uppercase">SCORE</span>
            <span className="text-xs font-['Orbitron',sans-serif] font-black text-white">
              {score.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-red-950/80 border border-red-500/50 px-2 py-0.5 rounded-full">
            <Heart className="w-3 h-3 text-red-400 fill-current animate-pulse" />
            <span className="text-[11px] font-mono font-bold text-red-200">{lives}</span>
          </div>
        </div>
      </div>

      {/* Floating Tactical Radio Chat Popup (Discreet corner pill, never covers gameplay bricks!) */}
      {lastPing && (
        <div className="z-10 absolute top-14 right-3 max-w-xs px-3 py-1.5 rounded-xl bg-slate-900/90 border border-cyan-400/70 shadow-[0_0_15px_rgba(6,182,212,0.4)] backdrop-blur-md flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <span className="text-xs font-mono font-bold" style={{ color: lastPing.color || '#38bdf8' }}>
            [{lastPing.sender}]:
          </span>
          <span className="text-xs font-mono text-white leading-tight">{lastPing.text}</span>
        </div>
      )}

      {/* Pre-Match Lobby Screen */}
      {!gameStarted && (
        <div className="z-20 absolute inset-0 bg-slate-950/92 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center overflow-y-auto">
          <div className="max-w-lg w-full bg-slate-900/95 border-2 border-cyan-400/80 rounded-3xl p-5 shadow-[0_0_35px_rgba(6,182,212,0.3)] my-auto">
            {/* Header with Exit button */}
            <div className="flex items-center justify-between mb-3 border-b border-cyan-500/20 pb-2">
              <button
                onClick={() => {
                  synth.playButtonClick();
                  onBack();
                }}
                className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-cyan-300 text-xs font-mono flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>BACK TO MENU</span>
              </button>
              <div className="flex items-center gap-1.5 text-xs font-mono text-pink-400 font-bold">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>CO-OP LOBBY</span>
              </div>
            </div>

            <h2 className="text-2xl font-black font-['Orbitron',sans-serif] bg-gradient-to-r from-cyan-300 via-pink-400 to-yellow-300 bg-clip-text text-transparent mb-1">
              2-PLAYER CO-OP CAMPAIGN
            </h2>
            <p className="text-xs text-cyan-200/80 font-mono mb-4">
              Dual bottom paddles with free pass-through, pre-generated campaign sectors, and tactical synergy!
            </p>

            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 gap-2 mb-4 bg-slate-950/80 p-1 rounded-2xl border border-cyan-500/30">
              <button
                onClick={() => {
                  synth.playButtonClick();
                  setLobbyTab('ai');
                  setAiWingmanEnabled(true);
                }}
                className={`py-2 rounded-xl text-xs font-['Orbitron',sans-serif] font-bold flex items-center justify-center gap-1.5 transition-all ${
                  lobbyTab === 'ai'
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Bot className="w-4 h-4" />
                <span>AI WINGMAN</span>
              </button>
              <button
                onClick={() => {
                  synth.playButtonClick();
                  setLobbyTab('room');
                }}
                className={`py-2 rounded-xl text-xs font-['Orbitron',sans-serif] font-bold flex items-center justify-center gap-1.5 transition-all ${
                  lobbyTab === 'room'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>INVITE / ROOM CODE</span>
              </button>
            </div>

            {/* TAB 1: AI WINGMAN LOBBY */}
            {lobbyTab === 'ai' && (
              <div className="space-y-3 mb-4">
                {/* Generated AI Wingman Dossier */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-pink-950/70 to-purple-950/70 border border-pink-400/50 text-left">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono text-pink-300 font-bold">PROCEDURAL AI CO-PILOT</span>
                    <span className="text-[9px] font-mono text-pink-400 px-2 py-0.5 rounded-full bg-pink-500/20 font-bold">
                      {aiWingman.rankBadge} • {aiWingman.rankTitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-3xl p-2.5 rounded-2xl bg-pink-500/20 border border-pink-400">
                      {aiWingman.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="font-['Orbitron',sans-serif] font-black text-sm text-white">
                        {aiWingman.callsign}
                      </div>
                      <div className="text-xs font-mono text-cyan-300 font-bold">
                        TRAIT: {aiWingman.trait}
                      </div>
                      <div className="text-[10px] font-mono text-pink-200/80 leading-relaxed">
                        {aiWingman.traitDescription}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personality Archetype Quick Selector */}
                <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-cyan-500/30 text-left">
                  <div className="text-[9px] font-mono text-cyan-400 mb-1.5 font-bold">SELECT AI STRATEGY ARCHEPHONE</div>
                  <div className="grid grid-cols-5 gap-1">
                    {(
                      [
                        { id: 'ROGUE', label: '🔥 Rogue', color: 'border-orange-500/60 text-orange-300' },
                        { id: 'SENTINEL', label: '🛡️ Sentinel', color: 'border-blue-500/60 text-blue-300' },
                        { id: 'SUPPORT', label: '⚡ Support', color: 'border-emerald-500/60 text-emerald-300' },
                        { id: 'TRICKSTER', label: '🔮 Trickster', color: 'border-purple-500/60 text-purple-300' },
                        { id: 'BERSERKER', label: '💥 Berserker', color: 'border-red-500/60 text-red-300' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          synth.playButtonClick();
                          setAiWingman(generateUniqueAiWingman(p.id));
                        }}
                        className={`py-1 px-1 rounded-lg text-[9px] font-mono font-bold border transition-all ${
                          aiWingman.personalityType === p.id
                            ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                            : `${p.color} bg-slate-900/60 hover:bg-slate-800`
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reroll & Optional Toggle */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      synth.playButtonClick();
                      setAiWingman(generateUniqueAiWingman());
                    }}
                    className="flex-1 py-2 rounded-xl bg-slate-800 border border-pink-500/40 text-pink-300 text-xs font-mono font-bold hover:bg-slate-700 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>🎲 REROLL AI PARTNER</span>
                  </button>
                  <button
                    onClick={() => {
                      synth.playButtonClick();
                      setAiWingmanEnabled((prev) => !prev);
                    }}
                    className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all ${
                      aiWingmanEnabled
                        ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
                        : 'bg-red-950/80 border-red-500 text-red-300'
                    }`}
                  >
                    AI WINGMAN: {aiWingmanEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: ROOM CODE & INVITE CODE LOBBY */}
            {lobbyTab === 'room' && (
              <div className="space-y-3 mb-4">
                {/* Host: Squad Room Code */}
                <div className="p-3 rounded-2xl bg-slate-950/80 border border-cyan-500/40 flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-[9px] font-mono text-cyan-400 block">HOST YOUR SQUAD ROOM</span>
                    <span className="text-base font-mono font-black text-yellow-300 block">{activeRoomCode}</span>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(activeRoomCode);
                      setCopiedCode(true);
                      synth.playPowerUpCollect();
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 text-xs font-mono font-bold flex items-center gap-1.5 hover:bg-cyan-500/30"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCode ? 'COPIED!' : 'COPY CODE'}
                  </button>
                </div>

                {/* Join Friend's Squad Code Input */}
                <div className="p-3 rounded-2xl bg-slate-950/80 border border-purple-500/40 text-left">
                  <span className="text-[9px] font-mono text-purple-300 block mb-1.5">JOIN FRIEND'S SQUAD ROOM</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ENTER INVITE CODE (e.g. COOP-4892)"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-cyan-500/50 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={() => {
                        if (joinCodeInput.trim()) {
                          setActiveRoomCode(joinCodeInput.trim());
                          setPlayerNum(2);
                          synth.playPowerUpCollect();
                          startCoopMatch();
                        }
                      }}
                      disabled={!joinCodeInput.trim()}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 disabled:opacity-50 text-white font-['Orbitron',sans-serif] font-bold text-xs"
                    >
                      JOIN SQUAD
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Launch Match Button */}
            <button
              onClick={startCoopMatch}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-500 to-pink-500 text-white font-['Orbitron',sans-serif] font-black text-sm tracking-wider shadow-[0_0_22px_rgba(6,182,212,0.6)] hover:shadow-[0_0_30px_rgba(236,72,153,0.8)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>LAUNCH CO-OP CAMPAIGN</span>
            </button>
          </div>
        </div>
      )}

      {/* Sector Pass Fanfare Modal */}
      {sectorPassModal?.isOpen && (
        <div className="z-30 absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex flex-col items-center justify-center p-4 text-center">
          <div className="max-w-md w-full bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 border-2 border-yellow-400 rounded-3xl p-6 shadow-[0_0_35px_rgba(234,179,8,0.5)]">
            <div className="flex justify-center mb-2">
              <div className="p-3 rounded-2xl bg-yellow-500/20 border border-yellow-400 text-yellow-300 animate-bounce">
                <Award className="w-8 h-8" />
              </div>
            </div>

            <h2 className="text-2xl font-black font-['Orbitron',sans-serif] bg-gradient-to-r from-yellow-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent mb-1">
              SECTOR {sectorPassModal.sectorNum} CLEARED!
            </h2>
            <div className="text-xs font-mono font-bold text-cyan-300 mb-4">
              {sectorPassModal.sectorName} — 100% MATRIX SECURED
            </div>

            {/* Stats Breakdown */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-cyan-500/30">
                <span className="text-[10px] font-mono text-cyan-400 block">TOTAL SCORE</span>
                <span className="text-base font-['Orbitron',sans-serif] font-black text-white">
                  {sectorPassModal.scoreEarned.toLocaleString()}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-pink-500/30">
                <span className="text-[10px] font-mono text-pink-400 block">SYNERGY GRADE</span>
                <span className="text-xs font-['Orbitron',sans-serif] font-black text-pink-300">
                  {sectorPassModal.synergyRating}
                </span>
              </div>
            </div>

            {/* AI Pilot Commentary & Savage Boss Roast */}
            <div className="space-y-2 mb-4">
              <div className="p-2.5 rounded-xl bg-purple-950/60 border border-pink-400/40 text-left">
                <div className="text-[9px] font-mono text-pink-400 font-bold uppercase mb-0.5">AI WINGMAN COMMS</div>
                <div className="text-xs font-mono text-pink-100 italic">
                  {sectorPassModal.aiRemark}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-black/80 border border-red-500/40 text-left flex items-start gap-2">
                <span className="text-base shrink-0">👾</span>
                <div>
                  <div className="text-[9px] font-mono text-red-400 font-bold uppercase">SALTY SECTOR OVERLORD</div>
                  <div className="text-[11px] font-sans text-red-200 italic leading-tight">
                    &ldquo;{getSavageVictoryTaunt(sectorPassModal.sectorNum, sectorPassModal.sectorNum % 5 === 0).tauntText}&rdquo;
                  </div>
                </div>
              </div>
            </div>

            {/* Advance Button */}
            <button
              onClick={advanceToNextSector}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-yellow-500 via-pink-500 to-cyan-500 text-black font-['Orbitron',sans-serif] font-black text-sm tracking-wider shadow-[0_0_20px_rgba(234,179,8,0.7)] hover:shadow-[0_0_28px_rgba(6,182,212,0.9)] transition-all flex items-center justify-center gap-2"
            >
              ENGAGE NEXT SECTOR →
            </button>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {isGameOver && (
        <div className="z-30 absolute inset-0 bg-slate-950/90 backdrop-blur-lg flex flex-col items-center justify-center p-4 text-center">
          <div className="max-w-md w-full bg-slate-900 border-2 border-red-500/80 rounded-3xl p-6 shadow-[0_0_30px_rgba(239,68,68,0.4)]">
            <h2 className="text-3xl font-black font-['Orbitron',sans-serif] text-red-400 mb-2">
              FORMATION COMPROMISED
            </h2>
            <p className="text-xs font-mono text-cyan-200 mb-3">
              All defensive shields depleted at Sector {level}.
            </p>

            {/* Savage Enemy Death Roast Box */}
            <div className="p-3 rounded-2xl bg-black/80 border border-red-500/50 mb-3 text-left flex items-start gap-2.5">
              <span className="text-xl shrink-0">💀</span>
              <div>
                <div className="text-[9px] font-mono text-red-400 font-bold uppercase">ENEMY OVERLORD ROAST</div>
                <div className="text-xs font-sans text-pink-100 italic leading-tight">
                  &ldquo;{getSavageDeathTaunt(level, { score, combo }).tauntText}&rdquo;
                </div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/80 border border-cyan-500/30 mb-4">
              <span className="text-xs font-mono text-cyan-400 block">FINAL SHARED SCORE</span>
              <span className="text-2xl font-['Orbitron',sans-serif] font-black text-yellow-300">
                {score.toLocaleString()}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={startCoopMatch}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-['Orbitron',sans-serif] font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                RETRY SECTOR
              </button>
              <button
                onClick={onBack}
                className="flex-1 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white font-['Orbitron',sans-serif] font-bold text-xs"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Quick Controls & Tactile Chat Bar */}
      <div className="z-10 flex items-center justify-between p-2 bg-gradient-to-t from-slate-950/95 to-transparent border-t border-cyan-500/20">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['NICE SAVE! ⚡', 'POWER-UP! 🎁', 'SYNERGY! ⭐', 'COVERING! 🛡️'].map((msg) => (
            <button
              key={msg}
              onClick={() => handleSendPing(msg)}
              className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-cyan-500/40 hover:border-cyan-400 text-[10px] font-mono font-bold text-cyan-300 transition-all hover:bg-slate-800 cursor-pointer shrink-0"
            >
              {msg}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsPaused((p) => !p)}
          className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-slate-300 text-xs font-mono cursor-pointer shrink-0 ml-2"
        >
          {isPaused ? 'RESUME' : 'PAUSE'}
        </button>
      </div>
    </div>
  );
};
