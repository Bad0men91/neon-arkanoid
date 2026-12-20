import React, { useState } from 'react';
import { PlayerProfile, GameSettings } from '../types';
import { synth } from '../audio/synthEngine';
import { calculatePilotRank } from '../game/pilotRank';
import {
  ArrowLeft,
  User,
  Settings,
  Cloud,
  CloudCheck,
  Bell,
  Volume2,
  Vibrate,
  Monitor,
  Flame,
  Zap,
  Award,
  Smartphone,
  Save,
  Check,
  Clock,
  Trophy,
  Users,
  Compass,
  Skull,
  Gamepad2,
  Sparkles,
} from 'lucide-react';

interface ProfileSettingsViewProps {
  profile: PlayerProfile;
  settings: GameSettings;
  setSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  onBack: () => void;
  onUpdateProfile: (name: string, avatar: string) => void;
  onSyncCloud: () => void;
  onOpenPlayers?: () => void;
  isSyncing: boolean;
  triggerHaptic: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

const AVATARS = ['🕹️', '🤖', '👾', '⚡', '🐱', '🌌', '🔥', '🏆', '🎯', '🚀', '💀', '👑'];

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  profile,
  settings,
  setSettings,
  onBack,
  onUpdateProfile,
  onSyncCloud,
  onOpenPlayers,
  isSyncing,
  triggerHaptic,
}) => {
  const [name, setName] = useState(profile.playerName);
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatar);
  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'notifications'>('profile');
  const [savedMsg, setSavedMsg] = useState(false);
  const [notifPermission, setNotifPermission] = useState<string>(() => {
    return 'Notification' in window ? Notification.permission : 'unsupported';
  });

  // Calculate formatted playtime
  const totalSeconds = profile.totalPlayTimeSeconds || (profile.totalGamesPlayed || 1) * 240;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const playTimeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  const hoursDecimal = (totalSeconds / 3600).toFixed(1);

  const friendsCount = (profile.friends || []).length;
  const pilotRank = calculatePilotRank(profile.pilotXp || 0, profile.id);

  const handleSaveProfile = () => {
    onUpdateProfile(name, selectedAvatar);
    synth.playButtonClick();
    triggerHaptic('medium');
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const requestNotifications = async () => {
    if ('Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setNotifPermission(res);
        if (res === 'granted') {
          new Notification('Neon Arkanoid 80s', {
            body: 'Daily Sector Challenges & Tournaments Enabled!',
            icon: '/favicon.ico',
          });
        }
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="relative w-full h-full bg-black text-white flex flex-col justify-between select-none font-['Rajdhani',sans-serif] overflow-y-auto">
      {/* Header */}
      <div className="z-20 sticky top-0 flex items-center justify-between px-6 py-4 bg-purple-950/80 backdrop-blur-md border-b border-purple-500/30">
        <button
          id="btn-profile-back"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-purple-300 hover:text-white font-mono"
        >
          <ArrowLeft className="w-4 h-4" /> MENU
        </button>

        <h2 className="text-xl font-black font-['Orbitron',sans-serif] text-cyan-300 tracking-wider">
          PILOT TERMINAL & SETTINGS
        </h2>

        {/* Cloud Sync Button */}
        <button
          id="btn-manual-cloud-sync"
          onClick={() => {
            onSyncCloud();
            synth.playButtonClick();
            triggerHaptic('light');
          }}
          disabled={isSyncing}
          className="flex items-center gap-1.5 px-3 py-1 bg-cyan-950/80 border border-cyan-500/40 rounded-full text-xs text-cyan-300 font-mono hover:bg-cyan-900/60"
        >
          <Cloud className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'SYNCING...' : 'CLOUD SYNC'}
        </button>
      </div>

      {/* Tabs */}
      <div className="px-6 pt-4 pb-2 flex gap-2">
        <button
          id="tab-pilot-profile"
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold font-['Orbitron',sans-serif] tracking-wider transition-all ${
            activeTab === 'profile'
              ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)]'
              : 'bg-purple-950/60 text-purple-300 border border-purple-500/30'
          }`}
        >
          PILOT STATS
        </button>

        <button
          id="tab-game-settings"
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold font-['Orbitron',sans-serif] tracking-wider transition-all ${
            activeTab === 'settings'
              ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)]'
              : 'bg-purple-950/60 text-purple-300 border border-purple-500/30'
          }`}
        >
          GAME ENGINE
        </button>

        <button
          id="tab-push-notifs"
          onClick={() => setActiveTab('notifications')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold font-['Orbitron',sans-serif] tracking-wider transition-all ${
            activeTab === 'notifications'
              ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)]'
              : 'bg-purple-950/60 text-purple-300 border border-purple-500/30'
          }`}
        >
          EVENTS & NOTIFS
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 px-6 py-4 max-w-xl mx-auto w-full pb-12">
        {activeTab === 'profile' && (
          <div className="flex flex-col gap-6">
            {/* Gamer Tag & Avatar Editor */}
            <div className="p-6 rounded-2xl bg-purple-950/50 border border-purple-500/40">
              <h3 className="text-sm font-['Orbitron',sans-serif] font-bold text-cyan-400 mb-4 uppercase">
                Gamer Identity & Cloud Profile
              </h3>

              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl p-3 bg-black/60 rounded-2xl border border-pink-500/50 shadow-[0_0_15px_rgba(236,72,153,0.3)]">
                  {selectedAvatar}
                </div>
                <div className="flex-1">
                  <label className="text-xs font-mono text-purple-300 mb-1 block">CALLSIGN / NAME</label>
                  <input
                    id="input-player-name"
                    type="text"
                    maxLength={16}
                    value={name}
                    onChange={(e) => setName(e.target.value.toUpperCase())}
                    className="w-full bg-black/60 border border-purple-500/50 rounded-xl px-4 py-2 font-mono font-bold text-white uppercase focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Avatar Selector */}
              <div className="mb-4">
                <label className="text-xs font-mono text-purple-300 mb-2 block">CHOOSE AVATAR</label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATARS.map((av) => (
                    <button
                      key={av}
                      onClick={() => setSelectedAvatar(av)}
                      className={`p-2 rounded-xl text-xl transition-all ${
                        selectedAvatar === av
                          ? 'bg-cyan-500/30 border-2 border-cyan-400 scale-105'
                          : 'bg-black/40 border border-purple-900/60 hover:bg-purple-900/40'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="btn-save-profile-settings"
                onClick={handleSaveProfile}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2"
              >
                {savedMsg ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
                {savedMsg ? 'PROFILE SAVED & SYNCED' : 'SAVE CHANGES'}
              </button>
            </div>

            {/* Lifetime Player Records & Comprehensive Stats */}
            <div className="p-6 rounded-2xl bg-purple-950/50 border border-purple-500/40 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-['Orbitron',sans-serif] font-bold text-yellow-400 uppercase flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-yellow-400" /> Pilot Career Statistics
                </h3>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800/60">
                  {hoursDecimal} HOURS LOGGED
                </span>
              </div>

              {/* Pilot Level & Prestige Title Card (1 to 999) */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-slate-950 via-cyan-950/40 to-slate-950 border border-cyan-500/40 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{pilotRank.badge}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-300 uppercase">
                          PILOT LVL {pilotRank.rankLevel} / 999
                        </span>
                        <span className="px-1.5 py-0.2 bg-cyan-500/20 text-[9px] font-mono text-cyan-300 rounded border border-cyan-400/40">
                          {pilotRank.rankTitle}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {pilotRank.tagline || 'Sector Flight Authority'} • {pilotRank.currentXp.toLocaleString()} XP
                      </div>
                    </div>
                  </div>
                  {pilotRank.nextTitleUnlockLevel && pilotRank.rankLevel < 999 && (
                    <div className="text-right">
                      <span className="text-[9px] font-mono text-pink-400 block font-bold">NEXT TITLE</span>
                      <span className="text-[10px] font-mono text-slate-300">LVL {pilotRank.nextTitleUnlockLevel}</span>
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-slate-400">
                    <span>PROGRESS TO LVL {Math.min(999, pilotRank.rankLevel + 1)}</span>
                    <span className="text-cyan-300 font-bold">{pilotRank.progressPct}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-pink-500 transition-all duration-500"
                      style={{ width: `${pilotRank.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Core Hero Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 bg-black/60 rounded-xl border border-cyan-500/30 flex flex-col items-center text-center">
                  <Clock className="w-4 h-4 text-cyan-400 mb-1" />
                  <div className="text-[9px] text-cyan-300 font-mono tracking-wider">HOURS PLAYED</div>
                  <div className="text-base font-bold font-['Orbitron',sans-serif] text-cyan-200">
                    {playTimeStr}
                  </div>
                  <div className="text-[8px] text-zinc-400 font-mono">({hoursDecimal} hrs)</div>
                </div>

                <div className="p-3 bg-black/60 rounded-xl border border-pink-500/30 flex flex-col items-center text-center">
                  <Compass className="w-4 h-4 text-pink-400 mb-1" />
                  <div className="text-[9px] text-pink-300 font-mono tracking-wider">HIGHEST LEVEL</div>
                  <div className="text-base font-bold font-['Orbitron',sans-serif] text-pink-300">
                    SECTOR {profile.highestArcadeLevel || 1}
                  </div>
                  <div className="text-[8px] text-zinc-400 font-mono">Current: Level {profile.currentArcadeLevel || 1}</div>
                </div>

                <div className="p-3 bg-black/60 rounded-xl border border-amber-500/30 flex flex-col items-center text-center">
                  <Users className="w-4 h-4 text-amber-400 mb-1" />
                  <div className="text-[9px] text-amber-300 font-mono tracking-wider">PILOT FRIENDS</div>
                  <div className="text-base font-bold font-['Orbitron',sans-serif] text-amber-300">
                    {friendsCount}
                  </div>
                  <div className="text-[8px] text-zinc-400 font-mono">Connected</div>
                </div>
              </div>

              {/* Mode High Scores */}
              <div className="pt-2">
                <div className="text-[11px] font-['Orbitron',sans-serif] font-bold text-cyan-300 mb-2 uppercase">
                  Mode High Scores
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 bg-black/50 rounded-xl border border-cyan-500/40">
                    <div className="text-[9px] text-cyan-400 font-mono">ARCADE BEST</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-cyan-300">
                      {profile.highScores.arcade.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-emerald-500/40 bg-emerald-950/20">
                    <div className="text-[9px] text-emerald-400 font-mono flex items-center justify-between">
                      <span>👾 NEON INVADERS</span>
                      <span className="text-[8px] bg-emerald-900/60 px-1 rounded text-emerald-200">WAVE {profile.highestInvadersWave || 1}</span>
                    </div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-emerald-300">
                      {(profile.highScores.invaders || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-fuchsia-900/60">
                    <div className="text-[9px] text-fuchsia-400 font-mono">INSANE CO-OP</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-fuchsia-300">
                      {(profile.highScores.insane_coop || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-purple-900/60">
                    <div className="text-[9px] text-pink-400 font-mono">ENDLESS BEST</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-pink-300">
                      {profile.highScores.endless.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-amber-900/60">
                    <div className="text-[9px] text-yellow-400 font-mono">CLASSIC 2P CO-OP</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-yellow-300">
                      {profile.highScores.coop.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-cyan-900/60">
                    <div className="text-[9px] text-cyan-400 font-mono">DAILY CHALLENGE</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-cyan-300">
                      {(profile.highScores.daily || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-red-900/60">
                    <div className="text-[9px] text-red-400 font-mono">BOSS RUSH BEST</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-red-300">
                      {(profile.highScores.boss_rush || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/50 rounded-xl border border-purple-500/40">
                    <div className="text-[9px] text-purple-300 font-mono">CYBER RUN DRAFT</div>
                    <div className="text-base font-bold font-['Orbitron',sans-serif] text-purple-300">
                      {(profile.highScores.cyber_run || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Combat & Gameplay Milestones */}
              <div className="pt-2">
                <div className="text-[11px] font-['Orbitron',sans-serif] font-bold text-yellow-300 mb-2 uppercase">
                  Combat Metrics & Alien Defense
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  <div className="p-2 bg-black/50 rounded-xl border border-purple-900/50">
                    <div className="text-[9px] text-purple-400 font-mono">BRICKS SMASHED</div>
                    <div className="text-sm font-bold font-['Orbitron',sans-serif] text-purple-200">
                      {profile.totalBricksDestroyed.toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2 bg-black/50 rounded-xl border border-emerald-900/50">
                    <div className="text-[9px] text-emerald-400 font-mono">INVADERS PURGED</div>
                    <div className="text-sm font-bold font-['Orbitron',sans-serif] text-emerald-300">
                      {(profile.totalInvadersDestroyed || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2 bg-black/50 rounded-xl border border-rose-900/50">
                    <div className="text-[9px] text-rose-400 font-mono">UFOs DOWNED</div>
                    <div className="text-sm font-bold font-['Orbitron',sans-serif] text-rose-300">
                      {(profile.mothershipsDestroyed || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="p-2 bg-black/50 rounded-xl border border-purple-900/50">
                    <div className="text-[9px] text-orange-400 font-mono">MAX COMBO</div>
                    <div className="text-sm font-bold font-['Orbitron',sans-serif] text-orange-300 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> {profile.highestStreak}x
                    </div>
                  </div>

                  <div className="p-2 bg-black/50 rounded-xl border border-purple-900/50">
                    <div className="text-[9px] text-red-400 font-mono">BOSSES DEFEATED</div>
                    <div className="text-sm font-bold font-['Orbitron',sans-serif] text-red-300 flex items-center gap-1">
                      <Skull className="w-3.5 h-3.5" /> {profile.bossesDefeated || 0}
                    </div>
                  </div>

                  <div className="p-2 bg-black/50 rounded-xl border border-purple-900/50">
                    <div className="text-[9px] text-purple-400 font-mono">POWER-UPS CAUGHT</div>
                    <div className="text-sm font-bold font-['Orbitron',sans-serif] text-purple-200">
                      {profile.powerUpsCollected.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Link to Players & Friends Directory */}
              {onOpenPlayers && (
                <button
                  id="btn-profile-open-players"
                  onClick={() => {
                    synth.playButtonClick();
                    onOpenPlayers();
                  }}
                  className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-blue-600/80 via-cyan-600/80 to-teal-600/80 hover:from-blue-500 hover:to-teal-500 border border-cyan-400/50 text-white font-['Orbitron',sans-serif] font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 transition-all active:scale-[0.98]"
                >
                  <Users className="w-4 h-4 text-cyan-200" />
                  <span>Browse Players Directory & Friends</span>
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="flex flex-col gap-4">
            {/* Visual & CRT Controls */}
            <div className="p-6 rounded-2xl bg-purple-950/50 border border-purple-500/40">
              <h3 className="text-sm font-['Orbitron',sans-serif] font-bold text-cyan-400 mb-4 uppercase">
                Retro Visual & Audio Effects
              </h3>

              {/* CRT Scanlines */}
              <div className="flex items-center justify-between py-3 border-b border-purple-900/50">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  <div>
                    <div className="text-sm font-bold">CRT Retro Scanlines</div>
                    <div className="text-xs text-purple-300 font-mono">Authentic retro arcade phosphor lines</div>
                  </div>
                </div>
                <input
                  id="toggle-crt-scanlines"
                  type="checkbox"
                  checked={settings.crtScanlines}
                  onChange={(e) => setSettings({ ...settings, crtScanlines: e.target.checked })}
                  className="w-5 h-5 accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* Screen Shake */}
              <div className="flex items-center justify-between py-3 border-b border-purple-900/50">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-pink-400" />
                  <div>
                    <div className="text-sm font-bold">Screen Impact Shake</div>
                    <div className="text-xs text-purple-300 font-mono">Explosive recoil & vibration VFX</div>
                  </div>
                </div>
                <input
                  id="toggle-screen-shake"
                  type="checkbox"
                  checked={settings.screenShake}
                  onChange={(e) => setSettings({ ...settings, screenShake: e.target.checked })}
                  className="w-5 h-5 accent-pink-400 cursor-pointer"
                />
              </div>

              {/* Haptic Feedback */}
              <div className="flex items-center justify-between py-3 border-b border-purple-900/50">
                <div className="flex items-center gap-2">
                  <Vibrate className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="text-sm font-bold">Haptic Collision Feedback</div>
                    <div className="text-xs text-purple-300 font-mono">Vibrate device on paddle hits & explosions</div>
                  </div>
                </div>
                <input
                  id="toggle-haptic-feedback"
                  type="checkbox"
                  checked={settings.hapticFeedback}
                  onChange={(e) => setSettings({ ...settings, hapticFeedback: e.target.checked })}
                  className="w-5 h-5 accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Volume Sliders */}
              <div className="py-3 border-b border-purple-900/50">
                <div className="flex justify-between text-xs font-mono text-purple-300 mb-1">
                  <span>SFX SYNTH VOLUME</span>
                  <span>{Math.round(settings.soundVolume * 100)}%</span>
                </div>
                <input
                  id="slider-sound-volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.soundVolume}
                  onChange={(e) => setSettings({ ...settings, soundVolume: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="py-3">
                <div className="flex justify-between text-xs font-mono text-purple-300 mb-1">
                  <span>SYNTHWAVE MUSIC VOLUME</span>
                  <span>{Math.round(settings.musicVolume * 100)}%</span>
                </div>
                <input
                  id="slider-music-volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.musicVolume}
                  onChange={(e) => setSettings({ ...settings, musicVolume: parseFloat(e.target.value) })}
                  className="w-full accent-pink-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Controls Mode */}
            <div className="p-6 rounded-2xl bg-purple-950/50 border border-purple-500/40">
              <h3 className="text-sm font-['Orbitron',sans-serif] font-bold text-cyan-400 mb-4 uppercase">
                Touch & Paddle Mechanics
              </h3>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {(
                  [
                    { id: 'touch-direct', label: 'DIRECT TOUCH' },
                    { id: 'relative-drag', label: 'SWIPE DRAG' },
                    { id: 'buttons', label: 'BUTTON PAD' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    id={`btn-control-mode-${c.id}`}
                    onClick={() => setSettings({ ...settings, controlMode: c.id })}
                    className={`py-2 px-1 rounded-xl text-[10px] font-bold font-['Orbitron',sans-serif] text-center transition-all ${
                      settings.controlMode === c.id
                        ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(6,182,212,0.6)]'
                        : 'bg-black/50 border border-purple-900 text-purple-300'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono text-purple-300 mb-1">
                  <span>TOUCH SENSITIVITY</span>
                  <span>{settings.touchSensitivity.toFixed(1)}x</span>
                </div>
                <input
                  id="slider-touch-sensitivity"
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={settings.touchSensitivity}
                  onChange={(e) => setSettings({ ...settings, touchSensitivity: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="p-6 rounded-2xl bg-purple-950/50 border border-purple-500/40">
            <h3 className="text-sm font-['Orbitron',sans-serif] font-bold text-pink-400 mb-2 uppercase flex items-center gap-2">
              <Bell className="w-4 h-4" /> Push Notifications & Events
            </h3>
            <p className="text-xs text-purple-300 font-mono mb-4">
              Get notified when daily challenges drop or weekend high-score tournaments begin!
            </p>

            <button
              id="btn-enable-push-notifications"
              onClick={requestNotifications}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs tracking-wider uppercase mb-6 shadow-[0_0_20px_rgba(236,72,153,0.4)]"
            >
              {notifPermission === 'granted' ? 'NOTIFICATIONS ACTIVATED' : 'ENABLE SYSTEM NOTIFICATIONS'}
            </button>

            <div className="flex flex-col gap-3">
              <div className="p-3 bg-black/50 rounded-xl border border-purple-900/50">
                <div className="text-xs font-bold text-yellow-300">⚡ DAILY MISSION RESETS AT 00:00 UTC</div>
                <div className="text-xs text-slate-300 font-mono mt-1">
                  Complete today's classified sector to claim 250+ bonus cosmetic credits.
                </div>
              </div>

              <div className="p-3 bg-black/50 rounded-xl border border-purple-900/50">
                <div className="text-xs font-bold text-cyan-300">🏆 WEEKEND ENDLESS CHAMPIONSHIP</div>
                <div className="text-xs text-slate-300 font-mono mt-1">
                  Top 3 pilots on the endless leaderboard get crown badges and custom titles.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
