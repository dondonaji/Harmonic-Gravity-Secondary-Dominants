import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { Activity, Music, Radio, Volume2 } from 'lucide-react';

interface CrtOscilloscopeProps {
  className?: string;
  isActive?: boolean;
  activePcs?: number[]; // Active pitch classes 0-11
  currentChordName?: string;
}

const PITCH_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const CrtOscilloscope: React.FC<CrtOscilloscopeProps> = ({
  className = '',
  isActive = true,
  activePcs = [],
  currentChordName,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const analyser = audioEngine.getAnalyser();
    const bufferLength = analyser ? analyser.frequencyBinCount : 256;
    const timeDomainArray = new Uint8Array(bufferLength);
    const frequencyArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;

      // Dark obsidian background
      ctx.fillStyle = '#08080B';
      ctx.fillRect(0, 0, width, height);

      // Subtle horizontal center grid line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      if (!analyser || !isActive) {
        // Idle resting line
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.3)';
        ctx.lineWidth = 2;
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        return;
      }

      analyser.getByteTimeDomainData(timeDomainArray);
      analyser.getByteFrequencyData(frequencyArray);

      // Detect if signal is active
      let sum = 0;
      for (let i = 0; i < 64; i++) {
        sum += Math.abs(timeDomainArray[i] - 128);
      }
      const isSounding = sum > 2;

      // Render smooth audio wave
      ctx.beginPath();
      ctx.lineWidth = isSounding ? 2.5 : 1.5;
      ctx.strokeStyle = isSounding ? '#38bdf8' : 'rgba(14, 165, 233, 0.4)';

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = timeDomainArray[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.stroke();

      // Subtle frequency energy fill at bottom
      if (isSounding) {
        const barWidth = width / 32;
        for (let b = 0; b < 32; b++) {
          const val = frequencyArray[b * 4] / 255;
          const barHeight = val * (height * 0.4);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
          ctx.fillRect(b * barWidth, height - barHeight, barWidth - 1, barHeight);
        }
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isActive]);

  return (
    <div className={`bg-[#0A0A0C] border border-white/15 p-3 flex flex-col md:flex-row items-center gap-4 ${className}`}>
      {/* Waveform Canvas */}
      <div className="relative w-full md:w-80 h-16 border border-white/10 bg-[#08080B] overflow-hidden shrink-0">
        <canvas
          ref={canvasRef}
          width={320}
          height={64}
          className="w-full h-full block"
        />
        <div className="absolute top-1 left-2 font-mono text-[9px] text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1">
          <Activity className="w-3 h-3" />
          <span>WAVEFORM MONITOR</span>
        </div>
      </div>

      {/* Active Chord Readout & Harmonic Pitch Class Radar */}
      <div className="flex-1 w-full flex flex-col justify-between gap-2 font-mono text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-white/40 text-[10px] uppercase font-bold">SONIDO ACTIVO:</span>
            <span className="px-2.5 py-0.5 bg-black border border-cyan-500/50 text-cyan-300 font-bold text-xs truncate max-w-[200px] sm:max-w-none">
              {currentChordName || 'Silencio (Toca cualquier acorde)'}
            </span>
          </div>

          <div className="text-[10px] text-white/40 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>RADAR 12-TET</span>
          </div>
        </div>

        {/* 12-TET Chromatic Pitch Classes Strip */}
        <div className="grid grid-cols-12 gap-1 text-center">
          {PITCH_NAMES.map((name, pc) => {
            const isActivePc = activePcs.includes(pc);
            return (
              <div
                key={name}
                className={`py-1 rounded-none border text-[10px] font-bold transition-all ${
                  isActivePc
                    ? 'bg-cyan-500 text-black border-cyan-400 shadow-md scale-105'
                    : 'bg-[#08080B] text-white/40 border-white/10'
                }`}
                title={`Pitch class: ${name}`}
              >
                {name}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
