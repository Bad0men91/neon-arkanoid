export interface BackgroundState {
  time: number;
  stars: Array<{ x: number; y: number; size: number; speed: number; alpha: number; pulseSpeed: number }>;
  crystals: Array<{ x: number; y: number; size: number; rotation: number; rotSpeed: number; vy: number; vx: number }>;
  lightningArcs: Array<{ points: Array<{ x: number; y: number }>; life: number; color: string }>;
  bioSpores: Array<{ x: number; y: number; radius: number; vx: number; vy: number; alpha: number; pulse: number }>;
  warpStars: Array<{ x: number; y: number; z: number }>;
  embers: Array<{ x: number; y: number; size: number; vx: number; vy: number; alpha: number; color: string }>;
}

export interface ReactiveArcadeEvents {
  streak?: number;
  combo?: number;
  shake?: number;
  isOverdrive?: boolean;
  destructionsCount?: number;
}

export function initBackgroundState(width: number, height: number): BackgroundState {
  const stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 2 + 0.8,
    speed: Math.random() * 0.4 + 0.1,
    alpha: Math.random() * 0.7 + 0.3,
    pulseSpeed: Math.random() * 0.05 + 0.02,
  }));

  const crystals = Array.from({ length: 14 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 16 + 8,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.03,
    vx: (Math.random() - 0.5) * 0.3,
    vy: Math.random() * 0.4 + 0.2,
  }));

  const bioSpores = Array.from({ length: 20 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 12 + 4,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.5 + 0.2,
    pulse: Math.random() * Math.PI * 2,
  }));

  const warpStars = Array.from({ length: 75 }, () => ({
    x: (Math.random() - 0.5) * width * 2,
    y: (Math.random() - 0.5) * height * 2,
    z: Math.random() * width,
  }));

  const emberColors = ['#f43f5e', '#ec4899', '#06b6d4', '#eab308', '#a855f7'];
  const embers = Array.from({ length: 28 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 2.5 + 0.8,
    vx: (Math.random() - 0.5) * 0.6,
    vy: -Math.random() * 0.8 - 0.3,
    alpha: Math.random() * 0.6 + 0.2,
    color: emberColors[Math.floor(Math.random() * emberColors.length)],
  }));

  return {
    time: 0,
    stars,
    crystals,
    lightningArcs: [],
    bioSpores,
    warpStars,
    embers,
  };
}

