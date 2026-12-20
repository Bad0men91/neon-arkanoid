import React, { useEffect, useState, useMemo } from 'react';
import { ARCADE_LEVELS } from '../game/levels';
import { synth } from '../audio/synthEngine';
import { getSavageVictoryTaunt } from '../game/savageTaunts';
import { Play, Film, Check, Pause, Sparkles, Coins, Zap, Shield, Flame, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface LevelTransitionModalProps {
  levelCleared: number; // 1-indexed
  nextLevel: number; // 1-indexed
  score: number;
  creditsEarned: number;
  maxStreak: number;
  onContinue: () => void;
  triggerHaptic?: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

export const LevelTransitionModal: React.FC<LevelTransitionModalProps> = ({
  levelCleared = 1,
  nextLevel = 2,
  score = 0,
  creditsEarned = 0,
  maxStreak = 0,
  onContinue,
  triggerHaptic,
}) => {
  const [countdown, setCountdown] = useState(8);
  const [isPausedCountdown, setIsPausedCountdown] = useState(false);

  const safeScore = Number.isFinite(score) ? score : 0;
  const safeLevelCleared = Number.isFinite(levelCleared) ? Math.max(1, levelCleared) : 1;
  const safeNextLevel = Number.isFinite(nextLevel) ? Math.max(1, nextLevel) : 2;
  const safeMaxStreak = Number.isFinite(maxStreak) ? maxStreak : 0;
  const safeCreditsEarned = Number.isFinite(creditsEarned) ? creditsEarned : 0;

  useEffect(() => {
    if (isPausedCountdown) return;

    if (countdown <= 0) {
      onContinue();
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown, isPausedCountdown, onContinue]);

  const clearedConfig = (safeLevelCleared <= ARCADE_LEVELS.length ? ARCADE_LEVELS[safeLevelCleared - 1] : null) || {
    name: `SECTOR ${safeLevelCleared < 10 ? '0' + safeLevelCleared : safeLevelCleared}: MATRIX FRONTIER`,
    subtitle: `Deep Cyber Sector ${safeLevelCleared} Cleared`,
    isBossLevel: safeLevelCleared % 5 === 0,
  };
  const nextConfig = (safeNextLevel <= ARCADE_LEVELS.length ? ARCADE_LEVELS[safeNextLevel - 1] : null) || {
    name: `SECTOR ${safeNextLevel < 10 ? '0' + safeNextLevel : safeNextLevel}: CYBER CORE`,
    subtitle: safeNextLevel % 5 === 0 ? '⚠️ Heavy Cyber Boss Firewall' : `Approaching Sector ${safeNextLevel} Matrix`,
    isBossLevel: safeNextLevel % 5 === 0,
    bossHealth: 40 + safeNextLevel * 2,
  };

  const totalSectors = 100;
  const currentSector = Math.ceil(safeLevelCleared / 5);
  const nextSector = Math.ceil(safeNextLevel / 5);
  const totalClusters = 20; // 20 clusters of 5 sectors each = 100 levels

  const savageReaction = useMemo(() => {
    return getSavageVictoryTaunt(safeLevelCleared, clearedConfig?.isBossLevel);
  }, [safeLevelCleared, clearedConfig?.isBossLevel]);

  return (
    <div className="z-40 absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4 select-none font-['Rajdhani',sans-serif]">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-gradient-to-br from-purple-950/95 via-slate-950/95 to-cyan-950/95 border border-cyan-400/60 rounded-3xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.3)] flex flex-col justify-between max-h-[90vh] overflow-y-auto"
      >
        {/* Top Header */}
        <div className="text-center mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-mono font-bold mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" /> SECTOR LEVEL {safeLevelCleared} / 100 SECURED
          </div>

          <h2 className="text-2xl md:text-3xl font-black font-['Orbitron',sans-serif] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-pink-400 to-yellow-300 tracking-wider">
            SECTOR CLEARED!
          </h2>
          <p className="text-xs text-purple-300 font-mono mt-0.5">
            {clearedConfig?.name || 'SECTOR CLEARED'} • {clearedConfig?.subtitle || 'Objective Secured'}
          </p>
        </div>

        {/* Defeated Boss Savage Salty Reaction */}
        {savageReaction && (
          <div
            className="w-full p-2.5 rounded-2xl bg-black/80 border mb-3 flex items-start gap-2.5 text-left"
            style={{ borderColor: savageReaction.color }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 border bg-slate-900"
              style={{ borderColor: savageReaction.glowColor }}
            >
              {savageReaction.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className="text-[9px] font-mono font-black uppercase tracking-wider"
                  style={{ color: savageReaction.color }}
                >
                  {savageReaction.speakerName}
                </span>
                <span className="text-[7px] font-mono text-slate-400 bg-slate-800 px-1 py-0.5 rounded">
                  SALTY OVERLORD COMMS
                </span>
              </div>
              <p className="text-[11px] text-pink-100 italic font-medium leading-tight">
                &ldquo;{savageReaction.tauntText}&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-500/30 text-center">
            <div className="text-[10px] font-mono text-purple-300 uppercase">SCORE</div>
            <div className="text-lg font-bold font-['Orbitron',sans-serif] text-cyan-300">
              {safeScore.toLocaleString()}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-500/30 text-center">
            <div className="text-[10px] font-mono text-purple-300 uppercase">MAX STREAK</div>
            <div className="text-lg font-bold font-['Orbitron',sans-serif] text-pink-400 flex items-center justify-center gap-1">
              <Zap className="w-3.5 h-3.5 text-yellow-400" /> {safeMaxStreak}x
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-500/30 text-center">
            <div className="text-[10px] font-mono text-purple-300 uppercase">CREDITS EARNED</div>
            <div className="text-lg font-bold font-['Orbitron',sans-serif] text-yellow-300 flex items-center justify-center gap-1">
              <Coins className="w-3.5 h-3.5 text-yellow-400" /> +{safeCreditsEarned}
            </div>
          </div>
        </div>

        {/* 100-Level Neon Arkanoid Campaign Progression Map */}
        <div className="mb-4 p-3.5 rounded-2xl bg-black/60 border border-purple-500/40">
          <div className="flex items-center justify-between text-xs font-mono text-purple-300 mb-2">
            <span className="font-bold text-cyan-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> NEON ARKANOID CAMPAIGN
            </span>
            <span className="text-yellow-300 font-bold">
              {safeLevelCleared} / {totalSectors} SECTORS ({Math.min(100, Math.round((safeLevelCleared / totalSectors) * 100))}%)
            </span>
          </div>

          {/* Campaign Progress Bar */}
          <div className="w-full bg-slate-900/80 rounded-full h-2.5 mb-3 border border-purple-900/60 overflow-hidden p-0.5">
            <div
              className="bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-400 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
              style={{ width: `${Math.min(100, Math.max(1, (safeLevelCleared / totalSectors) * 100))}%` }}
            />
          </div>

          {/* Current Cluster Progression (Showing the 5 stages around the active level) */}
          <div className="bg-purple-950/40 border border-purple-500/30 rounded-xl p-2 mb-2">
            <div className="flex justify-between items-center text-[10px] font-mono text-cyan-300 mb-1.5 font-bold">
              <span>CLUSTER {nextSector} / {totalClusters} (LEVELS {(nextSector - 1) * 5 + 1} - {nextSector * 5})</span>
              <span className="text-pink-300">STAGE {((safeLevelCleared - 1) % 5) + 1} OF 5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((idx) => {
                const lvlNum = (nextSector - 1) * 5 + idx;
                const isCleared = lvlNum <= safeLevelCleared;
                const isNext = lvlNum === safeNextLevel;
                const isBoss = lvlNum % 5 === 0;

                return (
                  <div
                    key={lvlNum}
                    className={`py-1.5 px-1 rounded-lg border text-center transition-all ${
                      isNext
                        ? 'bg-cyan-500 text-black font-black border-white shadow-[0_0_12px_rgba(6,182,212,0.9)] animate-pulse'
                        : isCleared
                        ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                        : isBoss
                        ? 'bg-red-950/60 border-red-500/50 text-red-400'
                        : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="text-[8px] font-mono font-bold leading-none">
                      {isBoss ? '👑 BOSS' : `SEC ${lvlNum}`}
                    </div>
                    <div className="text-[10px] font-bold font-['Orbitron',sans-serif] mt-0.5">
                      {isCleared ? '✓' : `L${lvlNum}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Next Level Tactical Briefing */}
        <div
          className={`p-3.5 rounded-2xl border mb-4 flex items-center justify-between ${
            nextConfig?.isBossLevel
              ? 'bg-red-950/80 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse'
              : 'bg-purple-950/50 border-purple-500/40'
          }`}
        >
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
              {nextConfig?.isBossLevel ? '⚠️ BOSS ENCOUNTER INCOMING' : 'NEXT OBJECTIVE'}
            </div>
            <div className="font-['Orbitron',sans-serif] font-black text-sm text-white">
              {nextConfig?.name || `SECTOR ${safeNextLevel}`}
            </div>
            <div className="text-xs text-purple-300 font-mono">{nextConfig?.subtitle || 'Objective Ahead'}</div>
          </div>

          {nextConfig?.isBossLevel && (
            <div className="px-2.5 py-1 rounded-lg bg-red-900/80 border border-red-400 text-red-200 text-xs font-bold font-mono">
              HP: {nextConfig.bossHealth || 30}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            id="btn-toggle-countdown-pause"
            onClick={() => {
              synth.playButtonClick();
              setIsPausedCountdown((prev) => !prev);
            }}
            className="px-3 py-3 rounded-2xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-300 font-mono text-xs flex items-center justify-center gap-1 active:scale-95"
            title={isPausedCountdown ? 'Resume Auto Launch' : 'Pause Auto Launch'}
          >
            {isPausedCountdown ? <Play className="w-3.5 h-3.5 text-yellow-400" /> : <Pause className="w-3.5 h-3.5 text-zinc-400" />}
          </button>

          <button
            id="btn-launch-next-level"
            onClick={() => {
              synth.playButtonClick();
              triggerHaptic?.('heavy');
              onContinue();
            }}
            className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-400 text-black font-black font-['Orbitron',sans-serif] text-sm tracking-wider uppercase shadow-[0_0_25px_rgba(6,182,212,0.6)] flex items-center justify-center gap-2 active:scale-98 transition-transform"
          >
            <Play className="w-4 h-4 fill-current" /> LAUNCH LEVEL {safeNextLevel}{' '}
            {!isPausedCountdown ? `(${countdown}s)` : ''}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

