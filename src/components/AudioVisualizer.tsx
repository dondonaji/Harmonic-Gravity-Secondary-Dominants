import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../lib/audioEngine';

interface AudioVisualizerProps {
  className?: string;
  isActive?: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ className = '', isActive = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const analyser = audioEngine.getAnalyser();
    const bufferLength = analyser ? analyser.frequencyBinCount : 128;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (!analyser || !isActive) {
        // Draw idle subtle baseline
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        return;
      }

      analyser.getByteTimeDomainData(dataArray);

      // Check if sound is actively playing
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += Math.abs(dataArray[i] - 128);
      }
      const isSounding = sum > 4;

      ctx.lineWidth = isSounding ? 2 : 1.5;
      ctx.strokeStyle = isSounding ? '#38bdf8' : 'rgba(56, 189, 248, 0.3)';
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }

      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Subtle glow effect when sounding
      if (isSounding) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#38bdf8';
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isActive]);

  return (
    <div className={`relative flex items-center ${className}`}>
      <canvas
        ref={canvasRef}
        width={180}
        height={32}
        className="w-full h-8 rounded bg-slate-950/60 border border-slate-800/80"
        title="Real-time Acoustic Waveform Monitor"
      />
      <span className="absolute right-2 text-[10px] font-mono text-slate-500 uppercase tracking-wider pointer-events-none">
        Oscilloscope
      </span>
    </div>
  );
};
