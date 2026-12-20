import { Brick, PowerUpType } from '../types';
import { generateDynamicLevel } from './dynamicLevelGenerator';
import { getScaledBrickHits } from './skillTracker';

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  rows: number;
  cols: number;
  pattern: string[];
  baseSpeedMultiplier: number;
  paddleWidthRatio: number; // For progressive shrinking difficulty
  isBossLevel?: boolean;
  bossHealth?: number;
  bossName?: string;
}

export const ARCADE_LEVELS: LevelConfig[] = [
  // --- SECTOR 1: NEON HORIZON (Levels 1 - 5) ---
  {
    id: 1,
    name: 'SECTOR 01: NEON HORIZON',
    subtitle: 'Classic Neon Arcade Matrix',
    rows: 6,
    cols: 9,
    baseSpeedMultiplier: 1.0,
    paddleWidthRatio: 1.0,
    pattern: [
      'RRRRRRRRR',
      'GGGGGGGGG',
      'YYYYYYYYY',
      'CCCCCCCCC',
      'BBBBBBBBB',
      'PPPPPPPPP',
    ],
  },
  {
    id: 2,
    name: 'SECTOR 02: CYBER INVADER',
    subtitle: 'Retro Space Invader Formation',
    rows: 8,
    cols: 11,
    baseSpeedMultiplier: 1.06,
    paddleWidthRatio: 0.98,
    pattern: [
      '..G.....G..',
      '...G...G...',
      '..GGGGGGG..',
      '.GG.GGG.GG.',
      'GGGGGGGGGGG',
      'G.GGGGGGG.G',
      'G.G.....G.G',
      '...GG.GG...',
    ],
  },
  {
    id: 3,
    name: 'SECTOR 03: SYNTHWAVE SUN',
    subtitle: 'High-Armor Geometric Pyramid',
    rows: 9,
    cols: 11,
    baseSpeedMultiplier: 1.12,
    paddleWidthRatio: 0.95,
    pattern: [
      '.....Y.....',
      '....YYY....',
      '...YYYYY...',
      '..YYRTTTY..',
      '.YYRRRRRYY.',
      'YYYYRTTTYYY',
      'CCCCCCCXCCC',
      'TT..TTT..TT',
      'EE.......EE',
    ],
  },
  {
    id: 4,
    name: 'SECTOR 04: PLASMA VAULT',
    subtitle: 'Explosive Chain-Reaction Core',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.18,
    paddleWidthRatio: 0.92,
    pattern: [
      'TT.PPPPP.TT',
      'T.PEEEEEEP.T',
      '.PE.CCC.EP.',
      'PEC.XXX.CEP',
      'PEC.X$X.CEP',
      'PEC.XXX.CEP',
      '.PE.CCC.EP.',
      'T.PEEEEEEP.T',
      'TT.PPPPP.TT',
      '..CCCCCC..',
    ],
  },
  {
    id: 5,
    name: 'SECTOR 05: BOSS DREADNOUGHT',
    subtitle: 'Overlord Mega Fortress [BOSS 1]',
    rows: 11,
    cols: 11,
    baseSpeedMultiplier: 1.25,
    paddleWidthRatio: 0.88,
    isBossLevel: true,
    bossName: 'CYBER DREADNOUGHT MK-I',
    bossHealth: 30,
    pattern: [
      'TTTTTTTTTTT',
      'TT.ZZWZZ.TT',
      'T.ZZWWZZ.T',
      '.ZZWWWWZZ.',
      'OOBBW$BBBOO',
      'OOBBWWWBBOO',
      '.OOBBBBOO..',
      'T.EEEEEEE.T',
      'TT.CCCCC.TT',
      '..TT...TT..',
      '..EE...EE..',
    ],
  },

  // --- SECTOR 2: CRYO FROSTFIELDS (Levels 6 - 10) ---
  {
    id: 6,
    name: 'SECTOR 06: CRYO GLACIER',
    subtitle: 'Ice-Coated Brittle Barriers',
    rows: 8,
    cols: 11,
    baseSpeedMultiplier: 1.28,
    paddleWidthRatio: 0.88,
    pattern: [
      'IIIIIIIIIII',
      'ICCCCCCCCI',
      'I.IIIIIII.I',
      'I.ICCCC.I.I',
      'I.I.$...I.I',
      'I.ICCCC.I.I',
      'I.IIIIIII.I',
      'IIIIIIIIIII',
    ],
  },
  {
    id: 7,
    name: 'SECTOR 07: FROSTBITE LABYRINTH',
    subtitle: 'Chilled Deflectors & Cryo Prisms',
    rows: 9,
    cols: 11,
    baseSpeedMultiplier: 1.32,
    paddleWidthRatio: 0.86,
    pattern: [
      'I.T.I.T.I.T',
      '.I.T.I.T.I.',
      'I.I.E.E.I.I',
      'TT..III..TT',
      'II..I$I..II',
      'TT..III..TT',
      'I.I.E.E.I.I',
      '.I.T.I.T.I.',
      'I.T.I.T.I.T',
    ],
  },
  {
    id: 8,
    name: 'SECTOR 08: LASER HIGHWAY',
    subtitle: 'Speed Run Corridor with Turret Spitter',
    rows: 9,
    cols: 11,
    baseSpeedMultiplier: 1.36,
    paddleWidthRatio: 0.85,
    pattern: [
      'U...U...U..',
      'TTTTTTTTTTT',
      'PPPPPPPPPPP',
      'II.EE.EE.II',
      'C..C..C..C.',
      'II.EE.EE.II',
      'YYYYYYYYYYY',
      'TTTTTTTTTTT',
      'U...U...U..',
    ],
  },
  {
    id: 9,
    name: 'SECTOR 09: SUB-ZERO FORTRESS',
    subtitle: 'Heavy Ice Armor & Armored Cannons',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.4,
    paddleWidthRatio: 0.84,
    pattern: [
      'U.TT.T.TT.U',
      'IIIIIIIIIII',
      'IT.IIIII.TI',
      'I..I$E$I..I',
      'IT.IIIII.TI',
      'IIIIIIIIIII',
      'T.E.I.I.E.T',
      'T...I.I...T',
      '.II.....II.',
      '..TT...TT..',
    ],
  },
  {
    id: 10,
    name: "SECTOR 10: ⚠️ MEGABYTE OVERLORD '84",
    subtitle: 'Overclocked Cyber-Crustacean [BOSS 2]',
    rows: 11,
    cols: 11,
    baseSpeedMultiplier: 1.44,
    paddleWidthRatio: 0.82,
    isBossLevel: true,
    bossName: "MEGABYTE OVERLORD '84",
    bossHealth: 45,
    pattern: [
      'F.K.....K.F',
      '.KKK...KKK.',
      'KKKKKKKKKKK',
      'K.ZWWWWZ.K',
      'KKZW$$$WZKK',
      'K.ZWWWWZ.K',
      'II.KKKKK.II',
      'II..KKK..II',
      '.II..K..II.',
      '..F.....F..',
      '..EE...EE..',
    ],
  },

  // --- SECTOR 3: XENOMORPH HIVE (Levels 11 - 15) ---
  {
    id: 11,
    name: 'SECTOR 11: ALIEN BIO-HIVE',
    subtitle: 'Self-Regenerating Alien Goo Bricks',
    rows: 9,
    cols: 11,
    baseSpeedMultiplier: 1.47,
    paddleWidthRatio: 0.82,
    pattern: [
      '..AAAAAAA..',
      '.AAAAAAAAA.',
      'AA..AAA..AA',
      'AAAAAAAAAAA',
      'AA.A.E.A.AA',
      'AAAAAAAAAAA',
      'AA..AAA..AA',
      '.AAAAAAAAA.',
      '..AAAAAAA..',
    ],
  },
  {
    id: 12,
    name: 'SECTOR 12: QUANTUM PHANTOM',
    subtitle: 'Stealth Phasing Ghost Bricks',
    rows: 9,
    cols: 11,
    baseSpeedMultiplier: 1.5,
    paddleWidthRatio: 0.8,
    pattern: [
      'SSSSSSSSSSS',
      'S.A.S.A.S.S',
      'SSSSSSSSSSS',
      'S.T.E.T.S.S',
      'SS.S$S.SSSS',
      'S.T.E.T.S.S',
      'SSSSSSSSSSS',
      'S.A.S.A.S.S',
      'SSSSSSSSSSS',
    ],
  },
  {
    id: 13,
    name: 'SECTOR 13: MUTAGEN CORRIDOR',
    subtitle: 'Bio-Slime Splatters & Armored Carapace',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.53,
    paddleWidthRatio: 0.79,
    pattern: [
      'U.AAAAAAA.U',
      'AA.TTTTT.AA',
      'A.T.AAA.T.A',
      'A.TA$E$AT.A',
      'A.T.AAA.T.A',
      'AA.TTTTT.AA',
      'AAAA...AAAA',
      'S.A.S.S.A.S',
      '..A.....A..',
      '..TT...TT..',
    ],
  },
  {
    id: 14,
    name: 'SECTOR 14: XENOS NESTING CORE',
    subtitle: 'Dual Turrets & Regenerative Spores',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.56,
    paddleWidthRatio: 0.78,
    pattern: [
      'U.A.U.A.U.U',
      'AAAAAAAAAAA',
      'AA.TT.TT.AA',
      'A.TAE$EAT.A',
      'A.TA$$$AT.A',
      'A.TAE$EAT.A',
      'AA.TT.TT.AA',
      'AAAAAAAAAAA',
      'S.A.S.S.A.S',
      'U...U...U..',
    ],
  },
  {
    id: 15,
    name: 'SECTOR 15: BOSS CHRONO HYDRA',
    subtitle: 'Tri-Core Guardian [BOSS 3]',
    rows: 11,
    cols: 11,
    baseSpeedMultiplier: 1.6,
    paddleWidthRatio: 0.76,
    isBossLevel: true,
    bossName: 'CHRONO HYDRA TRI-CORE',
    bossHealth: 60,
    pattern: [
      'U.K.U.K.U.U',
      'KKKKKKKKKKK',
      'K.ZW.ZW.ZW.K',
      'K.WW.WW.WW.K',
      'AAZZAZZAZZA',
      'AA..AAA..AA',
      'AA..A$A..AA',
      'EE..EEE..EE',
      'TT..TTT..TT',
      '..U.....U..',
      '..KK...KK..',
    ],
  },

  // --- SECTOR 4: PLASMA TESLA SPIRE (Levels 16 - 20) ---
  {
    id: 16,
    name: 'SECTOR 16: TESLA SPIRE',
    subtitle: 'High-Voltage Kinetic Shield Array',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.63,
    paddleWidthRatio: 0.75,
    pattern: [
      '.....X.....',
      '....XTX....',
      '...XTTTX...',
      '..XTUUUTX..',
      '.XTT$E$TTX.',
      'XTTTTTTTTTX',
      'AAAAESSEAAA',
      'TT.SS.SS.TT',
      'U.........U',
      '..XX...XX..',
    ],
  },
  {
    id: 17,
    name: 'SECTOR 17: MOLTEN CORE',
    subtitle: 'Infernal Plasma Explosive Vault',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.66,
    paddleWidthRatio: 0.74,
    pattern: [
      'EEEEEEEEEEE',
      'E.TTTTTTT.E',
      'E.T.AAA.T.E',
      'E.TA$E$AT.E',
      'E.TAE$EAT.E',
      'E.T.AAA.T.E',
      'E.TTTTTTT.E',
      'EEEEEEEEEEE',
      'U...U...U..',
      '..TT...TT..',
    ],
  },
  {
    id: 18,
    name: 'SECTOR 18: VOID RIFT CASCADE',
    subtitle: 'Quantum Phasing Warp Gate',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.69,
    paddleWidthRatio: 0.73,
    pattern: [
      'S.S.S.S.S.S',
      '.S.S.S.S.S.',
      'S.T.A.A.T.S',
      '.T.TA$AT.T.',
      'S.TAE$EAT.S',
      '.T.TA$AT.T.',
      'S.T.A.A.T.S',
      '.S.S.S.S.S.',
      'S.U.S.U.S.S',
      '..EE...EE..',
    ],
  },
  {
    id: 19,
    name: 'SECTOR 19: NANITE CITADEL',
    subtitle: 'Tri-Layer Armored Barricade',
    rows: 11,
    cols: 11,
    baseSpeedMultiplier: 1.72,
    paddleWidthRatio: 0.72,
    pattern: [
      'U.TT.T.TT.U',
      'TTTTTTTTTTT',
      'T.AAAAAAA.T',
      'T.A.SSS.A.T',
      'T.AS$E$SA.T',
      'T.A.SSS.A.T',
      'T.AAAAAAA.T',
      'TTTTTTTTTTT',
      'E.E.E.E.E.E',
      'U...U...U..',
      '..TT...TT..',
    ],
  },
  {
    id: 20,
    name: 'SECTOR 20: ⚠️ CYBERNETIC CHROME TITAN',
    subtitle: 'Self-Repairing Heavy Fortress [BOSS 4]',
    rows: 12,
    cols: 11,
    baseSpeedMultiplier: 1.75,
    paddleWidthRatio: 0.7,
    isBossLevel: true,
    bossName: 'CYBERNETIC CHROME TITAN',
    bossHealth: 80,
    pattern: [
      'F.KKKKKKK.F',
      'KKKKKKKKKKK',
      'KAZWWWWWZAK',
      'KAZWWWWWZAK',
      'KAAZ$$$ZAAK',
      'KAANWWWNAAK',
      'AAAAAAAAAAA',
      'AA.EEE.AA..',
      'TT.SSS.TT..',
      'F...D...F..',
      '..KK...KK..',
      '..EE...EE..',
    ],
  },

  // --- SECTOR 5: DEEP COSMIC EVENT HORIZON (Levels 21 - 25) ---
  {
    id: 21,
    name: 'SECTOR 21: COSMIC WARP GATE',
    subtitle: 'Hyper-Velocity Gravitational Anomaly',
    rows: 10,
    cols: 11,
    baseSpeedMultiplier: 1.78,
    paddleWidthRatio: 0.7,
    pattern: [
      'XX.XX.XX.XX',
      'X.TTTTTTT.X',
      '.TT.AAA.TT.',
      'T.AAS$SAA.T',
      'T.AS$E$SA.T',
      'T.AAS$SAA.T',
      '.TT.AAA.TT.',
      'X.TTTTTTT.X',
      'XX.UU.UU.XX',
      '..EE...EE..',
    ],
  },
  {
    id: 22,
    name: 'SECTOR 22: BLACK HOLE HORIZON',
    subtitle: 'Dense Matter Singularities',
    rows: 11,
    cols: 11,
    baseSpeedMultiplier: 1.81,
    paddleWidthRatio: 0.69,
    pattern: [
      'U.TT.X.TT.U',
      'TT.AAAAA.TT',
      'T.AASSSAA.T',
      '.AA.S$S.AA.',
      'AASSSESSSAA',
      '.AA.S$S.AA.',
      'T.AASSSAA.T',
      'TT.AAAAA.TT',
      'E..EE.EE..E',
      'U...U...U..',
      '..XX...XX..',
    ],
  },
  {
    id: 23,
    name: 'SECTOR 23: OMEGA DREAD VAULT',
    subtitle: 'Heavy Titanium Grid with Plasma Turrets',
    rows: 11,
    cols: 11,
    baseSpeedMultiplier: 1.84,
    paddleWidthRatio: 0.68,
    pattern: [
      'U.U.U.U.U.U',
      'TTTTTTTTTTT',
      'T.EEEEEEE.T',
      'TE.AAAAA.ET',
      'TEA.S$S.AET',
      'TEA.SSS.AET',
      'TE.AAAAA.ET',
      'T.EEEEEEE.T',
      'TTTTTTTTTTT',
      'U...U...U..',
      '..TT...TT..',
    ],
  },
  {
    id: 24,
    name: 'SECTOR 24: THE THRESHOLD OF OMEGA',
    subtitle: 'Final Defense Line Before The Titan',
    rows: 12,
    cols: 11,
    baseSpeedMultiplier: 1.88,
    paddleWidthRatio: 0.67,
    pattern: [
      'XXXXXXXXXXX',
      'X.UU.U.UU.X',
      'X.TTTTTTT.X',
      'XT.AAAAA.TX',
      'XTA.S$S.ATX',
      'XTAS$E$SATX',
      'XTA.S$S.ATX',
      'XT.AAAAA.TX',
      'X.TTTTTTT.X',
      'X.EE.E.EE.X',
      '..UU...UU..',
      '..XX...XX..',
    ],
  },
  {
    id: 25,
    name: "SECTOR 25: ⚠️ THE 'FINAL' VECTOR DREADNOUGHT",
    subtitle: 'Alleged Final Sector of the Grid [THE SUPREME BOSS]',
    rows: 13,
    cols: 11,
    baseSpeedMultiplier: 1.92,
    paddleWidthRatio: 0.65,
    isBossLevel: true,
    bossName: "THE 'FINAL' VECTOR DREADNOUGHT",
    bossHealth: 120,
    pattern: [
      'F.KK.M.KK.F',
      'KKKKKKKKKKK',
      'KZWWMMMWWZK',
      'KZWWMMMWWZK',
      'KZZWMMMWZZK',
      'KKZZW$WZZKK',
      'KKKZZWZZKKK',
      'AAAKKKKKAAA',
      'AA.DEEED.AA',
      'TT..TTT..TT',
      'SS..SSS..SS',
      'F...D...F..',
      '..XX...XX..',
    ],
  },
];

