import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile, StoreItem } from '../types';
import {
  PADDLE_SHAPES,
  PADDLE_SKINS,
  PADDLE_ATTACHMENTS,
  PADDLE_AURAS,
  BALL_STYLES,
  THEME_PALETTES,
  SOUND_PACKS,
  renderCustomPaddle,
} from '../game/cosmetics';
import { calculatePilotRank } from '../game/pilotRank';
import { synth } from '../audio/synthEngine';
import {
  ArrowLeft,
  ShoppingBag,
  Coins,
  Check,
  Lock,
  Sparkles,
  Layers,
  Shield,
  Disc,
  Palette,
  Volume2,
  Gift,
  Download,
  Upload,
  XCircle,
  Copy,
  Sliders,
  Shapes,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StoreViewProps {
  profile: PlayerProfile;
  onBack: () => void;
  onPurchase: (item: StoreItem) => { success: boolean; message: string };
  onEquip: (category: StoreItem['category'], itemId: string) => void;
  onUnequip?: (category: StoreItem['category']) => void;
  triggerHaptic: (type: 'light' | 'medium' | 'heavy' | 'double') => void;
  onClaimDailyStash?: () => { success: boolean; message: string };
  onExportSaveCode?: () => string;
  onImportSaveCode?: (code: string) => { success: boolean; message: string };
}

export const StoreView: React.FC<StoreViewProps> = ({
  profile,
  onBack,
  onPurchase,
  onEquip,
  triggerHaptic,
  onClaimDailyStash,
  onExportSaveCode,
  onImportSaveCode,
}) => {
  const [activeCategory, setActiveCategory] = useState<
    'shape' | 'skin' | 'attachment' | 'aura' | 'ball' | 'palette' | 'sound'
  >('shape');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [exportedCode, setExportedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [filterRarity, setFilterRarity] = useState<string>('all');

  const today = new Date().toISOString().split('T')[0];
  const isDailyClaimed = profile.lastDailyStashClaimDate === today;

  const pilotRank = calculatePilotRank(profile?.pilotXp || 0);

  const safeCreditsValue =
    typeof profile?.credits === 'number' && Number.isFinite(profile.credits) && !isNaN(profile.credits)
      ? Math.max(0, Math.floor(profile.credits))
      : 50;

  // Live Animated Canvas Preview Ref for Showcase Banner
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let ballX = canvas.width / 2;
    let ballY = 15;
    let ballVx = 1.4;
    let ballVy = 1.1;

    const renderPreview = (timestamp: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle dark cyber backdrop
      ctx.fillStyle = 'rgba(10, 10, 20, 0.9)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid lines
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.15)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Render Active Custom Paddle
      const paddleW = 80;
      const paddleH = 14;
      const paddleX = (canvas.width - paddleW) / 2;
      const paddleY = canvas.height - 24;

      renderCustomPaddle(
        ctx,
        {
          x: paddleX,
          y: paddleY,
          width: paddleW,
          height: paddleH,
          isLaserActive: false,
        },
        profile.equippedSkin || 'skin_default',
        profile.equippedShape || 'shape_classic_capsule',
        profile.equippedAttachment || 'attach_none',
        profile.equippedAura || 'aura_none',
        false,
        timestamp
      );

      // Render Bouncing Energy Orb
      ballX += ballVx;
      ballY += ballVy;
      if (ballX <= 12 || ballX >= canvas.width - 12) ballVx *= -1;
      if (ballY <= 10 || ballY >= paddleY - 6) ballVy *= -1;

      const currentBall = BALL_STYLES.find((b) => b.id === profile.equippedBall) || BALL_STYLES[0];
      ctx.save();
      ctx.shadowColor = currentBall.accentColor || '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillStyle = currentBall.previewColor || '#38bdf8';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      animId = requestAnimationFrame(renderPreview);
    };

    animId = requestAnimationFrame(renderPreview);
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [profile.equippedShape, profile.equippedSkin, profile.equippedAttachment, profile.equippedAura, profile.equippedBall]);

  const handleClaimStash = () => {
    if (!onClaimDailyStash) return;
    const res = onClaimDailyStash();
    if (res.success) {
      synth.playPowerUpCollect();
      triggerHaptic('double');
    } else {
      synth.playButtonClick();
      triggerHaptic('light');
    }
    setFeedbackMsg(res.message);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleExport = () => {
    if (!onExportSaveCode) return;
    const code = onExportSaveCode();
    setExportedCode(code);
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleImport = () => {
    if (!onImportSaveCode || !saveCodeInput.trim()) return;
    const res = onImportSaveCode(saveCodeInput.trim());
    if (res.success) {
      synth.playPowerUpCollect();
      triggerHaptic('heavy');
      setShowVaultModal(false);
      setSaveCodeInput('');
    } else {
      synth.playLifeLost();
      triggerHaptic('medium');
    }
    setFeedbackMsg(res.message);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const getItemsForCategory = (): StoreItem[] => {
    let items: StoreItem[] = [];
    switch (activeCategory) {
      case 'shape':
        items = PADDLE_SHAPES;
        break;
      case 'skin':
        items = PADDLE_SKINS;
        break;
      case 'attachment':
        items = PADDLE_ATTACHMENTS;
        break;
      case 'aura':
        items = PADDLE_AURAS;
        break;
      case 'ball':
        items = BALL_STYLES;
        break;
      case 'palette':
        items = THEME_PALETTES;
        break;
      case 'sound':
        items = SOUND_PACKS;
        break;
    }

    if (filterRarity !== 'all') {
      return items.filter((i) => i.rarity === filterRarity);
    }
    return items;
  };

  const isUnlocked = (item: StoreItem): boolean => {
    if (
      item.id === 'shape_classic_capsule' ||
      item.id === 'skin_default' ||
      item.id === 'attach_none' ||
      item.id === 'aura_none' ||
      item.price === 0
    ) {
      return true;
    }

    switch (item.category) {
      case 'shape':
        return (profile.unlockedShapes || ['shape_classic_capsule']).includes(item.id);
      case 'skin':
        return (profile.unlockedSkins || []).includes(item.id);
      case 'attachment':
        return (profile.unlockedAttachments || []).includes(item.id);
      case 'aura':
        return (profile.unlockedAuras || []).includes(item.id);
      case 'ball':
        return (profile.unlockedBalls || []).includes(item.id);
      case 'palette':
        return (profile.unlockedPalettes || []).includes(item.id);
      case 'sound':
        return (profile.unlockedSounds || []).includes(item.id);
    }
  };

  const isEquipped = (item: StoreItem): boolean => {
    switch (item.category) {
      case 'shape':
        return (profile.equippedShape || 'shape_classic_capsule') === item.id;
      case 'skin':
        return profile.equippedSkin === item.id;
      case 'attachment':
        return (profile.equippedAttachment || 'attach_none') === item.id;
      case 'aura':
        return (profile.equippedAura || 'aura_none') === item.id;
      case 'ball':
        return profile.equippedBall === item.id;
      case 'palette':
        return profile.equippedPalette === item.id;
      case 'sound':
        return profile.equippedSound === item.id;
    }
  };

  const handleAction = (item: StoreItem) => {
    const unlocked = isUnlocked(item);
    const equipped = isEquipped(item);

    if (unlocked) {
      if (item.category === 'attachment') {
        if (equipped && item.id !== 'attach_none') {
          onEquip('attachment', 'attach_none');
          synth.playButtonClick();
          triggerHaptic('light');
          setFeedbackMsg(`Unequipped ${item.name}!`);
          setTimeout(() => setFeedbackMsg(null), 2000);
          return;
        }
      }

      if (item.category === 'aura') {
        if (equipped && item.id !== 'aura_none') {
          onEquip('aura', 'aura_none');
          synth.playButtonClick();
          triggerHaptic('light');
          setFeedbackMsg(`Unequipped ${item.name}!`);
          setTimeout(() => setFeedbackMsg(null), 2000);
          return;
        }
      }

      onEquip(item.category, item.id);
      synth.playButtonClick();
      triggerHaptic('light');
      setFeedbackMsg(`Equipped ${item.name}!`);
      setTimeout(() => setFeedbackMsg(null), 2000);
    } else {
      const res = onPurchase(item);
      if (res.success) {
        synth.playPowerUpCollect();
        triggerHaptic('heavy');
      } else {
        synth.playLifeLost();
        triggerHaptic('medium');
      }
      setFeedbackMsg(res.message);
      setTimeout(() => setFeedbackMsg(null), 2500);
    }
  };

  // Currently equipped items lookup for preview
  const currentShape = PADDLE_SHAPES.find((s) => s.id === (profile.equippedShape || 'shape_classic_capsule')) || PADDLE_SHAPES[0];
  const currentSkin = PADDLE_SKINS.find((s) => s.id === profile.equippedSkin) || PADDLE_SKINS[0];
  const currentAttach = PADDLE_ATTACHMENTS.find(
    (a) => a.id === (profile.equippedAttachment || 'attach_none')
  );
  const currentAura = PADDLE_AURAS.find(
    (au) => au.id === (profile.equippedAura || 'aura_none')
  );
  const currentBall = BALL_STYLES.find((b) => b.id === profile.equippedBall) || BALL_STYLES[0];

  const getRarityBadge = (rarity?: string) => {
    switch (rarity) {
      case 'mythic':
        return 'bg-gradient-to-r from-amber-400 via-rose-500 to-purple-600 text-white border-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.6)]';
      case 'legendary':
        return 'bg-amber-950/80 text-amber-300 border-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]';
      case 'epic':
        return 'bg-purple-950/80 text-purple-300 border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.4)]';
      case 'rare':
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.4)]';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="relative w-full h-full min-h-0 bg-black text-white flex flex-col select-none font-['Rajdhani',sans-serif] overflow-y-auto">
      {/* Sticky Header */}
      <div className="z-30 sticky top-0 flex items-center justify-between px-4 sm:px-6 py-3 bg-purple-950/95 backdrop-blur-md border-b border-purple-500/30 shadow-lg gap-2">
        <button
          id="btn-store-back"
          onClick={() => {
            synth.playButtonClick();
            triggerHaptic('light');
            onBack();
          }}
          className="flex items-center gap-1 text-xs font-mono font-bold text-purple-300 hover:text-white transition-colors flex-shrink-0"
        >
          <ArrowLeft className="w-4 h-4" /> MENU
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-pink-400 animate-pulse flex-shrink-0" />
          <h2 className="text-sm sm:text-lg font-black font-['Orbitron',sans-serif] text-cyan-300 tracking-wider truncate">
            COSMETIC ARMORY
          </h2>
        </div>

        {/* Earned Credits Counter */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-950/90 border border-yellow-400/60 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.3)] flex-shrink-0">
          <Coins className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
          <span className="font-['Orbitron',sans-serif] font-bold text-xs sm:text-sm text-yellow-300">
            {safeCreditsValue.toLocaleString()} CR
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-6xl mx-auto w-full gap-4">
        {/* Live Equipment Loadout Showcase Banner */}
        <div className="p-4 bg-gradient-to-r from-purple-950/90 via-slate-950/95 to-cyan-950/90 border border-purple-500/40 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-36 h-20 bg-black/90 rounded-xl border border-purple-500/40 flex items-center justify-center overflow-hidden flex-shrink-0">
              <canvas
                ref={previewCanvasRef}
                width={144}
                height={80}
                className="w-full h-full"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-300 flex-shrink-0" /> ACTIVE LOADOUT
              </div>
              <div className="text-sm font-['Orbitron',sans-serif] font-bold text-white flex items-center gap-2 mt-0.5 truncate">
                <span className="text-cyan-300">{currentShape.name}</span>
                <span className="text-purple-300 font-mono text-xs">({currentSkin.name})</span>
                {currentAttach && currentAttach.id !== 'attach_none' && (
                  <span className="text-[11px] text-pink-300 font-mono">+ {currentAttach.name}</span>
                )}
              </div>
              <div className="text-[11px] font-mono text-purple-300 mt-0.5 truncate">
                Aura: <span className="text-cyan-300">{currentAura?.name || 'None'}</span> • Orb:{' '}
                <span className="text-yellow-300">{currentBall.name}</span>
              </div>
              {pilotRank.discountPct > 0 && (
                <div className="text-[10px] font-mono font-bold text-amber-300 mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>{pilotRank.rankTitle}: {pilotRank.discountPct}% Rank Discount Active</span>
                </div>
              )}
            </div>
          </div>

          {/* Daily Supply Drop & Vault Buttons */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            <button
              onClick={handleClaimStash}
              disabled={isDailyClaimed}
              className={`flex-1 md:flex-initial h-10 px-4 rounded-xl text-xs font-['Orbitron',sans-serif] font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                isDailyClaimed
                  ? 'bg-purple-950/40 border border-purple-800/40 text-purple-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-black border border-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.5)] hover:scale-105 active:scale-95 animate-pulse'
              }`}
            >
              <Gift className="w-3.5 h-3.5 flex-shrink-0" />
              {isDailyClaimed ? 'CLAIMED TODAY' : '+50 SUPPLY'}
            </button>

            <button
              onClick={() => setShowVaultModal(true)}
              className="flex-1 md:flex-initial h-10 px-3.5 rounded-xl bg-purple-950/80 border border-purple-500/40 text-xs font-mono text-purple-300 hover:text-white transition-colors flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" /> BACKUP TOKEN
            </button>
          </div>
        </div>

        {/* Category Tabs Container */}
        <div className="w-full overflow-hidden">
          <div className="flex gap-2 overflow-x-auto pb-1.5 pt-0.5 scrollbar-thin scrollbar-thumb-purple-600">
            {(
              [
                { id: 'shape', label: 'PADDLE SHAPES', icon: Shapes },
                { id: 'skin', label: 'CHASSIS SKINS', icon: Layers },
                { id: 'attachment', label: 'ATTACHMENTS', icon: Shield },
                { id: 'aura', label: 'PADDLE AURAS', icon: Sparkles },
                { id: 'ball', label: 'ENERGY ORBS', icon: Disc },
                { id: 'palette', label: 'NEON PALETTES', icon: Palette },
                { id: 'sound', label: 'SYNTH AUDIO', icon: Volume2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`tab-store-${tab.id}`}
                  onClick={() => {
                    synth.playButtonClick();
                    triggerHaptic('light');
                    setActiveCategory(tab.id);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold font-['Orbitron',sans-serif] tracking-wider transition-all whitespace-nowrap flex-shrink-0 ${
                    activeCategory === tab.id
                      ? 'bg-gradient-to-r from-cyan-500 to-pink-500 text-white shadow-[0_0_18px_rgba(6,182,212,0.5)] border border-white/40'
                      : 'bg-purple-950/70 text-purple-300 border border-purple-500/30 hover:bg-purple-900/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rarity Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-purple-950/40 border border-purple-500/20 text-xs font-mono text-purple-300">
          <span className="text-[11px] text-purple-300">
            {getItemsForCategory().length} cosmetic items available
          </span>
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            <span className="text-[10px] text-purple-400 uppercase mr-1">Rarity:</span>
            {['all', 'common', 'rare', 'epic', 'legendary', 'mythic'].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRarity(r)}
                className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold transition-colors flex-shrink-0 ${
                  filterRarity === r
                    ? 'bg-cyan-500 text-black font-black'
                    : 'bg-purple-950/80 text-purple-300 hover:text-white border border-purple-500/30'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Feedback Toast */}
        {feedbackMsg && (
          <div className="p-2.5 rounded-xl bg-pink-950/90 border border-pink-500 text-center text-xs font-mono text-pink-200 animate-pulse shadow-[0_0_15px_rgba(236,72,153,0.4)]">
            {feedbackMsg}
          </div>
        )}

        {/* Item Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
          {getItemsForCategory().map((item) => {
            const unlocked = isUnlocked(item);
            const equipped = isEquipped(item);

            const discountRate = pilotRank.discountPct / 100;
            const finalPrice = Math.max(0, Math.floor(item.price * (1 - discountRate)));
            const hasDiscount = discountRate > 0 && item.price > 0 && finalPrice < item.price;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between h-full ${
                  equipped
                    ? 'bg-gradient-to-br from-purple-950/90 to-cyan-950/90 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.35)]'
                    : unlocked
                    ? 'bg-purple-950/60 border-purple-500/40 hover:border-purple-400'
                    : 'bg-slate-950/80 border-slate-800 opacity-90'
                }`}
              >
                <div>
                  {/* Card Visual Header */}
                  <div className="h-28 rounded-xl bg-black/80 border border-purple-500/20 mb-3 flex items-center justify-center relative overflow-hidden">
                    {/* Visual representation based on category */}
                    {item.category === 'shape' && (
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className="w-24 h-5 rounded border border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.6)]"
                          style={{
                            backgroundColor: item.previewColor || '#06b6d4',
                            borderRadius:
                              item.id === 'shape_quantum_wedge'
                                ? '12px 12px 2px 2px'
                                : item.id === 'shape_hyper_hexagon'
                                ? '8px'
                                : item.id === 'shape_stealth_cruiser'
                                ? '4px'
                                : '10px',
                          }}
                        />
                        <span className="text-[10px] font-mono text-cyan-300 font-bold uppercase">
                          FAIR HITBOX • UNIQUE AESTHETIC
                        </span>
                      </div>
                    )}

                    {item.category === 'skin' && (
                      <div
                        className="w-24 h-4 rounded shadow-[0_0_12px_currentColor] border border-white/60"
                        style={{
                          backgroundColor: item.previewColor,
                          color: item.accentColor || item.previewColor,
                        }}
                      />
                    )}

                    {item.category === 'attachment' && (
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-3.5 rounded bg-cyan-900 border border-cyan-400" />
                        <span className="text-xl">{item.iconName || '🛡️'}</span>
                      </div>
                    )}

                    {item.category === 'aura' && (
                      <div className="relative flex items-center justify-center">
                        <div
                          className="w-20 h-6 rounded-full blur-md opacity-80"
                          style={{ backgroundColor: item.accentColor || item.previewColor }}
                        />
                        <div className="absolute w-16 h-3 rounded bg-white/90 shadow-[0_0_10px_white]" />
                      </div>
                    )}

                    {item.category === 'ball' && (
                      <div
                        className="w-8 h-8 rounded-full border border-white/80 shadow-[0_0_15px_currentColor] animate-pulse"
                        style={{
                          backgroundColor: item.previewColor,
                          color: item.accentColor || '#38bdf8',
                        }}
                      />
                    )}

                    {item.category === 'palette' && (
                      <div className="flex gap-2">
                        {[item.previewColor, item.accentColor, '#ec4899'].map((c, i) => (
                          <div
                            key={i}
                            className="w-6 h-6 rounded-full border border-white/40 shadow-sm"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    )}

                    {item.category === 'sound' && (
                      <div className="flex items-center gap-2 text-pink-400">
                        <Volume2 className="w-8 h-8 animate-bounce" />
                      </div>
                    )}

                    {/* Rarity & Equipped Badges */}
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      {item.rarity && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono uppercase tracking-wider border ${getRarityBadge(
                            item.rarity
                          )}`}
                        >
                          {item.rarity}
                        </span>
                      )}
                      {equipped && (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-400 text-cyan-300 text-[10px] font-bold font-mono shadow-[0_0_8px_rgba(6,182,212,0.5)]">
                          EQUIPPED
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-['Orbitron',sans-serif] font-bold text-sm text-white mb-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-purple-200 font-mono mb-4 leading-relaxed min-h-[36px]">
                    {item.description}
                  </p>
                </div>

                {/* Card Action Button */}
                <div className="flex items-center gap-2 mt-auto pt-2 border-t border-purple-500/20">
                  {item.category === 'sound' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        synth.playLaserShot();
                        setTimeout(() => synth.playBrickDestroy('normal', 4), 150);
                      }}
                      title="Preview Sound Pack"
                      className="h-10 px-3 rounded-xl bg-purple-900/60 border border-purple-500/40 text-purple-300 hover:text-white flex items-center justify-center transition-colors flex-shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    id={`btn-store-item-${item.id}`}
                    onClick={() => handleAction(item)}
                    className={`flex-1 h-10 px-3 rounded-xl font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                      equipped &&
                      ((item.category === 'attachment' && item.id !== 'attach_none') ||
                        (item.category === 'aura' && item.id !== 'aura_none'))
                        ? 'bg-red-950/70 border border-red-500/60 text-red-300 hover:bg-red-900/80 cursor-pointer'
                        : equipped
                        ? 'bg-cyan-900/40 border border-cyan-500/50 text-cyan-300 cursor-default'
                        : unlocked
                        ? 'bg-purple-700 hover:bg-purple-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)] cursor-pointer'
                        : safeCreditsValue >= finalPrice
                        ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-black shadow-[0_0_15px_rgba(234,179,8,0.4)] font-black cursor-pointer hover:scale-[1.02]'
                        : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    {equipped &&
                    ((item.category === 'attachment' && item.id !== 'attach_none') ||
                      (item.category === 'aura' && item.id !== 'aura_none')) ? (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-red-400" /> UNEQUIP
                      </>
                    ) : equipped ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> ACTIVE
                      </>
                    ) : unlocked ? (
                      'EQUIP'
                    ) : (
                      <div className="flex items-center gap-1.5 truncate">
                        <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>UNLOCK FOR {finalPrice} CR</span>
                        {hasDiscount && (
                          <span className="line-through text-[10px] text-slate-900/70">
                            {item.price}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Save Code Vault Backup Modal */}
      <AnimatePresence>
        {showVaultModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-purple-950 border border-purple-500/60 rounded-2xl p-5 shadow-[0_0_30px_rgba(168,85,247,0.4)] text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-purple-500/30">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-['Orbitron',sans-serif] font-black text-base text-cyan-300">
                    CREDIT & SAVE VAULT
                  </h3>
                </div>
                <button
                  onClick={() => setShowVaultModal(false)}
                  className="text-purple-300 hover:text-white"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-purple-200 font-mono mt-3 leading-relaxed">
                Your credits and unlockables are automatically backed up across local storage layers. You can also export a manual portable token below to transfer between devices.
              </p>

              {/* Export Section */}
              <div className="mt-4 p-3 bg-black/50 border border-purple-500/30 rounded-xl">
                <div className="text-[11px] font-mono text-cyan-400 font-bold uppercase mb-1">
                  1. Export Save Token
                </div>
                <button
                  onClick={handleExport}
                  className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold flex items-center justify-center gap-2 shadow"
                >
                  <Copy className="w-4 h-4" />{' '}
                  {copiedCode ? 'COPIED TO CLIPBOARD!' : 'GENERATE & COPY SAVE CODE'}
                </button>
                {exportedCode && (
                  <div className="mt-2 text-[9px] font-mono text-slate-400 break-all p-1.5 bg-black/80 rounded border border-purple-900 max-h-16 overflow-y-auto">
                    {exportedCode}
                  </div>
                )}
              </div>

              {/* Import Section */}
              <div className="mt-4 p-3 bg-black/50 border border-purple-500/30 rounded-xl">
                <div className="text-[11px] font-mono text-yellow-400 font-bold uppercase mb-1">
                  2. Restore From Save Token
                </div>
                <input
                  type="text"
                  placeholder="Paste your backup save code here..."
                  value={saveCodeInput}
                  onChange={(e) => setSaveCodeInput(e.target.value)}
                  className="w-full px-3 py-2 bg-black/80 border border-purple-500/50 rounded-lg text-xs font-mono text-white placeholder-purple-400/50 focus:outline-none focus:border-cyan-400 mb-2"
                />
                <button
                  onClick={handleImport}
                  disabled={!saveCodeInput.trim()}
                  className="w-full py-2 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 disabled:opacity-40 rounded-lg text-xs font-['Orbitron',sans-serif] font-bold flex items-center justify-center gap-2 text-black shadow"
                >
                  <Upload className="w-4 h-4" /> RESTORE CREDITS & PROFILE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
