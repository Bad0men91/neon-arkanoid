import React, { useState } from 'react';
import { PlayerProfile, Achievement } from '../types';
import { ACHIEVEMENTS_LIST, getAchievementCurrentProgress } from '../game/achievements';
import { synth } from '../audio/synthEngine';
import { Trophy, CheckCircle2, Lock, ArrowLeft, Zap, Coins, Flame, Award, Shield, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface AchievementsViewProps {
  profile: PlayerProfile;
  onBack: () => void;
  triggerHaptic?: (type: 'light' | 'medium' | 'heavy') => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  profile,
  onBack,
  triggerHaptic,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'combat' | 'progression' | 'mastery' | 'collection'
  >('all');

  const unlockedSet = new Set(profile.unlockedAchievements || []);
  const totalCompleted = ACHIEVEMENTS_LIST.filter((a) => unlockedSet.has(a.id)).length;
  const totalEarnedCredits = ACHIEVEMENTS_LIST.filter((a) => unlockedSet.has(a.id)).reduce(
    (sum, a) => sum + a.rewardCredits,
    0
  );

  const filteredAchievements = ACHIEVEMENTS_LIST.filter((a) => {
    if (selectedCategory === 'all') return true;
    return a.category === selectedCategory;
  });

  const percentComplete =
    Math.round(((totalCompleted || 0) / Math.max(1, ACHIEVEMENTS_LIST.length)) * 100) || 0;

  return (
    <div className="relative w-full h-full bg-black text-white flex flex-col justify-between select-none font-['Rajdhani',sans-serif] overflow-y-auto">
      {/* Top Header */}
      <div className="z-20 sticky top-0 flex items-center justify-between px-6 py-4 bg-purple-950/85 backdrop-blur-md border-b border-purple-500/30">
        <button
          id="btn-achievements-back"
          onClick={() => {
            synth.playButtonClick();
            triggerHaptic?.('light');
            onBack();
          }}
          className="flex items-center gap-1.5 text-xs font-mono font-bold text-purple-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> MENU
        </button>

        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400 animate-pulse" />
          <h2 className="text-xl font-black font-['Orbitron',sans-serif] text-cyan-300 tracking-wider">
            ACHIEVEMENTS
          </h2>
        </div>

        {/* Total Earned Credits from Achievements */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-950/80 border border-yellow-500/50 rounded-full">
          <Coins className="w-4 h-4 text-yellow-400" />
          <span className="font-['Orbitron',sans-serif] font-bold text-xs text-yellow-300">
            {(Number.isFinite(profile?.credits) ? profile.credits : 250).toLocaleString()} CREDITS
          </span>
        </div>
      </div>

      {/* Hero Summary Card */}
      <div className="px-6 pt-5 pb-3 max-w-2xl mx-auto w-full">
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/90 via-indigo-950/80 to-cyan-950/90 border border-cyan-400/40 shadow-[0_0_25px_rgba(6,182,212,0.2)]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <Award className="w-6 h-6 text-yellow-400" />
              <div>
                <h3 className="font-['Orbitron',sans-serif] font-bold text-sm text-white">
                  PILOT MERIT PROTOCOL
                </h3>
                <p className="text-xs text-purple-300 font-mono">
                  {totalCompleted} of {ACHIEVEMENTS_LIST.length} Badges Unlocked ({percentComplete}%)
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs font-mono text-cyan-300">TOTAL BOUNTY</div>
              <div className="font-['Orbitron',sans-serif] font-black text-sm text-yellow-300 flex items-center gap-1 justify-end">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> +{totalEarnedCredits} CREDITS
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-purple-950 rounded-full overflow-hidden border border-purple-500/40">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentComplete}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-400 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="px-6 py-2 flex gap-2 overflow-x-auto max-w-2xl mx-auto w-full">
        {(
          [
            { id: 'all', label: 'ALL MERITS' },
            { id: 'progression', label: 'CAMPAIGN' },
            { id: 'combat', label: 'COMBAT' },
            { id: 'mastery', label: 'MASTERY' },
            { id: 'collection', label: 'ARMORY' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            id={`tab-achievements-${tab.id}`}
            onClick={() => {
              synth.playButtonClick();
              triggerHaptic?.('light');
              setSelectedCategory(tab.id);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-['Orbitron',sans-serif] tracking-wider transition-all whitespace-nowrap ${
              selectedCategory === tab.id
                ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-white/30'
                : 'bg-purple-950/60 text-purple-300 border border-purple-500/30 hover:bg-purple-900/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Achievements List */}
      <div className="px-6 py-4 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-w-2xl mx-auto pb-12">
          {filteredAchievements.map((ach) => {
            const isUnlocked = unlockedSet.has(ach.id);
            const rawProgress = getAchievementCurrentProgress(profile, ach);
            const curProgress = Number.isFinite(rawProgress) ? rawProgress : 0;
            const maxProg = Number.isFinite(ach.maxProgress) && ach.maxProgress > 0 ? ach.maxProgress : 1;
            const progressRatio = Math.min(1, Math.max(0, curProgress / maxProg));
            const progressPercent = Math.round(progressRatio * 100) || 0;

            return (
              <motion.div
                key={ach.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isUnlocked
                    ? 'bg-gradient-to-br from-purple-950/90 via-slate-950/80 to-cyan-950/80 border-cyan-400/80 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                    : 'bg-slate-950/70 border-slate-800/80 opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl border ${
                          isUnlocked
                            ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                            : 'bg-slate-900 border-slate-700 text-slate-500'
                        }`}
                      >
                        {ach.icon}
                      </div>

                      <div>
                        <h4
                          className={`font-['Orbitron',sans-serif] font-bold text-sm ${
                            isUnlocked ? 'text-white' : 'text-slate-300'
                          }`}
                        >
                          {ach.title}
                        </h4>
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            ach.category === 'combat'
                              ? 'bg-red-950 text-red-400 border border-red-800'
                              : ach.category === 'progression'
                              ? 'bg-purple-950 text-purple-400 border border-purple-800'
                              : ach.category === 'mastery'
                              ? 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                              : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          }`}
                        >
                          {ach.category}
                        </span>
                      </div>
                    </div>

                    {/* Reward Badge */}
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-950/60 border border-yellow-500/40 text-yellow-300 text-[11px] font-mono font-bold">
                      <Coins className="w-3 h-3 text-yellow-400" />
                      +{ach.rewardCredits}
                    </div>
                  </div>

                  <p className="text-xs text-purple-200/80 font-mono mb-3 leading-relaxed">
                    {ach.description}
                  </p>
                </div>

                {/* Bottom Status & Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className={isUnlocked ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
                      {isUnlocked ? (
                        <span className="flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> UNLOCKED
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Lock className="w-3 h-3 text-slate-500" /> IN PROGRESS
                        </span>
                      )}
                    </span>

                    <span className="text-purple-300">
                      {isUnlocked
                        ? '100%'
                        : `${curProgress} / ${ach.maxProgress} (${progressPercent}%)`}
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isUnlocked
                          ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                          : 'bg-purple-600'
                      }`}
                      style={{ width: `${isUnlocked ? 100 : progressPercent}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
