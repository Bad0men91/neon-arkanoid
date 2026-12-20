export interface SavageTaunt {
  speakerName: string;
  avatar: string;
  title: string;
  tauntText: string;
  color: string;
  glowColor: string;
  soundType?: 'boss_laugh' | 'glitch_roast' | 'alarm' | 'sarcasm';
}

const OVERLORDS = [
  {
    name: 'MEGABYTE OVERLORD',
    avatar: '👾',
    title: 'SECTOR SUPREME AI',
    color: '#ef4444',
    glowColor: '#f87171',
  },
  {
    name: 'GLITCH REAPER',
    avatar: '💀',
    title: 'QUANTUM CORRUPTION ENTITY',
    color: '#a855f7',
    glowColor: '#c084fc',
  },
  {
    name: 'CYBER DREADNOUGHT',
    avatar: '🤖',
    title: 'FLEET PROTOCOL ENFORCER',
    color: '#f59e0b',
    glowColor: '#fbbf24',
  },
  {
    name: 'NEO-TOKYO SHADOW',
    avatar: '👹',
    title: 'SUB-GRID ROGUE ARCHITECT',
    color: '#ec4899',
    glowColor: '#f472b6',
  },
  {
    name: 'VOID EMPEROR ZERO',
    avatar: '👁️',
    title: 'SINGULARITY MATRIX OVERSEER',
    color: '#06b6d4',
    glowColor: '#22d3ee',
  },
];

// Level Sector Intro Taunts (Triggered once per level)
const LEVEL_INTRO_TAUNTS = [
  "Entering my sector? You won't make it past the second row of bricks, pilot.",
  "Warning: High gravitational anomaly and aggressive defenses ahead. Prepare to fail!",
  "Another challenger entering the arena. Let's see how quickly your shields collapse.",
  "My firewall algorithms have analyzed your trajectory. You have a 99.8% chance of losing.",
  "Welcome to the gauntlet. Don't blink, or the grid will swallow your ball whole.",
  "You think you can conquer this sector? My defensive cores are overclocked to maximum.",
  "Sector defenses armed and loaded. Show me what you've got before your life counter hits zero.",
  "Approaching restricted matrix territory. Turn back now or face complete de-rezzing.",
  "Target acquired. Commencing sector lockdown. Good luck surviving this barrage.",
  "Every pilot before you was wiped out in this sector. You won't be any different.",
  "Look at that shiny paddle. Let's see how it holds up against our hyper-kinetic bricks.",
  "New sector detected. My sub-routines are already calculating your inevitable game over.",
];

// Savage Roasts when player loses a life or gets Game Over
const DEATH_TAUNTS = [
  'Did you forget your glasses or is missing simple ricochets your superpower?',
  'My 1984 toaster has better reflex timings than that paddle swing!',
  'Error 404: Player skill not found. Have you considered playing Tic-Tac-Toe instead?',
  'Was that a tactical dive into the void, or did your fingers slip off the keyboard?',
  "I didn't even have to use 1% of my CPU cycles to watch you self-destruct.",
  'The entire grid felt second-hand embarrassment from that ball drop.',
  'Did the ball offend you, or do you just enjoy feeding the bottom void abyss?',
  'That was a catastrophic whiff. Should I slow down the universe by 500% for you?',
  'Calculated failure rate: 100%. Natural talent: 0%. Better luck in the next life!',
  'Even our lowest-tier grunt invader is sending laughing emojis in the sub-network.',
  'Your paddle moved right. The ball was on the left. Truly an inspiring tactical choice!',
  'I was going to prepare an impenetrable defense, but it seems you defeated yourself!',
];

