import React from 'react';
import { Achievement } from '../types';
import { Trophy, Coins, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose?: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onClose }) => {
  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ y: -80, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -80, opacity: 0, scale: 0.9 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          className="z-50 fixed top-4 left-1/2 -translate-x-1/2 max-w-sm w-[92%] pointer-events-auto cursor-pointer"
          onClick={onClose}
        >
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/95 via-indigo-950/95 to-cyan-950/95 border-2 border-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.5)] flex items-center justify-between font-['Rajdhani',sans-serif]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 border border-yellow-400 flex items-center justify-center text-2xl shadow-[0_0_12px_rgba(250,204,21,0.6)]">
                {achievement.icon || '🏆'}
              </div>

              <div>
                <div className="flex items-center gap-1 text-[10px] font-mono font-black text-yellow-400 uppercase tracking-widest">
                  <Sparkles className="w-3 h-3" /> MERIT UNLOCKED!
                </div>
                <div className="font-['Orbitron',sans-serif] font-bold text-sm text-white">
                  {achievement.title}
                </div>
                <div className="text-[11px] text-purple-200 font-mono line-clamp-1">
                  {achievement.description}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-950/80 border border-yellow-400 text-yellow-300 font-mono font-black text-xs shadow-[0_0_10px_rgba(250,204,21,0.4)]">
              <Coins className="w-3.5 h-3.5 text-yellow-400" />
              +{achievement.rewardCredits}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
