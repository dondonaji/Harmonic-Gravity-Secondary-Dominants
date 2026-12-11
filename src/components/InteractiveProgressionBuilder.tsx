import React, { useState, useRef, useEffect } from 'react';
import {
  ScaleDegree,
  SecondaryDominantInfo,
  ActivePlayingChord,
} from '../lib/musicTheory';
import { audioEngine } from '../lib/audioEngine';
import {
  Play,
  Pause,
  Plus,
  Trash2,
  RotateCcw,
  Sliders,
  Music2,
  ExternalLink,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export interface ProgressionItem {
  id: string;
  name: string;
  roman: string;
  midis: number[];
  notes: string[];
  isSecondary?: boolean;
}

interface InteractiveProgressionBuilderProps {
  scale: ScaleDegree[];
  secondaryDominants: Record<number, SecondaryDominantInfo>;
  activeDominant?: SecondaryDominantInfo | null;
  activeTarget?: ScaleDegree | null;
  importedProgression?: { items: ProgressionItem[]; title: string } | null;
  onPlayChords?: (midis: number[]) => void;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
  onInspectInLab?: (degree: number, label: string) => void;
}

export const InteractiveProgressionBuilder: React.FC<
  InteractiveProgressionBuilderProps
> = ({
  scale,
  secondaryDominants,
  activeDominant,
  activeTarget,
  importedProgression,
  onPlayChords,
  onPlayChordBroadcast,
  onInspectInLab,
}) => {
  const tonic = scale[0] || { chordSymbol: 'C', chordMidis: [48, 52, 55], chordNotes: ['C', 'E', 'G'], roman: 'I' };
  const domOfV = secondaryDominants[5] || { dominantName: 'D7', dominantRoman: 'V⁷/V', dominantMidis: [50, 54, 57, 60], dominantNotes: ['D', 'F#', 'A', 'C'] };
  const dominant = scale[4] || { chordSymbol: 'G', chordMidis: [55, 59, 62], chordNotes: ['G', 'B', 'D'], roman: 'V' };
  const supertonic = scale[1] || { chordSymbol: 'Dm', chordMidis: [50, 53, 57], chordNotes: ['D', 'F', 'A'], roman: 'ii' };
  const domOfii = secondaryDominants[2] || { dominantName: 'A7', dominantRoman: 'V⁷/ii', dominantMidis: [57, 61, 64, 67], dominantNotes: ['A', 'C#', 'E', 'G'] };

  // Default progression: I -> V7/ii -> ii -> V7/V -> V -> I
  const [progression, setProgression] = useState<ProgressionItem[]>([
    {
      id: '1',
      name: tonic.chordSymbol,
      roman: 'I',
      midis: tonic.chordMidis,
      notes: tonic.chordNotes,
    },
    {
      id: '2',
      name: domOfii.dominantName,
      roman: domOfii.dominantRoman,
      midis: domOfii.dominantMidis,
      notes: domOfii.dominantNotes,
      isSecondary: true,
    },
    {
      id: '3',
      name: supertonic.chordSymbol,
      roman: supertonic.roman,
      midis: supertonic.chordMidis,
      notes: supertonic.chordNotes,
    },
    {
      id: '4',
      name: domOfV.dominantName,
      roman: domOfV.dominantRoman,
      midis: domOfV.dominantMidis,
      notes: domOfV.dominantNotes,
      isSecondary: true,
    },
    {
      id: '5',
      name: dominant.chordSymbol,
      roman: dominant.roman,
      midis: dominant.chordMidis,
      notes: dominant.chordNotes,
    },
    {
      id: '6',
      name: tonic.chordSymbol,
      roman: 'I',
      midis: tonic.chordMidis,
      notes: tonic.chordNotes,
    },
  ]);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [bpm, setBpm] = useState<number>(90);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync external imported progressions (from SongExplorer, etc.)
  useEffect(() => {
    if (importedProgression && importedProgression.items.length > 0) {
      stopPlayback();
      setProgression(importedProgression.items);
    }
  }, [importedProgression]);

  const stopPlayback = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    audioEngine.stopAllNotes();
    setIsPlaying(false);
    setActiveStep(-1);
  };

  useEffect(() => {
    return () => stopPlayback();
  }, []);

  const playSequence = () => {
    stopPlayback();
    if (progression.length === 0) return;

    setIsPlaying(true);
    let step = 0;
    const stepDurationMs = (60 / bpm) * 1000 * 2; // 2 beats per chord

    const nextStep = () => {
      if (step >= progression.length) {
        stopPlayback();
        return;
      }

      const item = progression[step];
      setActiveStep(step);

      onPlayChords?.(item.midis);
      onPlayChordBroadcast?.({
        chordName: item.name,
        roman: item.roman,
        midis: item.midis,
        notes: item.notes,
        role: item.isSecondary ? 'dominant' : 'custom',
        source: 'builder',
        isInjectedAccidental: item.isSecondary,
      });

      audioEngine.playChord(item.midis, (stepDurationMs / 1000) * 0.9, 15);

      step++;
      timerRef.current = setTimeout(nextStep, stepDurationMs);
    };

    nextStep();
  };

  const handleAddDiatonic = (deg: ScaleDegree) => {
    const newItem: ProgressionItem = {
      id: Math.random().toString(),
      name: deg.chordSymbol,
      roman: deg.roman,
      midis: deg.chordMidis,
      notes: deg.chordNotes,
    };
    setProgression(prev => [...prev, newItem]);

    audioEngine.playChord(deg.chordMidis, 1.2);
    onPlayChords?.(deg.chordMidis);
    onPlayChordBroadcast?.({
      chordName: deg.chordSymbol,
      roman: deg.roman,
      midis: deg.chordMidis,
      notes: deg.chordNotes,
      role: deg.degree === 1 ? 'tonic' : 'custom',
      source: 'builder:palette',
    });
  };

  const handleAddSecondary = (degNum: number) => {
    const dom = secondaryDominants[degNum];
    if (!dom) return;
    const newItem: ProgressionItem = {
      id: Math.random().toString(),
      name: dom.dominantName,
      roman: dom.dominantRoman,
      midis: dom.dominantMidis,
      notes: dom.dominantNotes,
      isSecondary: true,
    };
    setProgression(prev => [...prev, newItem]);

    audioEngine.playChord(dom.dominantMidis, 1.3);
    onPlayChords?.(dom.dominantMidis);
    onPlayChordBroadcast?.({
      chordName: dom.dominantName,
      roman: dom.dominantRoman,
      midis: dom.dominantMidis,
      notes: dom.dominantNotes,
      role: 'dominant',
      source: 'builder:palette',
      isInjectedAccidental: true,
    });
  };

  const handleAppendActiveCadence = () => {
    if (!activeDominant || !activeTarget) return;

    const domItem: ProgressionItem = {
      id: Math.random().toString(),
      name: activeDominant.dominantName,
      roman: activeDominant.dominantRoman,
      midis: activeDominant.dominantMidis,
      notes: activeDominant.dominantNotes,
      isSecondary: true,
    };

    const targetItem: ProgressionItem = {
      id: Math.random().toString(),
      name: activeTarget.chordSymbol,
      roman: activeTarget.roman,
      midis: activeTarget.chordMidis,
      notes: activeTarget.chordNotes,
    };

    setProgression(prev => [...prev, domItem, targetItem]);
  };

  const handleRemove = (index: number) => {
    setProgression(prev => prev.filter((_, i) => i !== index));
  };

  const handleClear = () => {
    stopPlayback();
    setProgression([]);
  };

  const loadPreset = (presetName: 'ragtime' | 'gospel' | 'ballad') => {
    stopPlayback();
    if (presetName === 'ragtime') {
      // I -> V7/vi -> V7/ii -> V7/V -> V -> I
      const vOfvi = secondaryDominants[6];
      const vOfii = secondaryDominants[2];
      const vOfV = secondaryDominants[5];
      setProgression([
        {
          id: 'r1',
          name: scale[0].chordSymbol,
          roman: 'I',
          midis: scale[0].chordMidis,
          notes: scale[0].chordNotes,
        },
        {
          id: 'r2',
          name: vOfvi.dominantName,
          roman: vOfvi.dominantRoman,
          midis: vOfvi.dominantMidis,
          notes: vOfvi.dominantNotes,
          isSecondary: true,
        },
        {
          id: 'r3',
          name: vOfii.dominantName,
          roman: vOfii.dominantRoman,
          midis: vOfii.dominantMidis,
          notes: vOfii.dominantNotes,
          isSecondary: true,
        },
        {
          id: 'r4',
          name: vOfV.dominantName,
          roman: vOfV.dominantRoman,
          midis: vOfV.dominantMidis,
          notes: vOfV.dominantNotes,
          isSecondary: true,
        },
        {
          id: 'r5',
          name: scale[4].chordSymbol,
          roman: 'V',
          midis: scale[4].chordMidis,
          notes: scale[4].chordNotes,
        },
        {
          id: 'r6',
          name: scale[0].chordSymbol,
          roman: 'I',
          midis: scale[0].chordMidis,
          notes: scale[0].chordNotes,
        },
      ]);
    } else if (presetName === 'gospel') {
      // I -> V7/IV -> IV -> I
      const vOfIV = secondaryDominants[4];
      setProgression([
        {
          id: 'g1',
          name: scale[0].chordSymbol,
          roman: 'I',
          midis: scale[0].chordMidis,
          notes: scale[0].chordNotes,
        },
        {
          id: 'g2',
          name: vOfIV.dominantName,
          roman: vOfIV.dominantRoman,
          midis: vOfIV.dominantMidis,
          notes: vOfIV.dominantNotes,
          isSecondary: true,
        },
        {
          id: 'g3',
          name: scale[3].chordSymbol,
          roman: 'IV',
          midis: scale[3].chordMidis,
          notes: scale[3].chordNotes,
        },
        {
          id: 'g4',
          name: scale[0].chordSymbol,
          roman: 'I',
          midis: scale[0].chordMidis,
          notes: scale[0].chordNotes,
        },
      ]);
    } else if (presetName === 'ballad') {
      // I -> V7/vi -> vi -> IV
      const vOfvi = secondaryDominants[6];
      setProgression([
        {
          id: 'b1',
          name: scale[0].chordSymbol,
          roman: 'I',
          midis: scale[0].chordMidis,
          notes: scale[0].chordNotes,
        },
        {
          id: 'b2',
          name: vOfvi.dominantName,
          roman: vOfvi.dominantRoman,
          midis: vOfvi.dominantMidis,
          notes: vOfvi.dominantNotes,
          isSecondary: true,
        },
        {
          id: 'b3',
          name: scale[5].chordSymbol,
          roman: 'vi',
          midis: scale[5].chordMidis,
          notes: scale[5].chordNotes,
        },
        {
          id: 'b4',
          name: scale[3].chordSymbol,
          roman: 'IV',
          midis: scale[3].chordMidis,
          notes: scale[3].chordNotes,
        },
      ]);
    }
  };

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 p-4 md:p-6 text-slate-100">
      {/* Swiss Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-white font-bold tracking-widest uppercase">
            <span>[ CHAIN BUILDER SEC. 05 ]</span>
            <span>·</span>
            <span>Polyphonic Harmonic Sequencer</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white mt-1">
            Harmonic Chain Laboratory
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Construct and test harmonic chains connecting secondary dominants into resolution targets. Synchronized in real time with the Acoustic Piano.
          </p>
        </div>

        {/* Presets & Tempo Controls */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <span>BPM:</span>
            <input
              type="range"
              min="50"
              max="140"
              value={bpm}
              onChange={e => setBpm(Number(e.target.value))}
              className="w-20 accent-blue-500 cursor-pointer"
            />
            <span className="w-8 font-bold text-white">{bpm}</span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => loadPreset('ragtime')}
              className="px-2.5 py-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Circle Chain
            </button>
            <button
              type="button"
              onClick={() => loadPreset('gospel')}
              className="px-2.5 py-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              V⁷/IV Lift
            </button>
            <button
              type="button"
              onClick={() => loadPreset('ballad')}
              className="px-2.5 py-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Minor Pull
            </button>
          </div>
        </div>
      </div>

      {/* Progression Timeline Canvas */}
      <div className="p-4 bg-slate-950 border border-slate-800 my-4 min-h-[120px] flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 mb-3 gap-2">
          <div className="flex items-center gap-2">
            <span>ACTIVE TIMELINE ({progression.length} CHORDS)</span>
            {importedProgression && (
              <span className="text-amber-400 text-[11px]">
                [IMPORTED: {importedProgression.title}]
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {activeDominant && activeTarget && (
              <button
                type="button"
                onClick={handleAppendActiveCadence}
                className="text-orange-400 hover:text-orange-300 transition-colors flex items-center gap-1 cursor-pointer font-bold"
                title="Append the secondary dominant cadence currently selected in the Lab"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  + APPEND {activeDominant.dominantName} → {activeTarget.chordSymbol}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {progression.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 font-mono">
            Click chords below or append from the Acoustic Lab to construct your harmonic chain.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 items-center">
            {progression.map((item, idx) => {
              const isActive = activeStep === idx;

              let style = 'bg-slate-900 border-slate-800 text-slate-300';
              if (item.isSecondary) {
                style =
                  'bg-orange-950/60 border-orange-500/80 text-orange-200';
              }
              if (isActive) {
                style =
                  'bg-white border-white text-slate-950 ring-2 ring-blue-500 scale-[1.04] shadow-lg';
              }

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    audioEngine.playChord(item.midis, 1.2);
                    onPlayChords?.(item.midis);
                    onPlayChordBroadcast?.({
                      chordName: item.name,
                      roman: item.roman,
                      midis: item.midis,
                      notes: item.notes,
                      role: item.isSecondary ? 'dominant' : 'custom',
                      source: 'builder',
                      isInjectedAccidental: item.isSecondary,
                    });
                  }}
                  className={`p-3 border transition-all cursor-pointer flex flex-col justify-between min-w-[90px] relative group ${style}`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold">{item.roman}</span>
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        handleRemove(idx);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-400 transition-opacity ml-1 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>

                  <div className="my-1">
                    <span
                      className={`text-lg font-bold font-sans ${
                        isActive ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>

                  <div className="text-[10px] font-mono text-slate-400 truncate">
                    {item.notes.join(' ')}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Timeline Control Row */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (isPlaying ? stopPlayback() : playSequence())}
            disabled={progression.length === 0}
            className={`px-5 py-2 font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              isPlaying
                ? 'bg-red-950 text-red-200 border border-red-500'
                : progression.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-white hover:bg-slate-200 text-slate-950'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>PAUSE PLAYBACK</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>PLAY HARMONIC CHAIN</span>
              </>
            )}
          </button>

          <span className="text-xs font-mono text-slate-400">
            {isPlaying
              ? `Step ${activeStep + 1} of ${progression.length} playing...`
              : 'Polyphonic chord triggers with voice-leading connection'}
          </span>
        </div>
      </div>

      {/* Quick Insert Chords Palette */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Diatonic Chords */}
        <div className="p-4 bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3 pb-2 border-b border-slate-800">
            <span className="font-bold text-white uppercase">
              + INSERT DIATONIC CHORDS
            </span>
            <span>KEY OF {scale[0]?.name || 'C'}</span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 font-mono text-xs">
            {scale.map((deg, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleAddDiatonic(deg)}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-center transition-all cursor-pointer flex flex-col justify-between"
              >
                <span className="text-[10px] text-slate-400 font-bold">
                  {deg.roman}
                </span>
                <span className="text-sm font-bold text-white mt-1">
                  {deg.chordSymbol}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Dominant Chords */}
        <div className="p-4 bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3 pb-2 border-b border-slate-800">
            <span className="font-bold text-orange-400 uppercase">
              + INSERT SECONDARY DOMINANTS (V⁷/x)
            </span>
            <span>CHROMATIC VECTORS</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 font-mono text-xs">
            {[2, 3, 4, 5, 6].map(degNum => {
              const dom = secondaryDominants[degNum];
              if (!dom) return null;

              return (
                <button
                  key={degNum}
                  type="button"
                  onClick={() => handleAddSecondary(degNum)}
                  className="p-2 bg-orange-950/40 hover:bg-orange-950/80 border border-orange-700/60 text-center transition-all cursor-pointer flex flex-col justify-between"
                >
                  <span className="text-[10px] text-orange-300 font-bold">
                    {dom.dominantRoman}
                  </span>
                  <span className="text-sm font-bold text-white mt-1">
                    {dom.dominantName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