// Helper to load procedural campaign levels with varying difficulty on every run
export function getCampaignLevel(levelIndex: number, runSeed?: number): LevelConfig {
  const levelNumber = levelIndex + 1;
  const isBoss = levelNumber % 5 === 0 || levelNumber === 25;

  // Use dynamic procedural generation for every level so it's always fresh & different
  const dynamicLevel = generateDynamicLevel({
    seed: runSeed ? runSeed + levelIndex * 1337 : levelNumber * 7919 + Math.floor(Date.now() / 60000) * 31 + levelIndex * 101,
    levelNumber,
    mode: 'arcade',
  });

  return dynamicLevel;
}

export function createBricksForLevel(
  level: LevelConfig,
  arenaWidth: number,
  arenaHeight: number,
  paddingTop = 76,
  paddingSide = 12
): Brick[] {
  const bricks: Brick[] = [];
  const cols = level.cols;
  const rows = level.pattern.length;
  const availableWidth = arenaWidth - paddingSide * 2;
  const brickGap = 3;
  const brickWidth = (availableWidth - (cols - 1) * brickGap) / cols;
  const brickHeight = Math.min(20, (arenaHeight * 0.44) / rows);

  const colors: Record<
    string,
    {
      color: string;
      glow: string;
      type: Brick['type'];
      hits: number;
      points: number;
      drop?: PowerUpType;
    }
  > = {
    R: { color: '#ef4444', glow: '#f87171', type: 'normal', hits: 1, points: 100 },
    G: { color: '#10b981', glow: '#34d399', type: 'normal', hits: 1, points: 120 },
    Y: { color: '#f59e0b', glow: '#fbbf24', type: 'normal', hits: 1, points: 140 },
    C: { color: '#06b6d4', glow: '#22d3ee', type: 'normal', hits: 1, points: 150 },
    B: { color: '#3b82f6', glow: '#60a5fa', type: 'normal', hits: 1, points: 130 },
    P: { color: '#ec4899', glow: '#f472b6', type: 'normal', hits: 1, points: 160 },
    O: { color: '#f97316', glow: '#fb923c', type: 'normal', hits: 1, points: 140 },
    T: { color: '#94a3b8', glow: '#cbd5e1', type: 'armored', hits: 2, points: 250 },
    X: { color: '#475569', glow: '#64748b', type: 'unbreakable', hits: 999, points: 0 },
    E: { color: '#ff0055', glow: '#ff3377', type: 'explosive', hits: 1, points: 300, drop: 'BOMB' },
    $: { color: '#eab308', glow: '#facc15', type: 'coin', hits: 1, points: 500, drop: 'COIN' },
    // New Enemy Brick Types:
    I: { color: '#93c5fd', glow: '#38bdf8', type: 'ice', hits: 2, points: 220 },
    A: { color: '#84cc16', glow: '#a3e635', type: 'alien_goo', hits: 3, points: 350 },
    S: { color: '#c084fc', glow: '#e879f9', type: 'stealth_ghost', hits: 1, points: 260 },
    U: { color: '#f43f5e', glow: '#fb7185', type: 'turret_spitter', hits: 2, points: 400 },
    // Tactical Brick Mechanics:
    L: { color: '#f43f5e', glow: '#fb7185', type: 'mega_cluster', hits: 1, points: 450, drop: 'BOMB' },
    Q: { color: '#06b6d4', glow: '#67e8f9', type: 'quantum_warp', hits: 1, points: 350, drop: 'QUANTUM_SPLIT' },
    H: { color: '#a855f7', glow: '#c084fc', type: 'phase_hologram', hits: 2, points: 400, drop: 'CHRONO_DILATION' },
    // Advanced Defensive Brick Formations:
    D: { color: '#06b6d4', glow: '#22d3ee', type: 'shield_barrier', hits: 1, points: 350, drop: 'SHIELD' },
    F: { color: '#f43f5e', glow: '#fb7185', type: 'laser_turret', hits: 2, points: 450, drop: 'QUAD_CANNONS' },
    N: { color: '#10b981', glow: '#34d399', type: 'nanite_regen', hits: 3, points: 500, drop: 'TIME_FREEZE_CHARGE' },
    V: { color: '#ec4899', glow: '#f472b6', type: 'mirror_prism', hits: 3, points: 400, drop: 'MISSILE_BARRAGE' },
    // Boss Bricks:
    W: { color: '#fbbf24', glow: '#f59e0b', type: 'boss', hits: 5, points: 1000 },
    Z: { color: '#38bdf8', glow: '#0ea5e9', type: 'boss', hits: 4, points: 800 },
    K: { color: '#94a3b8', glow: '#cbd5e1', type: 'armored', hits: 4, points: 600 },
    M: { color: '#ef4444', glow: '#dc2626', type: 'boss', hits: 15, points: 5000 },
  };

  const powerUpPool: PowerUpType[] = [
    'MULTIBALL',
    'LASER',
    'FIREBALL',
    'STICKY',
    'EXPAND',
    'SLOW_MO',
    'SHIELD',
    'BOMB',
    'COIN',
    'EXTRA_LIFE',
    'GRAVITY_WELL',
    'QUANTUM_SPLIT',
    'MAGNETIC_REPULSOR',
    'TIME_FREEZE_CHARGE',
    'BOUNCY_BARRIER',
    'MISSILE_BARRAGE',
    'CHRONO_DILATION',
    'GRAVITY_SINGULARITY',
    'QUAD_CANNONS',
    'BLACK_HOLE_SUPERNOVA',
    'HYPER_SPLIT_OVERLOAD',
    'CHAIN_LIGHTNING',
    'PADDLE_LASER_SWORD',
    'EMP_SHOCK_PULSE',
  ];

  for (let r = 0; r < rows; r++) {
    const rowStr = level.pattern[r] || '';
    for (let c = 0; c < cols; c++) {
      const char = rowStr[c] || '.';
      if (char === '.') continue;

      const info = colors[char] || colors.R;
      const x = paddingSide + c * (brickWidth + brickGap);
      const y = paddingTop + r * (brickHeight + brickGap);

      // Deterministic powerup distribution (~25% chance if not pre-assigned)
      let drop = info.drop;
      if (!drop && info.type !== 'unbreakable') {
        const hash = (r * 19 + c * 37 + level.id * 59) % 100;
        if (hash < 26) {
          drop = powerUpPool[hash % powerUpPool.length];
        }
      }

      const scaledHits = getScaledBrickHits(level.id, info.hits, info.type);

      bricks.push({
        id: `brick_${level.id}_${r}_${c}`,
        row: r,
        col: c,
        x,
        y,
        width: brickWidth,
        height: brickHeight,
        color: info.color,
        glowColor: info.glow,
        maxHits: scaledHits,
        hitsLeft: scaledHits,
        points: info.points,
        type: info.type,
        powerUpDrop: drop,
        isPhaseVisible: info.type === 'stealth_ghost' || info.type === 'phase_hologram' ? true : undefined,
        turretCooldown: info.type === 'turret_spitter' || info.type === 'laser_turret' ? (c * 30 + r * 20) % 180 + 120 : undefined,
        shieldHp: info.type === 'shield_barrier' ? 2 : undefined,
        maxShieldHp: info.type === 'shield_barrier' ? 2 : undefined,
        nanitePulse: info.type === 'nanite_regen' ? 0 : undefined,
      });
    }
  }

  return bricks;
}

