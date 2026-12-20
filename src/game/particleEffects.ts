import { Brick, Particle, Shockwave } from '../types';

export interface ExplosionOptions {
  combo?: number;
  isOverdrive?: boolean;
  isRainbow?: boolean;
  impactVx?: number;
  impactVy?: number;
  scaleMultiplier?: number;
}

/**
 * Creates rich, multi-layered visual particle explosions when a brick is destroyed.
 * Layer 1: Geometric debris fragments & spinning shards
 * Layer 2: High-speed radiating neon sparks
 * Layer 3: Expanding energetic smoke & fireball plumes
 * Layer 4: Archetype-specific effects (crystals, slime, fire, glitch voxels, gold coins, etc.)
 */
export function createBrickExplosion(
  brick: Brick,
  options: ExplosionOptions = {}
): { particles: Particle[]; shockwaves: Shockwave[] } {
  const {
    combo = 0,
    isOverdrive = false,
    isRainbow = false,
    impactVx = 0,
    impactVy = 0,
    scaleMultiplier = 1.0,
  } = options;

  const particles: Particle[] = [];
  const shockwaves: Shockwave[] = [];

  const cx = brick.x + brick.width / 2;
  const cy = brick.y + brick.height / 2;
  const primaryColor = brick.color || '#38bdf8';
  const glowColor = brick.glowColor || primaryColor;

  const isBoss = brick.type === 'boss';
  const isExplosive = brick.type === 'explosive' || brick.type === 'mega_cluster';
  const isIce = brick.type === 'ice';
  const isGoo = brick.type === 'alien_goo';
  const isGlitch = brick.type === 'corrupted_glitch';
  const isCoin = brick.type === 'coin';
  const isArmored = brick.type === 'armored';
  const isGalaga = Boolean(brick.isGalaga);

  // Intensity multipliers
  const intensity = (isBoss ? 2.5 : isExplosive ? 2.0 : 1.0) * (isOverdrive ? 1.4 : 1.0) * scaleMultiplier;
  const comboBonus = Math.min(8, Math.floor(combo / 2));

  // --- 1. GEOMETRIC DEBRIS SHARDS (Angular spinning fragments) ---
  const shardCount = Math.floor((isExplosive ? 24 : isBoss ? 28 : 12 + comboBonus) * scaleMultiplier);
  const baseSpeed = isExplosive ? 9.5 : isBoss ? 8.5 : 5.8;

  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const speed = (baseSpeed * (0.5 + Math.random() * 0.9) + Math.random() * 2) * (isOverdrive ? 1.3 : 1.0);
    
    // Slight directional bias from ball velocity
    const vx = Math.cos(angle) * speed + (impactVx ? impactVx * 0.18 : 0);
    const vy = Math.sin(angle) * speed + (impactVy ? impactVy * 0.18 : -1.0);

    const size = (Math.random() * 4.5 + 2.5) * (isBoss || isExplosive ? 1.4 : 1.0);
    const shardColor = isRainbow
      ? `hsl(${Math.floor(Math.random() * 360)}, 100%, 65%)`
      : Math.random() < 0.65
      ? primaryColor
      : glowColor;

    particles.push({
      x: cx + (Math.random() - 0.5) * (brick.width * 0.6),
      y: cy + (Math.random() - 0.5) * (brick.height * 0.6),
      vx,
      vy,
      size,
      color: shardColor,
      glowColor,
      alpha: 1.0,
      decay: 0.022 + Math.random() * 0.018,
      isShard: true,
      particleType: isGlitch ? 'glitch' : 'shard',
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.35,
      gravity: isIce ? 0.22 : 0.16,
      drag: 0.975,
      aspectRatio: 0.5 + Math.random() * 0.7,
    });
  }

  // --- 2. RADIANT ENERGY SPARKS (High-velocity directional needle sparks) ---
  const sparkCount = Math.floor((isExplosive ? 30 : isBoss ? 32 : 14 + comboBonus * 2) * scaleMultiplier);
  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 8 + 4) * (isOverdrive ? 1.4 : 1.0);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed - 0.5;

    const sparkColor = isRainbow
      ? `hsl(${Math.floor(Math.random() * 360)}, 100%, 75%)`
      : Math.random() < 0.4
      ? '#ffffff'
      : Math.random() < 0.7
      ? glowColor
      : primaryColor;

    particles.push({
      x: cx,
      y: cy,
      vx,
      vy,
      size: Math.random() * 2.5 + 1.2,
      color: sparkColor,
      glowColor: '#ffffff',
      alpha: 1.0,
      decay: 0.035 + Math.random() * 0.03,
      particleType: 'spark',
      gravity: 0.08,
      drag: 0.94,
    });
  }

  // --- 3. EXPANDING FIREBALL & SMOKE PUFFS ---
  const smokeCount = isExplosive ? 10 : isBoss ? 12 : Math.min(6, 3 + Math.floor(combo / 4));
  for (let i = 0; i < smokeCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.8 + 0.5;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed - 0.8; // upward billowing

    const smokeColor = isExplosive
      ? Math.random() < 0.5 ? '#f97316' : '#ef4444'
      : isIce
      ? '#a5f3fc'
      : isGoo
      ? '#84cc16'
      : glowColor;

    particles.push({
      x: cx + (Math.random() - 0.5) * 8,
      y: cy + (Math.random() - 0.5) * 8,
      vx,
      vy,
      size: Math.random() * 6 + 5,
      maxSize: (Math.random() * 12 + 14) * (isExplosive ? 1.6 : 1.0),
      color: smokeColor,
      alpha: 0.75,
      decay: 0.024 + Math.random() * 0.015,
      particleType: 'smoke',
      gravity: -0.04, // slight upward float
      drag: 0.92,
    });
  }

  // --- 4. ARCHETYPE-SPECIFIC CUSTOM PARTICLES ---
  if (isIce) {
    // Crystalline ice slivers & twinkle stars
    for (let i = 0; i < 8; i++) {
      particles.push({
        x: cx + (Math.random() - 0.5) * brick.width,
        y: cy + (Math.random() - 0.5) * brick.height,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 4 - 1,
        size: Math.random() * 4 + 2,
        color: '#e0f2fe',
        glowColor: '#38bdf8',
        alpha: 1.0,
        decay: 0.028,
        particleType: 'star',
        gravity: 0.12,
        drag: 0.96,
      });
    }
  } else if (isGoo) {
    // Viscous dripping slime droplets
    for (let i = 0; i < 10; i++) {
      particles.push({
        x: cx + (Math.random() - 0.5) * brick.width,
        y: cy + (Math.random() - 0.5) * (brick.height * 0.5),
        vx: (Math.random() - 0.5) * 4.5,
        vy: Math.random() * 3 + 1.5, // heavy downward drip
        size: Math.random() * 5 + 3,
        color: Math.random() < 0.5 ? '#84cc16' : '#22c55e',
        glowColor: '#4ade80',
        alpha: 0.95,
        decay: 0.02,
        particleType: 'goo',
        gravity: 0.28,
        drag: 0.95,
      });
    }
  } else if (isGlitch) {
    // Digital matrix voxels with chromatic offsets
    const glitchHues = ['#ec4899', '#06b6d4', '#84cc16', '#eab308'];
    for (let i = 0; i < 14; i++) {
      const gColor = glitchHues[i % glitchHues.length];
      const isHorizontal = Math.random() < 0.6;
      particles.push({
        x: cx + (Math.random() - 0.5) * brick.width,
        y: cy + (Math.random() - 0.5) * brick.height,
        vx: isHorizontal ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 3,
        vy: !isHorizontal ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 3,
        size: Math.random() * 4 + 3,
        color: gColor,
        glowColor: gColor,
        alpha: 1.0,
        decay: 0.04,
        particleType: 'glitch',
        gravity: 0,
        drag: 0.9,
      });
    }
  } else if (isCoin) {
    // Golden starburst glints
    for (let i = 0; i < 8; i++) {
      particles.push({
        x: cx + (Math.random() - 0.5) * brick.width,
        y: cy + (Math.random() - 0.5) * brick.height,
        vx: (Math.random() - 0.5) * 7,
        vy: -Math.random() * 6 - 2,
        size: Math.random() * 4.5 + 3,
        color: '#fde047',
        glowColor: '#eab308',
        alpha: 1.0,
        decay: 0.025,
        particleType: 'star',
        gravity: 0.15,
        drag: 0.96,
      });
    }
  } else if (isGalaga) {
    // Retro arcade pixel blast
    for (let i = 0; i < 12; i++) {
      particles.push({
        x: cx + (Math.random() - 0.5) * brick.width,
        y: cy + (Math.random() - 0.5) * brick.height,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        size: 3.5,
        color: i % 2 === 0 ? '#38bdf8' : '#ef4444',
        glowColor: '#ffffff',
        alpha: 1.0,
        decay: 0.035,
        particleType: 'glitch',
        gravity: 0.1,
        drag: 0.95,
      });
    }
  }

  // --- 5. COMPANION RADIAL SHOCKWAVE ---
  const shockwaveRadius = (isExplosive ? 110 : isBoss ? 90 : 38 + Math.min(25, combo * 3)) * scaleMultiplier;
  shockwaves.push({
    x: cx,
    y: cy,
    radius: 3,
    maxRadius: shockwaveRadius,
    alpha: isExplosive || isBoss ? 1.0 : 0.85,
    color: isExplosive ? '#f97316' : glowColor,
  });

  // Second inner shockwave for boss or explosive
  if (isBoss || isExplosive) {
    shockwaves.push({
      x: cx,
      y: cy,
      radius: 2,
      maxRadius: shockwaveRadius * 0.65,
      alpha: 0.9,
      color: '#ffffff',
    });
  }

  return { particles, shockwaves };
}

/**
 * Creates punchy micro-sparks when a multi-hit or armored brick is struck but not destroyed.
 */
export function createBrickHitSparks(
  x: number,
  y: number,
  color: string,
  count: number = 8
): Particle[] {
  const sparks: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 3;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.5,
      size: Math.random() * 2.2 + 1.0,
      color: Math.random() < 0.4 ? '#ffffff' : color,
      glowColor: color,
      alpha: 1.0,
      decay: 0.05 + Math.random() * 0.04,
      particleType: 'spark',
      gravity: 0.12,
      drag: 0.93,
    });
  }
  return sparks;
}
