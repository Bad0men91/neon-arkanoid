import React, { useState } from 'react';
import { PlayerProfile } from '../types';
import { PILOT_CLASSES, getPilotClass, PilotClassId } from '../game/pilotClasses';
import { synth } from '../audio/synthEngine';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Zap,
  Sparkles,
  CheckCircle2,
  Lock,
  ChevronRight,
  Flame,
  X,
  Target,
  Bot,
  Award,
  CircleDot,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PilotSpecializationModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onSelectClass: (classId: PilotClassId) => void;
  onUnlockPerkNode: (nodeId: string, costCredits: number) => void;
}

export const PilotSpecializationModal: React.FC<PilotSpecializationModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSelectClass,
  onUnlockPerkNode,
}) => {
  const currentClassId: PilotClassId = (profile.pilotClass as PilotClassId) || 'striker';
  const [selectedClassId, setSelectedClassId] = useState<PilotClassId>(currentClassId);

  if (!isOpen) return null;

  const activeClassDef = getPilotClass(selectedClassId);
  const isSelectedActive = currentClassId === selectedClassId;
  const perksUnlocked = profile.pilotClassPerks || {};
  const safeCredits = typeof profile.credits === 'number' && Number.isFinite(profile.credits) ? profile.credits : 0;

  const handleSelectClass = (cId: PilotClassId) => {
    setSelectedClassId(cId);
    synth.playButtonClick();
  };

  const handleEquipClass = () => {
    synth.playPowerUpSound();
    onSelectClass(selectedClassId);
    confetti({
      particleCount: 40,
      spread: 70,
      origin: { y: 0.6 },
      colors: [activeClassDef.glowColor, '#ec4899', '#ffffff'],
    });
  };

  const handleUnlockNode = (nodeId: string, tier: number) => {
    const cost = tier * 150;
    if (safeCredits < cost) {
      synth.playArmorClink();
      return;
    }
    synth.playLevelUp();
    onUnlockPerkNode(nodeId, cost);
    confetti({
      particleCount: 25,
      spread: 50,
      origin: { y: 0.7 },
      colors: [activeClassDef.glowColor, '#facc15'],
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
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-pink-500/20 border border-cyan-400/50 text-cyan-300">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black italic tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 font-['Orbitron',sans-serif]">
                PILOT SPECIALIZATION MATRIX
              </h2>
              <p className="text-xs text-zinc-400 font-mono">
                CHOOSE YOUR PILOT COMBAT SPECIALIZATION & UNLOCK CLASS TALENTS
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              synth.playButtonClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Class Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PILOT_CLASSES.map((pClass) => {
              const isSelected = selectedClassId === pClass.id;
              const isEquipped = currentClassId === pClass.id;

              return (
                <button
                  key={pClass.id}
                  onClick={() => handleSelectClass(pClass.id)}
                  className={`relative p-4 rounded-2xl border text-left transition-all flex flex-col justify-between group ${
                    isSelected
                      ? 'bg-zinc-900/90 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                      : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {isEquipped && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-cyan-500 text-black text-[9px] font-mono font-black tracking-wider">
                      ACTIVE PILOT
                    </span>
                  )}
                  <div>
                    <div className="text-2xl mb-2">{pClass.badge}</div>
                    <div className="text-sm font-black font-['Orbitron',sans-serif] text-white tracking-wide">
                      {pClass.name}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400 mt-1 line-clamp-2">
                      {pClass.tagline}
                    </div>
                  </div>

                  <div className="mt-4 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] font-mono">
                    <span style={{ color: pClass.glowColor }}>{pClass.signatureBonus.split('&')[0]}</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Class Details & Signature Overview */}
          <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg border"
                style={{
                  backgroundColor: `${activeClassDef.accentColor}20`,
                  borderColor: activeClassDef.glowColor,
                }}
              >
                {activeClassDef.badge}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-white font-['Orbitron',sans-serif]">
                    {activeClassDef.name}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-zinc-800 text-cyan-300">
                    SPECIALIZATION
                  </span>
                </div>
                <p className="text-xs text-zinc-300 mt-1 max-w-xl">
                  {activeClassDef.description}
                </p>
                <div className="text-xs font-mono font-bold mt-1.5" style={{ color: activeClassDef.glowColor }}>
                  🌟 PASSIVE: {activeClassDef.signatureBonus}
                </div>
              </div>
            </div>

            {!isSelectedActive ? (
              <button
                onClick={handleEquipClass}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-['Orbitron',sans-serif] font-black text-xs tracking-wider bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black shadow-[0_0_16px_rgba(6,182,212,0.4)] transition-all flex-shrink-0"
              >
                EQUIP SPECIALIZATION
              </button>
            ) : (
              <div className="px-4 py-2 rounded-xl bg-cyan-950/80 border border-cyan-500/60 text-cyan-300 text-xs font-mono font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                ACTIVE DEPLOYED
              </div>
            )}
          </div>

          {/* Specialization Perk Tree Nodes */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono font-bold tracking-wider text-zinc-400 uppercase">
                CLASS TALENT TREE ({activeClassDef.name})
              </h3>
              <span className="text-xs font-mono text-yellow-400 font-bold">
                BALANCE: {safeCredits.toLocaleString()} CREDITS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activeClassDef.nodes.map((node) => {
                const isUnlocked = !!perksUnlocked[node.id];
                const cost = node.tier * 150;
                const canAfford = safeCredits >= cost;

                return (
                  <div
                    key={node.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                      isUnlocked
                        ? 'bg-zinc-900/80 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                        : 'bg-zinc-950/70 border-zinc-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xl">{node.icon}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                          TIER {node.tier}
                        </span>
                      </div>
                      <div className="text-sm font-black font-['Orbitron',sans-serif] text-white">
                        {node.name}
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        {node.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/80">
                      <div className="text-[11px] font-mono font-bold text-cyan-300 mb-2">
                        {node.statsLabel}
                      </div>

                      {isUnlocked ? (
                        <div className="w-full py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-mono font-black text-center flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          UNLOCKED & ACTIVE
                        </div>
                      ) : (
                        <button
                          onClick={() => handleUnlockNode(node.id, node.tier)}
                          disabled={!canAfford}
                          className={`w-full py-1.5 rounded-lg text-xs font-mono font-black tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                            canAfford
                              ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-[0_0_12px_rgba(234,179,8,0.4)] cursor-pointer'
                              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          UNLOCK ({cost} CR)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
