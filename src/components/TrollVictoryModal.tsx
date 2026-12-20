import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { synth } from '../audio/synthEngine';
import { Skull, Zap, ChevronRight, Trophy, Radio, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TrollVictoryModalProps {
  score: number;
  creditsEarned: number;
  maxStreak: number;
  onContinueToOvertime: () => void;
  onReturnToMenu: () => void;
}

export const TrollVictoryModal: React.FC<TrollVictoryModalProps> = ({
  score,
  creditsEarned,
  maxStreak,
  onContinueToOvertime,
  onReturnToMenu,
}) => {
  const [phase, setPhase] = useState<'congrats' | 'glitch' | 'troll' | 'infinite'>('congrats');

  useEffect(() => {
    // Stage 1: Fake Congratulations
    synth.playLevelClear();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    // Stage 2: Glitch interruption after 2.5s
    const t1 = setTimeout(() => {
      setPhase('glitch');
      synth.playTrollGlitch();
    }, 2400);

    // Stage 3: The 80s Cheese Troll reveal after 3.8s
    const t2 = setTimeout(() => {
      setPhase('troll');
    }, 3800);

    // Stage 4: Ready for Infinite Mode
    const t3 = setTimeout(() => {
      setPhase('infinite');
    }, 5500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <div
      id="troll-victory-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-hidden font-sans"
    >
      {/* 80s CRT Scanline & Glitch Background */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] opacity-60" />
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.4)_0%,transparent_70%)] animate-pulse" />

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative w-full max-w-lg p-6 sm:p-8 rounded-3xl border text-center shadow-2xl transition-all duration-300 ${
          phase === 'congrats'
            ? 'bg-slate-950/95 border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.35)]'
            : phase === 'glitch'
            ? 'bg-red-950/95 border-red-500 shadow-[0_0_60px_rgba(239,68,68,0.6)] animate-shake'
            : 'bg-gradient-to-b from-purple-950/95 via-slate-950/95 to-cyan-950/95 border-cyan-400 shadow-[0_0_60px_rgba(6,182,212,0.4)]'
        }`}
      >
        <AnimatePresence mode="wait">
          {phase === 'congrats' && (
            <motion.div
              key="phase-congrats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-yellow-500/20 border border-yellow-400 flex items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.5)]">
                <Trophy className="w-8 h-8 text-yellow-400 animate-bounce" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black font-['Orbitron',sans-serif] text-yellow-400 tracking-wider">
                MISSION ACCOMPLISHED?!
              </h2>

              <p className="text-sm text-yellow-200/90 font-mono">
                CONGRATULATIONS! You conquered all 25 Sectors and eliminated the Final Boss!
              </p>

              <div className="p-3 bg-yellow-950/40 rounded-xl border border-yellow-500/30 text-xs font-mono text-yellow-300">
                SAVING WORLD STATE & INITIATING END CREDITS...
              </div>
            </motion.div>
          )}

          {phase === 'glitch' && (
            <motion.div
              key="phase-glitch"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 text-red-400"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/20 border border-red-500 flex items-center justify-center animate-spin">
                <Radio className="w-8 h-8 text-red-400" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black font-mono tracking-widest text-red-500 animate-pulse">
                ⚠️ [SIGNAL HIJACKED] ⚠️
              </h2>

              <p className="text-xs font-mono tracking-widest text-red-300">
                CRITICAL BUFFER OVERFLOW 0x9999...
                <br />
                UNAUTHORIZED TRANSMISSION INCOMING...
              </p>
            </motion.div>
          )}

          {(phase === 'troll' || phase === 'infinite') && (
            <motion.div
              key="phase-troll"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-400 flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.6)]">
                  <Skull className="w-6 h-6 text-red-400 animate-pulse" />
                </div>
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.6)]">
                  <Sparkles className="w-6 h-6 text-cyan-400 animate-spin" />
                </div>
              </div>

              <div>
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest bg-red-500/20 border border-red-500 text-red-400 uppercase mb-2">
                  TRANSMISSION FROM THE NEON VOID
                </span>
                <h2 className="text-xl sm:text-2xl font-black font-['Orbitron',sans-serif] text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-yellow-300 to-cyan-400 tracking-wider">
                  "THE FIGHT IS NOT OVER... IT NEVER WILL BE!"
                </h2>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/40 text-left font-mono text-xs text-purple-200 leading-relaxed shadow-inner">
                <p className="text-yellow-300 font-bold mb-2">
                  📻 SYNTHARK MAINFRAME ARCHIVE BROADCAST:
                </p>
                <p className="mb-2 italic text-cyan-200">
                  "BWAHAHAHA! FOOLISH MORTAL! You fell for the oldest trick in the arcade mainframe! You thought 25 levels was the limit?!"
                </p>
                <p className="text-pink-300">
                  "The Synthwave never sleeps! The true Neon Arkanoid Campaign has a total of 100 SECTORS to win! Prepare for Sectors 26 to 100 with Cyber Bosses every 5 sectors!"
                </p>
              </div>

              {/* Bonus Rewards Banner */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-purple-900/40 border border-purple-500/30">
                  <div className="text-[10px] font-mono text-purple-300">FINAL SCORE</div>
                  <div className="text-sm font-bold font-mono text-white">{score.toLocaleString()}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-yellow-900/40 border border-yellow-500/30">
                  <div className="text-[10px] font-mono text-yellow-300">TROLL BOUNTY</div>
                  <div className="text-sm font-bold font-mono text-yellow-400">+{creditsEarned} CR</div>
                </div>
                <div className="p-2.5 rounded-xl bg-cyan-900/40 border border-cyan-500/30">
                  <div className="text-[10px] font-mono text-cyan-300">MAX STREAK</div>
                  <div className="text-sm font-bold font-mono text-cyan-400">{maxStreak}x</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  id="btn-troll-continue-infinite"
                  onClick={() => {
                    synth.playPowerUpCollect();
                    onContinueToOvertime();
                  }}
                  className="flex-1 py-3.5 px-4 rounded-2xl font-bold font-['Orbitron',sans-serif] text-xs tracking-wider uppercase text-black bg-gradient-to-r from-yellow-400 via-amber-300 to-cyan-400 shadow-[0_0_25px_rgba(234,179,8,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-transform flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-black fill-black" />
                  ENTER SECTOR 26 (ROAD TO 100)
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  id="btn-troll-exit-menu"
                  onClick={onReturnToMenu}
                  className="py-3.5 px-4 rounded-2xl font-mono text-xs tracking-wider uppercase text-slate-400 hover:text-white bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-colors"
                >
                  RETIRE TO MENU
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
