import React from 'react';
import { GameMode, PlayerProfile, DailyChallenge } from '../types';
import { calculatePilotRank } from '../game/pilotRank';
import { MainMenuBackground } from './MainMenuBackground';
import {
  Play,
  Flame,
  Trophy,
  ShoppingBag,
  Settings,
  Users,
  Sparkles,
  Zap,
  Coins,
  Award,
  Target,
  Skull,
  Shield,
  Disc3,
  Crosshair,
  Gamepad2,
  Infinity,
} from 'lucide-react';
import { motion } from 'motion/react';
import { synth } from '../audio/synthEngine';

interface MainMenuViewProps {
  profile: PlayerProfile;
  dailyChallenge: DailyChallenge | null;
  onSelectMode: (mode: GameMode) => void;
  onOpenStore: () => void;
  onOpenAchievements: () => void;
  onOpenLeaderboard: () => void;
  onOpenTutorial: () => void;
  onOpenProfile: () => void;
  onOpenBounties: () => void;
  onOpenPilotLicense: () => void;
  onOpenPilotSpecialization?: () => void;
  onOpenPlayers: () => void;
  onOpenAugments: () => void;
  onOpenSquads: () => void;
  onOpenSynth: () => void;
  onOpenSquadRaid?: () => void;
}

export const MainMenuView: React.FC<MainMenuViewProps> = ({
  profile,
  dailyChallenge,
  onSelectMode,
  onOpenStore,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenProfile,
  onOpenBounties,
  onOpenPilotLicense,
  onOpenPilotSpecialization,
  onOpenPlayers,
  onOpenAugments,
  onOpenSquads,
  onOpenSynth,
}) => {
  const unlockedCount = (profile.unlockedAchievements || []).length;
  const pilotRank = calculatePilotRank(profile.pilotXp || 0);

  const claimableBountiesCount = (profile.bounties || []).filter(
    (b) => b.isCompleted && !b.isClaimed
  ).length;

  const activeAugmentsCount = Object.values(profile.augments || {}).reduce<number>(
    (sum, lvl) => sum + Number(lvl || 0),
    0
  );

  const safeCredits =
    typeof profile?.credits === 'number' && Number.isFinite(profile.credits) && !isNaN(profile.credits)
      ? Math.max(0, Math.floor(profile.credits))
      : 50;

  return (
    <div className="relative w-full h-full bg-slate-950 text-white flex flex-col justify-between p-3 sm:p-5 select-none font-['Rajdhani',sans-serif] overflow-y-auto">
      {/* Dynamic Synthwave VFX Background Canvas */}
      <MainMenuBackground equippedTheme={profile.equippedTheme} />

      {/* Top Status Bar */}
      <div className="z-10 flex items-center justify-between w-full max-w-xl mx-auto gap-2 flex-wrap">
        {/* Pilot License Badge Button */}
        <button
          id="btn-menu-pilot-license"
          onClick={() => {
            synth.playButtonClick();
            onOpenPilotLicense();
          }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 backdrop-blur-md border border-cyan-400/60 hover:bg-cyan-900/80 shadow-[0_0_12px_rgba(6,182,212,0.3)] transition-all flex-shrink-0"
        >
          <span className="text-base">{pilotRank.badge}</span>
          <div className="text-left">
            <span className="text-xs font-mono font-black text-cyan-300 block leading-tight">
              {profile.callsign || profile.playerName}
            </span>
            <span className="text-[9px] font-mono text-cyan-400 font-bold block leading-tight">
              PILOT L{pilotRank.rankLevel} • {pilotRank.rankTitle}
            </span>
          </div>
        </button>

        {/* Procedural Synth & Jukebox */}
        <button
          id="btn-menu-synth-top"
          onClick={() => {
            synth.playButtonClick();
            onOpenSynth();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-pink-950/80 backdrop-blur-md border border-pink-400/60 rounded-full hover:border-pink-300 shadow-[0_0_10px_rgba(236,72,153,0.3)] transition-all flex-shrink-0"
        >
          <Disc3 className="w-3.5 h-3.5 text-pink-400 animate-spin" />
          <span className="font-mono text-xs text-pink-200 font-bold">SYNTH JUKEBOX</span>
        </button>

        {/* Squads Guild Hub */}
        <button
          id="btn-menu-squads-top"
          onClick={() => {
            synth.playButtonClick();
            onOpenSquads();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-950/80 backdrop-blur-md border border-cyan-400/60 rounded-full hover:border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)] transition-all flex-shrink-0"
        >
          <Users className="w-3.5 h-3.5 text-cyan-300" />
          <span className="font-mono text-xs text-cyan-200 font-bold">SQUADS</span>
          {profile.squadId && (
            <span className="px-1.5 py-0.2 rounded-full bg-cyan-500 text-[9px] font-mono font-bold text-black">
              ACTIVE
            </span>
          )}
        </button>

        {/* Credits Counter */}
        <button
          id="btn-menu-credits-store"
          onClick={() => {
            synth.playButtonClick();
            onOpenStore();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-950/80 backdrop-blur-md border border-yellow-500/50 rounded-full hover:bg-yellow-900/60 transition-all flex-shrink-0"
        >
          <Coins className="w-4 h-4 text-yellow-400" />
          <span className="font-['Orbitron',sans-serif] font-bold text-xs text-yellow-300">
            {safeCredits.toLocaleString()} CR
          </span>
        </button>
      </div>

      {/* Hero Title */}
      <div className="z-10 text-center my-1.5">
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-block"
        >
          <h1 className="text-3xl sm:text-5xl font-black italic tracking-tighter bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-300 bg-clip-text text-transparent drop-shadow-[0_2px_16px_rgba(236,72,153,0.7)] font-['Orbitron',sans-serif]">
            NEON ARKANOID
          </h1>
          <div className="text-[11px] sm:text-xs tracking-[0.3em] font-mono text-pink-400 font-bold -mt-0.5">
            BY SYNTHARK • 2P CO-OP & ENDLESS SUITE
          </div>
        </motion.div>
      </div>

      {/* Meta Progression Quick Strip */}
      <div className="z-10 max-w-xl mx-auto w-full grid grid-cols-2 sm:grid-cols-4 gap-2 my-1">
        {/* Cyber Augments */}
        <button
          id="btn-menu-augments-banner"
          onClick={() => {
            synth.playButtonClick();
            onOpenAugments();
          }}
          className="p-2 rounded-2xl bg-cyan-950/80 backdrop-blur-md border border-cyan-500/50 hover:border-cyan-300 flex items-center justify-center gap-2 group transition-all shadow-[0_0_12px_rgba(6,182,212,0.2)]"
        >
          <Zap className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <span className="text-[11px] font-['Orbitron',sans-serif] font-bold text-cyan-200 block leading-tight">
              AUGMENTS
            </span>
            <span className="text-[9px] font-mono text-cyan-400 block leading-tight">
              {activeAugmentsCount > 0 ? `${activeAugmentsCount} Active` : 'Tech Tree'}
            </span>
          </div>
        </button>

        {/* Pilot Specialization RPG Classes & Perk Tree */}
        <button
          id="btn-menu-pilot-spec-banner"
          onClick={() => {
            synth.playButtonClick();
            onOpenPilotSpecialization?.();
          }}
          className="p-2 rounded-2xl bg-indigo-950/80 backdrop-blur-md border border-indigo-500/50 hover:border-indigo-300 flex items-center justify-center gap-2 group transition-all shadow-[0_0_12px_rgba(99,102,241,0.25)]"
        >
          <Shield className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <span className="text-[11px] font-['Orbitron',sans-serif] font-bold text-indigo-200 block leading-tight">
              PILOT CLASS
            </span>
            <span className="text-[9px] font-mono text-indigo-400 block leading-tight capitalize">
              {profile.pilotClass || 'Striker'} • Perks
            </span>
          </div>
        </button>

        {/* Bounty Board */}
        <button
          id="btn-menu-bounties-banner"
          onClick={() => {
            synth.playButtonClick();
            onOpenBounties();
          }}
          className="relative p-2 rounded-2xl bg-purple-950/80 backdrop-blur-md border border-pink-500/50 hover:border-pink-300 flex items-center justify-center gap-2 group transition-all shadow-[0_0_12px_rgba(236,72,153,0.2)]"
        >
          <Target className="w-4 h-4 text-pink-400 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <span className="text-[11px] font-['Orbitron',sans-serif] font-bold text-pink-200 block leading-tight">
              BOUNTIES
            </span>
            <span className="text-[9px] font-mono text-pink-400 block leading-tight">
              Daily Ops
            </span>
          </div>
          {claimableBountiesCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-pink-500 text-[9px] font-mono font-bold text-white animate-bounce">
              {claimableBountiesCount}
            </span>
          )}
        </button>

        {/* Armory */}
        <button
          id="btn-menu-armory-banner"
          onClick={() => {
            synth.playButtonClick();
            onOpenStore();
          }}
          className="p-2 rounded-2xl bg-fuchsia-950/80 backdrop-blur-md border border-fuchsia-500/50 hover:border-fuchsia-300 flex items-center justify-center gap-2 group transition-all shadow-[0_0_12px_rgba(217,70,239,0.2)]"
        >
          <ShoppingBag className="w-4 h-4 text-fuchsia-400 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <span className="text-[11px] font-['Orbitron',sans-serif] font-bold text-fuchsia-200 block leading-tight">
              ARMORY
            </span>
            <span className="text-[9px] font-mono text-fuchsia-400 block leading-tight">
              10 Ball Skins
            </span>
          </div>
        </button>
      </div>

      {/* Main Game Modes Grid */}
      <div className="z-10 grid grid-cols-1 md:grid-cols-2 gap-2.5 max-w-xl mx-auto w-full my-auto py-1">
        {/* 1. NEON ARKANOID CAMPAIGN */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="btn-mode-arcade"
          onClick={() => {
            synth.playButtonClick();
            onSelectMode('arcade');
          }}
          className="col-span-1 md:col-span-2 p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/90 via-blue-950/80 to-cyan-950/90 backdrop-blur-md border-2 border-cyan-400/90 hover:border-cyan-300 flex items-center justify-between group shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_26px_rgba(6,182,212,0.6)] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 group-hover:shadow-[0_0_15px_rgba(6,182,212,0.9)] animate-pulse">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-['Orbitron',sans-serif] font-black text-sm text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-pink-300">
                  NEON ARKANOID CAMPAIGN
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500/30 text-cyan-200 border border-cyan-400">
                  25+ SECTORS
                </span>
              </div>
              <div className="text-xs text-cyan-200/90 font-mono">
                {profile.currentArcadeLevel && profile.currentArcadeLevel > 1
                  ? `Sector Stage ${profile.currentArcadeLevel} • Cyber Bosses, +1 Heart every 15 levels!`
                  : `Start with 5 Hearts • +1 Heart every 15 levels • Boss Gauntlets!`}
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-black text-cyan-300 group-hover:text-pink-300">
            {profile.currentArcadeLevel && profile.currentArcadeLevel > 1 ? 'CONTINUE →' : 'ENGAGE →'}
          </span>
        </motion.button>

        {/* 2. NEON ARKANOID 2-PLAYER DUAL CO-OP */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="btn-mode-coop"
          onClick={() => {
            synth.playButtonClick();
            onSelectMode('coop');
          }}
          className="col-span-1 md:col-span-2 p-3.5 rounded-2xl bg-gradient-to-r from-fuchsia-950/90 via-pink-950/80 to-cyan-950/90 backdrop-blur-md border-2 border-fuchsia-400/90 hover:border-fuchsia-300 flex items-center justify-between group shadow-[0_0_20px_rgba(217,70,239,0.35)] hover:shadow-[0_0_26px_rgba(236,72,153,0.6)] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400 text-fuchsia-300 group-hover:shadow-[0_0_15px_rgba(217,70,239,0.9)] animate-pulse">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-['Orbitron',sans-serif] font-black text-sm text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-pink-200 to-cyan-300">
                  NEON ARKANOID 2P CO-OP
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-fuchsia-500/30 text-fuchsia-200 border border-fuchsia-400">
                  MULTIPLAYER & AI
                </span>
              </div>
              <div className="text-xs text-pink-200/90 font-mono">
                Dual bottom paddles, all 24 abilities, campaign level layouts & AI Wingman!
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-black text-cyan-300 group-hover:text-fuchsia-300">
            TEAM UP →
          </span>
        </motion.button>

        {/* 3. ENDLESS OVERDRIVE MODE */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="btn-mode-endless"
          onClick={() => {
            synth.playButtonClick();
            onSelectMode('endless');
          }}
          className="p-3 rounded-2xl bg-gradient-to-r from-amber-950/85 to-orange-950/85 backdrop-blur-md border border-amber-500/50 hover:border-amber-400 flex items-center justify-between group shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-400 group-hover:shadow-[0_0_15px_rgba(245,158,11,0.8)]">
              <Infinity className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-['Orbitron',sans-serif] font-black text-sm text-white group-hover:text-amber-300 flex items-center gap-2">
                <span>ENDLESS OVERDRIVE</span>
              </div>
              <div className="text-xs text-amber-300 font-mono">
                Infinite Waves & Velocity
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-amber-400">SURVIVE →</span>
        </motion.button>

        {/* 4. ROGUE-LITE: CYBER RUN */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="btn-mode-cyber-run"
          onClick={() => {
            synth.playButtonClick();
            onSelectMode('cyber_run');
          }}
          className="p-3 rounded-2xl bg-gradient-to-r from-purple-950/85 to-fuchsia-950/85 backdrop-blur-md border border-purple-500/50 hover:border-purple-400 flex items-center justify-between group shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 border border-purple-400 text-purple-400 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.8)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-['Orbitron',sans-serif] font-black text-sm text-white group-hover:text-purple-300">
                CYBER RUN
              </div>
              <div className="text-xs text-purple-300 font-mono">
                Perk Drafts & Synergies
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-purple-400">RUN →</span>
        </motion.button>

        {/* 5. NEON INVADERS */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="btn-mode-invaders"
          onClick={() => {
            synth.playButtonClick();
            onSelectMode('invaders');
          }}
          className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/85 to-cyan-950/85 backdrop-blur-md border border-emerald-500/50 hover:border-emerald-400 flex items-center justify-between group shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-400 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.8)]">
              <Crosshair className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-['Orbitron',sans-serif] font-black text-sm text-white group-hover:text-emerald-300 flex items-center gap-2">
                <span>👾 NEON INVADERS</span>
              </div>
              <div className="text-xs text-emerald-300 font-mono">
                Plasma, Bunkers & UFOs
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400">DEFEND →</span>
        </motion.button>

        {/* 6. Boss Rush Gauntlet */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          id="btn-mode-boss-rush"
          onClick={() => {
            synth.playButtonClick();
            onSelectMode('boss_rush');
          }}
          className="p-3 rounded-2xl bg-gradient-to-r from-red-950/85 to-purple-950/85 backdrop-blur-md border border-red-500/50 hover:border-red-400 flex items-center justify-between group shadow-[0_0_15px_rgba(239,68,68,0.15)] hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-400 text-red-400 group-hover:shadow-[0_0_15px_rgba(239,68,68,0.8)]">
              <Skull className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-['Orbitron',sans-serif] font-black text-sm text-white group-hover:text-red-300">
                BOSS GAUNTLET
              </div>
              <div className="text-xs text-purple-300 font-mono">
                Firewall Shields & Bosses
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-red-400">FIGHT →</span>
        </motion.button>
      </div>

      {/* Bottom Navigation Buttons */}
      <div className="z-10 grid grid-cols-5 gap-1.5 max-w-xl mx-auto w-full pt-1.5">
        <button
          id="btn-nav-players"
          onClick={() => {
            synth.playButtonClick();
            onOpenPlayers();
          }}
          className="p-2 rounded-2xl bg-cyan-950/70 backdrop-blur-md border border-cyan-400/50 hover:bg-cyan-900/60 flex flex-col items-center gap-1 text-cyan-200 transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)]"
        >
          <Users className="w-4 h-4 text-cyan-300" />
          <span className="text-[10px] font-mono font-bold">PILOTS</span>
        </button>

        <button
          id="btn-nav-armory"
          onClick={() => {
            synth.playButtonClick();
            onOpenStore();
          }}
          className="p-2 rounded-2xl bg-purple-950/60 backdrop-blur-md border border-purple-500/40 hover:bg-purple-900/60 flex flex-col items-center gap-1 text-purple-200 transition-all"
        >
          <ShoppingBag className="w-4 h-4 text-pink-400" />
          <span className="text-[10px] font-mono font-bold">ARMORY</span>
        </button>

        <button
          id="btn-nav-achievements"
          onClick={() => {
            synth.playButtonClick();
            onOpenAchievements();
          }}
          className="relative p-2 rounded-2xl bg-purple-950/60 backdrop-blur-md border border-purple-500/40 hover:bg-purple-900/60 flex flex-col items-center gap-1 text-purple-200 transition-all"
        >
          <Award className="w-4 h-4 text-yellow-400" />
          <span className="text-[10px] font-mono font-bold">MERITS</span>
          {unlockedCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-cyan-500 text-[9px] font-mono font-bold text-black shadow-[0_0_6px_rgba(6,182,212,0.8)]">
              {unlockedCount}
            </span>
          )}
        </button>

        <button
          id="btn-nav-leaderboards"
          onClick={() => {
            synth.playButtonClick();
            onOpenLeaderboard();
          }}
          className="p-2 rounded-2xl bg-purple-950/60 backdrop-blur-md border border-purple-500/40 hover:bg-purple-900/60 flex flex-col items-center gap-1 text-purple-200 transition-all"
        >
          <Trophy className="w-4 h-4 text-cyan-400" />
          <span className="text-[10px] font-mono font-bold">RANKS</span>
        </button>

        <button
          id="btn-nav-settings"
          onClick={() => {
            synth.playButtonClick();
            onOpenProfile();
          }}
          className="p-2 rounded-2xl bg-purple-950/60 backdrop-blur-md border border-purple-500/40 hover:bg-purple-900/60 flex flex-col items-center gap-1 text-purple-200 transition-all"
        >
          <Settings className="w-4 h-4 text-emerald-400" />
          <span className="text-[10px] font-mono font-bold">CONFIG</span>
        </button>
      </div>
    </div>
  );
};