// Boss Rush Gauntlet Levels (All 5 Sector Overlords)
export const BOSS_RUSH_LEVELS: LevelConfig[] = ARCADE_LEVELS.filter((lvl) => !!lvl.isBossLevel);

// Generate stage hazards (Warp Portals, Pinball Bumpers, Gravity Vortices)
export function getStageHazards(
  levelId: number,
  arenaWidth: number,
  arenaHeight: number,
  mode: string
): {
  portals: Array<{
    id: string;
    x: number;
    y: number;
    targetPortalId: string;
    radius: number;
    color: string;
    cooldown: number;
    rotation: number;
  }>;
  bumpers: Array<{
    id: string;
    x: number;
    y: number;
    radius: number;
    points: number;
    pulseTimer: number;
    color: string;
  }>;
  gravityWells: Array<{
    x: number;
    y: number;
    radius: number;
    strength: number;
    duration: number;
    maxDuration: number;
    color: string;
    rotation: number;
  }>;
} {
  const portals = [];
  const bumpers = [];
  const gravityWells = [];

  const w = arenaWidth;
  const h = arenaHeight;

  // Warp Portals appear in sector levels 3, 7, 12, 16, 21, 24 and in Boss Rush
  const hasPortals = (levelId % 4 === 3 || levelId % 5 === 2 || mode === 'boss_rush');
  if (hasPortals) {
    const portalAlphaId = `portal_${levelId}_alpha`;
    const portalBetaId = `portal_${levelId}_beta`;
    portals.push(
      {
        id: portalAlphaId,
        x: Math.max(32, w * 0.1),
        y: h * 0.45,
        targetPortalId: portalBetaId,
        radius: 18,
        color: '#06b6d4', // Cyan Alpha Gate
        cooldown: 0,
        rotation: 0,
      },
      {
        id: portalBetaId,
        x: Math.min(w - 32, w * 0.9),
        y: h * 0.45,
        targetPortalId: portalAlphaId,
        radius: 18,
        color: '#f97316', // Orange Beta Gate
        cooldown: 0,
        rotation: 0,
      }
    );
  }

  // Pinball Bumpers in stages 4, 8, 14, 18, 22
  const hasBumpers = (levelId % 4 === 0 || levelId % 5 === 4 || mode === 'daily');
  if (hasBumpers) {
    bumpers.push(
      {
        id: `bump_${levelId}_1`,
        x: w * 0.22,
        y: h * 0.48,
        radius: 20,
        points: 200,
        pulseTimer: 0,
        color: '#f43f5e',
      },
      {
        id: `bump_${levelId}_2`,
        x: w * 0.78,
        y: h * 0.48,
        radius: 20,
        points: 200,
        pulseTimer: 0,
        color: '#f43f5e',
      }
    );
  }

  // Cosmic Gravity Anomaly in sectors 9, 14, 19, 23 and Boss 4/5
  const hasGravity = (levelId === 9 || levelId === 14 || levelId === 19 || levelId === 24 || levelId === 25);
  if (hasGravity) {
    gravityWells.push({
      x: w * 0.5,
      y: h * 0.4,
      radius: 80,
      strength: 0.85,
      duration: 999999, // Persistent stage hazard
      maxDuration: 999999,
      color: '#8b5cf6',
      rotation: 0,
    });
  }

  return { portals, bumpers, gravityWells };
}

