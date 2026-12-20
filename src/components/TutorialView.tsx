import React, { useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, ChevronLeft, Zap, Shield, Flame, Crosshair, Award, Sparkles, Orbit, Skull } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { synth } from '../audio/synthEngine';

interface TutorialViewProps {
  onBack: () => void;
  onLaunchPractice: () => void;
}

const LESSONS = [
  {
    title: '1. PADDLE DEFLECTION GEOMETRY',
    subtitle: 'Angle Control & Kinetic Vectoring',
    icon: Crosshair,
    color: '#06b6d4',
    content:
      'The ball bounce angle is directly determined by WHERE it hits your paddle. Striking the dead-center launches the ball straight up. Striking the outer edges causes sharp 60° angle deflections to target tricky corners and sniper angles.',
    tip: 'Swipe your finger across the screen or use buttons in settings to smoothly glide your paddle into position.',
  },
  {
    title: '2. 16 HIGH-TECH POWER-UPS',
    subtitle: 'Physics Singularities & Weapon Systems',
    icon: Zap,
    color: '#ec4899',
    content:
      'Shattering bricks drops 16 unique cyber upgrades:\n' +
      '• GRAVITY WELL: Spawns an event horizon singularity pulling orbs in orbital trajectories!\n' +
      '• QUANTUM PHASE: Phase-shifts balls through dense defensive barriers with tri-harmonic score bursts!\n' +
      '• MAGNETIC REPULSOR: Generates an electromagnetic shield arc auto-deflecting nearby balls!\n' +
      '• TIME FREEZE CHARGE: Halts balls in zero-g chronostasis before blasting at hypersonic speed!\n' +
      '• NEON BUMPERS: Drops kinetic rebound bumpers for bonus rebound combo chains!\n' +
      '• MISSILE BARRAGE: Fires 4 micro-rockets targeting hardened enemy bricks!\n' +
      '• LASER, FIREBALL, MULTIBALL, STICKY & SHIELDS',
    tip: 'Catch golden credit tokens during gameplay to unlock cosmetic skins in the Armory!',
  },
  {
    title: '3. ENEMY BRICKS & HAZARDS',
    subtitle: 'Cryo Ice, Alien Goo & Turrets',
    icon: Shield,
    color: '#eab308',
    content:
      'Later campaign sectors deploy hostile alien brick archetypes:\n' +
      '• CRYO ICE (2 Hits): Slippery frosted blocks that shatter with crystal shards\n' +
      '• ALIEN BIO-GOO (3 Hits): Self-regenerating xenomorph slime that spews acid blobs\n' +
      '• STEALTH GHOSTS: Phasing quantum bricks that can only be hit when solid\n' +
      '• TURRET SPITTERS: Hostile cannons firing plasma projectile bolts down at your paddle\n' +
      '• EXPLOSIVE TNT: Chains shockwaves through adjacent bricks on impact',
    tip: 'Destroy Turret Spitters and TNT blocks early to prevent incoming hazard barrages!',
  },
  {
    title: '4. 25-LEVEL CAMPAIGN & BOSSES',
    subtitle: 'Epic Mega Dreadnoughts Every 5 Levels',
    icon: Skull,
    color: '#ef4444',
    content:
      'Fight across 5 distinct cosmic sectors spanning 25 adrenaline-packed levels:\n' +
      '• Sector 1 (L1-5): Neon Horizon -> [BOSS 1: Dreadnought MK-I]\n' +
      '• Sector 2 (L6-10): Cryo Glacier -> [BOSS 2: Glitch Mecha-Crab]\n' +
      '• Sector 3 (L11-15): Xenomorph Hive -> [BOSS 3: Chrono Hydra Tri-Core]\n' +
      '• Sector 4 (L16-20): Tesla Spire -> [BOSS 4: Bio-Slime Monolith Titan]\n' +
      '• Sector 5 (L21-25): Cosmic Event Horizon -> [FINAL BOSS: Retro Overlord Omega Titan]',
    tip: 'Boss battles feature kinetic shields and weakpoint cores indicated by the top HP health gauge!',
  },
  {
    title: '5. 2-PLAYER ONLINE / LOCAL CO-OP',
    subtitle: 'Dual-Device WebSocket & Split-Screen',
    icon: Award,
    color: '#10b981',
    content:
      'Team up with a friend on separate phones/laptops using 4-letter Room Codes or battle together on a single tablet screen! Player 1 defends the bottom cyan paddle, Player 2 commands the top magenta paddle, while dual glowing orbs bounce between you.',
    tip: 'Cooperative high scores post both players on the Global Synth Leaderboard!',
  },
];

