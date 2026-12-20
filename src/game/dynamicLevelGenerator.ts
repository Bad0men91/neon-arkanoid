import { Brick, PowerUpType } from '../types';
import { LevelConfig, createBricksForLevel } from './levels';

export interface LevelGenOptions {
  seed?: number;
  levelNumber: number;
  mode?: 'arcade' | 'endless' | 'daily' | 'practice';
  cols?: number;
  rows?: number;
  difficultyScale?: number; // 0.8 to 3.0
  difficultyTier?: 'EASY' | 'MEDIUM' | 'HARD' | 'NIGHTMARE' | 'CHAOS';
  hazardDensity?: number; // 0.0 to 1.0 (Ice, Alien Goo, Turrets)
  armorDensity?: number; // 0.0 to 1.0 (Titanium, Unbreakable)
  powerUpRate?: number; // 0.1 to 0.4
  symmetry?: 'mirror' | 'radial' | 'diagonal' | 'asymmetric';
  formationType?:
    | 'invader'
    | 'fortress'
    | 'pyramid'
    | 'labyrinth'
    | 'rings'
    | 'checker'
    | 'diamond'
    | 'hourglass'
    | 'crossfire'
    | 'vortex'
    | 'boss_minions';
}

// Pseudo-Random Number Generator with Seed (Linear Congruential Generator)
class SeededRNG {
  private state: number;

  constructor(seed: number = 2026) {
    this.state = Math.abs(seed) % 2147483647;
    if (this.state <= 0) this.state += 2147483646;
  }

  next(): number {
    this.state = (this.state * 16807) % 2147483647;
    return (this.state - 1) / 2147483646;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(min + this.next() * (max - min + 1));
  }

  choice<T>(arr: T[]): T {
    return arr[this.nextInt(0, arr.length - 1)];
  }
}

export type SectorDifficultyTier = 'EASY' | 'MEDIUM' | 'HARD' | 'NIGHTMARE' | 'OVERLORD';

/**
 * Procedurally generates dynamic Arkanoid levels with scalable difficulty,
 * distinct geometric formations, customizable hazard density, and balanced powerup drops.
 */