// Procedural wave generator for Endless Mode (Uses dynamic generator)
export function generateEndlessWave(wave: number, arenaWidth: number, arenaHeight: number): Brick[] {
  const dynamicLevel = generateDynamicLevel({
    levelNumber: wave,
    mode: 'endless',
    difficultyScale: 1.0 + Math.min(2.5, wave * 0.08),
  });

  return createBricksForLevel(dynamicLevel, arenaWidth, arenaHeight, 65);
}

// Space Invaders Grid Descent Armada Generator
export function generateInvadersWave(wave: number, arenaWidth: number, arenaHeight: number): Brick[] {
  const bricks: Brick[] = [];
  const rows = Math.min(6, 4 + Math.floor(wave / 2));
  const cols = 8;
  const padding = 6;
  const topMargin = 75;
  const availableWidth = arenaWidth - 60;
  const brickWidth = Math.floor((availableWidth - (cols - 1) * padding) / cols);
  const brickHeight = 18;
  const startX = Math.floor((arenaWidth - (cols * brickWidth + (cols - 1) * padding)) / 2);

  const colorsByRow = [
    { fill: '#f43f5e', glow: '#fb7185' }, // Row 0: Red Command
    { fill: '#ec4899', glow: '#f472b6' }, // Row 1: Pink Dread
    { fill: '#a855f7', glow: '#c084fc' }, // Row 2: Purple Destroyer
    { fill: '#06b6d4', glow: '#67e8f9' }, // Row 3: Cyan Cruiser
    { fill: '#10b981', glow: '#34d399' }, // Row 4: Green Scout
    { fill: '#eab308', glow: '#fde047' }, // Row 5: Yellow Grunt
  ];

  for (let r = 0; r < rows; r++) {
    const rowColor = colorsByRow[r % colorsByRow.length];
    for (let c = 0; c < cols; c++) {
      const bx = startX + c * (brickWidth + padding);
      const by = topMargin + r * (brickHeight + padding);
      
      let type: Brick['type'] = 'standard';
      let hits = 1;
      let powerUpDrop: PowerUpType | undefined = undefined;

      // Special alien invader assignments
      if (r === 0) {
        if (c === 0 || c === cols - 1) {
          type = 'turret_spitter';
          hits = 2 + Math.floor(wave / 3);
          powerUpDrop = 'MISSILE_BARRAGE';
        } else if (c === 3 || c === 4) {
          type = 'armored';
          hits = 3 + Math.floor(wave / 2);
          powerUpDrop = 'RAINBOW_ORB';
        } else {
          type = 'explosive';
          hits = 2;
        }
      } else if (r === 1) {
        if (c % 3 === 0) {
          type = 'laser_turret';
          hits = 2;
        } else if (Math.random() < 0.25) {
          type = 'coin';
          hits = 1;
        }
      } else {
        if (Math.random() < 0.15) {
          powerUpDrop = Math.random() < 0.3 ? 'RAINBOW_ORB' : (Math.random() < 0.5 ? 'MULTIBALL' : 'LASER');
        }
      }

      bricks.push({
        id: `invader_${wave}_${r}_${c}`,
        x: bx,
        y: by,
        width: brickWidth,
        height: brickHeight,
        row: r,
        col: c,
        hitsLeft: hits,
        maxHits: hits,
        points: (rows - r) * 100 + wave * 25,
        color: rowColor.fill,
        glowColor: rowColor.glow,
        type,
        powerUpDrop,
        shakeTimer: 0,
      });
    }
  }

  return bricks;
}

