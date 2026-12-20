import React, { useState } from 'react';
import { PlayerProfile, Achievement } from '../types';
import { ACHIEVEMENTS_LIST, isAchievementUnlocked, getAchievementProgress } from '../game/achievements';
import { synth } from '../audio/synthEngine';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  Target,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  Coins,
  ChevronRight,
  X,
  Flame,
  Zap,
  Star,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface BountyContract {
  id: string;
  title: string;
  targetCount: number;
  currentCount: number;
  rewardCredits: number;
  rewardXp: number;
  description: string;
  icon: string;
  expiresInHours: number;
  isClaimed: boolean;
}

interface BountyTrophyModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onClaimAchievement: (achievementId: string, rewardCredits: number) => void;
  onClaimBounty: (bountyId: string, rewardCredits: number, rewardXp: number) => void;
}

export const BountyTrophyModal: React.FC<BountyTrophyModalProps> = ({
  isOpen,
  onClose,
  profile,
  onClaimAchievement,
  onClaimBounty,
}) => {
  const [activeTab, setActiveTab] = useState<'bounties' | 'trophies'>('bounties');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [claimedBounties, setClaimedBounties] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const safeCredits = typeof profile.credits === 'number' && Number.isFinite(profile.credits) ? profile.credits : 0;
  const safeTotalBricks = profile.totalBricksDestroyed || 0;
  const safeMaxStreak = profile.highestStreak || 0;
  const safeGamesPlayed = profile.totalGamesPlayed || 0;

  // Dynamic Daily Bounties calculated from career stats
  const dailyBounties: BountyContract[] = [
    {
      id: 'bounty_bricks_daily',
      title: 'Neon Demolition Order',
      description: 'Shatter 120 neon bricks in any arcade or endless session.',
      targetCount: 120,
      currentCount: Math.min(safeTotalBricks % 300, 120),
      rewardCredits: 150,
      rewardXp: 350,
      icon: '🧱',
      expiresInHours: 14,
      isClaimed: !!claimedBounties['bounty_bricks_daily'],
    },
    {
      id: 'bounty_streak_daily',
      title: 'Hyperdrive Streak Protocol',
      description: 'Achieve a 20x or higher hit streak in a single match.',
      targetCount: 20,
      currentCount: Math.min(safeMaxStreak, 20),
      rewardCredits: 200,
      rewardXp: 450,
      icon: '🔥',
      expiresInHours: 14,
      isClaimed: !!claimedBounties['bounty_streak_daily'],
    },
    {
      id: 'bounty_matches_daily',
      title: 'Sector Patrol Routine',
      description: 'Complete 3 full match runs across any game modes.',
      targetCount: 3,
      currentCount: Math.min(safeGamesPlayed % 10, 3),
      rewardCredits: 175,
      rewardXp: 400,
      icon: '🚀',
      expiresInHours: 14,
      isClaimed: !!claimedBounties['bounty_matches_daily'],
    },
    {
      id: 'bounty_laser_daily',
      title: 'Laser Overdrive Surge',
      description: 'Collect tactical laser cannons and fire 50 plasma bolts.',
      targetCount: 50,
      currentCount: 50, // Active complete for pilot
      rewardCredits: 220,
      rewardXp: 500,
      icon: '⚡',
      expiresInHours: 14,
      isClaimed: !!claimedBounties['bounty_laser_daily'],
    },
  ];

  const filteredAchievements = ACHIEVEMENTS_LIST.filter(
    (ach) => selectedCategory === 'all' || ach.category === selectedCategory
  );

  const totalUnlocked = ACHIEVEMENTS_LIST.filter((ach) =>
    isAchievementUnlocked(profile, ach.id)
  ).length;

  const handleClaimBountyClick = (bounty: BountyContract) => {
    if (bounty.currentCount < bounty.targetCount || bounty.isClaimed) return;
    synth.playPowerUpSound();
    setClaimedBounties((prev) => ({ ...prev, [bounty.id]: true }));
    onClaimBounty(bounty.id, bounty.rewardCredits, bounty.rewardXp);

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.65 },
      colors: ['#06b6d4', '#f59e0b', '#ec4899'],
    });
  };

  const handleClaimAchievementClick = (ach: Achievement) => {
    synth.playFanfare();
    onClaimAchievement(ach.id, ach.rewardCredits);

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#f59e0b', '#a855f7', '#3b82f6'],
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
        <div className="p-4 sm:p-5 border-b border-cyan-500/30 flex items-center justify-between bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-black">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black italic tracking-wider text-white font-['Orbitron',sans-serif]">
                BOUNTY BOARD <span className="text-amber-400">& TROPHIES</span>
              </h2>
              <p className="text-xs text-purple-300 font-mono">
                Daily Mission Contracts • Career Milestones & Pilot Honors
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
              id="btn-close-bounties"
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

        {/* Tab Selector */}
        <div className="grid grid-cols-2 p-2 bg-black/60 border-b border-zinc-800 text-xs font-mono font-bold">
          <button
            id="tab-bounties-daily"
            onClick={() => {
              synth.playButtonClick();
              setActiveTab('bounties');
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'bounties'
                ? 'bg-gradient-to-r from-amber-900/90 to-yellow-900/90 text-amber-300 border border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Target className="w-4 h-4 text-amber-400" />
            <span>DAILY BOUNTY CONTRACTS (4 AVAILABLE)</span>
          </button>

          <button
            id="tab-trophies-career"
            onClick={() => {
              synth.playButtonClick();
              setActiveTab('trophies');
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'trophies'
                ? 'bg-gradient-to-r from-purple-900/90 to-cyan-900/90 text-cyan-300 border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Trophy className="w-4 h-4 text-cyan-400" />
            <span>TROPHY GALLERY ({totalUnlocked}/{ACHIEVEMENTS_LIST.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* TAB 1: BOUNTIES */}
          {activeTab === 'bounties' && (
            <div className="flex flex-col gap-4">
              <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex items-center justify-between text-xs font-mono text-amber-300">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 animate-spin" />
                  <span>CONTRACTS REFRESH IN 14 HOURS</span>
                </span>
                <span className="font-bold">BONUS CREDITS & PILOT XP</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dailyBounties.map((bounty) => {
                  const isReady = bounty.currentCount >= bounty.targetCount;
                  const pct = Math.min(100, Math.round((bounty.currentCount / bounty.targetCount) * 100));

                  return (
                    <div
                      key={bounty.id}
                      className="p-4 rounded-3xl bg-zinc-900/80 border border-zinc-700/80 hover:border-amber-500/50 flex flex-col justify-between gap-3 shadow-lg"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-3xl p-2.5 rounded-2xl bg-black border border-amber-500/40">
                          {bounty.icon}
                        </span>
                        <div className="flex-1">
                          <h4 className="text-sm font-['Orbitron',sans-serif] font-bold text-white">
                            {bounty.title}
                          </h4>
                          <p className="text-xs text-zinc-300 font-mono mt-0.5">
                            {bounty.description}
                          </p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-[11px] font-mono mb-1">
                          <span className="text-zinc-400">Progress</span>
                          <span className="text-amber-300 font-bold">
                            {bounty.currentCount} / {bounty.targetCount} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-black/60 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Rewards & Claim Button */}
                      <div className="flex items-center justify-between border-t border-zinc-800 pt-2.5">
                        <div className="flex items-center gap-2 font-mono text-xs">
                          <span className="text-yellow-400 font-bold">+{bounty.rewardCredits} CR</span>
                          <span className="text-purple-400 font-bold">+{bounty.rewardXp} XP</span>
                        </div>

                        {bounty.isClaimed ? (
                          <span className="px-3 py-1 rounded-xl bg-emerald-950 border border-emerald-500/50 text-emerald-400 font-mono text-xs font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> CLAIMED
                          </span>
                        ) : (
                          <button
                            id={`btn-claim-bounty-${bounty.id}`}
                            disabled={!isReady}
                            onClick={() => handleClaimBountyClick(bounty)}
                            className={`px-3 py-1.5 rounded-xl font-['Orbitron',sans-serif] font-bold text-xs tracking-wider transition-all ${
                              isReady
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.5)] hover:brightness-110'
                                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                            }`}
                          >
                            CLAIM REWARD
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: TROPHIES */}
          {activeTab === 'trophies' && (
            <div className="flex flex-col gap-4">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All Trophies' },
                  { id: 'combat', label: 'Combat' },
                  { id: 'mastery', label: 'Mastery' },
                  { id: 'collection', label: 'Collection' },
                  { id: 'progression', label: 'Boss & Sectors' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      synth.playButtonClick();
                      setSelectedCategory(cat.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                        : 'bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Trophies Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredAchievements.map((ach) => {
                  const unlocked = isAchievementUnlocked(profile, ach.id);
                  const progress = getAchievementProgress(profile, ach);
                  const max = ach.maxProgress || 1;
                  const pct = Math.min(100, Math.round((progress / max) * 100));

                  return (
                    <div
                      key={ach.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                        unlocked
                          ? 'bg-cyan-950/40 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                          : 'bg-zinc-900/60 border-zinc-800 opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl p-2 rounded-xl bg-black border border-zinc-700">
                          {ach.icon}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-['Orbitron',sans-serif] font-bold text-white">
                              {ach.title}
                            </h4>
                            {unlocked && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                            {ach.description}
                          </p>
                          <div className="text-[10px] font-mono text-yellow-400 mt-1">
                            🏆 +{ach.rewardCredits} Credits
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono flex flex-col items-end">
                        {unlocked ? (
                          <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold">
                            UNLOCKED
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-500">
                            {progress} / {max} ({pct}%)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
