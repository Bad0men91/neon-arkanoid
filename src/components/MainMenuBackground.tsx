import React, { useEffect, useRef } from 'react';

interface MainMenuBackgroundProps {
  equippedTheme?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  pulseSpeed: number;
  pulsePhase: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  color: string;
}

interface FloatingBrick {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  color: string;
  glowColor: string;
  depth: number;
}

export const MainMenuBackground: React.FC<MainMenuBackgroundProps> = ({ equippedTheme = 'synthwave' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          width = canvas.width = entry.contentRect.width;
          height = canvas.height = entry.contentRect.height;
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / width;
      const ny = (e.clientY - rect.top) / height;
      mouseRef.current.targetX = Math.max(0, Math.min(1, nx));
      mouseRef.current.targetY = Math.max(0, Math.min(1, ny));
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Color palettes based on theme
    const paletteMap: Record<string, {
      skyTop: string;
      skyMid: string;
      skyHorizon: string;
      gridNear: string;
      gridFar: string;
      sunTop: string;
      sunBottom: string;
      mountainColor: string;
      brickColors: string[];
      accent: string;
    }> = {
      synthwave: {
        skyTop: '#080114',
        skyMid: '#1a0438',
        skyHorizon: '#3b0754',
        gridNear: '#ec4899',
        gridFar: '#06b6d4',
        sunTop: '#fde047',
        sunBottom: '#ec4899',
        mountainColor: 'rgba(56, 189, 248, 0.25)',
        brickColors: ['#06b6d4', '#ec4899', '#a855f7', '#eab308'],
        accent: '#06b6d4',
      },
      theme_matrix: {
        skyTop: '#010a03',
        skyMid: '#021808',
        skyHorizon: '#042e0f',
        gridNear: '#10b981',
        gridFar: '#34d399',
        sunTop: '#6ee7b7',
        sunBottom: '#059669',
        mountainColor: 'rgba(16, 185, 129, 0.3)',
        brickColors: ['#10b981', '#34d399', '#059669', '#a7f3d0'],
        accent: '#10b981',
      },
      theme_blood_eclipse: {
        skyTop: '#100104',
        skyMid: '#24030a',
        skyHorizon: '#450611',
        gridNear: '#f43f5e',
        gridFar: '#fb7185',
        sunTop: '#fbbf24',
        sunBottom: '#e11d48',
        mountainColor: 'rgba(244, 63, 94, 0.3)',
        brickColors: ['#f43f5e', '#fb7185', '#fda4af', '#f59e0b'],
        accent: '#f43f5e',
      },
      theme_cga_arcade: {
        skyTop: '#020617',
        skyMid: '#0f172a',
        skyHorizon: '#1e1b4b',
        gridNear: '#38bdf8',
        gridFar: '#818cf8',
        sunTop: '#38bdf8',
        sunBottom: '#c084fc',
        mountainColor: 'rgba(56, 189, 248, 0.3)',
        brickColors: ['#38bdf8', '#c084fc', '#f472b6', '#34d399'],
        accent: '#38bdf8',
      },
    };

    const curPal = paletteMap[equippedTheme] || paletteMap.synthwave;

    // Initialize particles (stars & cyber dust)
    const particleCount = 75;
    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.75, // mostly upper sky
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.2 - 0.05,
        size: Math.random() * 2.2 + 0.6,
        color: curPal.brickColors[Math.floor(Math.random() * curPal.brickColors.length)],
        alpha: Math.random() * 0.7 + 0.3,
        pulseSpeed: Math.random() * 0.03 + 0.01,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    // Floating Holographic Arkanoid Bricks
    const floatingBricks: FloatingBrick[] = [];
    const brickCount = 14;
    for (let i = 0; i < brickCount; i++) {
      floatingBricks.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.3 - 0.1,
        w: Math.random() * 28 + 18,
        h: Math.random() * 12 + 8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.015,
        color: curPal.brickColors[i % curPal.brickColors.length],
        glowColor: curPal.brickColors[i % curPal.brickColors.length],
        depth: Math.random() * 0.6 + 0.4,
      });
    }

    // Shooting stars
    const shootingStars: ShootingStar[] = [];
    const spawnShootingStar = () => {
      if (shootingStars.length < 3 && Math.random() < 0.04) {
        shootingStars.push({
          x: Math.random() * width * 1.2 - width * 0.1,
          y: Math.random() * height * 0.35,
          vx: -(Math.random() * 6 + 5),
          vy: Math.random() * 3 + 2,
          len: Math.random() * 60 + 40,
          alpha: 1,
          color: Math.random() > 0.5 ? '#38bdf8' : '#ec4899',
        });
      }
    };

    let time = 0;

    const render = () => {
      time += 0.016;

      // Smooth mouse interpolation for parallax
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;
      const mxOffset = (mouseRef.current.x - 0.5) * 30;
      const myOffset = (mouseRef.current.y - 0.5) * 15;

      ctx.clearRect(0, 0, width, height);

      // 1. SKY GRADIENT
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, curPal.skyTop);
      skyGrad.addColorStop(0.4, curPal.skyMid);
      skyGrad.addColorStop(0.68, curPal.skyHorizon);
      skyGrad.addColorStop(1, '#05000a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. RETRO SYNTH SUN
      const horizonY = height * 0.62 + myOffset * 0.5;
      const sunRadius = Math.min(width, height) * 0.22;
      const sunCenterX = width * 0.5 + mxOffset * 0.3;
      const sunCenterY = horizonY - sunRadius * 0.35;

      ctx.save();
      // Sun outer glow
      const sunGlow = ctx.createRadialGradient(
        sunCenterX,
        sunCenterY,
        sunRadius * 0.2,
        sunCenterX,
        sunCenterY,
        sunRadius * 2.2
      );
      sunGlow.addColorStop(0, 'rgba(244, 63, 94, 0.4)');
      sunGlow.addColorStop(0.5, 'rgba(168, 85, 247, 0.15)');
      sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunCenterX, sunCenterY, sunRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Sun body with clip
      ctx.beginPath();
      ctx.arc(sunCenterX, sunCenterY, sunRadius, 0, Math.PI * 2);
      ctx.clip();

      const sunGrad = ctx.createLinearGradient(
        sunCenterX,
        sunCenterY - sunRadius,
        sunCenterX,
        sunCenterY + sunRadius
      );
      sunGrad.addColorStop(0, curPal.sunTop);
      sunGrad.addColorStop(0.6, '#f43f5e');
      sunGrad.addColorStop(1, curPal.sunBottom);
      ctx.fillStyle = sunGrad;
      ctx.fillRect(sunCenterX - sunRadius, sunCenterY - sunRadius, sunRadius * 2, sunRadius * 2);

      // Sun horizontal retro blinds / slices
      const sliceCount = 9;
      for (let s = 0; s < sliceCount; s++) {
        const sliceY = sunCenterY + (s / sliceCount) * sunRadius * 0.95;
        const sliceHeight = 1.5 + (s * s * 0.32);
        // Blinds animate subtly
        const offsetWave = Math.sin(time * 2 + s) * 0.5;
        ctx.fillStyle = curPal.skyHorizon;
        ctx.fillRect(sunCenterX - sunRadius - 10, sliceY + offsetWave, sunRadius * 2 + 20, sliceHeight);
      }
      ctx.restore();

      // 3. RETRO MOUNTAINS SILHOUETTE ON HORIZON
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      const mountainSegments = 16;
      for (let m = 0; m <= mountainSegments; m++) {
        const x = (m / mountainSegments) * width;
        // procedural mountain peak height
        const peak = Math.sin(m * 1.3) * 22 + Math.cos(m * 2.7) * 18 + Math.sin(m * 0.5 + 1) * 30;
        const y = horizonY - Math.max(0, peak);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, horizonY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(10, 2, 22, 0.85)';
      ctx.fill();
      ctx.strokeStyle = curPal.mountainColor;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = curPal.gridFar;
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();

      // 4. PARTICLES / STARS / CYBER DUST
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulsePhase += p.pulseSpeed;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height * 0.7;
        if (p.y > height * 0.7) p.y = 0;

        const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulsePhase));
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = currentAlpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x + mxOffset * 0.2, p.y + myOffset * 0.2, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. SHOOTING STARS
      spawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.02;

        if (s.alpha <= 0 || s.x < -100 || s.y > height) {
          shootingStars.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = s.alpha;
        ctx.lineWidth = 2;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * (s.len / 10), s.y - s.vy * (s.len / 10));
        ctx.stroke();
        ctx.restore();
      }

      // 6. 3D PERSPECTIVE SYNTHWAVE WIREFRAME GRID
      ctx.save();
      const gridHorizonY = horizonY;
      const vanishX = width * 0.5 + mxOffset * 0.8;
      const vanishY = gridHorizonY - 5;

      // Grid glow line at horizon
      const horizonLineGrad = ctx.createLinearGradient(0, 0, width, 0);
      horizonLineGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
      horizonLineGrad.addColorStop(0.5, curPal.gridFar);
      horizonLineGrad.addColorStop(1, 'rgba(236, 72, 153, 0)');
      ctx.strokeStyle = horizonLineGrad;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = curPal.gridFar;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, gridHorizonY);
      ctx.lineTo(width, gridHorizonY);
      ctx.stroke();

      // Perspective Longitudinal lines
      const numLongLines = 24;
      ctx.lineWidth = 1.2;
      for (let i = -numLongLines; i <= numLongLines; i++) {
        const bottomX = width * 0.5 + i * (width / 12) + mxOffset * 1.5;
        const bottomY = height + 40;

        const lineGrad = ctx.createLinearGradient(vanishX, vanishY, bottomX, bottomY);
        lineGrad.addColorStop(0, 'rgba(6, 182, 212, 0.1)');
        lineGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.4)');
        lineGrad.addColorStop(1, curPal.gridNear);

        ctx.strokeStyle = lineGrad;
        ctx.shadowColor = curPal.gridNear;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(vanishX, vanishY);
        ctx.lineTo(bottomX, bottomY);
        ctx.stroke();
      }

      // Perspective Transverse horizontal scrolling lines
      const scrollSpeed = 0.5;
      const gridOffset = (time * scrollSpeed) % 1;
      const numTransLines = 16;

      for (let j = 0; j < numTransLines; j++) {
        // Exponential perspective distribution
        const p = Math.pow((j + gridOffset) / numTransLines, 2.2);
        const lineY = gridHorizonY + p * (height - gridHorizonY + 30);

        if (lineY > gridHorizonY && lineY <= height + 30) {
          const alpha = Math.min(1, Math.max(0, p * 1.2));
          ctx.strokeStyle = curPal.gridNear;
          ctx.globalAlpha = alpha * 0.75;
          ctx.lineWidth = 1 + p * 2;
          ctx.shadowColor = curPal.gridNear;
          ctx.shadowBlur = p * 8;

          ctx.beginPath();
          ctx.moveTo(0, lineY);
          ctx.lineTo(width, lineY);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 7. FLOATING HOLOGRAPHIC ARKANOID BRICKS
      for (const b of floatingBricks) {
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vRot;

        if (b.x < -50) b.x = width + 50;
        if (b.x > width + 50) b.x = -50;
        if (b.y < -50) b.y = height + 50;
        if (b.y > height + 50) b.y = -50;

        ctx.save();
        ctx.translate(b.x + mxOffset * b.depth, b.y + myOffset * b.depth);
        ctx.rotate(b.rot);
        ctx.globalAlpha = 0.35 * b.depth;

        // Brick body neon outline
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = b.glowColor;
        ctx.shadowBlur = 10;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.beginPath();
        ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 3);
        ctx.fill();
        ctx.stroke();

        // High-tech internal core segment
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-b.w / 2 + 4, 0);
        ctx.lineTo(b.w / 2 - 4, 0);
        ctx.stroke();
        ctx.restore();
      }

      // 8. VINTAGE CRT SCANLINES & AMBIENT VIGNETTE
      ctx.save();
      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.35,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.75
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(0.7, 'rgba(0, 0, 0, 0.35)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // Fine scanline overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      for (let y = 0; y < height; y += 4) {
        ctx.fillRect(0, y, width, 1.5);
      }
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
    };
  }, [equippedTheme]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