// Daily Seeded Generator
export function generateDailyLevel(seed: number, arenaWidth: number, arenaHeight: number): Brick[] {
  const dynamicLevel = generateDynamicLevel({
    seed,
    levelNumber: 12,
    mode: 'daily',
    formationType: 'fortress',
    difficultyScale: 1.35,
  });

  return createBricksForLevel(dynamicLevel, arenaWidth, arenaHeight, 65);
}

// Rogue-Lite "Cyber Run" Sector Generator
export function generateCyberRunSector(
  sector: number,
  arenaWidth: number,
  arenaHeight: number
): Brick[] {
  const isBossSector = sector % 5 === 0;
  const formationType = isBossSector
    ? 'boss_titan'
    : sector % 4 === 1
    ? 'fortress'
    : sector % 4 === 2
    ? 'matrix'
    : sector % 4 === 3
    ? 'pyramid'
    : 'hazard_cluster';

  const dynamicLevel = generateDynamicLevel({
    seed: sector * 997 + 1337,
    levelNumber: sector,
    mode: 'endless',
    formationType: formationType as any,
    difficultyScale: 1.0 + sector * 0.08,
  });

  const bricks = createBricksForLevel(dynamicLevel, arenaWidth, arenaHeight, 65);

  // In Cyber Run, randomly inject volatile Corrupted Glitch nodes (Risk/Reward)
  const glitchChance = 0.08 + Math.min(0.12, sector * 0.01);
  bricks.forEach((b) => {
    if (b.type !== 'boss' && b.type !== 'unbreakable' && Math.random() < glitchChance) {
      b.type = 'corrupted_glitch';
      b.color = '#84cc16';
      b.glowColor = '#a3e635';
      b.hitsLeft = 2;
      b.maxHits = 2;
      b.points = 450;
      b.powerUpDrop = Math.random() < 0.5 ? 'RAINBOW_ORB' : 'TESLA_ARC';
    }
  });

  return bricks;
}

