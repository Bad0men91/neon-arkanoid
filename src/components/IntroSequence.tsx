import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Sparkles, Volume2, ShieldCheck, Zap } from 'lucide-react';
import { synth } from '../audio/synthEngine';

interface IntroSequenceProps {
  onStart: () => void;
}

export const IntroSequence: React.FC<IntroSequenceProps> = ({ onStart }) => {
  const [hasStartedMusic, setHasStartedMusic] = useState(false);
  const [coinInserted, setCoinInserted] = useState(false);

  useEffect(() => {
    // Synthwave ambiance setup
  }, []);

  const handleEnterGame = () => {
    setCoinInserted(true);
    synth.playIntroFanfare();
    setTimeout(() => {
      synth.startMusic();
      onStart();
    }, 1200);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex flex-col items-center justify-between p-6 select-none font-['Rajdhani',sans-serif]">
      {/* Dynamic 80s Retro Grid Horizon */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Synthwave Sunset Sun */}
        <div className="absolute top-[28%] left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-gradient-to-t from-pink-500 via-purple-600 to-amber-400 opacity-80 blur-sm shadow-[0_0_80px_rgba(236,72,153,0.8)]">
          {/* Sunset horizontal cutout lines */}
          <div className="w-full h-full flex flex-col justify-end gap-1.5 pb-2">
            <div className="w-full h-1 bg-black"></div>
            <div className="w-full h-1.5 bg-black"></div>
            <div className="w-full h-2 bg-black"></div>
            <div className="w-full h-3 bg-black"></div>
            <div className="w-full h-4 bg-black"></div>
          </div>
        </div>

        {/* 3D Perspective Grid */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[50%] opacity-40"
          style={{
            background:
              'linear-gradient(rgba(236,72,153,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            transform: 'perspective(400px) rotateX(65deg)',
            transformOrigin: 'bottom center',
          }}
        />

        {/* Starfield particles */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/40 via-purple-950/20 to-black pointer-events-none" />
      </div>

      {/* Top Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="z-10 flex items-center justify-between w-full max-w-md pt-2"
      >
        <div className="flex items-center gap-2 px-3 py-1 bg-purple-950/70 border border-purple-500/40 rounded-full text-xs text-purple-300 font-mono tracking-widest">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          NEON ARKANOID BY SYNTHARK
        </div>
        <div className="text-xs font-mono text-cyan-400 tracking-wider">
          SYSTEM: STEREO 124 BPM
        </div>
      </motion.div>

      {/* Main Glowing Logo */}
      <div className="z-10 flex flex-col items-center text-center my-auto">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, type: 'spring', bounce: 0.4 }}
          className="relative"
        >
          {/* Neon Glow Blur Layer */}
          <h1 className="absolute inset-0 text-5xl md:text-7xl font-black italic tracking-tighter text-cyan-400 blur-xl opacity-80 font-['Orbitron',sans-serif]">
            NEON ARKANOID
          </h1>

          {/* Foreground Title with Chromatic Shift */}
          <h1
            className="text-5xl md:text-7xl font-black italic tracking-tighter bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-300 bg-clip-text text-transparent drop-shadow-[0_4px_16px_rgba(236,72,153,0.8)] font-['Orbitron',sans-serif]"
          >
            NEON ARKANOID
          </h1>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-3 mt-2"
          >
            <span className="h-[2px] w-8 bg-pink-500" />
            <span className="text-xl md:text-2xl font-bold tracking-[0.3em] text-pink-400 font-['Press_Start_2P',monospace]">
              BY SYNTHARK
            </span>
            <span className="h-[2px] w-8 bg-cyan-400" />
          </motion.div>
        </motion.div>

        {/* Feature Badges */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-wrap justify-center gap-2 mt-6 max-w-sm"
        >
          <span className="px-2.5 py-1 bg-cyan-950/60 border border-cyan-500/50 rounded text-xs text-cyan-300 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" /> Physics Power-Ups
          </span>
          <span className="px-2.5 py-1 bg-pink-950/60 border border-pink-500/50 rounded text-xs text-pink-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Explosive Neon VFX
          </span>
          <span className="px-2.5 py-1 bg-purple-950/60 border border-purple-500/50 rounded text-xs text-purple-300 flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-purple-400" /> FM Synth Soundtrack
          </span>
        </motion.div>
      </div>

      {/* Start Button / Insert Coin CTA */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.9 }}
        className="z-10 w-full max-w-sm flex flex-col items-center gap-3 pb-4"
      >
        <button
          id="btn-intro-start"
          onClick={handleEnterGame}
          className={`relative group w-full py-4 px-8 rounded-xl font-bold text-lg tracking-widest uppercase transition-all duration-300 shadow-[0_0_30px_rgba(6,182,212,0.5)] active:scale-95 ${
            coinInserted
              ? 'bg-emerald-500 text-black border-2 border-emerald-300 shadow-[0_0_50px_rgba(16,185,129,0.9)]'
              : 'bg-gradient-to-r from-cyan-500 via-pink-500 to-purple-600 text-white hover:brightness-110 border border-white/40'
          }`}
        >
          <div className="flex items-center justify-center gap-3">
            <Play className={`w-6 h-6 fill-current ${coinInserted ? 'animate-spin' : ''}`} />
            <span className="font-['Orbitron',sans-serif] font-black text-xl">
              {coinInserted ? 'LAUNCHING SYNTHWAVE...' : 'INSERT COIN / PLAY'}
            </span>
          </div>
        </button>

        <p className="text-xs text-slate-400 font-mono text-center tracking-wider animate-pulse">
          TAP ANYWHERE TO ACTIVATE 80s STEREO AUDIO & TOUCH CONTROLS
        </p>
      </motion.div>
    </div>
  );
};
