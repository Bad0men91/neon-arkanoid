import React, { useState, useEffect, useRef } from 'react';
import { synth, JUKEBOX_TRACKS, JukeboxTrack } from '../audio/synthEngine';
import { motion } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Sliders,
  Sparkles,
  Music,
  Disc3,
  X,
  Zap,
  Activity,
  Radio,
} from 'lucide-react';

interface ProceduralSynthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProceduralSynthModal: React.FC<ProceduralSynthModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState(synth.isPlaying());
  const [currentTrack, setCurrentTrack] = useState<JukeboxTrack>(synth.getCurrentTrack());
  const [soundPack, setSoundPack] = useState<'synthwave' | 'chiptune' | 'heavy' | 'vaporwave'>(synth.soundPack);
  const [sfxVol, setSfxVol] = useState(synth.sfxVolume);
  const [musicVol, setMusicVol] = useState(synth.musicVolume);
  const [customBpm, setCustomBpm] = useState(synth.customBpm || synth.getCurrentTrack().bpm);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const data = synth.getAudioSpectrumData();
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(10, 10, 20, 0.6)';
      ctx.fillRect(0, 0, w, h);

      const barCount = 32;
      const barWidth = (w - 20) / barCount;

      for (let i = 0; i < barCount; i++) {
        const val = data[i] || 0;
        const barHeight = (val / 255) * (h - 20);

        const gradient = ctx.createLinearGradient(0, h - barHeight, 0, h);
        gradient.addColorStop(0, '#ec4899');
        gradient.addColorStop(0.5, '#06b6d4');
        gradient.addColorStop(1, '#8b5cf6');

        ctx.fillStyle = gradient;
        ctx.fillRect(10 + i * barWidth, h - barHeight - 10, barWidth - 2, barHeight);
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePlayToggle = () => {
    if (synth.isPlaying()) {
      synth.stopMusic();
      setIsPlaying(false);
    } else {
      synth.startMusic();
      setIsPlaying(true);
    }
  };

  const handleNextTrack = () => {
    const next = synth.nextTrack();
    setCurrentTrack(next);
    setCustomBpm(next.bpm);
    setIsPlaying(synth.isPlaying());
  };

  const handlePrevTrack = () => {
    const prev = synth.prevTrack();
    setCurrentTrack(prev);
    setCustomBpm(prev.bpm);
    setIsPlaying(synth.isPlaying());
  };

  const handleSoundPackChange = (pack: 'synthwave' | 'chiptune' | 'heavy' | 'vaporwave') => {
    synth.soundPack = pack;
    setSoundPack(pack);
    synth.playLaserSound();
  };

  const handleVolumeChange = (sfx: number, mus: number) => {
    setSfxVol(sfx);
    setMusicVol(mus);
    synth.setVolumes(sfx, mus);
  };

  const handleBpmChange = (bpm: number) => {
    setCustomBpm(bpm);
    synth.setCustomBpm(bpm);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in font-['Rajdhani',sans-serif]">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        className="relative w-full max-w-4xl bg-zinc-950 border border-cyan-500/40 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-cyan-500/30 flex items-center justify-between bg-gradient-to-r from-pink-950/40 via-purple-950/30 to-black">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-pink-500/20 border border-pink-400 text-pink-300 shadow-[0_0_15px_rgba(236,72,153,0.4)]">
              <Disc3 className="w-6 h-6 animate-spin" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black italic tracking-wider text-white font-['Orbitron',sans-serif]">
                PROCEDURAL SYNTH <span className="text-pink-400">& JUKEBOX</span>
              </h2>
              <p className="text-xs text-purple-300 font-mono">
                Web Audio Synth Engine • Multi-Track Adaptive Sequencer
              </p>
            </div>
          </div>

          <button
            id="btn-close-synth-modal"
            onClick={() => {
              synth.playButtonClick();
              onClose();
            }}
            className="p-2 rounded-full bg-zinc-900 border border-zinc-700 hover:border-pink-500 text-zinc-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Jukebox Player Column (7 cols) */}
          <div className="md:col-span-7 flex flex-col gap-4">
            {/* Realtime Spectrum Visualizer */}
            <div className="relative rounded-3xl overflow-hidden border border-pink-500/40 shadow-inner bg-black">
              <canvas ref={canvasRef} width={400} height={120} className="w-full h-28 block" />
              <div className="absolute top-2 left-3 flex items-center gap-1 text-[10px] font-mono text-cyan-300">
                <Activity className="w-3 h-3 text-pink-400 animate-pulse" />
                <span>REALTIME ANALYSER FFT</span>
              </div>
            </div>

            {/* Current Track Info & Controls */}
            <div className="p-5 rounded-3xl bg-zinc-900/90 border border-zinc-700/80 flex flex-col gap-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-mono text-pink-400 uppercase tracking-wider">
                    CURRENT PROCEDURAL TAPE
                  </div>
                  <h3 className="text-lg font-['Orbitron',sans-serif] font-black text-white">
                    {currentTrack.title}
                  </h3>
                  <div className="text-xs font-mono text-zinc-400">
                    {currentTrack.subgenre} • Key: {currentTrack.key} • {customBpm} BPM
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-synth-prev"
                    onClick={handlePrevTrack}
                    className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-all"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    id="btn-synth-play-pause"
                    onClick={handlePlayToggle}
                    className="p-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold hover:brightness-110 shadow-[0_0_20px_rgba(236,72,153,0.5)] transition-all"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <button
                    id="btn-synth-next"
                    onClick={handleNextTrack}
                    className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-all"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tempo BPM Adjuster */}
              <div>
                <div className="flex justify-between text-xs font-mono text-zinc-300 mb-1">
                  <span>Playback Tempo BPM</span>
                  <span className="text-cyan-400 font-bold">{customBpm} BPM</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="170"
                  value={customBpm}
                  onChange={(e) => handleBpmChange(Number(e.target.value))}
                  className="w-full accent-pink-400 h-2 bg-zinc-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Sound Pack Synthesizer Oscillator Model */}
              <div>
                <div className="text-xs font-mono text-cyan-300 font-bold mb-2">
                  OSCILLATOR SYNTHESIS PRESET
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'synthwave', name: "Outrun '84", icon: '🌆' },
                    { id: 'chiptune', name: 'NES 8-Bit', icon: '👾' },
                    { id: 'heavy', name: 'Darksynth', icon: '⚡' },
                    { id: 'vaporwave', name: 'Vapor 2088', icon: '🌌' },
                  ].map((pk) => (
                    <button
                      key={pk.id}
                      onClick={() => handleSoundPackChange(pk.id as any)}
                      className={`p-2.5 rounded-2xl border text-center transition-all ${
                        soundPack === pk.id
                          ? 'bg-pink-950/80 border-pink-400 text-white shadow-[0_0_15px_rgba(236,72,153,0.3)]'
                          : 'bg-black/60 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      <span className="text-lg block mb-0.5">{pk.icon}</span>
                      <span className="text-[11px] font-['Orbitron',sans-serif] font-bold block">
                        {pk.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Soundboard Triggers & Volumes Column (5 cols) */}
          <div className="md:col-span-5 flex flex-col gap-4">
            {/* Master Volume Sliders */}
            <div className="p-4 rounded-3xl bg-zinc-900/90 border border-zinc-700/80 flex flex-col gap-3">
              <div className="text-xs font-mono font-bold text-zinc-300 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>MASTER GAIN BUS</span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-mono text-zinc-400 mb-1">
                  <span>Procedural Music Gain</span>
                  <span className="text-pink-400">{Math.round(musicVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={musicVol}
                  onChange={(e) => handleVolumeChange(sfxVol, Number(e.target.value))}
                  className="w-full accent-pink-400 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-mono text-zinc-400 mb-1">
                  <span>SFX Laser & Impact Gain</span>
                  <span className="text-cyan-400">{Math.round(sfxVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={sfxVol}
                  onChange={(e) => handleVolumeChange(Number(e.target.value), musicVol)}
                  className="w-full accent-cyan-400 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Interactive Soundboard Matrix */}
            <div className="p-4 rounded-3xl bg-zinc-900/90 border border-zinc-700/80 flex flex-col gap-3">
              <div className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span>SFX MATRIX SOUNDBOARD</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'LASER BEAM', fn: () => synth.playLaserSound(), color: '#06b6d4' },
                  { label: 'SUB BOOM', fn: () => synth.playExplosionSound(), color: '#ec4899' },
                  { label: 'POWER UP', fn: () => synth.playPowerUpSound(), color: '#10b981' },
                  { label: 'SINGULARITY', fn: () => synth.playSingularityHum(), color: '#8b5cf6' },
                  { label: 'SHOCKWAVE', fn: () => synth.playShockwavePulse(), color: '#f59e0b' },
                  { label: 'TROLL GLITCH', fn: () => synth.playTrollGlitch(), color: '#ef4444' },
                  { label: 'RADIO PING', fn: () => synth.playPilotRadioChirp('overcharge'), color: '#3b82f6' },
                  { label: 'FANFARE', fn: () => synth.playIntroFanfare(), color: '#eab308' },
                ].map((sfx) => (
                  <button
                    key={sfx.label}
                    onClick={sfx.fn}
                    className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 hover:border-cyan-400 text-left transition-all active:scale-95 group"
                  >
                    <span
                      className="text-[10px] font-mono font-bold block group-hover:text-white"
                      style={{ color: sfx.color }}
                    >
                      {sfx.label}
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500">Instant Trigger</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
