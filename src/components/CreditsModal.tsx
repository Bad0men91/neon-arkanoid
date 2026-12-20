import React from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, Music, Cpu, Heart, Disc3 } from 'lucide-react';
import { synth } from '../audio/synthEngine';

interface CreditsModalProps {
  onClose: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ onClose }) => {
  return (
    <div
      id="modal-game-credits"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-['Rajdhani',sans-serif] select-none"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-lg bg-gradient-to-b from-purple-950/95 via-purple-900/90 to-black border-2 border-cyan-500/50 rounded-2xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.4)] text-white overflow-hidden"
      >
        {/* Close Button */}
        <button
          id="btn-close-credits"
          onClick={() => {
            synth.playButtonClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 bg-purple-900/60 hover:bg-purple-800 rounded-full border border-purple-400/40 text-purple-200 hover:text-white transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-950/80 border border-cyan-500/40 rounded-full text-cyan-300 text-xs font-mono mb-2">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            ARCADE PRODUCTION ROLL
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-['Orbitron',sans-serif] bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 bg-clip-text text-transparent">
            NEON ARKANOID '84
          </h2>
          <p className="text-xs text-purple-300 font-mono">Retro 80s High-Voltage Arcade Brick Breaker</p>
        </div>

        {/* Scrollable Credits List */}
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 text-sm font-mono">
          <div className="p-3.5 rounded-xl bg-purple-900/40 border border-purple-500/30">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase mb-1">
              <Cpu className="w-4 h-4 text-cyan-400" /> Lead Gameplay Engine & Physics
            </div>
            <p className="text-purple-200 text-xs leading-relaxed">
              Custom HTML5 Canvas 60fps Vector Physics, Dynamic Shockwaves, Gravitational Singularities, Wormhole Portals & Fusion Power-Up Synergies.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-900/40 border border-purple-500/30">
            <div className="flex items-center gap-2 text-pink-300 font-bold text-xs uppercase mb-1">
              <Music className="w-4 h-4 text-pink-400" /> Procedural Web Audio Synthwave
            </div>
            <p className="text-purple-200 text-xs leading-relaxed">
              Real-time Web Audio API Multi-Oscillator FM Synthesizer, Procedural 808 Basslines, Analog Laser Arpeggios & Dynamic Chiptune Soundsets.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-900/40 border border-purple-500/30">
            <div className="flex items-center gap-2 text-yellow-300 font-bold text-xs uppercase mb-1">
              <Disc3 className="w-4 h-4 text-yellow-400" /> Visual Aesthetic & CRT Shader
            </div>
            <p className="text-purple-200 text-xs leading-relaxed">
              Authentic 1980s Phosphor CRT Scanline Simulation, Glow Blooming Filters, Multi-Touch Dual Pilot Co-Op Net, and Holographic Ghost PB Replay.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-900/40 border border-purple-500/30">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase mb-1">
              <Heart className="w-4 h-4 text-emerald-400" /> Special Tribute
            </div>
            <p className="text-purple-200 text-xs leading-relaxed">
              Dedicated to coin-op arcade cabinets, SynthArk Neon Arkanoid, OutRun, and synthwave enthusiasts everywhere.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-purple-500/30 flex items-center justify-between">
          <span className="text-[11px] text-purple-400 font-mono">VERSION 2.5.0 • GAUNTLET UPDATE</span>
          <button
            id="btn-credits-ack"
            onClick={() => {
              synth.playButtonClick();
              onClose();
            }}
            className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-pink-500 text-white text-xs font-bold font-['Orbitron',sans-serif] tracking-wider rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:opacity-90 transition-all"
          >
            RETURN TO MATRIX
          </button>
        </div>
      </motion.div>
    </div>
  );
};