export const TutorialView: React.FC<TutorialViewProps> = ({ onBack, onLaunchPractice }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const lesson = LESSONS[currentStep];
  const IconComponent = lesson.icon;

  const nextStep = () => {
    if (currentStep < LESSONS.length - 1) {
      setCurrentStep(currentStep + 1);
      synth.playButtonClick();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      synth.playButtonClick();
    }
  };

  return (
    <div className="relative w-full h-full bg-black text-white flex flex-col justify-between select-none font-['Rajdhani',sans-serif] overflow-y-auto">
      {/* Header */}
      <div className="z-20 sticky top-0 flex items-center justify-between px-6 py-4 bg-purple-950/80 backdrop-blur-md border-b border-purple-500/30">
        <button
          id="btn-tutorial-back"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-purple-300 hover:text-white font-mono"
        >
          <ArrowLeft className="w-4 h-4" /> MENU
        </button>

        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          <h2 className="text-xl font-black font-['Orbitron',sans-serif] text-cyan-300 tracking-wider">
            ARCADE ACADEMY
          </h2>
        </div>

        <div className="text-xs font-mono text-purple-300">
          STEP {currentStep + 1}/{LESSONS.length}
        </div>
      </div>

      {/* Main Lesson Body */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full p-6 rounded-3xl bg-purple-950/60 border border-purple-500/40 shadow-[0_0_30px_rgba(236,72,153,0.2)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="p-3 rounded-2xl bg-black/50 border shadow-[0_0_15px_currentColor]"
                  style={{ color: lesson.color, borderColor: lesson.color }}
                >
                  <IconComponent className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-['Orbitron',sans-serif] font-black text-lg text-white">
                    {lesson.title}
                  </h3>
                  <p className="text-xs font-mono text-purple-300">{lesson.subtitle}</p>
                </div>
              </div>

              <div className="my-4 text-sm text-slate-200 font-mono leading-relaxed whitespace-pre-line bg-black/40 p-4 rounded-xl border border-purple-500/20">
                {lesson.content}
              </div>

              <div className="p-3 bg-cyan-950/60 border border-cyan-500/40 rounded-xl text-xs font-mono text-cyan-300">
                <span className="font-bold text-yellow-400">PRO TIP: </span>
                {lesson.tip}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-purple-500/20">
              <button
                id="btn-tutorial-prev"
                onClick={prevStep}
                disabled={currentStep === 0}
                className={`p-3 rounded-xl border font-bold text-xs flex items-center gap-1 ${
                  currentStep === 0
                    ? 'opacity-30 border-slate-800 text-slate-500 cursor-not-allowed'
                    : 'border-purple-500/40 text-purple-300 hover:bg-purple-900/50'
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> PREV
              </button>

              {currentStep < LESSONS.length - 1 ? (
                <button
                  id="btn-tutorial-next"
                  onClick={nextStep}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_15px_rgba(6,182,212,0.5)] flex items-center gap-1"
                >
                  NEXT <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="btn-tutorial-practice"
                  onClick={onLaunchPractice}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(16,185,129,0.7)] flex items-center gap-1 animate-pulse"
                >
                  START PRACTICE SECTOR
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