export function generateDynamicLevel(options: LevelGenOptions): LevelConfig {
  const seed = options.seed ?? (options.levelNumber * 7919 + Math.floor(Date.now() / 86400000) * 1009 + 42);
  const rng = new SeededRNG(seed);
  const levelNum = options.levelNumber;
  const cols = options.cols || (levelNum > 8 ? 11 : 9);

  // Determine randomized difficulty category (Some easy, some hard, some nightmare)
  let diffTier: SectorDifficultyTier = 'MEDIUM';
  const isBoss = levelNum % 5 === 0 || levelNum === 25;

  if (isBoss) {
    diffTier = 'OVERLORD';
  } else {
    // Dynamic difficulty curve with exciting variance
    const roll = rng.next();
    if (levelNum === 1) {
      diffTier = 'EASY';
    } else if (roll < 0.28) {
      diffTier = 'EASY'; // Pleasant breather level with rich powerups
    } else if (roll < 0.65) {
      diffTier = 'MEDIUM'; // Balanced tactical sector
    } else if (roll < 0.88) {
      diffTier = 'HARD'; // High-density armored sector
    } else {
      diffTier = 'NIGHTMARE'; // Ultra-challenging chaos storm!
    }
  }

  let difficultyMultiplier = 1.0;
  let speedMultiplier = 1.0;
  let paddleWidthRatio = 1.0;
  let rows = options.rows || 7;

  switch (diffTier) {
    case 'EASY':
      difficultyMultiplier = 0.85;
      speedMultiplier = 0.98 + (levelNum - 1) * 0.015;
      paddleWidthRatio = 1.05;
      rows = Math.min(8, 5 + Math.floor(levelNum / 5));
      break;
    case 'MEDIUM':
      difficultyMultiplier = 1.15;
      speedMultiplier = 1.05 + (levelNum - 1) * 0.025;
      paddleWidthRatio = 0.96;
      rows = Math.min(9, 6 + Math.floor(levelNum / 4));
      break;
    case 'HARD':
      difficultyMultiplier = 1.55;
      speedMultiplier = 1.15 + (levelNum - 1) * 0.035;
      paddleWidthRatio = 0.88;
      rows = Math.min(11, 7 + Math.floor(levelNum / 3));
      break;
    case 'NIGHTMARE':
      difficultyMultiplier = 2.1;
      speedMultiplier = 1.25 + (levelNum - 1) * 0.045;
      paddleWidthRatio = 0.82;
      rows = Math.min(12, 8 + Math.floor(levelNum / 2));
      break;
    case 'OVERLORD':
      difficultyMultiplier = 1.8;
      speedMultiplier = 1.18 + (levelNum - 1) * 0.03;
      paddleWidthRatio = 0.9;
      rows = 9;
      break;
  }

  const formationTypes: LevelGenOptions['formationType'][] = [
    'pyramid',
    'fortress',
    'invader',
    'labyrinth',
    'rings',
    'checker',
    'diamond',
    'hourglass',
    'crossfire',
    'vortex',
  ];
  const formation = options.formationType || rng.choice(formationTypes);
  const symmetry = options.symmetry || (levelNum % 2 === 0 ? 'mirror' : 'radial');

  // Brick character pools based on difficulty tier and level
  const standardChars = ['R', 'G', 'Y', 'C', 'B', 'P', 'O'];
  const advancedChars: string[] = [];

  if (diffTier === 'EASY') {
    advancedChars.push('$', 'E', 'C', 'Y'); // Coins & TNT for breezy destruction
  } else if (diffTier === 'MEDIUM') {
    advancedChars.push('T', 'E', '$', 'D', 'I');
  } else if (diffTier === 'HARD') {
    advancedChars.push('T', 'T', 'D', 'L', 'Q', 'V', 'H', 'N', 'A', 'F');
  } else if (diffTier === 'NIGHTMARE') {
    advancedChars.push('T', 'X', 'D', 'L', 'F', 'U', 'S', 'N', 'H', 'Q', 'V');
  }

  let bossName = '';
  let bossHealth = 45 + Math.floor(levelNum * 3);

  if (isBoss) {
    const retroBossNames: Record<number, string> = {
      5: "CYBER DREADNOUGHT MK-I",
      10: "MEGABYTE OVERLORD '84",
      15: "NEO-TOKYO GLITCH REAPER",
      20: "CYBERNETIC CHROME TITAN",
      25: "THE ETERNAL SYNTHARK GOD",
    };

    if (retroBossNames[levelNum]) {
      bossName = retroBossNames[levelNum];
    } else {
      const prefixes = ['HYPER', 'ULTRA', 'OMEGA', 'CYBER', 'RADICAL', 'SYNTH', 'RETRO', 'VECTOR', 'TURBO', 'NEO-TOKYO'];
      const nouns = ['VORTEX', 'GLITCH', 'LASER', 'MATRIX', 'REAPER', 'DESTROYER', 'TITAN', 'ANNIHILATOR', 'COLOSSUS', 'BEAST'];
      const suffixes = ['3000', 'PRIME', 'V3.0', 'MAX', 'OVERDRIVE', 'MK-II', 'INFINITE'];
      bossName = `${rng.choice(prefixes)} ${rng.choice(nouns)} ${rng.choice(suffixes)}`;
    }
  }

  const pattern: string[] = [];

  if (isBoss) {
    // Specialized Boss Arena Formations
    const bossRows = Math.min(10, 7 + Math.floor(levelNum / 25));
    for (let r = 0; r < bossRows; r++) {
      let row = '';
      if (r === 0) {
        row = 'F.DD.DD.F'.padEnd(cols, '.');
      } else if (r === 1) {
        row = 'TTTTTTTTTTT'.slice(0, cols);
      } else if (r === 2) {
        row = '.D.MMMMM.D.'.slice(0, cols);
      } else if (r === 3) {
        row = '..N.WWW.N..'.slice(0, cols);
      } else if (r === 4) {
        row = 'F.D.MMM.D.F'.slice(0, cols);
      } else if (r === 5) {
        row = '..V.DDD.V..'.slice(0, cols);
      } else {
        row = '...EE.EE...'.slice(0, cols);
      }
      pattern.push(row.padEnd(cols, '.').slice(0, cols));
    }
  } else {
    for (let r = 0; r < rows; r++) {
      const rowChars: string[] = new Array(cols).fill('.');
      const halfCols = Math.ceil(cols / 2);

      for (let c = 0; c < halfCols; c++) {
        let char = '.';
        let shouldFill = true;

        switch (formation) {
          case 'pyramid': {
            const minCol = Math.floor((rows - 1 - r) * (cols / (rows * 2)));
            shouldFill = c >= minCol;
            break;
          }
          case 'diamond': {
            const midR = Math.floor(rows / 2);
            const distR = Math.abs(r - midR);
            shouldFill = c >= distR && c <= halfCols - 1;
            break;
          }
          case 'hourglass': {
            const midR = Math.floor(rows / 2);
            const distR = Math.abs(r - midR);
            shouldFill = c <= distR + 1;
            break;
          }
          case 'rings': {
            const distFromCenter = Math.hypot(c - halfCols + 0.5, r - rows / 2);
            shouldFill = Math.sin(distFromCenter * 1.5) > -0.25;
            break;
          }
          case 'crossfire': {
            shouldFill = r === Math.floor(rows / 2) || c === 0 || c === halfCols - 1 || (r + c) % 2 === 0;
            break;
          }
          case 'labyrinth': {
            shouldFill = (r + c * 2) % 3 !== 0;
            break;
          }
          case 'invader': {
            const noise = rng.next();
            shouldFill = noise > 0.25 || r < 2 || (r > 3 && c % 2 === 0);
            break;
          }
          case 'fortress': {
            shouldFill = r === 0 || r === rows - 1 || c === 0 || c === halfCols - 1 || rng.next() > 0.35;
            break;
          }
          case 'checker': {
            shouldFill = (r + c) % 2 === 0 || rng.next() > 0.45;
            break;
          }
          case 'vortex': {
            const angle = Math.atan2(r - rows / 2, c - halfCols / 2);
            shouldFill = Math.cos(angle * 3) > -0.2;
            break;
          }
        }

        if (shouldFill) {
          const hazardRoll = rng.next();
          const hazardChance = diffTier === 'EASY' ? 0.15 : diffTier === 'MEDIUM' ? 0.35 : diffTier === 'HARD' ? 0.55 : 0.75;

          if (advancedChars.length > 0 && hazardRoll < hazardChance) {
            char = rng.choice(advancedChars);
          } else {
            char = rng.choice(standardChars);
          }
        }

        rowChars[c] = char;
        if (symmetry === 'mirror') {
          rowChars[cols - 1 - c] = char;
        } else if (symmetry === 'radial') {
          rowChars[cols - 1 - c] = char === 'E' || char === 'U' || char === 'F' ? char : rng.choice(standardChars);
        } else {
          rowChars[cols - 1 - c] = rng.choice(standardChars);
        }
      }

      pattern.push(rowChars.join(''));
    }
  }

  const sectorNames = [
    'NEON HORIZON',
    'CYBER MATRIX',
    'CRYO GLACIER',
    'XENOMORPH HIVE',
    'PLASMA CORE',
    'VOID EVENT HORIZON',
    'CHROME WASTELAND',
    'SYNTHWAVE VALHALLA',
    'QUANTUM SINGULARITY',
    'HYPERSPACE ODYSSEY',
    'NEO-TOKYO METROPOLIS',
    'THE NEVERENDING GRID',
  ];
  const sectorIdx = Math.min(sectorNames.length - 1, Math.floor((levelNum - 1) / 5));

  const diffBadge =
    diffTier === 'EASY'
      ? '🟢 EASY'
      : diffTier === 'MEDIUM'
      ? '🟡 MEDIUM'
      : diffTier === 'HARD'
      ? '🔴 HARD'
      : diffTier === 'NIGHTMARE'
      ? '🟣 NIGHTMARE'
      : '⚠️ OVERLORD BOSS';

  return {
    id: levelNum,
    name: isBoss
      ? `SECTOR ${levelNum.toString().padStart(2, '0')}: ⚠️ ${bossName}`
      : `SECTOR ${levelNum.toString().padStart(2, '0')}: ${sectorNames[sectorIdx]} [${diffBadge}]`,
    subtitle: isBoss
      ? `Sector Overlord Dreadnought [BOSS BATTLE]`
      : `${formation.toUpperCase()} MATRIX • DIFFICULTY: ${diffTier} (x${difficultyMultiplier.toFixed(2)})`,
    rows: pattern.length,
    cols,
    pattern,
    baseSpeedMultiplier: speedMultiplier,
    paddleWidthRatio,
    isBossLevel: isBoss,
    bossName: isBoss ? bossName : undefined,
    bossHealth: isBoss ? bossHealth : undefined,
  };
}
