import React, { useState } from 'react';
import { PlayerProfile, AugmentBranch } from '../types';
import { CYBER_AUGMENTS, getAugmentLevel, canUpgradeAugment, getActiveAugmentEffects } from '../game/augments';
import { synth } from '../audio/synthEngine';
import { motion, AnimatePresence } from 'motion/react';
import {
  Cpu,
  Zap,
  Shield,
  Coins,
  ChevronRight,
  Lock,
  CheckCircle2,
  Sparkles,
  ArrowUpCircle,
  X,
  Flame,
  Radio,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CyberAugmentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onUpgradeAugment: (augmentId: string, cost: number) => void;
}

export const CyberAugmentsModal: React.FC<CyberAugmentsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpgradeAugment,
}) => {
  const [selectedBranch, setSelectedBranch] = useState<AugmentBranch>('tactical');
  const [selectedAugmentId, setSelectedAugmentId] = useState<string>('aug_laser_overclock');

  if (!isOpen) return null;

  const currentAugments = profile.augments || {};
  const activeEffects = getActiveAugmentEffects(currentAugments);
  const safeCredits = typeof profile.credits === 'number' && Number.isFinite(profile.credits) ? profile.credits : 0;

  const branchAugments = CYBER_AUGMENTS.filter((a) => a.branch === selectedBranch);
  const activeAugment = CYBER_AUGMENTS.find((a) => a.id === selectedAugmentId) || branchAugments[0];
  const currentLevel = getAugmentLevel(currentAugments, activeAugment.id);
  const upgradeCheck = canUpgradeAugment(currentAugments, activeAugment, safeCredits);
  const nextCost = activeAugment.costPerLevel * (currentLevel + 1);

  const handleUpgrade = () => {
    if (!upgradeCheck.canUpgrade) return;
    synth.playPowerUpSound();
    onUpgradeAugment(activeAugment.id, nextCost);

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.7 },
      colors: [activeAugment.glowColor, '#ec4899', '#ffffff'],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in font-['Rajdhani',sans-serif]">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="relative w-full max-w-4xl bg-zinc-950 border border-cyan-500/40 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-cyan-500/30 flex items-center justify-between bg-gradient-to-r from-cyan-950/40 via-purple-950/30 to-black">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black italic tracking-wider text-white font-['Orbitron',sans-serif]">
                CYBER AUGMENTS <span className="text-cyan-400">MASTERY</span>
              </h2>
              <p className="text-xs text-purple-300 font-mono">
                Neural Talent Tree • Enhance Paddle Physics & Passive Multipliers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-950/80 border border-yellow-500/50">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="font-['Orbitron',sans-serif] font-bold text-xs text-yellow-300">
                {safeCredits.toLocaleString()} CR
              </span>
            </div>

            <button
              id="btn-close-augments"
              onClick={() => {
                synth.playButtonClick();
                onClose();
              }}
              className="p-2 rounded-full bg-zinc-900 border border-zinc-700 hover:border-pink-500 text-zinc-400 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Branch Selector Tabs */}
        <div className="grid grid-cols-3 p-2 bg-black/60 border-b border-zinc-800 text-xs font-mono font-bold">
          <button
            id="tab-branch-tactical"
            onClick={() => {
              synth.playButtonClick();
              setSelectedBranch('tactical');
              const first = CYBER_AUGMENTS.find((a) => a.branch === 'tactical');
              if (first) setSelectedAugmentId(first.id);
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              selectedBranch === 'tactical'
                ? 'bg-gradient-to-r from-cyan-900/90 to-blue-900/90 text-cyan-300 border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>TACTICAL / OFFENSE</span>
          </button>

          <button
            id="tab-branch-defense"
            onClick={() => {
              synth.playButtonClick();
              setSelectedBranch('defense');
              const first = CYBER_AUGMENTS.find((a) => a.branch === 'defense');
              if (first) setSelectedAugmentId(first.id);
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              selectedBranch === 'defense'
                ? 'bg-gradient-to-r from-emerald-900/90 to-teal-900/90 text-emerald-300 border border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>DEFENSE / UTILITY</span>
          </button>

          <button
            id="tab-branch-economy"
            onClick={() => {
              synth.playButtonClick();
              setSelectedBranch('economy');
              const first = CYBER_AUGMENTS.find((a) => a.branch === 'economy');
              if (first) setSelectedAugmentId(first.id);
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              selectedBranch === 'economy'
                ? 'bg-gradient-to-r from-yellow-900/90 to-amber-900/90 text-yellow-300 border border-yellow-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Coins className="w-4 h-4 text-yellow-400" />
            <span>ECONOMY / XP</span>
          </button>
        </div>

        {/* Content Body: Left Node List, Right Active Inspector */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Tree Nodes (7 cols) */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <div className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
              <span>Branch Progression Nodes (Tier 1 → 3)</span>
              <span className="text-cyan-400 font-mono text-[11px]">ALL BRANCH PERKS ACTIVE CONCURRENTLY</span>
            </div>

            <div className="flex flex-col gap-3">
              {branchAugments.map((aug, index) => {
                const lvl = getAugmentLevel(currentAugments, aug.id);
                const isSelected = aug.id === activeAugment.id;
                const isMax = lvl >= aug.maxLevel;
                const parentLevel = aug.requiresAugmentId ? getAugmentLevel(currentAugments, aug.requiresAugmentId) : 1;
                const isLocked = parentLevel < 1;

                return (
                  <button
                    key={aug.id}
                    id={`btn-node-${aug.id}`}
                    onClick={() => {
                      synth.playButtonClick();
                      setSelectedAugmentId(aug.id);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden flex items-center justify-between ${
                      isSelected
                        ? 'bg-cyan-950/60 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-[1.01]'
                        : isLocked
                        ? 'bg-zinc-950/50 border-zinc-800 text-zinc-500 opacity-60'
                        : 'bg-zinc-900/70 border-zinc-700/60 hover:border-zinc-500 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className="text-2xl p-2.5 rounded-2xl bg-black/50 border"
                        style={{ borderColor: lvl > 0 ? aug.glowColor : '#52525b' }}
                      >
                        {aug.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-['Orbitron',sans-serif] font-bold text-white">
                            {aug.name}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/60 border border-zinc-700 text-zinc-300">
                            TIER {aug.tier}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-300 font-mono mt-0.5">
                          {aug.description}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {isLocked ? (
                        <div className="flex items-center gap-1 text-[11px] font-mono text-zinc-500">
                          <Lock className="w-3.5 h-3.5" />
                          <span>LOCKED</span>
                        </div>
                      ) : isMax ? (
                        <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>MAXED</span>
                        </div>
                      ) : (
                        <div className="text-[11px] font-mono text-cyan-300">
                          LVL {lvl} / {aug.maxLevel}
                        </div>
                      )}

                      {/* Tier pip dots */}
                      <div className="flex gap-1 mt-1">
                        {[1, 2, 3].map((dot) => (
                          <div
                            key={dot}
                            className={`w-2 h-2 rounded-full ${
                              dot <= lvl ? 'bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.8)]' : 'bg-zinc-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Passives Summary Box */}
            <div className="mt-2 p-3.5 rounded-2xl bg-black/70 border border-purple-500/30">
              <div className="text-xs font-mono font-bold text-purple-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>ACTIVE GLOBAL CYBERNETIC BUFFS</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-zinc-300">
                <div>• Laser Width: +{activeEffects.laserWidthBonus}px</div>
                <div>• Mag Harvest: +{activeEffects.magneticRadius}px pull</div>
                <div>• Credit Multiplier: x{activeEffects.creditMultiplier.toFixed(2)}</div>
                <div>• Pilot XP Multiplier: x{activeEffects.xpMultiplier.toFixed(2)}</div>
                <div>• Citadel Shield: {activeEffects.hasEmergencyShield ? 'ACTIVE' : 'INACTIVE'}</div>
                <div>• Streak Decay Window: +{((activeEffects.streakBufferMultiplier - 1) * 100).toFixed(0)}%</div>
              </div>
            </div>
          </div>

          {/* Active Node Inspector (5 cols) */}
          <div className="md:col-span-5 flex flex-col justify-between p-5 rounded-3xl bg-zinc-900/90 border border-zinc-700/80 shadow-inner">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="text-4xl p-3 rounded-2xl bg-black border shadow-lg"
                  style={{ borderColor: activeAugment.glowColor }}
                >
                  {activeAugment.icon}
                </div>
                <div>
                  <h3 className="text-lg font-['Orbitron',sans-serif] font-black text-white">
                    {activeAugment.name}
                  </h3>
                  <div className="text-xs font-mono text-cyan-400 font-bold">
                    {activeAugment.branch.toUpperCase()} MATRIX • TIER {activeAugment.tier}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-zinc-800">
                <div className="text-[11px] font-mono text-zinc-400 uppercase">Perk Description</div>
                <p className="text-xs text-zinc-200 mt-1 leading-relaxed">
                  {activeAugment.description}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/30">
                <div className="text-[11px] font-mono text-cyan-300 uppercase font-bold">Stats Modifier</div>
                <div className="text-xs font-mono font-bold text-white mt-1">
                  {activeAugment.statsBonus}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-zinc-800 text-xs font-mono">
                <span className="text-zinc-400">Current Node Level:</span>
                <span className="font-bold text-cyan-300">{currentLevel} of {activeAugment.maxLevel}</span>
              </div>
            </div>

            {/* Upgrade Action Footer */}
            <div className="pt-4 border-t border-zinc-800 mt-4 flex flex-col gap-2">
              {currentLevel >= activeAugment.maxLevel ? (
                <div className="p-3.5 rounded-2xl bg-emerald-950/70 border border-emerald-500/60 text-center font-['Orbitron',sans-serif] font-bold text-emerald-300 text-sm flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>MAXIMUM LEVEL REACHED</span>
                </div>
              ) : (
                <button
                  id="btn-upgrade-augment"
                  disabled={!upgradeCheck.canUpgrade}
                  onClick={handleUpgrade}
                  className={`w-full py-3.5 px-4 rounded-2xl font-['Orbitron',sans-serif] font-black text-sm tracking-wider flex items-center justify-center gap-2 transition-all ${
                    upgradeCheck.canUpgrade
                      ? 'bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-400 text-black shadow-[0_0_25px_rgba(6,182,212,0.6)] hover:brightness-110 active:scale-95'
                      : 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                  }`}
                >
                  <ArrowUpCircle className="w-5 h-5" />
                  <span>UPGRADE NODE ({nextCost.toLocaleString()} CR)</span>
                </button>
              )}

              {!upgradeCheck.canUpgrade && currentLevel < activeAugment.maxLevel && (
                <div className="text-center text-[11px] font-mono text-pink-400">
                  {upgradeCheck.reason}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
