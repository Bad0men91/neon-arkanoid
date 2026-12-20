import React, { useState, useEffect } from 'react';
import { PlayerProfile, Squad, SquadMember, SquadMessage } from '../types';
import { synth } from '../audio/synthEngine';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Shield,
  Trophy,
  Crown,
  Plus,
  Send,
  Sparkles,
  X,
  LogOut,
  Flame,
  Check,
  MessageSquare,
  Search,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SquadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onUpdateSquad: (squadId: string | undefined, role?: 'leader' | 'officer' | 'pilot') => void;
}

export const SquadsModal: React.FC<SquadsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateSquad,
}) => {
  const [squads, setSquads] = useState<Squad[]>([]);
  const [activeTab, setActiveTab] = useState<'my_squad' | 'browse' | 'create'>('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // New Squad Form
  const [newName, setNewName] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newMotto, setNewMotto] = useState('');
  const [newBadge, setNewBadge] = useState('👑');
  const [newGradient, setNewGradient] = useState('from-cyan-900 to-purple-950');

  const fetchSquads = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/squads');
      const data = await res.json();
      if (data.success && data.squads) {
        setSquads(data.squads);
      }
    } catch (err) {
      console.warn('Failed to fetch squads:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSquads();
      if (profile.squadId) {
        setActiveTab('my_squad');
      } else {
        setActiveTab('browse');
      }
    }
  }, [isOpen, profile.squadId]);

  if (!isOpen) return null;

  const currentSquad = squads.find((s) => s.id === profile.squadId);

  const handleJoinSquad = async (squad: Squad) => {
    try {
      const res = await fetch(`/api/squads/${squad.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: profile.id,
          playerName: profile.playerName,
          callsign: profile.callsign || 'PILOT-01',
          avatar: profile.avatar || '🕹️',
          highScore: Math.max(...Object.values(profile.highScores || {}).map((s) => Number(s || 0)), 0),
          pilotRank: Math.floor((profile.pilotXp || 0) / 1000) + 1,
        }),
      });
      const data = await res.json();
      if (data.success) {
        synth.playPowerUpSound();
        onUpdateSquad(squad.id, 'pilot');
        fetchSquads();
        setActiveTab('my_squad');
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
      }
    } catch (err) {
      console.error('Join squad error:', err);
    }
  };

  const handleLeaveSquad = async () => {
    if (!profile.squadId) return;
    try {
      const res = await fetch(`/api/squads/${profile.squadId}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: profile.id }),
      });
      const data = await res.json();
      if (data.success) {
        synth.playButtonClick();
        onUpdateSquad(undefined, undefined);
        fetchSquads();
        setActiveTab('browse');
      }
    } catch (err) {
      console.error('Leave squad error:', err);
    }
  };

  const handleCreateSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newTag.trim()) return;

    try {
      const res = await fetch('/api/squads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          tag: newTag.trim().toUpperCase().substring(0, 5),
          motto: newMotto.trim() || 'Together into the Neon Void',
          badgeIcon: newBadge,
          bannerGradient: newGradient,
          leaderId: profile.id,
          leaderName: profile.playerName,
          leaderAvatar: profile.avatar || '🕹️',
          leaderCallsign: profile.callsign || 'LEADER-01',
          pilotRank: Math.floor((profile.pilotXp || 0) / 1000) + 1,
          highScore: Math.max(...Object.values(profile.highScores || {}).map((s) => Number(s || 0)), 0),
        }),
      });
      const data = await res.json();
      if (data.success && data.squad) {
        synth.playFanfare();
        onUpdateSquad(data.squad.id, 'leader');
        fetchSquads();
        setActiveTab('my_squad');
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err) {
      console.error('Create squad error:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !profile.squadId) return;

    try {
      const res = await fetch(`/api/squads/${profile.squadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: profile.id,
          senderName: profile.playerName,
          senderAvatar: profile.avatar || '🕹️',
          senderRole: profile.squadRole || 'pilot',
          message: chatInput.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        synth.playLaserSound();
        setChatInput('');
        fetchSquads();
      }
    } catch (err) {
      console.error('Send message error:', err);
    }
  };

  const filteredSquads = squads.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in font-['Rajdhani',sans-serif]">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="relative w-full max-w-4xl bg-zinc-950 border border-cyan-500/40 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-cyan-500/30 flex items-center justify-between bg-gradient-to-r from-blue-950/40 via-purple-950/30 to-black">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Users className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black italic tracking-wider text-white font-['Orbitron',sans-serif]">
                CYBER SQUADS <span className="text-cyan-400">& GUILDS</span>
              </h2>
              <p className="text-xs text-purple-300 font-mono">
                Team Up • Pool Collective Scores • Unlock Guild Trophies
              </p>
            </div>
          </div>

          <button
            id="btn-close-squads"
            onClick={() => {
              synth.playButtonClick();
              onClose();
            }}
            className="p-2 rounded-full bg-zinc-900 border border-zinc-700 hover:border-pink-500 text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 p-2 bg-black/60 border-b border-zinc-800 text-xs font-mono font-bold">
          <button
            id="tab-squad-my"
            disabled={!profile.squadId}
            onClick={() => {
              synth.playButtonClick();
              setActiveTab('my_squad');
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'my_squad'
                ? 'bg-gradient-to-r from-cyan-900/90 to-blue-900/90 text-cyan-300 border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                : !profile.squadId
                ? 'text-zinc-600 cursor-not-allowed'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Shield className="w-4 h-4 text-cyan-400" />
            <span>MY SQUAD {currentSquad ? `[${currentSquad.tag}]` : ''}</span>
          </button>

          <button
            id="tab-squad-browse"
            onClick={() => {
              synth.playButtonClick();
              setActiveTab('browse');
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'browse'
                ? 'bg-gradient-to-r from-purple-900/90 to-pink-900/90 text-pink-300 border border-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.3)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Users className="w-4 h-4 text-pink-400" />
            <span>BROWSE SQUADS ({squads.length})</span>
          </button>

          <button
            id="tab-squad-create"
            disabled={!!profile.squadId}
            onClick={() => {
              synth.playButtonClick();
              setActiveTab('create');
            }}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'create'
                ? 'bg-gradient-to-r from-yellow-900/90 to-amber-900/90 text-yellow-300 border border-yellow-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : profile.squadId
                ? 'text-zinc-600 cursor-not-allowed'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <Plus className="w-4 h-4 text-yellow-400" />
            <span>CREATE SQUAD</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* TAB 1: MY SQUAD */}
          {activeTab === 'my_squad' && currentSquad && (
            <div className="flex flex-col gap-6">
              {/* Squad Hero Banner */}
              <div
                className={`p-6 rounded-3xl bg-gradient-to-r ${currentSquad.bannerGradient} border border-cyan-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl p-3.5 rounded-2xl bg-black/60 border border-cyan-400 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                    {currentSquad.badgeIcon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-2xl font-black font-['Orbitron',sans-serif] text-white">
                        {currentSquad.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500 text-black font-mono font-black text-xs">
                        [{currentSquad.tag}]
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 font-mono italic mt-0.5">
                      "{currentSquad.motto}"
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right font-mono">
                    <div className="text-[11px] text-cyan-300">SQUAD LEVEL {currentSquad.level}</div>
                    <div className="text-xs font-bold text-yellow-400">
                      🏆 {currentSquad.squadTrophies} Trophies
                    </div>
                  </div>

                  <button
                    id="btn-leave-squad"
                    onClick={handleLeaveSquad}
                    className="p-2.5 rounded-xl bg-red-950/80 border border-red-500/50 hover:bg-red-900 text-red-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-mono font-bold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>LEAVE</span>
                  </button>
                </div>
              </div>

              {/* Grid: Members Roster & Squad Chat Feed */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Roster (6 cols) */}
                <div className="md:col-span-6 flex flex-col gap-3">
                  <div className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Squad Roster ({currentSquad.members.length})</span>
                    <span className="text-cyan-400">LEADER: {currentSquad.leaderName}</span>
                  </div>

                  <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
                    {currentSquad.members.map((member) => (
                      <div
                        key={member.playerId}
                        className="p-3 rounded-2xl bg-zinc-900/80 border border-zinc-700/60 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{member.avatar}</span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-['Orbitron',sans-serif] font-bold text-white">
                                {member.playerName}
                              </span>
                              {member.role === 'leader' && (
                                <Crown className="w-3.5 h-3.5 text-yellow-400" />
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-zinc-400">
                              {member.callsign} • RANK L{member.pilotRank}
                            </div>
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <div className="text-xs font-bold text-cyan-300">
                            {member.highScore.toLocaleString()} PTS
                          </div>
                          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                            ONLINE
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Squad Chat / Wall Feed (6 cols) */}
                <div className="md:col-span-6 flex flex-col justify-between p-4 rounded-3xl bg-zinc-900/90 border border-zinc-700/80 h-96">
                  <div className="text-xs font-mono font-bold text-cyan-300 mb-2 flex items-center gap-2 border-b border-zinc-800 pb-2">
                    <MessageSquare className="w-4 h-4 text-pink-400" />
                    <span>SQUAD RADIO WALL</span>
                  </div>

                  {/* Message Stream */}
                  <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1 mb-3">
                    {currentSquad.messages.length === 0 ? (
                      <div className="text-center text-xs font-mono text-zinc-500 py-12">
                        No messages yet. Send a radio broadcast to your squad!
                      </div>
                    ) : (
                      currentSquad.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs font-mono"
                        >
                          <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-1">
                            <span className="text-cyan-300 font-bold">
                              {msg.senderAvatar} {msg.senderName}
                            </span>
                            <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-zinc-200">{msg.message}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Send Input */}
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Broadcast to squad..."
                      maxLength={120}
                      className="flex-1 px-3 py-2 rounded-xl bg-black border border-zinc-700 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="submit"
                      className="p-2.5 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 transition-all"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BROWSE SQUADS */}
          {activeTab === 'browse' && (
            <div className="flex flex-col gap-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Squads by name or tag..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-zinc-900 border border-zinc-700 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredSquads.map((squad) => {
                  const isMember = squad.id === profile.squadId;
                  return (
                    <div
                      key={squad.id}
                      className="p-4 rounded-3xl bg-zinc-900/80 border border-zinc-700 hover:border-cyan-500/60 transition-all flex flex-col justify-between gap-3 shadow-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl p-2 rounded-2xl bg-black border border-zinc-700">
                            {squad.badgeIcon}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-sm font-['Orbitron',sans-serif] font-bold text-white">
                                {squad.name}
                              </h4>
                              <span className="px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                                [{squad.tag}]
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-400 font-mono italic">
                              "{squad.motto}"
                            </p>
                          </div>
                        </div>

                        <div className="text-right font-mono text-xs text-yellow-400 font-bold">
                          LVL {squad.level}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono text-zinc-400 border-t border-zinc-800 pt-2.5">
                        <span>👥 {squad.members.length} Pilots</span>
                        <span>🏆 {squad.squadTrophies} Trophies</span>

                        {isMember ? (
                          <span className="text-cyan-400 font-bold flex items-center gap-1">
                            <Check className="w-4 h-4" /> YOUR SQUAD
                          </span>
                        ) : (
                          <button
                            id={`btn-join-squad-${squad.id}`}
                            onClick={() => handleJoinSquad(squad)}
                            className="px-3 py-1.5 rounded-xl bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400 transition-all shadow-[0_0_10px_rgba(6,182,212,0.4)]"
                          >
                            JOIN SQUAD
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: CREATE SQUAD */}
          {activeTab === 'create' && (
            <form onSubmit={handleCreateSquad} className="max-w-lg mx-auto flex flex-col gap-4">
              <div className="text-center mb-2">
                <h3 className="text-xl font-['Orbitron',sans-serif] font-black text-white">
                  FOUND A NEW SQUADRON
                </h3>
                <p className="text-xs text-zinc-400 font-mono">
                  Establish a guild banner, recruit fellow arcade pilots, and climb the guild ranks.
                </p>
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">SQUADRON NAME</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Neon Phantoms"
                  maxLength={24}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-cyan-300 mb-1">CALLOUT TAG (3-5 CHARS)</label>
                  <input
                    type="text"
                    required
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value.toUpperCase())}
                    placeholder="e.g. NEON"
                    maxLength={5}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm font-mono text-white focus:outline-none focus:border-cyan-400 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-cyan-300 mb-1">BADGE CREST</label>
                  <div className="flex gap-2">
                    {['👑', '⚡', '🌌', '💀', '🔥', '🛡️'].map((badge) => (
                      <button
                        type="button"
                        key={badge}
                        onClick={() => setNewBadge(badge)}
                        className={`text-xl p-2 rounded-xl border transition-all ${
                          newBadge === badge ? 'bg-cyan-500/30 border-cyan-400' : 'bg-black border-zinc-800'
                        }`}
                      >
                        {badge}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">SQUAD MOTTO</label>
                <input
                  type="text"
                  value={newMotto}
                  onChange={(e) => setNewMotto(e.target.value)}
                  placeholder="e.g. Strike fast, shatter all sectors."
                  maxLength={50}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                id="btn-submit-create-squad"
                className="mt-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-pink-500 to-yellow-400 text-black font-['Orbitron',sans-serif] font-black text-sm tracking-wider shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:brightness-110 active:scale-95 transition-all"
              >
                ESTABLISH SQUADRON (FREE FOUNDER)
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
