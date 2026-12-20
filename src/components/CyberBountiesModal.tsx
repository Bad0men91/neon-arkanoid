import React from 'react';
import { PlayerProfile, CyberBounty } from '../types';
import { calculatePilotRank } from '../game/pilotRank';
import { synth } from '../audio/synthEngine';
import {
  Target,
  CheckCircle2,
  Award,
  Zap,
  Coins,
  Sparkles,
  X,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CyberBountiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onClaimBounty: (bountyId: string) => void;
  triggerHaptic: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

export const CyberBountiesModal: React.FC<CyberBountiesModalProps> = ({
  isOpen,
  onClose,
  profile,
  onClaimBounty,
  triggerHaptic,
}) => {
  if (!isOpen) return null;

  const pilotRank = calculatePilotRank(profile.pilotXp || 0);
  const bounties: CyberBounty[] = profile.bounties || [];

  const handleClaim = (bounty: CyberBounty) => {
    if (!bounty.isCompleted || bounty.isClaimed) return;
    synth.playPowerUpCollect();
    triggerHaptic('double');
    onClaimBounty(bounty.id);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-slate-950 border border-cyan-500/40 shadow-[0_0_40px_rgba(6,182,212,0.2)] overflow-hidden"
        >
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-400">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-wider text-white font-mono flex items-center gap-2">
                  CYBER BOUNTIES
                  <span className="px-2 py-0.5 text-[10px] rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-bold uppercase tracking-widest">
                    Daily
                  </span>
                </h2>
                <p className="text-xs text-slate-400 font-mono">
                  Complete mission contracts to earn Credits & Pilot XP
                </p>
              </div>
            </div>

            <button
              id="btn-close-bounties"
              onClick={() => {
                synth.playButtonClick();
                onClose();
              }}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Pilot Rank Banner */}
          <div className="p-4 bg-slate-900/60 border-b border-slate-800/80 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{pilotRank.badge}</span>
                <div>
                  <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider font-bold">
                    PILOT RANK {pilotRank.rankLevel}
                  </div>
                  <div className="text-sm font-black font-mono text-white">
                    {pilotRank.rankTitle}
                  </div>
                </div>
              </div>

              {pilotRank.discountPct > 0 && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{pilotRank.discountPct}% STORE DISCOUNT</span>
                </div>
              )}
            </div>

            {/* XP Bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>XP PROGRESS</span>
                <span>
                  {pilotRank.currentXp} / {pilotRank.xpForNextLevel} XP
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${pilotRank.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Bounties List */}
          <div className="p-4 overflow-y-auto space-y-3 flex-1">
            {bounties.length === 0 ? (
              <div className="text-center py-8 text-slate-500 font-mono text-xs">
                No active bounties detected. Play a game to synchronize!
              </div>
            ) : (
              bounties.map((bounty) => {
                const progressPct = Math.min(100, Math.floor((bounty.current / bounty.target) * 100));

                return (
                  <div
                    key={bounty.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      bounty.isClaimed
                        ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
                        : bounty.isCompleted
                        ? 'bg-cyan-950/30 border-cyan-400/60 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="text-xl mt-0.5">{bounty.icon}</span>
                        <div>
                          <h4 className="text-sm font-bold font-mono text-white">
                            {bounty.title}
                          </h4>
                          <p className="text-xs text-slate-400 font-sans mt-0.5">
                            {bounty.description}
                          </p>

                          {/* Rewards tags */}
                          <div className="flex items-center gap-2 mt-2">
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                              <Coins className="w-3 h-3 text-amber-400" />
                              +{bounty.rewardCredits}
                            </span>
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold">
                              <Zap className="w-3 h-3 text-indigo-400" />
                              +{bounty.rewardXp} XP
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div>
                        {bounty.isClaimed ? (
                          <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-xs font-mono font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            CLAIMED
                          </span>
                        ) : bounty.isCompleted ? (
                          <button
                            id={`btn-claim-${bounty.id}`}
                            onClick={() => handleClaim(bounty)}
                            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-black font-mono text-xs font-black shadow-[0_0_12px_rgba(6,182,212,0.4)] hover:brightness-110 active:scale-95 transition-all"
                          >
                            <Award className="w-3.5 h-3.5" />
                            CLAIM
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 rounded bg-slate-800/80 text-slate-400 font-mono text-xs">
                            {bounty.current} / {bounty.target}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {!bounty.isClaimed && (
                      <div className="mt-3">
                        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              bounty.isCompleted ? 'bg-cyan-400' : 'bg-slate-500'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Bounties rotate every 24 hours
            </span>
            <span className="text-slate-400">
              {bounties.filter((b) => b.isClaimed).length} / {bounties.length} Completed
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
