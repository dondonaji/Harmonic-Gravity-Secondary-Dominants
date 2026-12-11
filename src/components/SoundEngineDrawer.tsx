import React, { useState } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { X, Sliders, Volume2, Activity, Zap, Disc, RotateCcw } from 'lucide-react';

interface SoundEngineDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const SoundEngineDrawer: React.FC<SoundEngineDrawerProps> = ({
  isOpen,
  onClose,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute,
}) => {
  const [cutoff, setCutoff] = useState<number>(4200);
  const [detune, setDetune] = useState<number>(3);
  const [attack, setAttack] = useState<number>(0.015);
  const [release, setRelease] = useState<number>(0.35);

  if (!isOpen) return null;

  const handleCutoffChange = (val: number) => {
    setCutoff(val);
    audioEngine.setFilterCutoff(val);
  };

  const handleDetuneChange = (val: number) => {
    setDetune(val);
    audioEngine.setAnalogDetune(val);
  };

  const handleAttackChange = (val: number) => {
    setAttack(val);
    audioEngine.setAttackTime(val);
  };

  const handleReleaseChange = (val: number) => {
    setRelease(val);
    audioEngine.setReleaseTime(val);
  };

  const handleResetDefaults = () => {
    handleCutoffChange(4200);
    handleDetuneChange(3);
    handleAttackChange(0.015);
    handleReleaseChange(0.35);
    onVolumeChange(0.75);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full bg-[#0A0A0C] border-l border-white/15 p-6 flex flex-col justify-between font-mono text-white/90 select-none overflow-y-auto hairline-bezel">
        {/* Drawer Header */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="font-bold text-xs tracking-widest uppercase text-white">
                SYNTHESIS ENGINE DOCK // MODIFIERS
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-[11px] text-white/50 mt-3 leading-relaxed">
            Real-time Web Audio parameter calibration. Controls analog overtones, lowpass filter resonance, and tactile envelope curve.
          </p>

          {/* Parameter Sliders */}
          <div className="space-y-6 mt-6">
            {/* 1. Lowpass Filter Cutoff */}
            <div className="space-y-2 p-3 bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  ACOUSTIC FILTER CUTOFF:
                </span>
                <span className="font-bold text-cyan-400">{cutoff} Hz</span>
              </div>
              <input
                type="range"
                min="500"
                max="9000"
                step="50"
                value={cutoff}
                onChange={e => handleCutoffChange(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-white/10 h-1.5 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-white/30">
                <span>WARM DARK (500Hz)</span>
                <span>CRISP OVERTONES (9kHz)</span>
              </div>
            </div>

            {/* 2. Analog Drift & Detune */}
            <div className="space-y-2 p-3 bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 flex items-center gap-1.5">
                  <Disc className="w-3.5 h-3.5 text-amber-400" />
                  ANALOG DETUNE SPREAD:
                </span>
                <span className="font-bold text-amber-400">{detune} cents</span>
              </div>
              <input
                type="range"
                min="0"
                max="18"
                step="1"
                value={detune}
                onChange={e => handleDetuneChange(Number(e.target.value))}
                className="w-full accent-amber-400 bg-white/10 h-1.5 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-white/30">
                <span>0¢ PURE DIGITAL</span>
                <span>18¢ VINTAGE TAPE DRIFT</span>
              </div>
            </div>

            {/* 3. Attack & Release Envelopes */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-black/60 border border-white/10 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">ATTACK:</span>
                  <span className="text-white font-bold">{Math.round(attack * 1000)}ms</span>
                </div>
                <input
                  type="range"
                  min="0.005"
                  max="0.12"
                  step="0.005"
                  value={attack}
                  onChange={e => handleAttackChange(Number(e.target.value))}
                  className="w-full accent-blue-400 bg-white/10 h-1.5 cursor-pointer"
                />
              </div>

              <div className="p-3 bg-black/60 border border-white/10 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">RELEASE:</span>
                  <span className="text-white font-bold">{Math.round(release * 1000)}ms</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.2"
                  step="0.05"
                  value={release}
                  onChange={e => handleReleaseChange(Number(e.target.value))}
                  className="w-full accent-blue-400 bg-white/10 h-1.5 cursor-pointer"
                />
              </div>
            </div>

            {/* 4. Master Synthesizer Output */}
            <div className="space-y-2 p-3 bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-white" />
                  MASTER GAIN:
                </span>
                <span className="font-bold text-white">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={e => onVolumeChange(parseFloat(e.target.value))}
                className="w-full accent-white bg-white/10 h-1.5 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-1.5 bg-black hover:bg-white/10 text-white/50 hover:text-white border border-white/10 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET DEFAULTS</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-white text-black font-bold text-xs hover:bg-white/90 transition-colors cursor-pointer"
          >
            APPLY & CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
