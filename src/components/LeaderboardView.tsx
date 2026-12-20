import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, GameMode } from '../types';
import { Trophy, Medal, Flame, Zap, ArrowLeft, RefreshCw, Users, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface LeaderboardViewProps {
  onBack: () => void;
  currentPlayerName: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ onBack, currentPlayerName }) => {
  const [selectedMode, setSelectedMode] = useState<GameMode>('arcade');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboards = async (mode: GameMode) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?mode=${mode}`);
      if (res.ok) {
        const data = await res.json();
        setEntries(data.leaderboards || []);
      }
    } catch (err) {
      console.warn('Leaderboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboards(selectedMode);
  }, [selectedMode]);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="relative w-full h-full bg-black text-white flex flex-col justify-between select-none font-['Rajdhani',sans-serif] overflow-y-auto">
      {/* Header */}
      <div className="z-20 sticky top-0 flex items-center justify-between px-6 py-4 bg-purple-950/80 backdrop-blur-md border-b border-purple-500/30">
        <button
          id="btn-leaderboard-back"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-purple-300 hover:text-white font-mono"
        >
          <ArrowLeft className="w-4 h-4" /> MENU
        </button>

        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" />
          <h2 className="text-xl font-black font-['Orbitron',sans-serif] text-cyan-300 tracking-wider">
            GLOBAL ARCADE RANKS
          </h2>
        </div>

        <button
          id="btn-refresh-leaderboard"
          onClick={() => fetchLeaderboards(selectedMode)}
          className="p-2 text-purple-300 hover:text-white"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Mode Filter Tabs */}
      <div className="px-6 pt-4 pb-2 flex gap-2 overflow-x-auto">
        {(
          [
            { id: 'arcade', label: 'NEON ARKANOID' },
            { id: 'invaders', label: '👾 NEON INVADERS (BONUS)' },
            { id: 'endless', label: 'ENDLESS RUSH' },
            { id: 'cyber_run', label: 'CYBER RUN' },
            { id: 'boss_rush', label: 'BOSS GAUNTLET' },
            { id: 'daily', label: 'DAILY MISSION' },
            { id: 'coop', label: '2P CO-OP' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            id={`tab-mode-${tab.id}`}
            onClick={() => setSelectedMode(tab.id as GameMode)}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Orbitron',sans-serif] tracking-wider transition-all whitespace-nowrap ${
              selectedMode === tab.id
                ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)] border border-white/30'
                : 'bg-purple-950/60 text-purple-300 border border-purple-500/30 hover:bg-purple-900/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      <div className="px-6 py-4 flex-1">
        {top3.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6 max-w-lg mx-auto items-end pt-4">
            {/* Rank 2 */}
            {top3[1] && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex flex-col items-center p-3 rounded-2xl bg-slate-900/80 border border-slate-400/40 text-center relative"
              >
                <div className="w-6 h-6 rounded-full bg-slate-400 text-black font-black text-xs flex items-center justify-center absolute -top-3">
                  2
                </div>
                <div className="text-2xl mb-1">{top3[1].avatar}</div>
                <div className="text-xs font-bold text-slate-200 truncate w-full font-mono">
                  {top3[1].playerName}
                </div>
                {top3[1].partnerName && (
                  <div className="text-[10px] text-pink-400 truncate w-full">& {top3[1].partnerName}</div>
                )}
                <div className="text-sm font-black text-cyan-400 font-['Orbitron',sans-serif] mt-1">
                  {top3[1].score.toLocaleString()}
                </div>
              </motion.div>
            )}

            {/* Rank 1 (Champion) */}
            {top3[0] && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center p-4 rounded-2xl bg-gradient-to-b from-yellow-950/90 to-purple-950/90 border-2 border-yellow-400 text-center relative shadow-[0_0_25px_rgba(234,179,8,0.4)]"
              >
                <div className="w-8 h-8 rounded-full bg-yellow-400 text-black font-black text-sm flex items-center justify-center absolute -top-4 shadow-[0_0_10px_rgba(234,179,8,0.9)]">
                  👑
                </div>
                <div className="text-3xl mb-1 mt-1">{top3[0].avatar}</div>
                <div className="text-xs font-black text-yellow-300 truncate w-full font-mono">
                  {top3[0].playerName}
                </div>
                {top3[0].partnerName && (
                  <div className="text-[10px] text-pink-300 truncate w-full">& {top3[0].partnerName}</div>
                )}
                <div className="text-base font-black text-yellow-400 font-['Orbitron',sans-serif] mt-1">
                  {top3[0].score.toLocaleString()}
                </div>
                <span className="text-[10px] text-pink-400 font-mono flex items-center gap-0.5 mt-0.5">
                  <Flame className="w-3 h-3 text-orange-400" /> {top3[0].maxStreak}x STREAK
                </span>
              </motion.div>
            )}

            {/* Rank 3 */}
            {top3[2] && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col items-center p-3 rounded-2xl bg-amber-950/60 border border-amber-600/40 text-center relative"
              >
                <div className="w-6 h-6 rounded-full bg-amber-600 text-black font-black text-xs flex items-center justify-center absolute -top-3">
                  3
                </div>
                <div className="text-2xl mb-1">{top3[2].avatar}</div>
                <div className="text-xs font-bold text-amber-200 truncate w-full font-mono">
                  {top3[2].playerName}
                </div>
                {top3[2].partnerName && (
                  <div className="text-[10px] text-pink-400 truncate w-full">& {top3[2].partnerName}</div>
                )}
                <div className="text-sm font-black text-cyan-400 font-['Orbitron',sans-serif] mt-1">
                  {top3[2].score.toLocaleString()}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Full List */}
        <div className="max-w-lg mx-auto flex flex-col gap-2 pb-12">
          {entries.map((entry, index) => {
            const isMe = entry.playerName.toUpperCase() === currentPlayerName.toUpperCase();
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  isMe
                    ? 'bg-cyan-950/60 border-cyan-400/80 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'bg-purple-950/40 border-purple-500/20 hover:bg-purple-900/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-mono font-bold text-xs text-purple-300">
                    #{index + 1}
                  </span>
                  <span className="text-xl">{entry.avatar}</span>
                  <div>
                    <div className="font-bold text-sm text-white font-mono flex items-center gap-1.5">
                      {entry.playerName}
                      {entry.partnerName && (
                        <span className="text-xs text-pink-400 font-normal">& {entry.partnerName}</span>
                      )}
                      {isMe && (
                        <span className="px-1.5 py-0.2 text-[9px] bg-cyan-400 text-black font-bold rounded">
                          YOU
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-purple-400 font-mono">
                      {selectedMode === 'invaders' ? `WAVE ${entry.levelReached || 1}` : `SECTOR ${entry.levelReached}`} • STREAK x{entry.maxStreak}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-black text-sm text-cyan-300 font-['Orbitron',sans-serif]">
                    {entry.score.toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}

          {entries.length === 0 && !loading && (
            <div className="text-center py-12 text-purple-400 font-mono text-sm">
              No champions in this sector yet. Play a match to claim #1 rank!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
