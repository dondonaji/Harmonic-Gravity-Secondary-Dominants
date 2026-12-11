import React from 'react';
import { HARMONIC_COLORS } from '../lib/musicTheory';
import { Info } from 'lucide-react';

export const HarmonicColorLegend: React.FC = () => {
  return (
    <div className="p-3.5 bg-slate-950 border border-slate-800 text-xs font-mono">
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-400">
        <span className="flex items-center gap-1.5 font-bold text-white uppercase tracking-wider">
          <Info className="w-3.5 h-3.5 text-blue-400" />
          MUSIC THEORY HARMONIC COLOR CODE (SWISS FUNCTIONAL SYSTEM)
        </span>
        <span className="hidden md:inline text-slate-500">
          Rooted in Riemann & Rameau Functional Tonal Analysis
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <div className="p-2 border border-blue-500/60 bg-blue-950/40">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-blue-500" />
            <strong className="text-blue-300 font-bold">TONIC (I, vi, iii)</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Home, rest, acoustic base anchor
          </div>
        </div>

        <div className="p-2 border border-emerald-500/60 bg-emerald-950/40">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-emerald-500" />
            <strong className="text-emerald-300 font-bold">SUBDOMINANT (IV, ii)</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Departure, motion, plagal lift
          </div>
        </div>

        <div className="p-2 border border-amber-500/60 bg-amber-950/40">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-amber-500" />
            <strong className="text-amber-300 font-bold">PRIMARY DOMINANT (V)</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Diatonic 5th overtone tension
          </div>
        </div>

        <div className="p-2 border border-orange-500/60 bg-orange-950/40">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-orange-500" />
            <strong className="text-orange-300 font-bold">SECONDARY DOM (V⁷/x)</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Foreign chromatic vector injection
          </div>
        </div>

        <div className="p-2 border border-red-500/60 bg-red-950/40">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-red-500" />
            <strong className="text-red-300 font-bold">LEADING TONE (+1 st)</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Artificial raised 3rd pulling up
          </div>
        </div>

        <div className="p-2 border border-purple-500/60 bg-purple-950/40">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-purple-500" />
            <strong className="text-purple-300 font-bold">TRITONE (600 CENTS)</strong>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            45:32 instability forcing collapse
          </div>
        </div>
      </div>
    </div>
  );
};
