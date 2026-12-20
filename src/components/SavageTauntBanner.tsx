import React, { useEffect, useRef, useState } from 'react';
import { SavageTaunt } from '../game/savageTaunts';

interface SavageTauntBannerProps {
  taunt: SavageTaunt | null;
  onDismiss?: () => void;
  autoDismissMs?: number;
}

export const SavageTauntBanner: React.FC<SavageTauntBannerProps> = ({
  taunt,
  onDismiss,
  autoDismissMs = 3200,
}) => {
  const [currentTaunt, setCurrentTaunt] = useState<SavageTaunt | null>(taunt);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!taunt) {
      setIsFadingOut(false);
      setCurrentTaunt(null);
      return;
    }

    // New taunt received: show and start non-resetting dismiss timer
    setCurrentTaunt(taunt);
    setIsFadingOut(false);

    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, Math.max(800, autoDismissMs - 400));

    const dismissTimer = setTimeout(() => {
      setCurrentTaunt(null);
      setIsFadingOut(false);
      onDismissRef.current?.();
    }, autoDismissMs);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(dismissTimer);
    };
  }, [taunt?.tauntText, taunt?.speakerName, autoDismissMs]);

  if (!currentTaunt) return null;

  return (
    <div
      id="savage-enemy-taunt-banner"
      className={`z-30 absolute top-12 left-1/2 -translate-x-1/2 max-w-md w-[90%] sm:w-auto px-4 py-2 rounded-2xl bg-black/90 border-2 shadow-[0_0_25px_rgba(239,68,68,0.5)] backdrop-blur-md flex items-center gap-3 pointer-events-none select-none transition-all duration-400 ${
        isFadingOut ? 'opacity-0 -translate-y-2 scale-95' : 'opacity-100 translate-y-0 scale-100 animate-in fade-in slide-in-from-top-3 duration-200'
      }`}
      style={{ borderColor: currentTaunt.color }}
    >
      {/* Boss Avatar Frame */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 border relative overflow-hidden bg-slate-900 shadow-inner"
        style={{ borderColor: currentTaunt.glowColor }}
      >
        <span className="relative z-10">{currentTaunt.avatar}</span>
        <div
          className="absolute inset-0 opacity-20 animate-pulse"
          style={{ backgroundColor: currentTaunt.color }}
        />
      </div>

      {/* Speaker and Savage Roasting Text */}
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center gap-1.5 leading-none mb-0.5">
          <span
            className="text-[9px] font-mono font-black tracking-widest uppercase"
            style={{ color: currentTaunt.color }}
          >
            {currentTaunt.speakerName}
          </span>
          <span className="text-[8px] font-mono text-slate-400 bg-slate-800/80 px-1 py-0.5 rounded border border-slate-700">
            {currentTaunt.title}
          </span>
        </div>
        <p className="text-xs text-white font-medium leading-snug font-sans italic text-pink-100">
          &ldquo;{currentTaunt.tauntText}&rdquo;
        </p>
      </div>
    </div>
  );
};
