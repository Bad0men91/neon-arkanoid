import React, { useState, useMemo } from 'react';
import { Trophy, RotateCcw, Home, Flame, Coins, Check, MessageSquareWarning } from 'lucide-react';
import { motion } from 'motion/react';
import { synth } from '../audio/synthEngine';
import { getSavageDeathTaunt, getSavageVictoryTaunt } from '../game/savageTaunts';

interface GameOverModalProps {
  isVictory: boolean;
  score: number;
  level: number;
  maxStreak: number;
  creditsEarned: number;
  playerName: string;
  onRetry: () => void;
  onLeaderboard: () => void;
  onHome: () => void;
  onSubmitScore: (playerName: string) => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isVictory,
  score = 0,
  level = 1,
  maxStreak = 0,
  creditsEarned = 0,
  playerName = 'PILOT',
  onRetry,
  onLeaderboard,
  onHome,
  onSubmitScore,
}) => {
  const [submitted, setSubmitted] = useState(false);
  const [editName, setEditName] = useState(playerName);

  const safeScore = Number.isFinite(score) ? score : 0;
  const safeLevel = Number.isFinite(level) ? level : 1;
  const safeMaxStreak = Number.isFinite(maxStreak) ? maxStreak : 0;
  const safeCreditsEarned = Number.isFinite(creditsEarned) ? creditsEarned : 0;

  const savageTaunt = useMemo(() => {
    return isVictory
      ? getSavageVictoryTaunt(safeLevel, safeLevel % 5 === 0)
      : getSavageDeathTaunt(safeLevel, { score: safeScore, combo: safeMaxStreak });
  }, [isVictory, safeLevel, safeScore, safeMaxStreak]);

  const handleSubmit = () => {
    onSubmitScore(editName);
    setSubmitted(true);
    synth.playPowerUpCollect();
  };

  return (
    <div className="z-50 absolute inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-6 text-center select-none font-['Rajdhani',sans-serif]">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.4 }}
        className="w-full max-w-sm p-6 rounded-3xl bg-gradient-to-b from-purple-950/90 to-black border-2 border-purple-500/50 shadow-[0_0_50px_rgba(236,72,153,0.4)] flex flex-col items-center"
      >
        {/* Title */}
        <h2
          className={`text-3xl font-black font-['Orbitron',sans-serif] tracking-wider mb-1 ${
            isVictory
              ? 'text-yellow-400 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]'
              : 'text-pink-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]'
          }`}
        >
          {isVictory ? 'SECTOR CLEARED!' : 'GAME OVER'}
        </h2>

        <p className="text-xs text-purple-300 font-mono mb-3">
          {isVictory ? 'Outstanding reflex performance, pilot!' : 'Core integrity breached. Try again!'}
        </p>

        {/* Savage Enemy Boss Roast Commentary Box */}
        {savageTaunt && (
          <div
            className="w-full p-3 rounded-2xl bg-black/90 border-2 mb-3 shadow-[0_0_20px_rgba(239,68,68,0.4)] flex items-start gap-2.5 text-left"
            style={{ borderColor: savageTaunt.color }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 border bg-slate-900"
              style={{ borderColor: savageTaunt.glowColor }}
            >
              {savageTaunt.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className="text-[9px] font-mono font-black uppercase tracking-wider"
                  style={{ color: savageTaunt.color }}
                >
                  {savageTaunt.speakerName}
                </span>
                <span className="text-[7px] font-mono text-slate-400 bg-slate-800 px-1 py-0.5 rounded">
                  {savageTaunt.title}
                </span>
              </div>
              <p className="text-[11px] text-pink-100 italic font-medium leading-tight">
                &ldquo;{savageTaunt.tauntText}&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* Big Score Display */}
        <div className="w-full p-4 rounded-2xl bg-black/60 border border-purple-500/30 mb-4">
          <div className="text-xs text-cyan-400 font-mono tracking-widest uppercase">FINAL SCORE</div>
          <div className="text-3xl font-black font-['Orbitron',sans-serif] text-white tracking-widest my-1">
            {safeScore.toLocaleString()}
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-purple-900/60 text-xs font-mono">
            <div>
              <span className="text-purple-400 block text-[10px]">SECTOR</span>
              <span className="font-bold text-white text-sm">{safeLevel}</span>
            </div>
            <div>
              <span className="text-purple-400 block text-[10px]">MAX STREAK</span>
              <span className="font-bold text-orange-400 text-sm flex items-center justify-center gap-0.5">
                <Flame className="w-3 h-3" /> {safeMaxStreak}x
              </span>
            </div>
            <div>
              <span className="text-purple-400 block text-[10px]">CREDITS</span>
              <span className="font-bold text-yellow-400 text-sm flex items-center justify-center gap-0.5">
                <Coins className="w-3 h-3" /> +{safeCreditsEarned}
              </span>
            </div>
          </div>
        </div>

        {/* Leaderboard Submission Box */}
        <div className="w-full mb-4">
          {!submitted ? (
            <div className="flex gap-2">
              <input
                id="input-gameover-player-name"
                type="text"
                maxLength={16}
                value={editName}
                onChange={(e) => setEditName(e.target.value.toUpperCase())}
                placeholder="YOUR CALLSIGN"
                className="flex-1 bg-black/80 border border-purple-500/50 rounded-xl px-3 py-2 text-xs font-mono font-bold text-center text-cyan-300 uppercase focus:outline-none focus:border-cyan-400"
              />
              <button
                id="btn-submit-score-leaderboard"
                onClick={handleSubmit}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_15px_rgba(6,182,212,0.5)] active:scale-95"
              >
                SUBMIT RANK
              </button>
            </div>
          ) : (
            <div className="p-2.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs font-mono flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4" /> HIGH SCORE RECORDED TO GLOBAL RANKS!
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            id="btn-gameover-retry"
            onClick={onRetry}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(6,182,212,0.5)] flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> PLAY AGAIN
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-gameover-leaderboards"
              onClick={onLeaderboard}
              className="py-2.5 rounded-xl bg-purple-900/60 border border-purple-500/40 text-purple-200 font-bold text-xs tracking-wider uppercase hover:bg-purple-800 flex items-center justify-center gap-1.5"
            >
              <Trophy className="w-4 h-4 text-yellow-400" /> RANKS
            </button>

            <button
              id="btn-gameover-menu"
              onClick={onHome}
              className="py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-bold text-xs tracking-wider uppercase hover:bg-slate-800 flex items-center justify-center gap-1.5"
            >
              <Home className="w-4 h-4" /> MAIN MENU
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
