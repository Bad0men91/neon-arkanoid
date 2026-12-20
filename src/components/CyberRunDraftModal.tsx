import React from 'react';
import { CyberPerk } from '../types';
import { Sparkles, Zap, Shield, Flame, RotateCcw, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { synth } from '../audio/synthEngine';

interface CyberRunDraftModalProps {
  isOpen?: boolean;
  sector: number;
  choices: CyberPerk[];
  activePerks: CyberPerk[];
  rerollsLeft: number;
  onSelectPerk: (perk: CyberPerk) => void;
  onReroll: () => void;
}

export const CyberRunDraftModal: React.FC<CyberRunDraftModalProps> = ({
  isOpen = true,
  sector,
  choices,
  activePerks,
  rerollsLeft,
  onSelectPerk,
  onReroll,
}) => {
  if (!isOpen) return null;
  const getTierBadge = (tier: CyberPerk['tier']) => {
    switch (tier) {
      case 'legendary':
        return {
          label: 'LEGENDARY CORE',
          bg: 'bg-amber-500/20 text-amber-300 border-amber-400',
          shadow: 'shadow-[0_0_15px_rgba(245,158,11,0.5)]',
        };
      case 'corrupted':
        return {
          label: 'CORRUPTED VOLATILE',
          bg: 'bg-lime-500/20 text-lime-300 border-lime-400',
          shadow: 'shadow-[0_0_15px_rgba(132,204,22,0.5)]',
        };
      case 'epic':
        return {
          label: 'EPIC PROTOCOL',
          bg: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400',
          shadow: 'shadow-[0_0_15px_rgba(217,70,239,0.4)]',
        };
      case 'rare':
      default:
        return {
          label: 'RARE MOD',
          bg: 'bg-cyan-500/20 text-cyan-300 border-cyan-400',
          shadow: 'shadow-[0_0_12px_rgba(6,182,212,0.3)]',
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none font-['Rajdhani',sans-serif]">
      {/* Background Neon Grid Warp */}
      <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(rgba(168,85,247,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.2) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative w-full max-w-2xl bg-zinc-950/95 border-2 border-purple-500/60 rounded-3xl p-5 sm:p-7 shadow-[0_0_40px_rgba(168,85,247,0.3)] text-center flex flex-col gap-5">
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-900/60 border border-purple-400/60 text-purple-300 text-xs font-mono font-black mb-2 shadow-[0_0_10px_rgba(168,85,247,0.4)]">
            <Sparkles className="w-3.5 h-3.5" />
            SECTOR {sector} CLEARED // NEURAL REINFORCEMENT
          </div>
          <h2 className="text-2xl sm:text-3xl font-['Orbitron',sans-serif] font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-200 to-cyan-300">
            CHOOSE CYBERNETIC PERK
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm font-mono mt-1">
            Install 1 upgrade protocol to enhance your ball physics, paddle defenses, or weapon matrices.
          </p>
        </div>

        {/* 3 Perk Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {choices.map((perk, idx) => {
            const tierStyle = getTierBadge(perk.tier);
            return (
              <motion.button
                key={perk.id + idx}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  synth.playButtonClick();
                  synth.playPowerUpCollect();
                  onSelectPerk(perk);
                }}
                className={`relative flex flex-col justify-between p-4 rounded-2xl bg-gradient-to-b from-zinc-900/90 to-zinc-950 border-2 border-zinc-700 hover:border-purple-400 text-left transition-all ${tierStyle.shadow} group`}
                style={{
                  borderColor: perk.color,
                }}
              >
                <div>
                  {/* Tier Badge */}
                  <div className="flex items-center justify-between gap-1 mb-2.5">
                    <span
                      className={`text-[9px] font-mono font-black px-2 py-0.5 rounded-full border ${tierStyle.bg}`}
                    >
                      {tierStyle.label}
                    </span>
                    <span className="text-xl group-hover:scale-125 transition-transform">
                      {perk.icon}
                    </span>
                  </div>

                  {/* Perk Name */}
                  <h3
                    className="font-['Orbitron',sans-serif] font-bold text-sm text-white group-hover:text-purple-300 transition-colors mb-1.5 leading-snug"
                    style={{ color: perk.color }}
                  >
                    {perk.name}
                  </h3>

                  {/* Description */}
                  <p className="text-[11px] text-zinc-300 leading-relaxed font-sans mb-3">
                    {perk.description}
                  </p>
                </div>

                {/* Stat Effect Pill */}
                <div className="mt-2 pt-2 border-t border-zinc-800">
                  <span className="text-[10px] font-mono font-bold text-cyan-300 block bg-cyan-950/60 px-2 py-1 rounded-lg border border-cyan-800/40 text-center">
                    {perk.statEffect}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Footer Actions & Active Deck */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-800 flex-wrap gap-2">
          {/* Active Deck Count */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
            <Award className="w-3.5 h-3.5 text-purple-400" />
            <span>Active Protocols:</span>
            <span className="font-bold text-purple-300">{activePerks.length}</span>
          </div>

          {/* Reroll Button */}
          <button
            onClick={() => {
              if (rerollsLeft > 0) {
                synth.playButtonClick();
                onReroll();
              }
            }}
            disabled={rerollsLeft <= 0}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-xs font-bold transition-all ${
              rerollsLeft > 0
                ? 'bg-purple-950/80 border border-purple-400/80 text-purple-200 hover:bg-purple-900/80 shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                : 'bg-zinc-900 border border-zinc-700 text-zinc-600 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reroll Draft ({rerollsLeft} Left)</span>
          </button>
        </div>

        {/* Active Perks Badges List */}
        {activePerks.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 max-h-20 overflow-y-auto p-1 bg-black/40 rounded-xl border border-zinc-800">
            {activePerks.map((p, pIdx) => (
              <span
                key={p.id + pIdx}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold flex items-center gap-1 bg-zinc-900/90 border border-zinc-700 text-zinc-300"
              >
                <span>{p.icon}</span>
                <span>{p.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