// -------------------------------------------------------------
// NEON GALAGA Procedural Swarm Wave Generator (Endless Overdrive Hybrid)
// -------------------------------------------------------------
export function generateGalagaWave(
  wave: number,
  arenaWidth: number,
  arenaHeight: number
): Brick[] {
  const isChallengingStage = wave % 3 === 0;
  const bricks: Brick[] = [];

  const topOffset = Math.max(50, Math.min(90, arenaHeight * 0.12));
  const availableWidth = arenaWidth * 0.88;
  const startX = (arenaWidth - availableWidth) / 2;

  if (isChallengingStage) {
    // -------------------------------------------------------------
    // CHALLENGING STAGE // 40 Bonus Ships in Hypnotic Star Formations
    // -------------------------------------------------------------
    const cols = 8;
    const rows = 5;
    const brickW = Math.min(46, (availableWidth - (cols - 1) * 8) / cols);
    const brickH = 20;
    const spacingX = 8;
    const spacingY = 12;

    const groupColors = ['#f43f5e', '#ec4899', '#a855f7', '#06b6d4', '#eab308'];
    const glowColors = ['#fda4af', '#f472b6', '#c084fc', '#67e8f9', '#fde047'];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Offset rows in diamond/sine waves
        const waveOffset = Math.sin((c / cols) * Math.PI) * 16;
        const x = startX + c * (brickW + spacingX);
        const y = topOffset + r * (brickH + spacingY) + waveOffset;

        const powerDrop =
          r === 0 && (c === 3 || c === 4)
            ? 'DUAL_FIGHTER'
            : (r + c) % 7 === 0
            ? 'RAINBOW_ORB'
            : (r + c) % 5 === 0
            ? 'MULTIBALL'
            : undefined;

        bricks.push({
          id: `galaga_chal_${wave}_${r}_${c}`,
          x,
          y,
          width: brickW,
          height: brickH,
          row: r,
          col: c,
          hitsLeft: 1,
          maxHits: 1,
          points: 200 + wave * 50,
          color: groupColors[r % groupColors.length],
          glowColor: glowColors[r % glowColors.length],
          type: 'standard',
          powerUpDrop: powerDrop,
          isGalaga: true,
          galagaType: r === 0 ? 'boss' : r <= 2 ? 'butterfly' : 'hornet',
          originalGridX: x,
          originalGridY: y,
          isDiving: false,
          diveProgress: 0,
        });
      }
    }

    return bricks;
  }

  // -------------------------------------------------------------
  // REGULAR GALAGA OVERDRIVE FORMATION
  // Row 0: 4 Boss Galagas (Flagships)
  // Row 1 & 2: 8 Red Butterflies (Goei)
  // Row 3 & 4: 10 Blue/Yellow Hornets (Zako)
  // -------------------------------------------------------------
  const baseHp = wave >= 6 ? 2 : 1;
  const bossHp = 2 + Math.floor(wave / 5);

  // 1. Row 0: Boss Galagas (4 centered commanders)
  const bossCols = 4;
  const bossW = Math.min(52, availableWidth / 8);
  const bossH = 22;
  const bossStartX = arenaWidth / 2 - (bossCols * (bossW + 12)) / 2 + 6;

  for (let c = 0; c < bossCols; c++) {
    const x = bossStartX + c * (bossW + 12);
    const y = topOffset;
    bricks.push({
      id: `galaga_boss_${wave}_0_${c}`,
      x,
      y,
      width: bossW,
      height: bossH,
      row: 0,
      col: c,
      hitsLeft: bossHp,
      maxHits: bossHp,
      points: 150 + wave * 30,
      color: '#10b981', // Green flagship with red antenna crest
      glowColor: '#34d399',
      type: 'boss',
      powerUpDrop: c === 1 || c === 2 ? 'DUAL_FIGHTER' : 'MISSILE_BARRAGE',
      isGalaga: true,
      galagaType: 'boss',
      originalGridX: x,
      originalGridY: y,
      hasTractorBeam: true,
      tractorTimer: 0,
    });
  }

  // 2. Rows 1 & 2: Red Butterflies (8 per row)
  const bfCols = 8;
  const bfW = Math.min(44, (availableWidth - (bfCols - 1) * 8) / bfCols);
  const bfH = 19;
  const bfStartX = arenaWidth / 2 - (bfCols * (bfW + 8)) / 2 + 4;

  for (let r = 1; r <= 2; r++) {
    for (let c = 0; c < bfCols; c++) {
      const x = bfStartX + c * (bfW + 8);
      const y = topOffset + r * (bfH + 10);
      const hp = r === 1 && wave >= 4 ? baseHp + 1 : baseHp;

      const powerDrop =
        (r + c) % 6 === 0
          ? 'MULTIBALL'
          : (r + c) % 8 === 0
          ? 'LASER'
          : (r + c) % 9 === 0
          ? 'RAINBOW_ORB'
          : undefined;

      bricks.push({
        id: `galaga_bf_${wave}_${r}_${c}`,
        x,
        y,
        width: bfW,
        height: bfH,
        row: r,
        col: c,
        hitsLeft: hp,
        maxHits: hp,
        points: 80 + wave * 20,
        color: '#ef4444', // Red Butterfly with pink tips
        glowColor: '#f87171',
        type: hp > 1 ? 'armored' : 'standard',
        powerUpDrop: powerDrop,
        isGalaga: true,
        galagaType: 'butterfly',
        originalGridX: x,
        originalGridY: y,
      });
    }
  }

  // 3. Rows 3 & 4: Blue Hornets / Zako Swarm (10 per row)
  const zCols = 10;
  const zW = Math.min(38, (availableWidth - (zCols - 1) * 6) / zCols);
  const zH = 17;
  const zStartX = arenaWidth / 2 - (zCols * (zW + 6)) / 2 + 3;

  for (let r = 3; r <= 4; r++) {
    for (let c = 0; c < zCols; c++) {
      const x = zStartX + c * (zW + 6);
      const y = topOffset + r * (zH + 10);

      const powerDrop =
        c === 0 || c === zCols - 1
          ? 'EXPAND'
          : (r + c) % 7 === 0
          ? 'FIREBALL'
          : (r + c) % 9 === 0
          ? 'SHIELD'
          : undefined;

      bricks.push({
        id: `galaga_zako_${wave}_${r}_${c}`,
        x,
        y,
        width: zW,
        height: zH,
        row: r,
        col: c,
        hitsLeft: 1,
        maxHits: 1,
        points: 50 + wave * 15,
        color: r === 3 ? '#06b6d4' : '#eab308', // Blue and Yellow Hornets
        glowColor: r === 3 ? '#67e8f9' : '#fde047',
        type: 'standard',
        powerUpDrop: powerDrop,
        isGalaga: true,
        galagaType: 'hornet',
        originalGridX: x,
        originalGridY: y,
      });
    }
  }

  return bricks;
}