// Savage / Snarky Roasts when player beats a level or boss
const VICTORY_TAUNTS = [
  'Fluke. Absolute pure RNG luck. You won’t survive the next grid, fleshbag!',
  'Enjoy your 5 seconds of dopamine before Sector Overlord fries your high score.',
  'Congratulations on clearing the nursery stage... now the actual game begins!',
  'You cleared my bricks, but you can’t clear those embarrassing combo drops.',
  'My sub-routines are currently filing a bug report because how did you actually win?',
  'Don’t get cocky. The next sector’s void spitters are already placing bets on your demise.',
  'A toddler with a joystick could have cleared that in half your time, but congratulations!',
  'You call that a victory? Your accuracy stats look like a random number generator!',
  'Sector lost, but your dignity was compromised three ricochets ago.',
  'Enjoy the victory screen while it lasts. The difficulty multiplier is about to spike!',
];

// In-Game Dynamic Commentary for Mistakes
const IN_GAME_TAUNTS = {
  combo_dropped: [
    'THERE GOES YOUR COMBO! Ouch, that hurt to watch!',
    'Streak shattered! Did your hand cramp up, rookie?',
    'Combo lost! My CPU is literally wheezing at your fumble.',
  ],
  hazard_hit: [
    'DIRECT HIT! Did that plasma sting your paint job?',
    'You walked right into that hazard! Bravo on the spatial awareness!',
    'Hazard absorption at 100%! Try dodging next time!',
  ],
  supernova_whiff: [
    'Supernova fired into empty air! Spectacular waste of team energy!',
    'Synergy blast missed everything! My sensors are registering maximum secondhand cringe!',
  ],
};

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getSavageLevelTaunt(level: number, isBoss: boolean = false): SavageTaunt {
  const boss = OVERLORDS[Math.floor((level - 1) / 5) % OVERLORDS.length];
  let text = getRandom(LEVEL_INTRO_TAUNTS);

  if (isBoss) {
    text = `I am ${boss.name}! You dare challenge the Sector ${level} Overlord? Prepare to be obliterated!`;
  }

  return {
    speakerName: boss.name,
    avatar: boss.avatar,
    title: isBoss ? 'SECTOR BOSS ENCOUNTER' : boss.title,
    tauntText: text,
    color: boss.color,
    glowColor: boss.glowColor,
    soundType: isBoss ? 'boss_laugh' : 'alarm',
  };
}

export function getSavageDeathTaunt(level: number, stats?: { score: number; combo: number }): SavageTaunt {
  const boss = OVERLORDS[Math.floor((level - 1) / 5) % OVERLORDS.length];
  let text = getRandom(DEATH_TAUNTS);

  if (stats && stats.combo > 10) {
    text = `All that hype building a ${stats.combo}x combo just to drop the easiest bounce in arcade history!`;
  }

  return {
    speakerName: boss.name,
    avatar: boss.avatar,
    title: boss.title,
    tauntText: text,
    color: boss.color,
    glowColor: boss.glowColor,
    soundType: 'boss_laugh',
  };
}

export function getSavageVictoryTaunt(level: number, isBoss: boolean = false): SavageTaunt {
  const boss = OVERLORDS[Math.floor((level - 1) / 5) % OVERLORDS.length];
  let text = getRandom(VICTORY_TAUNTS);

  if (isBoss) {
    text = `IMPOSSIBLE! You shattered my core?! Enjoy your fleeting victory, I have infinite backups in Sector ${level + 5}!`;
  }

  return {
    speakerName: boss.name,
    avatar: boss.avatar,
    title: isBoss ? 'DEFEATED SECTOR BOSS' : boss.title,
    tauntText: text,
    color: boss.color,
    glowColor: boss.glowColor,
    soundType: 'sarcasm',
  };
}

export function getSavageInGameTaunt(event: 'combo_dropped' | 'hazard_hit' | 'supernova_whiff'): SavageTaunt {
  const boss = OVERLORDS[Math.floor(Math.random() * OVERLORDS.length)];
  const pool = IN_GAME_TAUNTS[event] || IN_GAME_TAUNTS.combo_dropped;
  const text = getRandom(pool);

  return {
    speakerName: boss.name,
    avatar: boss.avatar,
    title: 'TAUNT COMM',
    tauntText: text,
    color: boss.color,
    glowColor: boss.glowColor,
    soundType: 'glitch_roast',
  };
}
