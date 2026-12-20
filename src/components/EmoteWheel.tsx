import React, { useState } from 'react';
import { PilotRadioEmote } from '../types';
import { synth } from '../audio/synthEngine';
import { motion, AnimatePresence } from 'motion/react';
import { Radio, X, Sparkles } from 'lucide-react';

export const PILOT_EMOTES: PilotRadioEmote[] = [
  { id: 'emote_overcharge', label: 'OVERCHARGE!', icon: '🔥', color: '#f97316', synthChirp: 'overcharge' },
  { id: 'emote_saved', label: 'SAVED!', icon: '⚡', color: '#06b6d4', synthChirp: 'saved' },
  { id: 'emote_nice_shot', label: 'NICE SHOT!', icon: '👾', color: '#a855f7', synthChirp: 'default' },
  { id: 'emote_defend', label: 'DEFEND CORE!', icon: '🛡️', color: '#3b82f6', synthChirp: 'defend' },
  { id: 'emote_turbo', label: 'TURBO BOOST!', icon: '🚀', color: '#ec4899', synthChirp: 'overcharge' },
  { id: 'emote_flex', label: 'QUANTUM FLEX!', icon: '👑', color: '#eab308', synthChirp: 'flex' },
  { id: 'emote_rip', label: 'RIP SHIELD!', icon: '💀', color: '#ef4444', synthChirp: 'default' },
  { id: 'emote_perfect', label: 'PERFECT AIM!', icon: '🎯', color: '#10b981', synthChirp: 'saved' },
];

interface EmoteWheelProps {
  onTriggerEmote: (emote: PilotRadioEmote) => void;
  activeEmoteBanner?: { emote: PilotRadioEmote; senderName: string } | null;
  className?: string;
}

export const EmoteWheel: React.FC<EmoteWheelProps> = ({
  onTriggerEmote,
  activeEmoteBanner,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectEmote = (emote: PilotRadioEmote) => {
    synth.playPilotRadioChirp(emote.synthChirp);
    onTriggerEmote(emote);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Floating Active Emote Hologram Broadcast */}
      <AnimatePresence>
        {activeEmoteBanner && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div
              className="px-4 py-2 rounded-2xl border flex items-center gap-3 backdrop-blur-md shadow-2xl"
              style={{
                backgroundColor: 'rgba(10, 10, 18, 0.92)',
                borderColor: activeEmoteBanner.emote.color,
                boxShadow: `0 0 25px ${activeEmoteBanner.emote.color}80`,
              }}
            >
              <span className="text-2xl animate-bounce">{activeEmoteBanner.emote.icon}</span>
              <div>
                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  RADIO BROADCAST • {activeEmoteBanner.senderName}
                </div>
                <div
                  className="font-['Orbitron',sans-serif] font-black text-sm tracking-wide"
                  style={{ color: activeEmoteBanner.emote.color }}
                >
                  {activeEmoteBanner.emote.label}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Toggle Button */}
      <button
        id="btn-pilot-radio-toggle"
        onClick={() => {
          synth.playButtonClick();
          setIsOpen(!isOpen);
        }}
        title="Pilot Radio Emotes"
        className={`p-2.5 rounded-full border transition-all flex items-center justify-center ${
          isOpen
            ? 'bg-pink-600 border-pink-400 text-white shadow-[0_0_15px_rgba(236,72,153,0.7)]'
            : 'bg-black/70 border-cyan-500/40 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-950/60 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
        }`}
      >
        {isOpen ? <X className="w-4 h-4" /> : <Radio className="w-4 h-4 animate-pulse" />}
      </button>

      {/* Holographic Radial Menu Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="absolute bottom-12 right-0 z-50 w-72 p-3 bg-black/95 border border-cyan-500/50 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.4)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-cyan-500/20">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>PILOT RADIO CHIRPS</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-400">INSTANT PING</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PILOT_EMOTES.map((emote) => (
                <button
                  key={emote.id}
                  id={`btn-emote-${emote.id}`}
                  onClick={() => handleSelectEmote(emote)}
                  className="p-2 rounded-xl bg-zinc-900/80 border border-zinc-700/60 hover:border-cyan-400 hover:bg-cyan-950/40 transition-all flex items-center gap-2 group text-left"
                >
                  <span className="text-xl group-hover:scale-125 transition-transform">
                    {emote.icon}
                  </span>
                  <div className="overflow-hidden">
                    <span
                      className="block text-[11px] font-['Orbitron',sans-serif] font-bold truncate group-hover:text-white"
                      style={{ color: emote.color }}
                    >
                      {emote.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
