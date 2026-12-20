import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Users,
  Search,
  UserPlus,
  UserCheck,
  Gamepad2,
  Trophy,
  Clock,
  Compass,
  Flame,
  Zap,
  Sparkles,
  Shield,
  Send,
  Radio,
  ExternalLink,
  ChevronRight,
  Crown,
} from 'lucide-react';
import { PlayerProfile, NetworkPlayer } from '../types';
import { synth } from '../audio/synthEngine';

interface PlayersDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onToggleFriend: (playerId: string) => void;
  onInviteToCoop: (targetPlayer: NetworkPlayer) => void;
  triggerHaptic?: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
}

export const PlayersDirectoryModal: React.FC<PlayersDirectoryModalProps> = ({
  isOpen,
  onClose,
  profile,
  onToggleFriend,
  onInviteToCoop,
  triggerHaptic,
}) => {
  const [players, setPlayers] = useState<NetworkPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'friends' | 'online'>('all');
  const [selectedPlayer, setSelectedPlayer] = useState<NetworkPlayer | null>(null);
  const [inviteSentPlayerId, setInviteSentPlayerId] = useState<string | null>(null);

  // Fetch players from API
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    setLoading(true);

    fetch('/api/players')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success && Array.isArray(data.players)) {
          setPlayers(data.players);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch player directory:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // Friend list set
  const friendSet = useMemo(() => new Set(profile.friends || []), [profile.friends]);

  // Filtered list
  const filteredPlayers = useMemo(() => {
    return players.filter((p) => {
      // Exclude self from other players list
      if (p.id === profile.id) return false;

      const matchesSearch =
        p.playerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.callsign.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.rankTitle.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (activeTab === 'friends') {
        return friendSet.has(p.id);
      }
      if (activeTab === 'online') {
        return p.isOnline;
      }
      return true;
    });
  }, [players, searchQuery, activeTab, friendSet, profile.id]);

  const handleSendInvite = (target: NetworkPlayer) => {
    synth.playPowerUpCollect();
    triggerHaptic?.('medium');
    setInviteSentPlayerId(target.id);
    onInviteToCoop(target);

    setTimeout(() => {
      setInviteSentPlayerId(null);
    }, 4000);
  };

  const handleFriendClick = (targetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    synth.playButtonClick();
    triggerHaptic?.('light');
    onToggleFriend(targetId);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-3xl bg-zinc-950/95 border border-cyan-500/40 rounded-2xl shadow-2xl shadow-cyan-950/60 flex flex-col max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-900/50 bg-gradient-to-r from-cyan-950/40 via-purple-950/30 to-black">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-md shadow-cyan-950/50">
                <Users className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-['Orbitron',sans-serif] font-black text-cyan-300 tracking-wider flex items-center gap-2">
                  PILOT SQUADRON DIRECTORY
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-normal">
                    {players.length} PILOTS ACTIVE
                  </span>
                </h2>
                <p className="text-xs text-zinc-400 font-mono">
                  Inspect pilot stats, manage friends & invite to Insane Neon Arkanoid
                </p>
              </div>
            </div>

            <button
              id="btn-close-players-modal"
              onClick={() => {
                synth.playButtonClick();
                onClose();
              }}
              className="p-2 rounded-xl bg-zinc-900/80 border border-zinc-700/60 hover:border-red-500/60 text-zinc-400 hover:text-red-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search & Tabs Controls */}
          <div className="px-5 py-3 border-b border-zinc-800/80 bg-black/40 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-players-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pilot callsign, name, or rank..."
                className="w-full bg-zinc-900/90 border border-zinc-700/80 focus:border-cyan-400 rounded-xl pl-9 pr-4 py-2 text-xs font-mono text-cyan-100 placeholder-zinc-500 outline-none transition-colors"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-zinc-900/90 rounded-xl border border-zinc-800">
              <button
                id="tab-players-all"
                onClick={() => {
                  synth.playButtonClick();
                  setActiveTab('all');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold tracking-wider transition-all ${
                  activeTab === 'all'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-950/50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                ALL ({players.length})
              </button>

              <button
                id="tab-players-friends"
                onClick={() => {
                  synth.playButtonClick();
                  setActiveTab('friends');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold tracking-wider flex items-center gap-1.5 transition-all ${
                  activeTab === 'friends'
                    ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-white shadow-md shadow-amber-950/50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                FRIENDS ({friendSet.size})
              </button>

              <button
                id="tab-players-online"
                onClick={() => {
                  synth.playButtonClick();
                  setActiveTab('online');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold tracking-wider flex items-center gap-1.5 transition-all ${
                  activeTab === 'online'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                ONLINE ({players.filter((p) => p.isOnline).length})
              </button>
            </div>
          </div>

          {/* Player Cards List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-mono text-cyan-300">SCANNING CYBERSPACE PILOTS...</span>
              </div>
            ) : filteredPlayers.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-2 text-zinc-400">
                <Users className="w-10 h-10 text-zinc-600 mb-2" />
                <div className="text-sm font-['Orbitron',sans-serif] text-zinc-300 font-bold">
                  {activeTab === 'friends'
                    ? 'NO SQUAD FRIENDS ADDED YET'
                    : 'NO PILOTS MATCH YOUR SEARCH'}
                </div>
                <p className="text-xs font-mono text-zinc-500 max-w-sm">
                  {activeTab === 'friends'
                    ? 'Switch to the ALL PILOTS tab and tap "ADD FRIEND" to build your co-op fleet!'
                    : 'Try searching for another pilot callsign or clear the search query.'}
                </p>
              </div>
            ) : (
              filteredPlayers.map((pilot) => {
                const isFriend = friendSet.has(pilot.id);
                const isSelected = selectedPlayer?.id === pilot.id;
                const isInvited = inviteSentPlayerId === pilot.id;

                return (
                  <motion.div
                    key={pilot.id}
                    id={`player-card-${pilot.id}`}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => {
                      synth.playButtonClick();
                      setSelectedPlayer(isSelected ? null : pilot);
                    }}
                    className={`cursor-pointer p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-950/60 via-purple-950/50 to-black border-cyan-400 shadow-lg shadow-cyan-950/60'
                        : 'bg-zinc-900/60 hover:bg-zinc-900/90 border-zinc-800 hover:border-cyan-600/60'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {/* Left: Avatar & Identity */}
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-xl bg-black/80 border border-cyan-500/40 flex items-center justify-center text-2xl shadow-md">
                            {pilot.avatar || '👾'}
                          </div>
                          {/* Online status indicator beacon */}
                          <span
                            className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-zinc-950 ${
                              pilot.isOnline
                                ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400'
                                : 'bg-zinc-600'
                            }`}
                            title={pilot.isOnline ? 'Online in Lobby' : 'Offline'}
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-['Orbitron',sans-serif] font-bold text-sm text-cyan-200">
                              {pilot.playerName}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                              {pilot.callsign}
                            </span>
                            {isFriend && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-600/50 flex items-center gap-1 font-semibold">
                                <UserCheck className="w-3 h-3 text-amber-400" /> FRIEND
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-zinc-400">
                            <span className="text-yellow-400 font-semibold flex items-center gap-1">
                              {pilot.rankBadge} {pilot.rankTitle} (LV.{pilot.rankLevel})
                            </span>
                            <span>•</span>
                            <span className="text-zinc-500">{pilot.statusText}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Quick Action Controls */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {/* Add/Remove Friend Button */}
                        <button
                          id={`btn-friend-${pilot.id}`}
                          onClick={(e) => handleFriendClick(pilot.id, e)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold tracking-wider flex items-center gap-1.5 transition-all ${
                            isFriend
                              ? 'bg-amber-950/60 hover:bg-red-950/60 text-amber-300 hover:text-red-300 border border-amber-600/50 hover:border-red-500/50'
                              : 'bg-zinc-800 hover:bg-amber-900/60 text-zinc-300 hover:text-amber-300 border border-zinc-700 hover:border-amber-500/50'
                          }`}
                        >
                          {isFriend ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                              <span>FRIENDS</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                              <span>ADD FRIEND</span>
                            </>
                          )}
                        </button>

                        {/* Invite to Insane Neon Arkanoid Mode */}
                        <button
                          id={`btn-invite-insane-${pilot.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSendInvite(pilot);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold tracking-wider flex items-center gap-1.5 shadow-md transition-all active:scale-95 ${
                            isInvited
                              ? 'bg-emerald-600 text-white border border-emerald-400'
                              : 'bg-gradient-to-r from-fuchsia-600 via-pink-600 to-rose-600 hover:from-fuchsia-500 hover:to-rose-500 text-white border border-fuchsia-400/50 shadow-fuchsia-950/50'
                          }`}
                        >
                          <Gamepad2 className="w-3.5 h-3.5" />
                          <span>{isInvited ? 'INVITE DISPATCHED!' : 'INVITE 2P'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="mt-3 pt-3 border-t border-zinc-800/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      <div className="p-2 bg-black/40 rounded-lg border border-cyan-900/40">
                        <div className="text-[9px] font-mono text-cyan-400 flex items-center justify-center gap-1">
                          <Trophy className="w-3 h-3 text-cyan-400" /> HIGH SCORE
                        </div>
                        <div className="text-xs sm:text-sm font-['Orbitron',sans-serif] font-bold text-cyan-200">
                          {pilot.highScore.toLocaleString()}
                        </div>
                      </div>

                      <div className="p-2 bg-black/40 rounded-lg border border-pink-900/40">
                        <div className="text-[9px] font-mono text-pink-400 flex items-center justify-center gap-1">
                          <Compass className="w-3 h-3 text-pink-400" /> HIGHEST LEVEL
                        </div>
                        <div className="text-xs sm:text-sm font-['Orbitron',sans-serif] font-bold text-pink-300">
                          SECTOR {pilot.highestLevel}
                        </div>
                      </div>

                      <div className="p-2 bg-black/40 rounded-lg border border-yellow-900/40">
                        <div className="text-[9px] font-mono text-yellow-400 flex items-center justify-center gap-1">
                          <Clock className="w-3 h-3 text-yellow-400" /> HOURS PLAYED
                        </div>
                        <div className="text-xs sm:text-sm font-['Orbitron',sans-serif] font-bold text-yellow-300">
                          {pilot.hoursPlayed} hrs
                        </div>
                      </div>

                      <div className="p-2 bg-black/40 rounded-lg border border-emerald-900/40">
                        <div className="text-[9px] font-mono text-emerald-400 flex items-center justify-center gap-1">
                          <Flame className="w-3 h-3 text-orange-400" /> MAX COMBO
                        </div>
                        <div className="text-xs sm:text-sm font-['Orbitron',sans-serif] font-bold text-emerald-300">
                          {pilot.highestStreak}x
                        </div>
                      </div>
                    </div>

                    {/* Detailed Pilot Expansion Drawer */}
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-3 pt-3 border-t border-cyan-800/40 flex flex-col gap-2 text-xs font-mono bg-cyan-950/20 p-3 rounded-xl"
                      >
                        <div className="flex items-center justify-between text-zinc-300">
                          <span className="text-cyan-400 font-bold font-['Orbitron',sans-serif]">
                            PILOT DOSSIER SPECIFICATIONS
                          </span>
                          <span className="text-[10px] text-zinc-500">LAST ACTIVE: {pilot.lastActive}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
                          <div>
                            <span className="text-zinc-500">Total Bricks Smashed: </span>
                            <span className="text-cyan-300 font-bold">{pilot.totalBricks.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-zinc-500">Pilot XP Earned: </span>
                            <span className="text-yellow-400 font-bold">{pilot.pilotXp.toLocaleString()} XP</span>
                          </div>
                          {pilot.equippedSkin && (
                            <div>
                              <span className="text-zinc-500">Equipped Chassis: </span>
                              <span className="text-fuchsia-300 uppercase">{pilot.equippedSkin.replace('skin_', '')}</span>
                            </div>
                          )}
                          {pilot.equippedAura && (
                            <div>
                              <span className="text-zinc-500">Photon Aura: </span>
                              <span className="text-emerald-300 uppercase">{pilot.equippedAura.replace('aura_', '')}</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-1 flex items-center justify-end">
                          <button
                            id={`btn-quick-invite-${pilot.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSendInvite(pilot);
                            }}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:from-fuchsia-500 hover:to-cyan-500 text-white font-['Orbitron',sans-serif] font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-md shadow-fuchsia-950/60"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>LAUNCH 2P CO-OP WITH {pilot.playerName}</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Footer Info */}
          <div className="px-5 py-3 border-t border-zinc-800/80 bg-black/60 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <span>Neon Arkanoid 2P Co-Op: 2 Players, 2 Paddles, 1 Shared Sector Grid</span>
            </span>
            <button
              onClick={() => {
                synth.playButtonClick();
                onClose();
              }}
              className="px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-['Orbitron',sans-serif]"
            >
              CLOSE
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