export function renderLevelBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  levelIndex: number,
  mode: string,
  equippedPalette: string,
  bgState: BackgroundState,
  events?: ReactiveArcadeEvents
) {
  const speedBoost = events?.isOverdrive ? 2.2 : (events?.streak && events.streak > 1 ? 1 + Math.min(1.2, events.streak * 0.1) : 1.0);
  bgState.time += 0.02 * speedBoost;
  const t = bgState.time;
  const sectorIndex = Math.min(4, Math.floor(levelIndex / 5)); // 0 to 4
  const subLevel = (levelIndex % 5) + 1; // 1 to 5
  const streak = events?.streak || 1;
  const combo = events?.combo || 0;
  const shake = events?.shake || 0;

  // 1. Base Background Gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);

  if (equippedPalette === 'theme_matrix') {
    baseGrad.addColorStop(0, '#020b04');
    baseGrad.addColorStop(1, '#051d0c');
  } else if (equippedPalette === 'theme_gameboy_retro') {
    baseGrad.addColorStop(0, '#0f1707');
    baseGrad.addColorStop(1, '#1b290d');
  } else if (equippedPalette === 'theme_virtual_boy') {
    baseGrad.addColorStop(0, '#150202');
    baseGrad.addColorStop(1, '#2d0606');
  } else if (equippedPalette === 'theme_cga_arcade') {
    baseGrad.addColorStop(0, '#020412');
    baseGrad.addColorStop(1, '#0a102b');
  } else if (equippedPalette === 'theme_commodore64') {
    baseGrad.addColorStop(0, '#0a0d20');
    baseGrad.addColorStop(1, '#181b3d');
  } else if (equippedPalette === 'theme_vapor_pastel') {
    baseGrad.addColorStop(0, '#1a0d26');
    baseGrad.addColorStop(1, '#2e143b');
  } else if (equippedPalette === 'theme_blood_eclipse') {
    baseGrad.addColorStop(0, '#190306');
    baseGrad.addColorStop(1, '#33080e');
  } else if (equippedPalette === 'theme_gold_royale') {
    baseGrad.addColorStop(0, '#120d02');
    baseGrad.addColorStop(1, '#291e06');
  } else if (equippedPalette === 'theme_holographic_chrome') {
    baseGrad.addColorStop(0, '#0a0f1d');
    baseGrad.addColorStop(1, '#19223a');
  } else if (equippedPalette === 'theme_deep_void') {
    baseGrad.addColorStop(0, '#080112');
    baseGrad.addColorStop(1, '#18042b');
  } else if (equippedPalette === 'theme_cyberpunk') {
    baseGrad.addColorStop(0, '#0a0814');
    baseGrad.addColorStop(1, '#160d26');
  } else if (equippedPalette === 'theme_hotline') {
    baseGrad.addColorStop(0, '#1a0820');
    baseGrad.addColorStop(1, '#2b0a33');
  } else if (equippedPalette === 'theme_solar_inferno') {
    baseGrad.addColorStop(0, '#1c0702');
    baseGrad.addColorStop(1, '#2d0f04');
  } else if (equippedPalette === 'theme_glacier_ice') {
    baseGrad.addColorStop(0, '#020d18');
    baseGrad.addColorStop(1, '#051f33');
  } else if (equippedPalette === 'theme_emerald_citadel') {
    baseGrad.addColorStop(0, '#021209');
    baseGrad.addColorStop(1, '#052914');
  } else {
    // Sector-specific default palette colors
    if (sectorIndex === 0) {
      // Sector 1: Retrowave Neon Horizon
      baseGrad.addColorStop(0, '#0a0614');
      baseGrad.addColorStop(0.65, '#200b33');
      baseGrad.addColorStop(1, '#3b0744');
    } else if (sectorIndex === 1) {
      // Sector 2: Cryo Glacier
      baseGrad.addColorStop(0, '#020d18');
      baseGrad.addColorStop(0.6, '#04223a');
      baseGrad.addColorStop(1, '#08334c');
    } else if (sectorIndex === 2) {
      // Sector 3: Xenomorph Bio-Hive
      baseGrad.addColorStop(0, '#061103');
      baseGrad.addColorStop(0.6, '#132808');
      baseGrad.addColorStop(1, '#1b3b0d');
    } else if (sectorIndex === 3) {
      // Sector 4: Tesla Plasma Spire
      baseGrad.addColorStop(0, '#120722');
      baseGrad.addColorStop(0.6, '#260b38');
      baseGrad.addColorStop(1, '#380e2b');
    } else {
      // Sector 5: Cosmic Singularity / Event Horizon
      baseGrad.addColorStop(0, '#05020c');
      baseGrad.addColorStop(0.6, '#150529');
      baseGrad.addColorStop(1, '#280738');
    }
  }

  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. SECTOR SPECIFIC VISUAL LAYERS

  // --- SECTOR 0 (Levels 1 - 5): Retrowave Neon Horizon & Sun ---
  if (sectorIndex === 0) {
    // A. Twinkling Stars
    ctx.save();
    bgState.stars.forEach((star) => {
      const alpha = star.alpha * (0.6 + 0.4 * Math.sin(t * 3 + star.x));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y * 0.65, star.size * 0.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // B. Synthwave Setting Sun
    const sunX = w / 2;
    const sunY = h * 0.52;
    const sunRadius = Math.min(w * 0.22, 90);

    ctx.save();
    const sunGrad = ctx.createLinearGradient(sunX, sunY - sunRadius, sunX, sunY + sunRadius);
    if (subLevel === 5) {
      // Boss Dreadnought: Dark Blood Sun
      sunGrad.addColorStop(0, '#fef08a');
      sunGrad.addColorStop(0.4, '#ef4444');
      sunGrad.addColorStop(1, '#7f1d1d');
    } else {
      sunGrad.addColorStop(0, '#fef08a');
      sunGrad.addColorStop(0.5, '#f43f5e');
      sunGrad.addColorStop(1, '#a855f7');
    }

    ctx.fillStyle = sunGrad;
    ctx.shadowColor = subLevel === 5 ? '#ef4444' : '#ec4899';
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal Sun Cutout Scanlines
    ctx.fillStyle = '#160824';
    const lines = 7;
    for (let i = 0; i < lines; i++) {
      const lineY = sunY - sunRadius * 0.1 + (i / lines) * (sunRadius * 1.1);
      const lineThickness = 1.5 + i * 1.2;
      ctx.fillRect(sunX - sunRadius, lineY, sunRadius * 2, lineThickness);
    }
    ctx.restore();

    // C. Distant Wireframe Mountains
    ctx.save();
    ctx.strokeStyle = subLevel === 5 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(236, 72, 153, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const mountainBaseY = h * 0.62;
    ctx.moveTo(0, mountainBaseY);
    for (let x = 0; x <= w; x += 30) {
      const peakHeight = Math.sin(x * 0.02 + 1) * 35 + Math.cos(x * 0.05) * 20;
      ctx.lineTo(x, mountainBaseY - Math.abs(peakHeight));
    }
    ctx.lineTo(w, mountainBaseY);
    ctx.stroke();
    ctx.restore();

    // D. Rolling 3D Perspective Wireframe Floor Grid
    ctx.save();
    const horizonY = h * 0.62;
    const gridGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    gridGrad.addColorStop(0, 'rgba(6, 182, 212, 0.1)');
    gridGrad.addColorStop(1, 'rgba(236, 72, 153, 0.4)');

    ctx.strokeStyle = gridGrad;
    ctx.lineWidth = 1.2;

    // Perspective Lines radiating from vanishing point
    const vpX = w / 2;
    const vpY = horizonY;
    const numPerspLines = 14;
    for (let i = -numPerspLines / 2; i <= numPerspLines / 2; i++) {
      const bottomX = vpX + i * (w / (numPerspLines * 0.45));
      ctx.beginPath();
      ctx.moveTo(vpX, vpY);
      ctx.lineTo(bottomX, h);
      ctx.stroke();
    }

    // Rolling Horizontal Depth Lines
    const gridSpeed = (t * 40) % 30;
    for (let d = 0; d < h - horizonY; d += 15) {
      const currentD = (d + gridSpeed) % (h - horizonY);
      const ratio = currentD / (h - horizonY);
      const y = horizonY + Math.pow(ratio, 1.8) * (h - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- SECTOR 1 (Levels 6 - 10): Cryo Glacier & Aurora Borealis ---
  else if (sectorIndex === 1) {
    // A. Shimmering Aurora Wave Ribbons
    ctx.save();
    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath();
      const waveY = h * 0.25 + wave * 45;
      ctx.moveTo(0, waveY);

      for (let x = 0; x <= w; x += 15) {
        const yOffset =
          Math.sin(x * 0.015 + t * 1.5 + wave * 1.2) * 25 +
          Math.cos(x * 0.03 - t * 0.8) * 15;
        ctx.lineTo(x, waveY + yOffset);
      }

      ctx.lineTo(w, h * 0.7);
      ctx.lineTo(0, h * 0.7);
      ctx.closePath();

      const auroraGrad = ctx.createLinearGradient(0, waveY - 40, 0, h * 0.7);
      auroraGrad.addColorStop(
        0,
        wave === 0
          ? 'rgba(6, 182, 212, 0.25)'
          : wave === 1
          ? 'rgba(56, 189, 248, 0.2)'
          : 'rgba(168, 85, 247, 0.15)'
      );
      auroraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = auroraGrad;
      ctx.fill();
    }
    ctx.restore();

    // B. Floating Rotating Crystalline Ice Polygons
    ctx.save();
    bgState.crystals.forEach((cry) => {
      cry.y += cry.vy;
      cry.x += cry.vx;
      cry.rotation += cry.rotSpeed;

      if (cry.y > h + 30) cry.y = -30;
      if (cry.x > w + 30) cry.x = -30;
      if (cry.x < -30) cry.x = w + 30;

      ctx.save();
      ctx.translate(cry.x, cry.y);
      ctx.rotate(cry.rotation);

      ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1.2;

      // Hexagonal Crystal
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const cx = Math.cos(angle) * cry.size;
        const cy = Math.sin(angle) * cry.size;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crystal facet inner lines
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cry.size, 0);
      ctx.moveTo(0, 0);
      ctx.lineTo(-cry.size, 0);
      ctx.stroke();

      ctx.restore();
    });
    ctx.restore();

    // C. Frost Grid
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- SECTOR 2 (Levels 11 - 15): Xenomorph Bio-Hive & Living Spores ---
  else if (sectorIndex === 2) {
    // A. Honeycomb Hexagonal Bio-Matrix
    ctx.save();
    const hexRadius = 24;
    const hexH = Math.sqrt(3) * hexRadius;
    ctx.strokeStyle = 'rgba(132, 204, 22, 0.12)';
    ctx.lineWidth = 1;

    for (let row = 0; row < h / (hexH * 0.75) + 1; row++) {
      for (let col = 0; col < w / (hexRadius * 1.5) + 1; col++) {
        const hx = col * hexRadius * 1.5;
        const hy = row * hexH + (col % 2 === 1 ? hexH / 2 : 0);

        // Breathing pulse
        const pulse = Math.sin(t * 2 + (row * 0.5 + col * 0.3)) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(132, 204, 22, ${0.02 + pulse * 0.04})`;

        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const px = hx + Math.cos(angle) * (hexRadius - 2);
          const py = hy + Math.sin(angle) * (hexRadius - 2);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    // B. Drifting Bioluminescent Amoeba Spores
    ctx.save();
    bgState.bioSpores.forEach((spore) => {
      spore.x += spore.vx;
      spore.y += spore.vy;
      spore.pulse += 0.04;

      if (spore.x < -20) spore.x = w + 20;
      if (spore.x > w + 20) spore.x = -20;
      if (spore.y < -20) spore.y = h + 20;
      if (spore.y > h + 20) spore.y = -20;

      const dynamicRadius = spore.radius * (1 + 0.2 * Math.sin(spore.pulse));
      const sporeGrad = ctx.createRadialGradient(
        spore.x,
        spore.y,
        0,
        spore.x,
        spore.y,
        dynamicRadius * 2
      );
      sporeGrad.addColorStop(0, `rgba(163, 230, 53, ${spore.alpha * 0.6})`);
      sporeGrad.addColorStop(0.5, `rgba(132, 204, 22, ${spore.alpha * 0.3})`);
      sporeGrad.addColorStop(1, 'transparent');

      ctx.fillStyle = sporeGrad;
      ctx.beginPath();
      ctx.arc(spore.x, spore.y, dynamicRadius * 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // --- SECTOR 3 (Levels 16 - 20): Tesla Plasma Spire & Electric Arcs ---
  else if (sectorIndex === 3) {
    // A. PCB High-Voltage Circuit Board Traces
    ctx.save();
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.15)';
    ctx.lineWidth = 1.5;

    for (let i = 0; i < 8; i++) {
      const startX = (i / 8) * w;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX, h * 0.3);
      ctx.lineTo(startX + 30, h * 0.3 + 30);
      ctx.lineTo(startX + 30, h * 0.7);
      ctx.lineTo(startX - 20, h * 0.7 + 50);
      ctx.lineTo(startX - 20, h);
      ctx.stroke();

      // Electron packet moving down track
      const packetProgress = (t * 0.8 + i * 0.25) % 1;
      const packetY = packetProgress * h;
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(startX, packetY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // B. Random Background Lightning Arcs
    if (Math.random() < 0.08) {
      const arcPoints: Array<{ x: number; y: number }> = [];
      let curX = Math.random() * w;
      let curY = 0;
      arcPoints.push({ x: curX, y: curY });

      while (curY < h * 0.8) {
        curX += (Math.random() - 0.5) * 50;
        curY += Math.random() * 40 + 20;
        arcPoints.push({ x: curX, y: curY });
      }

      bgState.lightningArcs.push({
        points: arcPoints,
        life: 1.0,
        color: Math.random() > 0.5 ? '#38bdf8' : '#e879f9',
      });
    }

    // Render Lightning Arcs
    ctx.save();
    for (let i = bgState.lightningArcs.length - 1; i >= 0; i--) {
      const arc = bgState.lightningArcs[i];
      arc.life -= 0.12;
      if (arc.life <= 0) {
        bgState.lightningArcs.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = arc.color;
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2 * arc.life;
      ctx.globalAlpha = arc.life;

      ctx.beginPath();
      arc.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- SECTOR 4 (Levels 21 - 25): Cosmic Event Horizon & Singularity ---
  else {
    // A. Swirling Gravitational Lensing Vortex
    const vortexX = w / 2;
    const vortexY = h * 0.38;

    ctx.save();
    ctx.translate(vortexX, vortexY);
    ctx.rotate(t * 0.4);

    const vortexRadius = Math.min(w * 0.38, 160);
    const vortexGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, vortexRadius);
    vortexGrad.addColorStop(0, '#000000');
    vortexGrad.addColorStop(0.35, '#3b0764');
    vortexGrad.addColorStop(0.7, '#a855f7');
    vortexGrad.addColorStop(1, 'transparent');

    ctx.fillStyle = vortexGrad;
    ctx.beginPath();
    ctx.arc(0, 0, vortexRadius, 0, Math.PI * 2);
    ctx.fill();

    // Accretion Disk Spiral Arms
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.25)';
    ctx.lineWidth = 2;
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      const armOffset = (arm * Math.PI * 2) / 3;
      for (let r = 15; r < vortexRadius; r += 4) {
        const theta = armOffset + r * 0.06;
        const px = Math.cos(theta) * r;
        const py = Math.sin(theta) * r;
        if (r === 15) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // B. Hyperspace Warp Speed Star Streaks
    ctx.save();
    ctx.strokeStyle = subLevel === 5 ? '#f43f5e' : '#c084fc';
    ctx.lineWidth = 1.5;

    bgState.warpStars.forEach((star) => {
      star.z -= 6;
      if (star.z <= 0) star.z = w;

      const k = 120 / star.z;
      const px = star.x * k + w / 2;
      const py = star.y * k + h * 0.38;

      const prevK = 120 / (star.z + 18);
      const prevPx = star.x * prevK + w / 2;
      const prevPy = star.y * prevK + h * 0.38;

      if (px >= 0 && px <= w && py >= 0 && py <= h) {
        ctx.globalAlpha = Math.min(1, (1 - star.z / w) * 0.85);
        ctx.beginPath();
        ctx.moveTo(prevPx, prevPy);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  // 3. GLOBAL REACTIVE PARTICLE EFFECTS & PROCEDURAL NEON ANIMATIONS
  // A. Floating Ambient Neon Embers (React to combo and speed)
  ctx.save();
  bgState.embers.forEach((ember) => {
    ember.y += ember.vy * (events?.isOverdrive ? 2.5 : 1.0);
    ember.x += ember.vx + Math.sin(t * 2 + ember.y * 0.05) * 0.4;
    if (ember.y < -10) {
      ember.y = h + 10;
      ember.x = Math.random() * w;
    }

    const currentAlpha = ember.alpha * (0.6 + 0.4 * Math.sin(t * 4 + ember.x));
    ctx.fillStyle = ember.color;
    ctx.shadowColor = ember.color;
    ctx.shadowBlur = events?.isOverdrive || streak > 2 ? 10 : 4;
    ctx.globalAlpha = currentAlpha;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.size * (events?.isOverdrive ? 1.5 : 1.0), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // B. Reactive Horizon Synthwave Equalizer Wave Bars (Reacts directly to streak & combo)
  if (streak > 1 || combo > 4 || events?.isOverdrive) {
    ctx.save();
    const numBars = 18;
    const barWidth = w / (numBars * 1.5);
    const horizonY = h * 0.64;
    const baseColor = events?.isOverdrive ? '#ef4444' : streak >= 5 ? '#f59e0b' : streak >= 3 ? '#ec4899' : '#06b6d4';

    for (let i = 0; i < numBars; i++) {
      const barX = (i / numBars) * w + barWidth * 0.25;
      const freq = Math.sin(t * 8 + i * 0.6) * 0.5 + 0.5;
      const heightScale = (events?.isOverdrive ? 45 : Math.min(35, streak * 6 + (combo % 10) * 1.5)) * freq;
      
      const barGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY - heightScale);
      barGrad.addColorStop(0, 'transparent');
      barGrad.addColorStop(1, baseColor);

      ctx.fillStyle = barGrad;
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 8;
      ctx.globalAlpha = 0.35 + Math.min(0.4, streak * 0.08);
      ctx.fillRect(barX, horizonY - heightScale, barWidth * 0.8, heightScale);
    }
    ctx.restore();
  }

  // C. Reactive Screen Shake Glitch & Chromatic Aberration Scanlines
  if (shake > 3) {
    ctx.save();
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(6, 182, 212, 0.4)' : 'rgba(236, 72, 153, 0.4)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 4; g++) {
      const gy = Math.random() * h;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy + (Math.random() - 0.5) * 6);
      ctx.stroke();
    }
    ctx.restore();
  }
}

