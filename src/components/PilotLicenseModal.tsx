import React, { useState } from 'react';
import { PlayerProfile, PilotTrophy } from '../types';
import { calculatePilotRank, evaluateTrophies, TITLE_MILESTONES, getXpRequiredForLevel } from '../game/pilotRank';
import { synth } from '../audio/synthEngine';
import {
  Award,
  Shield,
  Zap,
  Star,
  Sparkles,
  X,
  Flame,
  CheckCircle2,
  Trophy,
  Coins,
  ChevronRight,
  Edit3,
  Check,
  Radio,
  Lock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PilotLicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onClaimTrophy?: (trophyId: string, credits: number, xp: number) => void;
  onUpdateCallsign?: (callsign: string) => void;
  triggerHaptic: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

export const PilotLicenseModal: React.FC<PilotLicenseModalProps> = ({
  isOpen,
  onClose,
  profile,
  onClaimTrophy,
  onUpdateCallsign,
  triggerHaptic,
}) => {
  const [activeTab, setActiveTab] = useState<'license' | 'trophies'>('license');
  const [isEditingCallsign, setIsEditingCallsign] = useState(false);
  const [callsignInput, setCallsignInput] = useState(profile.callsign || 'VIPER-7');
  const [selectedTrophy, setSelectedTrophy] = useState<PilotTrophy | null>(null);

  if (!isOpen) return null;

  const pilotRank = calculatePilotRank(profile.pilotXp || 0, profile.id);
  const trophies = evaluateTrophies(profile);
  const unlockedCount = trophies.filter((t) => t.isUnlocked).length;

  const handleSaveCallsign = () => {
    const trimmed = callsignInput.trim().toUpperCase().slice(0, 14);
    if (trimmed && onUpdateCallsign) {
      onUpdateCallsign(trimmed);
      synth.playPowerUpCollect();
      triggerHaptic('medium');
    }
    setIsEditingCallsign(false);
  };

  const handleClaim = (trophy: PilotTrophy) => {
    if (!trophy.isUnlocked || trophy.isClaimed) return;
    synth.playTrophyUnlock();
    triggerHaptic('double');
    if (onClaimTrophy) {
      onClaimTrophy(trophy.id, trophy.rewardCredits, trophy.rewardXp);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-slate-950 border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden"
        >
          {/* Top Bar */}
          <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black tracking-wider text-white font-mono">
                    SYNTHARK PILOT CORPS
                  </h2>
                  <span className="px-2 py-0.5 text-[10px] font-bold font-mono uppercase rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                    VERIFIED
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Official Sector Clearance & Holographic Hall of Valor
                </p>
              </div>
            </div>

            <button
              id="btn-close-pilot-license"
              onClick={() => {
                synth.playButtonClick();
                onClose();
              }}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-800 bg-slate-900/50 p-1.5 gap-1.5">
            <button
              id="tab-pilot-license"
              onClick={() => {
                synth.playButtonClick();
                setActiveTab('license');
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                activeTab === 'license'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Shield className="w-4 h-4" />
              Pilot Flight License
            </button>
            <button
              id="tab-trophy-cabinet"
              onClick={() => {
                synth.playButtonClick();
                setActiveTab('trophies');
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                activeTab === 'trophies'
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-[0_0_20px_rgba(236,72,153,0.4)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Holographic Trophies ({unlockedCount}/{trophies.length})
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar space-y-6">
            {activeTab === 'license' ? (
              <div className="space-y-6">
                {/* Futuristic Pilot License Card */}
                <div className="relative rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-slate-900 via-indigo-950/80 to-slate-950 border-2 border-cyan-500/50 shadow-[0_0_35px_rgba(6,182,212,0.2)] overflow-hidden">
                  {/* Holographic Watermark Pattern */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.04)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
                  <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-cyan-500/20">
                    <div className="flex items-center gap-4">
                      {/* Avatar with glowing ring */}
                      <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border-2 border-cyan-400 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                        {profile.avatar || '🕹️'}
                        <div className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded bg-cyan-500 text-[10px] font-black font-mono text-slate-950">
                          L{pilotRank.rankLevel}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-mono">{pilotRank.badge}</span>
                          <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
                            {pilotRank.rankTitle}
                          </span>
                        </div>

                        {/* Callsign Editor */}
                        <div className="flex items-center gap-2 mt-0.5">
                          {isEditingCallsign ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                id="input-callsign"
                                type="text"
                                maxLength={14}
                                value={callsignInput}
                                onChange={(e) => setCallsignInput(e.target.value)}
                                className="px-2 py-0.5 text-base font-black font-mono text-white bg-slate-800 border border-cyan-400 rounded focus:outline-none focus:ring-1 focus:ring-cyan-300"
                              />
                              <button
                                id="btn-save-callsign"
                                onClick={handleSaveCallsign}
                                className="p-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-black font-mono text-white tracking-wide">
                                {profile.callsign || 'VIPER-7'}
                              </h3>
                              <button
                                id="btn-edit-callsign"
                                onClick={() => {
                                  synth.playButtonClick();
                                  setIsEditingCallsign(true);
                                }}
                                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <p className="text-[11px] font-mono text-slate-400">
                          ID: <span className="text-cyan-300 font-bold">{pilotRank.callsignCode}</span> • Sector Clearance Alpha
                        </p>
                      </div>
                    </div>

                    {/* Store Discount Perk Badge */}
                    <div className="px-3.5 py-2 rounded-xl bg-cyan-950/60 border border-cyan-400/40 flex flex-col items-center">
                      <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                        Black Market Perk
                      </span>
                      <span className="text-sm font-black font-mono text-white">
                        {pilotRank.discountPct > 0 ? `-${pilotRank.discountPct}% OFF STORE` : 'NO DISCOUNT'}
                      </span>
                    </div>
                  </div>

                  {/* XP Progress to next Rank */}
                  <div className="mt-5 space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">
                        XP Progression ({pilotRank.currentXp.toLocaleString()} / {pilotRank.xpForNextLevel.toLocaleString()} XP)
                      </span>
                      <span className="text-cyan-300 font-bold">{pilotRank.progressPct}%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pilotRank.progressPct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-pink-500"
                      />
                    </div>
                  </div>

                  {/* Flight Career Matrix */}
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-5 border-t border-slate-800/80">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Total Bricks</span>
                      <span className="text-lg font-black font-mono text-cyan-400">
                        {profile.totalBricksDestroyed.toLocaleString()}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Top Streak</span>
                      <span className="text-lg font-black font-mono text-pink-400">
                        {profile.highestStreak}x
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Max Sector</span>
                      <span className="text-lg font-black font-mono text-amber-400">
                        SECTOR {profile.highestArcadeLevel || 1}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">👾 Invaders PB</span>
                      <span className="text-lg font-black font-mono text-emerald-400">
                        {(profile.highScores.invaders || 0).toLocaleString()}
                      </span>
                      <span className="text-[9px] font-mono text-emerald-300/80">Wave {profile.highestInvadersWave || 1}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">🛸 UFOs Downed</span>
                      <span className="text-lg font-black font-mono text-rose-400">
                        {(profile.mothershipsDestroyed || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Power-Ups</span>
                      <span className="text-lg font-black font-mono text-purple-400">
                        {profile.powerUpsCollected.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pilot Corps Tier Ranking Matrix (Levels 1 to 999 with Unlocks Every 50 Levels) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase flex items-center gap-2">
                      <Award className="w-4 h-4 text-cyan-400" />
                      Prestige Title Hierarchy (Every 50 Levels to 999)
                    </h3>
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                      CURRENT: LVL {pilotRank.rankLevel} / 999
                    </span>
                  </div>

                  {/* Next Title Milestone Banner */}
                  {pilotRank.nextTitleUnlockLevel && pilotRank.nextTitleUnlockLevel <= 999 && pilotRank.rankLevel < 999 && (
                    <div className="p-3 rounded-xl bg-gradient-to-r from-purple-950/70 via-slate-900 to-cyan-950/70 border border-purple-500/40 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                        <div>
                          <div className="text-[11px] font-mono font-bold text-white">
                            NEXT TITLE UNLOCK: <span className="text-pink-400">{pilotRank.nextTitleName}</span>
                          </div>
                          <div className="text-[9px] font-mono text-slate-400">
                            Unlocks at Level {pilotRank.nextTitleUnlockLevel} ({pilotRank.nextTitleUnlockLevel - pilotRank.rankLevel} levels to go)
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-cyan-300 px-2 py-1 rounded bg-cyan-950 border border-cyan-500/40">
                        TARGET: LVL {pilotRank.nextTitleUnlockLevel}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {TITLE_MILESTONES.map((tier) => {
                      const isReached = pilotRank.rankLevel >= tier.unlockLevel;
                      const isCurrent = (pilotRank.highestTitleLevel || 1) === tier.unlockLevel;
                      const xpForTier = getXpRequiredForLevel(tier.unlockLevel);

                      return (
                        <div
                          key={tier.unlockLevel}
                          className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                            isCurrent
                              ? 'bg-cyan-950/50 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                              : isReached
                              ? 'bg-slate-900/70 border-slate-700 text-slate-300'
                              : 'bg-slate-950/60 border-slate-900 text-slate-600 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-xl shrink-0">{tier.badge}</span>
                            <div className="min-w-0">
                              <div className="text-xs font-mono font-bold truncate">
                                LVL {tier.unlockLevel}: {tier.title}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400 truncate">
                                {tier.tagline} • {xpForTier.toLocaleString()} XP
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0 ml-2">
                            <span className="text-[10px] font-mono font-bold text-cyan-300 block">
                              {tier.perkDescription}
                            </span>
                            {isCurrent ? (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                                ACTIVE
                              </span>
                            ) : isReached ? (
                              <span className="text-[9px] font-mono text-emerald-400">UNLOCKED</span>
                            ) : (
                              <span className="text-[9px] font-mono text-slate-600">LOCKED</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Holographic Trophy Cabinet */
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/50 via-slate-900 to-indigo-950/50 border border-purple-500/30 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black font-mono text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-pink-400" />
                      3D HOLOGRAPHIC TROPHY VAULT
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">
                      Showcase of rare accomplishments with massive bounty rewards
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-lg font-black text-pink-400">{unlockedCount}</span>
                    <span className="text-xs text-slate-500"> / {trophies.length}</span>
                  </div>
                </div>

                {/* Grid of 3D Holographic Trophies */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {trophies.map((trophy) => {
                    const isUnlocked = trophy.isUnlocked;
                    const isClaimed = trophy.isClaimed;

                    return (
                      <motion.div
                        key={trophy.id}
                        whileHover={{ scale: 1.02 }}
                        className={`relative rounded-2xl p-4 flex flex-col justify-between border transition-all ${
                          isUnlocked
                            ? 'bg-slate-900/90 border-pink-500/40 shadow-[0_0_20px_rgba(236,72,153,0.15)]'
                            : 'bg-slate-950/80 border-slate-800/80 opacity-60'
                        }`}
                      >
                        {/* Holographic Glowing Pedestal */}
                        <div className="flex flex-col items-center text-center pt-2 pb-4">
                          <div
                            className={`relative w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-3 transition-transform ${
                              isUnlocked
                                ? 'bg-gradient-to-b from-slate-800 to-purple-950 border-2 border-pink-400 shadow-[0_0_25px_rgba(236,72,153,0.3)] animate-bounce-slow'
                                : 'bg-slate-900 border border-slate-800 grayscale'
                            }`}
                          >
                            {trophy.icon}
                            {!isUnlocked && (
                              <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                                <Lock className="w-6 h-6 text-slate-500" />
                              </div>
                            )}
                          </div>

                          <span className="text-[10px] font-mono uppercase tracking-widest text-pink-400 font-bold">
                            {trophy.subtitle}
                          </span>
                          <h4 className="text-sm font-black font-mono text-white mt-0.5">
                            {trophy.title}
                          </h4>
                          <p className="text-xs text-slate-400 font-mono mt-1 leading-snug">
                            {trophy.description}
                          </p>
                        </div>

                        {/* Requirements & Reward Payout */}
                        <div className="pt-3 border-t border-slate-800/80 space-y-2">
                          <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                            <span>Requirement:</span>
                            <span className="text-slate-300 font-bold">{trophy.requirement}</span>
                          </div>

                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-amber-400 flex items-center gap-1 font-bold">
                              <Coins className="w-3.5 h-3.5" /> +{trophy.rewardCredits}
                            </span>
                            <span className="text-cyan-400 flex items-center gap-1 font-bold">
                              <Zap className="w-3.5 h-3.5" /> +{trophy.rewardXp} XP
                            </span>
                          </div>

                          {/* Claim / Status Button */}
                          {isUnlocked ? (
                            isClaimed ? (
                              <div className="w-full py-2 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-400 text-xs font-mono font-bold flex items-center justify-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                CLAIMED
                              </div>
                            ) : (
                              <button
                                id={`btn-claim-trophy-${trophy.id}`}
                                onClick={() => handleClaim(trophy)}
                                className="w-full py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-mono text-xs font-black uppercase tracking-wider shadow-[0_0_15px_rgba(236,72,153,0.4)] flex items-center justify-center gap-1.5 transition-all"
                              >
                                <Sparkles className="w-4 h-4" />
                                CLAIM TROPHY
                              </button>
                            )
                          ) : (
                            <div className="w-full py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 text-xs font-mono font-bold flex items-center justify-center gap-1.5">
                              <Lock className="w-3.5 h-3.5" />
                              LOCKED
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
