import React, { useState, useEffect } from 'react';
import { PlayerProfile, SquadRaidState } from '../types';
import { Shield, Target, Users, Zap, Clock, Gift, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { synth } from '../audio/synthEngine';

interface SquadRaidModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onClaimReward: (rewardCredits: number, skinId?: string) => void;
  onContributeDamage?: (damage: number) => void;
  triggerHaptic?: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

export const SquadRaidModal: React.FC<SquadRaidModalProps> = ({
  isOpen,
  onClose,
  profile,
  onClaimReward,
  triggerHaptic,
}) => {
  // Weekly Community Squad Raid State with realistic live progress
  const [raidState] = useState<SquadRaidState>({
    id: 'raid_week_42',
    title: 'OPERATION NEON SIEGE: TITAN COLOSSUS',
    description: 'Collaborate with the entire global pilot fleet to shatter 50,000 Armored Bricks across all sectors.',
    bossTargetName: 'THE CYBERNETIC DREADNOUGHT',
    targetBricks: 50000,
    currentBricks: 38420,
    timeRemainingHours: 46,
    personalContribution: profile.totalBricksDestroyed > 0 ? Math.min(1850, profile.totalBricksDestroyed) : 240,
    isCompleted: false,
    rewards: {
      skinId: 'skin_holographic_matrix',
      skinName: 'Holographic Matrix Hull',
      auraId: 'aura_plasma_fire',
      auraName: 'Plasma Firestorm Aura',
      credits: 2500,
    },
  });

  const progressPct = Math.min(100, Math.round((raidState.currentBricks / raidState.targetBricks) * 100));
  const [claimed, setClaimed] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        synth.playButtonClick();
        triggerHaptic?.('light');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, triggerHaptic]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="squad-raid-modal-backdrop"
        onClick={() => {
          synth.playButtonClick();
          triggerHaptic?.('light');
          onClose();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md select-none font-['Rajdhani',sans-serif] overflow-y-auto"
      >
        <motion.div
          id="squad-raid-modal-card"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl bg-zinc-950/95 border-2 border-emerald-500/60 rounded-3xl p-5 sm:p-7 shadow-[0_0_40px_rgba(16,185,129,0.3)] flex flex-col gap-4 text-left my-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-['Orbitron',sans-serif] font-black text-lg text-emerald-200">
                  COMMUNITY SQUAD RAID
                </h2>
                <span className="text-xs text-zinc-400 font-mono">WEEKLY GLOBAL CO-OP DIRECTIVE</span>
              </div>
            </div>
            <button
              id="close-squad-raid-modal-btn"
              onClick={() => {
                synth.playButtonClick();
                triggerHaptic?.('light');
                onClose();
              }}
              className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 hover:border-emerald-400 text-zinc-300 hover:text-white transition-all text-xs font-mono flex items-center gap-1.5 active:scale-95 shadow-md"
            >
              <X className="w-4 h-4 text-emerald-400" />
              <span>CLOSE</span>
            </button>
          </div>

          {/* Target Title & Dreadnought Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-zinc-900/90 to-teal-950/70 border border-emerald-500/40">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                TARGET: {raidState.bossTargetName}
              </span>
              <span className="text-xs font-mono text-zinc-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-teal-400" />
                {raidState.timeRemainingHours}h Left
              </span>
            </div>

            <h3 className="font-['Orbitron',sans-serif] font-black text-base text-white mb-2">
              {raidState.title}
            </h3>
            <p className="text-xs text-zinc-300 mb-3">{raidState.description}</p>

            {/* Global Raid Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs font-mono font-bold mb-1">
                <span className="text-zinc-300">Fleet Progress</span>
                <span className="text-emerald-300">
                  {raidState.currentBricks.toLocaleString()} / {raidState.targetBricks.toLocaleString()} ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-zinc-800 overflow-hidden border border-emerald-900">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Personal Contribution & Top Contributors */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 block mb-1">YOUR DIRECT DAMAGE</span>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-lg font-['Orbitron',sans-serif] font-bold text-yellow-300">
                  {raidState.personalContribution.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono text-zinc-500">Bricks</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 block mb-1">SQUAD TIER STATUS</span>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-['Orbitron',sans-serif] font-bold text-cyan-300">
                  TIER 3 PILOT
                </span>
              </div>
            </div>
          </div>

          {/* Exclusive Raid Completion Rewards */}
          <div className="p-3.5 rounded-2xl bg-zinc-900/90 border border-purple-500/40">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-purple-300 mb-2">
              <Gift className="w-3.5 h-3.5" />
              EXCLUSIVE RAID UNLOCKS (FOR ALL PARTICIPANTS)
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                <div>
                  <span className="font-bold text-white block">{raidState.rewards.skinName}</span>
                  <span className="text-[10px] font-mono text-pink-400">+ {raidState.rewards.auraName}</span>
                </div>
              </div>
              <button
                id="claim-squad-raid-reward-btn"
                onClick={() => {
                  if (!claimed) {
                    synth.playPowerUpCollect();
                    triggerHaptic?.('heavy');
                    setClaimed(true);
                    onClaimReward(raidState.rewards.credits, raidState.rewards.skinId);
                  }
                }}
                disabled={claimed}
                className={`min-h-[44px] px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all active:scale-95 ${
                  claimed
                    ? 'bg-emerald-950/80 border border-emerald-500 text-emerald-300 cursor-default'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.5)] cursor-pointer'
                }`}
              >
                {claimed ? 'CLAIMED ✓' : `CLAIM +${raidState.rewards.credits} 🪙`}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
