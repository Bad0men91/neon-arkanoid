import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Radio,
  Disc3,
  Sliders,
  X,
  Minimize2,
  Maximize2,
  Music,
  Headphones,
  Zap,
} from 'lucide-react';
import { synth, JUKEBOX_TRACKS, JukeboxTrack } from '../audio/synthEngine';

interface SynthwaveJukeboxProps {
  isOpen: boolean;
  onClose: () => void;
  isCompact?: boolean;
}

export const SynthwaveJukebox: React.FC<SynthwaveJukeboxProps> = ({
  isOpen,
  onClose,
  isCompact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(synth.isPlaying());
  const [currentTrack, setCurrentTrack] = useState<JukeboxTrack>(synth.getCurrentTrack());
  const [musicVol, setMusicVol] = useState(synth.musicVolume);
  const [sfxVol, setSfxVol] = useState(synth.sfxVolume);
  const [soundPack, setSoundPack] = useState<'synthwave' | 'chiptune' | 'heavy'>(synth.soundPack);
  const [spectrumData, setSpectrumData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);
  const [tapeAngle, setTapeAngle] = useState(0);
  const [isMinimized, setIsMinimized] = useState(isCompact);

  const animFrameRef = useRef<number | null>(null);

  // Synchronize playing state with synthesizer
  useEffect(() => {
    setIsPlaying(synth.isPlaying());
    setCurrentTrack(synth.getCurrentTrack());
  }, [isOpen]);

  // Audio spectrum visualizer and cassette tape animation loop
  useEffect(() => {
    let lastTime = performance.now();

    const updateVisuals = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      if (synth.isPlaying()) {
        setTapeAngle((prev) => (prev + dt * 180) % 360);
        const raw = synth.getAudioSpectrumData();
        const bands = [0, 0, 0, 0, 0, 0, 0, 0];
        const step = Math.floor(raw.length / 8) || 1;
        for (let i = 0; i < 8; i++) {
          const val = raw[i * step] || 0;
          bands[i] = Math.min(100, Math.round((val / 255) * 100));
        }
        setSpectrumData(bands);
      } else {
        setSpectrumData((prev) => prev.map((v) => Math.max(0, v - 5)));
      }

      animFrameRef.current = requestAnimationFrame(updateVisuals);
    };

    animFrameRef.current = requestAnimationFrame(updateVisuals);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const handleTogglePlay = () => {
    if (synth.isPlaying()) {
      synth.stopMusic();
      setIsPlaying(false);
    } else {
      synth.startMusic();
      setIsPlaying(true);
      setCurrentTrack(synth.getCurrentTrack());
    }
  };

  const handleNext = () => {
    const next = synth.nextTrack();
    setCurrentTrack(next);
    setIsPlaying(synth.isPlaying());
    synth.playButtonClick();
  };

  const handlePrev = () => {
    const prev = synth.prevTrack();
    setCurrentTrack(prev);
    setIsPlaying(synth.isPlaying());
    synth.playButtonClick();
  };

  const handleSelectTrack = (index: number) => {
    synth.selectTrack(index);
    setCurrentTrack(synth.getCurrentTrack());
    setIsPlaying(true);
    synth.playButtonClick();
  };

  const handleMusicVolumeChange = (v: number) => {
    setMusicVol(v);
    synth.setVolumes(sfxVol, v);
  };

  const handleSfxVolumeChange = (v: number) => {
    setSfxVol(v);
    synth.setVolumes(v, musicVol);
    synth.playPaddleHit(0);
  };

  const handleSoundPackChange = (pack: 'synthwave' | 'chiptune' | 'heavy') => {
    setSoundPack(pack);
    synth.soundPack = pack;
    synth.playPowerUpCollect();
  };

  if (!isOpen) return null;

  return (
    <div
      id="synthwave-jukebox-container"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="synthwave-jukebox-chassis"
        className={`w-full max-w-lg rounded-2xl bg-gradient-to-b from-slate-900 via-zinc-900 to-black border-2 border-cyan-500/60 shadow-[0_0_40px_rgba(6,182,212,0.4)] overflow-hidden text-white flex flex-col transition-all duration-300 ${
          isMinimized ? 'max-h-72' : 'max-h-[92vh]'
        }`}
      >
        {/* Header Bar */}
        <div
          id="jukebox-header"
          className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-cyan-500/30 select-none"
        >
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
            <span className="font-mono text-sm tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 font-bold">
              NEON-84 STEREO JUKEBOX
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              id="jukebox-minimize-btn"
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
              title={isMinimized ? 'Expand Deck' : 'Minimize Deck'}
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <button
              id="jukebox-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cassette Deck Window */}
        <div id="jukebox-cassette-deck" className="p-4 flex flex-col items-center bg-black/60 relative">
          <div
            id="cassette-tape-body"
            className="w-full max-w-md h-36 sm:h-40 rounded-xl bg-gradient-to-br from-zinc-800 via-neutral-900 to-stone-900 border border-slate-700 p-3 shadow-inner relative flex flex-col justify-between overflow-hidden"
          >
            {/* Cassette Label */}
            <div className="flex items-center justify-between px-3 py-1 bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 rounded-md shadow">
              <span className="font-mono text-xs font-black tracking-wider text-black">SIDE A / STEREO</span>
              <span className="font-mono text-[11px] font-bold text-white tracking-widest truncate max-w-[200px]">
                {currentTrack.title}
              </span>
              <span className="font-mono text-xs font-bold text-yellow-300">{currentTrack.bpm} BPM</span>
            </div>

            {/* Tape Reel Windows */}
            <div className="flex items-center justify-around my-auto px-6">
              {/* Left Spool */}
              <div className="relative flex items-center justify-center">
                <div
                  className="w-14 h-14 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center shadow-lg transition-transform"
                  style={{ transform: `rotate(${tapeAngle}deg)` }}
                >
                  <div className="w-10 h-10 rounded-full border border-dashed border-cyan-400 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-cyan-500/80" />
                  </div>
                </div>
                <div className="absolute w-20 h-20 rounded-full border border-slate-800 -z-0 opacity-40" />
              </div>

              {/* Tape Center Window */}
              <div className="w-24 h-10 bg-slate-950/90 rounded border border-slate-700 flex flex-col items-center justify-center px-2">
                <span className="font-mono text-[9px] text-cyan-400 tracking-wider">
                  {isPlaying ? '▶ TAPE PLAYING' : '❚❚ TAPE STOPPED'}
                </span>
                <span className="font-mono text-[10px] text-pink-400 font-bold">{currentTrack.key}</span>
              </div>

              {/* Right Spool */}
              <div className="relative flex items-center justify-center">
                <div
                  className="w-14 h-14 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center shadow-lg transition-transform"
                  style={{ transform: `rotate(${tapeAngle}deg)` }}
                >
                  <div className="w-10 h-10 rounded-full border border-dashed border-pink-400 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-pink-500/80" />
                  </div>
                </div>
                <div className="absolute w-20 h-20 rounded-full border border-slate-800 -z-0 opacity-40" />
              </div>
            </div>

            {/* Tape Lower Magnetic Reader Bar */}
            <div className="flex items-center justify-between px-4 py-0.5 bg-zinc-950/80 rounded border border-slate-800 text-[10px] font-mono text-slate-400">
              <span>TYPE II (CrO2)</span>
              <span className="text-cyan-400 font-bold">{currentTrack.subgenre}</span>
              <span>NR: ON</span>
            </div>
          </div>

          {/* 8-Band Audio Spectrum VU Visualizer */}
          <div
            id="jukebox-vu-meter"
            className="w-full max-w-md mt-3 px-4 py-2 bg-slate-950 rounded-lg border border-slate-800 flex items-end justify-between gap-1.5 h-12"
          >
            {spectrumData.map((height, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-0.5 h-full justify-end">
                <div
                  className="w-full rounded-sm transition-all duration-75"
                  style={{
                    height: `${Math.max(8, height)}%`,
                    backgroundColor:
                      height > 80
                        ? '#ef4444'
                        : height > 50
                        ? '#f59e0b'
                        : height > 25
                        ? '#10b981'
                        : '#06b6d4',
                    boxShadow:
                      height > 40
                        ? `0 0 6px ${height > 80 ? '#ef4444' : '#06b6d4'}`
                        : 'none',
                  }}
                />
                <span className="text-[8px] font-mono text-slate-500">{idx + 1}</span>
              </div>
            ))}
          </div>

          {/* Main Playback Transport Controls */}
          <div id="jukebox-transport-controls" className="flex items-center justify-center gap-4 mt-3">
            <button
              id="jukebox-prev-btn"
              onClick={handlePrev}
              className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 active:scale-95 transition-all shadow-md"
              title="Previous Track"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              id="jukebox-play-pause-btn"
              onClick={handleTogglePlay}
              className={`p-3.5 rounded-2xl font-bold flex items-center justify-center border-2 active:scale-95 transition-all shadow-lg ${
                isPlaying
                  ? 'bg-pink-600 border-pink-400 text-white shadow-[0_0_20px_rgba(236,72,153,0.5)]'
                  : 'bg-cyan-500 border-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.5)]'
              }`}
              title={isPlaying ? 'Pause Music' : 'Play Music'}
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
            </button>

            <button
              id="jukebox-next-btn"
              onClick={handleNext}
              className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:border-cyan-500 active:scale-95 transition-all shadow-md"
              title="Next Track"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Tracklist & Sound Adjustments */}
        {!isMinimized && (
          <div id="jukebox-body-content" className="p-4 space-y-4 overflow-y-auto max-h-72 border-t border-slate-800 bg-slate-900/90">
            {/* Track Selection List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Disc3 className="w-4 h-4" /> CASSETTE TAPE CATALOG (5 TRACKS)
                </span>
                <span className="font-mono text-[11px] text-slate-400">PROCEDURAL 80s SYNTH</span>
              </div>

              <div className="space-y-1.5">
                {JUKEBOX_TRACKS.map((track, idx) => {
                  const isCur = track.id === currentTrack.id;
                  return (
                    <button
                      key={track.id}
                      id={`jukebox-track-btn-${idx}`}
                      onClick={() => handleSelectTrack(idx)}
                      className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                        isCur
                          ? 'bg-gradient-to-r from-cyan-950 to-slate-900 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-xs font-bold ${
                            isCur ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          0{idx + 1}
                        </div>
                        <div>
                          <p className={`font-mono text-xs font-bold ${isCur ? 'text-cyan-300' : 'text-slate-200'}`}>
                            {track.title}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">{track.subgenre}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-[10px] text-pink-400 font-bold block">{track.bpm} BPM</span>
                        <span className="font-mono text-[9px] text-slate-500">{track.key}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Synthesizer & Volume Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              {/* Music Volume */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-1.5 font-mono text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-cyan-400" /> MUSIC LEVEL
                  </span>
                  <span className="text-cyan-400 font-bold">{Math.round(musicVol * 100)}%</span>
                </div>
                <input
                  id="jukebox-music-vol-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={musicVol}
                  onChange={(e) => handleMusicVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* SFX Volume */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-1.5 font-mono text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-pink-400" /> SFX IMPACT
                  </span>
                  <span className="text-pink-400 font-bold">{Math.round(sfxVol * 100)}%</span>
                </div>
                <input
                  id="jukebox-sfx-vol-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={sfxVol}
                  onChange={(e) => handleSfxVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-pink-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Synth Engine Pack Selector */}
            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <span className="font-mono text-xs text-slate-300 mb-2 block flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" /> SYNTHESIS ENGINE PRESET
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'synthwave', name: '80s Analog Saw' },
                  { id: 'chiptune', name: '8-Bit NES Chip' },
                  { id: 'heavy', name: 'Cyber Darksynth' },
                ].map((pack) => {
                  const isSelected = soundPack === pack.id;
                  return (
                    <button
                      key={pack.id}
                      id={`jukebox-pack-${pack.id}`}
                      onClick={() => handleSoundPackChange(pack.id as 'synthwave' | 'chiptune' | 'heavy')}
                      className={`p-2 rounded-lg text-center font-mono text-xs border transition-all ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {pack.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
