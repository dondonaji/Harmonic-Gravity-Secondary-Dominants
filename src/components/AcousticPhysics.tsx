import React from 'react';
import {
  SecondaryDominantInfo,
  midiToFrequency,
  ActivePlayingChord,
} from '../lib/musicTheory';
import { Atom, Waves, Sparkles, Binary, Volume2, Play } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';

interface AcousticPhysicsProps {
  dominantInfo: SecondaryDominantInfo;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
}

export const AcousticPhysics: React.FC<AcousticPhysicsProps> = ({
  dominantInfo,
  onPlayChordBroadcast,
}) => {
  // Harmonic series breakdown for the dominant root
  const harmonics = [
    {
      harmonic: '1st (Fundamental)',
      ratio: '1:1',
      role: 'Root Anchor',
      interval: 'Unison',
      note: dominantInfo.dominantRoot,
    },
    {
      harmonic: '2nd Harmonic',
      ratio: '2:1',
      role: 'Octave Reinforcement',
      interval: 'Octave',
      note: dominantInfo.dominantRoot,
    },
    {
      harmonic: '3rd Harmonic',
      ratio: '3:2',
      role: 'Perfect Fifth (P5)',
      interval: 'Perfect 5th',
      note: dominantInfo.dominantNotes[2],
    },
    {
      harmonic: '4th Harmonic',
      ratio: '4:1',
      role: 'Double Octave',
      interval: '2 Octaves',
      note: dominantInfo.dominantRoot,
    },
    {
      harmonic: '5th Harmonic',
      ratio: '5:4',
      role: 'Pure Major 3rd (Leading Tone)',
      interval: 'Major 3rd',
      note: dominantInfo.dominantNotes[1],
    },
    {
      harmonic: '6th Harmonic',
      ratio: '6:1',
      role: 'Reinforced 5th',
      interval: 'Octave + 5th',
      note: dominantInfo.dominantNotes[2],
    },
    {
      harmonic: '7th Harmonic',
      ratio: '7:4',
      role: 'Harmonic 7th (Tendency Tone)',
      interval: 'Subminor 7th',
      note: dominantInfo.dominantNotes[3],
    },
  ];

  const handleAuditionHarmonic = (noteIndex: number) => {
    const midi =
      dominantInfo.dominantMidis[noteIndex % dominantInfo.dominantMidis.length];
    onPlayChordBroadcast?.({
      chordName: dominantInfo.dominantNotes[noteIndex],
      midis: [midi],
      role: 'dominant',
      source: 'physics:harmonic',
    });
    audioEngine.startNote(midi, 0.85);
    setTimeout(() => audioEngine.stopNote(midi), 800);
  };

  const handleAuditionTritone = () => {
    const tritoneMidis = [
      dominantInfo.dominantMidis[1],
      dominantInfo.dominantMidis[3],
    ];
    onPlayChordBroadcast?.({
      chordName: `Tritone Tension (${dominantInfo.tritonePair.note1}-${dominantInfo.tritonePair.note2})`,
      midis: tritoneMidis,
      role: 'tritone',
      source: 'physics:tritone',
      isInjectedAccidental: true,
    });
    audioEngine.playChord(tritoneMidis, 1.2);
  };

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 p-4 md:p-6 text-slate-100">
      {/* Header: Swiss Grid */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-cyan-400 font-bold tracking-widest uppercase">
            <span>[ PHYSICS SEC. 07 ]</span>
            <span>·</span>
            <span>ACOUSTIC OVERTONE RESONANCE</span>
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight mt-1">
            Acoustic Physics & Entropy: {dominantInfo.dominantName}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Why dominant seventh chords command forward motion: integer overtone resonance and 45:32 tritone entropy collapse.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAuditionTritone}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>ISOLATE TRITONE (600 CENTS)</span>
        </button>
      </div>

      {/* Grid: Overtones and Tritone Entropy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Harmonic Series Panel */}
        <div className="p-4 bg-slate-950 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Waves className="w-3.5 h-3.5 text-cyan-400" />
                The Natural Harmonic Series (Root: {dominantInfo.dominantRoot})
              </h4>
              <span className="text-[11px] font-mono text-slate-400">
                Integer Ratios
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              When any acoustic string or brass column vibrates at frequency{' '}
              <em className="text-slate-300">f</em>, it naturally generates
              integer harmonic multiples ($2f, 3f, 4f, 5f, 6f, 7f$). Notice that
              Harmonics 4, 5, 6, and 7 directly produce the dominant 7th chord!
            </p>

            {/* Visual Overtones Bar */}
            <div className="space-y-1 font-mono text-xs">
              {harmonics.map((h, i) => (
                <div
                  key={i}
                  onClick={() => handleAuditionHarmonic(i % dominantInfo.dominantMidis.length)}
                  className="flex items-center justify-between p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-slate-500 font-bold text-[10px]">
                      {i + 1}
                    </span>
                    <span className="text-white font-bold">{h.note}</span>
                    <span className="text-[10px] text-slate-400 font-sans">
                      ({h.interval})
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-cyan-400 font-bold text-[11px]">
                      {h.ratio}
                    </span>
                    <span className="text-[10px] text-slate-500 hidden sm:inline">
                      {h.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Acoustically emergent chord:</span>
            <span className="text-amber-400 font-bold">
              Harmonics 4:5:6:7 = {dominantInfo.dominantName}
            </span>
          </div>
        </div>

        {/* Tritone Vector & Entropy Panel */}
        <div className="p-4 bg-slate-950 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Binary className="w-3.5 h-3.5 text-purple-400" />
                The Tritone Vector: Critical Acoustic Instability
              </h4>
              <span className="text-[11px] font-mono text-purple-400">
                600 Cents · 45:32
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              Between the Major 3rd ({dominantInfo.tritonePair.note1}) and minor 7th ({dominantInfo.tritonePair.note2})
              lies an interval of 6 semitones (the tritone). In mathematical terms, this is $\sqrt{2} \approx 1.414$,
              the precise geometric bisector of the octave.
            </p>

            <div className="p-3 bg-purple-950/30 border-l-2 border-purple-500 mb-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-purple-300 mb-1">
                <span>Phase Interference & Roughness</span>
                <span>Max Entropy State</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Because neither note shares a simple harmonic ratio with the other, rapid acoustic phase beating (roughness)
                occurs. The brain interprets this roughness as{' '}
                <strong className="text-purple-300 font-bold">kinetic tension</strong>,
                which vanishes instantaneously when both notes resolve by minimal semitone distance to form the consonant
                major/minor third of the target chord ({dominantInfo.targetChordName}).
              </p>
            </div>

            {/* Note-by-note Frequency Readout */}
            <div className="space-y-1 font-mono text-xs">
              <div className="text-[11px] text-slate-400 mb-1 font-mono">
                Acoustic Frequencies for {dominantInfo.dominantName}:
              </div>
              <div className="grid grid-cols-2 gap-2">
                {dominantInfo.dominantMidis.map((midi, idx) => {
                  const freq = midiToFrequency(midi);
                  const note = dominantInfo.dominantNotes[idx];
                  const isTritone =
                    note === dominantInfo.tritonePair.note1 ||
                    note === dominantInfo.tritonePair.note2;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAuditionHarmonic(idx)}
                      className={`p-2 border cursor-pointer transition-colors flex items-center justify-between ${
                        isTritone
                          ? 'bg-purple-950/50 border-purple-600 hover:bg-purple-900/60'
                          : 'bg-slate-900 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`font-bold ${
                          isTritone ? 'text-purple-300' : 'text-slate-200'
                        }`}
                      >
                        {note}
                      </span>
                      <span className="text-[11px] text-cyan-300 font-mono">
                        {freq.toFixed(1)} Hz
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Tritone interval span:</span>
            <span className="text-purple-300 font-bold">
              6 semitones (Exact Octave Halving)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
