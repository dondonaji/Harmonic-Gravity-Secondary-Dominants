import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { audioEngine } from '../lib/audioEngine';
import {
  midiToFrequency,
  SecondaryDominantInfo,
  ScaleDegree,
  ActivePlayingChord,
  formatPitchName,
} from '../lib/musicTheory';
import {
  ArrowUpRight,
  Volume2,
  Keyboard,
  Play,
  Zap,
  Activity,
  CheckCircle2,
  Sparkles,
  Info,
} from 'lucide-react';
import { Language } from '../lib/i18n';

interface PianoKeyboardProps {
  language?: Language;
  keyRootPitch: number;
  keyRootName: string;
  selectedDominant: SecondaryDominantInfo | null;
  targetScaleDegree: ScaleDegree | null;
  activePlayingMidis?: number[];
  activePlayingChord?: ActivePlayingChord | null;
  onPlayNote?: (midi: number) => void;
  onAuditionCadence?: () => void;
  onAuditionDominant?: () => void;
  onAuditionTarget?: () => void;
  onAuditionTritone?: () => void;
}

interface KeyData {
  midi: number;
  pitchClass: number;
  octave: number;
  name: string;
  isBlack: boolean;
  pcKey?: string;
}

// PC Keyboard mapping centered on middle octave (C4 = MIDI 60)
const PC_KEY_MAP: Record<string, number> = {
  a: 60, // C4
  w: 61, // C#4
  s: 62, // D4
  e: 63, // D#4
  d: 64, // E4
  f: 65, // F4
  t: 66, // F#4
  g: 67, // G4
  y: 68, // G#4
  h: 69, // A4
  u: 70, // A#4
  j: 71, // B4
  k: 72, // C5
  o: 73, // C#5
  l: 74, // D5
  p: 75, // D#5
  ';': 76, // E5
};

const MIDI_TO_PC_KEY: Record<number, string> = Object.entries(PC_KEY_MAP).reduce(
  (acc, [key, midi]) => {
    acc[midi] = key.toUpperCase();
    return acc;
  },
  {} as Record<number, string>
);

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  language = 'en',
  keyRootPitch,
  keyRootName,
  selectedDominant,
  targetScaleDegree,
  activePlayingMidis = [],
  activePlayingChord = null,
  onPlayNote,
  onAuditionCadence,
  onAuditionDominant,
  onAuditionTarget,
  onAuditionTritone,
}) => {
  const isEs = language === 'es';
  const [pressedMidis, setPressedMidis] = useState<Set<number>>(new Set());
  const [hoveredKey, setHoveredKey] = useState<KeyData | null>(null);
  const [enablePcKeyboard, setEnablePcKeyboard] = useState<boolean>(true);
  const [discoveredDegrees, setDiscoveredDegrees] = useState<Set<string>>(new Set());

  // Track discovered secondary dominants per key (soft gamification)
  useEffect(() => {
    if (selectedDominant) {
      setDiscoveredDegrees(prev => new Set(prev).add(`${keyRootName}-${selectedDominant.targetRoman}`));
    }
  }, [selectedDominant, keyRootName]);

  // Generate 28 keys: C3 (MIDI 48) to E5 (MIDI 76)
  const START_MIDI = 48; // C3
  const END_MIDI = 76; // E5

  const keys: KeyData[] = useMemo(() => {
    const list: KeyData[] = [];
    const pitchNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

    for (let midi = START_MIDI; midi <= END_MIDI; midi++) {
      const pitchClass = midi % 12;
      const octave = Math.floor(midi / 12) - 1;
      const isBlack = [1, 3, 6, 8, 10].includes(pitchClass);
      list.push({
        midi,
        pitchClass,
        octave,
        name: pitchNames[pitchClass],
        isBlack,
        pcKey: MIDI_TO_PC_KEY[midi],
      });
    }
    return list;
  }, []);

  const whiteKeys = useMemo(() => keys.filter(k => !k.isBlack), [keys]);

  const handleKeyDown = useCallback(
    (key: KeyData) => {
      setPressedMidis(prev => new Set(prev).add(key.midi));
      audioEngine.startNote(key.midi, 0.85);
      onPlayNote?.(key.midi);
    },
    [onPlayNote]
  );

  const handleKeyUp = useCallback((key: KeyData) => {
    setPressedMidis(prev => {
      const next = new Set(prev);
      next.delete(key.midi);
      return next;
    });
    audioEngine.stopNote(key.midi);
  }, []);

  // Physical PC Keyboard Listener
  useEffect(() => {
    if (!enablePcKeyboard) return;

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.repeat
      ) {
        return;
      }

      const keyChar = e.key.toLowerCase();

      // Spacebar plays cadence
      if (e.code === 'Space') {
        e.preventDefault();
        onAuditionCadence?.();
        return;
      }

      const midi = PC_KEY_MAP[keyChar];
      if (midi) {
        e.preventDefault();
        const keyData = keys.find(k => k.midi === midi);
        if (keyData) {
          handleKeyDown(keyData);
        }
      }
    };

    const handleWindowKeyUp = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const keyChar = e.key.toLowerCase();
      const midi = PC_KEY_MAP[keyChar];
      if (midi) {
        e.preventDefault();
        const keyData = keys.find(k => k.midi === midi);
        if (keyData) {
          handleKeyUp(keyData);
        }
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    window.addEventListener('keyup', handleWindowKeyUp);

    return () => {
      window.removeEventListener('keydown', handleWindowKeyDown);
      window.removeEventListener('keyup', handleWindowKeyUp);
    };
  }, [enablePcKeyboard, keys, handleKeyDown, handleKeyUp, onAuditionCadence]);

  // Determine note status for key highlighting
  const getKeyHighlight = (key: KeyData) => {
    const isActivelyPressed =
      pressedMidis.has(key.midi) || activePlayingMidis.includes(key.midi);

    if (!selectedDominant) {
      return {
        isPressed: isActivelyPressed,
        isDominant: false,
        isTarget: false,
        isInjectedAccidental: false,
        isTritone: false,
        role: '',
      };
    }

    // Check if key pitch is in injected accidentals (e.g. C# in A7, F# in D7)
    const injectedAccidental = selectedDominant.injectedAccidentals.find(
      a => a.note.replace('b', '#') === key.name || a.note === key.name
    );

    // Check if key is part of dominant chord
    const isDominant = selectedDominant.dominantNotes.some(
      n => n.replace('b', '#') === key.name || n === key.name
    );

    // Check if key is part of target chord
    const isTarget = targetScaleDegree?.chordNotes.some(
      n => n.replace('b', '#') === key.name || n === key.name
    );

    // Check if key is in the tritone pair
    const isTritone =
      selectedDominant.tritonePair.note1 === key.name ||
      selectedDominant.tritonePair.note2 === key.name ||
      selectedDominant.tritonePair.note1.replace('b', '#') === key.name ||
      selectedDominant.tritonePair.note2.replace('b', '#') === key.name;

    return {
      isPressed: isActivelyPressed,
      isDominant,
      isTarget,
      isInjectedAccidental: Boolean(injectedAccidental),
      isTritone,
      role: injectedAccidental
        ? 'Leading Tone (+1 st)'
        : isDominant
        ? 'Dominant'
        : isTarget
        ? 'Target'
        : '',
    };
  };

  // Real-time acoustic analysis of currently vibrating frequencies
  const activeAllMidis = useMemo(() => {
    return Array.from(new Set([...Array.from(pressedMidis), ...activePlayingMidis])).sort(
      (a, b) => a - b
    );
  }, [pressedMidis, activePlayingMidis]);

  const acousticReadout = useMemo(() => {
    if (activeAllMidis.length === 0) return null;
    const lowestFreq = Math.round(midiToFrequency(activeAllMidis[0]));
    const highestFreq = Math.round(
      midiToFrequency(activeAllMidis[activeAllMidis.length - 1])
    );
    const noteNames = activeAllMidis.map(m => formatPitchName(m % 12));

    return {
      lowestFreq,
      highestFreq,
      noteNames: Array.from(new Set(noteNames)),
      count: activeAllMidis.length,
    };
  }, [activeAllMidis]);

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 p-4 md:p-5 text-slate-100 select-none">
      {/* Keyboard Header: Flat Swiss Standard */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
            <span className="font-bold text-white uppercase">
              {isEs ? '[ 03 ] TECLADO ACÚSTICO TÁCTIL' : '[ 03 ] ACOUSTIC TACTILE PIANO'}
            </span>
            <span>·</span>
            <span>C3 – E5 (28 KEYS)</span>
            <span>·</span>
            <span>{isEs ? 'VISUALIZACIÓN DE VOCES' : 'VOICE VISUALIZER'}</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">
            {isEs
              ? 'Teclado polifónico. Ilumina notas del acorde, la sensible inyectada (+1 st) y permite tocar con el teclado de tu PC (A–L).'
              : 'Polyphonic acoustic keyboard. Illuminates chord notes, injected leading tone (+1 st), and supports PC keyboard (A–L).'}
          </p>
        </div>

        {/* Controls: PC Keyboard toggle & Gamification Discoveries */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => setEnablePcKeyboard(prev => !prev)}
            className={`px-2.5 py-1 border transition-colors cursor-pointer flex items-center gap-1.5 ${
              enablePcKeyboard
                ? 'bg-blue-950 text-blue-300 border-blue-600'
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
            }`}
            title="Toggle PC QWERTY keyboard playing (A, W, S, E, D, F, T, G...)"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{isEs ? `TECLADO PC: ${enablePcKeyboard ? 'ACTIVO [A-L]' : 'OFF'}` : `PC KEYS: ${enablePcKeyboard ? 'ACTIVE [A-L]' : 'OFF'}`}</span>
          </button>

          {/* Key discoveries badge */}
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-slate-950 border border-slate-800 text-[11px]">
            <span className="text-slate-500">{isEs ? 'DESCUBIERTAS:' : 'DISCOVERED:'}</span>
            {['ii', 'iii', 'IV', 'V', 'vi'].map(deg => {
              const isFound = discoveredDegrees.has(`${keyRootName}-${deg}`);
              return (
                <span
                  key={deg}
                  className={`px-1 font-bold ${
                    isFound ? 'text-orange-400' : 'text-slate-700'
                  }`}
                  title={`Secondary dominant V⁷/${deg} in ${keyRootName}`}
                >
                  V⁷/{deg}{isFound ? '✓' : ''}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tactile Quick-Audition Strip (Flat Swiss Buttons) */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 p-2 bg-slate-950 border border-slate-800 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-500 mr-1 hidden md:inline">AUDITION PADS:</span>

          {selectedDominant && (
            <>
              {/* Dominant Trig with Normal / -1 Oct */}
              <div className="flex items-center border border-orange-600/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => onAuditionDominant?.()}
                  className="px-2.5 py-1 bg-orange-950/70 hover:bg-orange-900 text-orange-200 font-bold transition-all cursor-pointer flex items-center gap-1 border-r border-orange-600/50"
                  title="Audition Dominant (Normal register)"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{selectedDominant.dominantName} ({selectedDominant.dominantRoman})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const shifted = selectedDominant.dominantMidis.map(m => Math.max(24, m - 12));
                    audioEngine.playChord(shifted, 1.3);
                  }}
                  className="px-1.5 py-1 bg-orange-900/60 hover:bg-orange-800 text-[10px] text-orange-300 font-bold transition-colors cursor-pointer"
                  title="Audition Dominant -1 Octave (Sub Bass)"
                >
                  ▼ -1 OCT
                </button>
              </div>

              {/* Target Trig with Normal / -1 Oct */}
              <div className="flex items-center border border-emerald-600/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => onAuditionTarget?.()}
                  className="px-2.5 py-1 bg-emerald-950/70 hover:bg-emerald-900 text-emerald-200 font-bold transition-all cursor-pointer flex items-center gap-1 border-r border-emerald-600/50"
                  title="Audition Target (Normal register)"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Target: {targetScaleDegree?.chordSymbol || selectedDominant.targetRoman}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (targetScaleDegree) {
                      const shifted = targetScaleDegree.chordMidis.map(m => Math.max(24, m - 12));
                      audioEngine.playChord(shifted, 1.4);
                    }
                  }}
                  className="px-1.5 py-1 bg-emerald-900/60 hover:bg-emerald-800 text-[10px] text-emerald-300 font-bold transition-colors cursor-pointer"
                  title="Audition Target -1 Octave (Bass)"
                >
                  ▼ -1 OCT
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAuditionTritone?.()}
                className="px-2.5 py-1 bg-purple-950/70 hover:bg-purple-900 border border-purple-600/80 text-purple-200 font-medium transition-all cursor-pointer flex items-center gap-1"
                title="Audition 45:32 acoustic tritone tension"
              >
                <Zap className="w-3 h-3 text-purple-400" />
                <span>Tritone ({selectedDominant.tritonePair.note1}–{selectedDominant.tritonePair.note2})</span>
              </button>

              <button
                type="button"
                onClick={() => onAuditionCadence?.()}
                className="px-3 py-1 bg-white hover:bg-slate-200 text-slate-950 font-bold transition-all cursor-pointer flex items-center gap-1.5 ml-1"
              >
                <Play className="w-3 h-3 fill-current text-orange-600" />
                <span>CADENCE [SPACE]</span>
              </button>
            </>
          )}
        </div>

        {/* Live Active Audio Broadcast Badge */}
        {activePlayingChord && (
          <div className="flex items-center gap-2 text-xs font-mono text-amber-300 bg-amber-950/40 px-2 py-0.5 border border-amber-600/50 animate-pulse">
            <Activity className="w-3.5 h-3.5" />
            <span>PLAYING: <strong>{activePlayingChord.chordName}</strong> {activePlayingChord.roman ? `(${activePlayingChord.roman})` : ''}</span>
          </div>
        )}
      </div>

      {/* Main Piano Canvas */}
      <div className="relative w-full overflow-x-auto pb-1 select-none">
        <div className="relative min-w-[760px] h-44 md:h-48 flex bg-slate-950 p-1.5 border border-slate-800">
          {whiteKeys.map(key => {
            const highlight = getKeyHighlight(key);
            const freq = Math.round(midiToFrequency(key.midi));

            let bgClass = 'bg-white text-slate-800 hover:bg-slate-100';
            if (highlight.isPressed) {
              bgClass = 'bg-yellow-300 text-slate-950 translate-y-0.5 shadow-inner';
            } else if (highlight.isInjectedAccidental) {
              bgClass = 'bg-red-100 text-red-950 border-b-4 border-red-600';
            } else if (highlight.isDominant && highlight.isTarget) {
              bgClass = 'bg-amber-100 text-amber-950 border-b-4 border-amber-600';
            } else if (highlight.isDominant) {
              bgClass = 'bg-orange-100 text-orange-950 border-b-4 border-orange-500';
            } else if (highlight.isTarget) {
              bgClass = 'bg-emerald-100 text-emerald-950 border-b-4 border-emerald-500';
            }

            return (
              <button
                key={key.midi}
                type="button"
                onMouseDown={() => handleKeyDown(key)}
                onMouseUp={() => handleKeyUp(key)}
                onMouseLeave={() => {
                  if (pressedMidis.has(key.midi)) handleKeyUp(key);
                  setHoveredKey(null);
                }}
                onMouseEnter={() => setHoveredKey(key)}
                onTouchStart={e => {
                  e.preventDefault();
                  handleKeyDown(key);
                }}
                onTouchEnd={e => {
                  e.preventDefault();
                  handleKeyUp(key);
                }}
                className={`relative flex-1 h-full border-r border-slate-300 flex flex-col justify-between items-center py-2 transition-all outline-none cursor-pointer ${bgClass}`}
              >
                {/* Top PC key indicator */}
                <div className="w-full flex justify-center">
                  {enablePcKeyboard && key.pcKey && (
                    <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100/90 px-1 border border-slate-300">
                      {key.pcKey}
                    </span>
                  )}
                </div>

                {/* Injected Accidental Vector Marker */}
                {highlight.isInjectedAccidental && (
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] font-mono font-bold text-white bg-red-600 px-1 py-0.5 shadow-sm flex items-center gap-0.5">
                      <ArrowUpRight className="w-2.5 h-2.5 text-white" />
                      +1 st
                    </span>
                  </div>
                )}

                {/* Key Label */}
                <div className="flex flex-col items-center pointer-events-none">
                  <span className="text-xs font-bold font-mono">
                    {key.name}
                    <span className="text-[9px] opacity-60 ml-0.5">{key.octave}</span>
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">{freq}Hz</span>
                </div>
              </button>
            );
          })}

          {/* Black Keys Overlay */}
          <div className="absolute top-1.5 left-1.5 right-1.5 h-26 md:h-28 pointer-events-none flex">
            {whiteKeys.map((wKey, idx) => {
              const hasBlack = [0, 2, 5, 7, 9].includes(wKey.pitchClass);
              if (!hasBlack || idx === whiteKeys.length - 1) {
                return <div key={`spacer-${wKey.midi}`} className="flex-1 pointer-events-none" />;
              }

              const blackMidi = wKey.midi + 1;
              const blackKey = keys.find(k => k.midi === blackMidi);
              if (!blackKey) return <div key={`spacer-${wKey.midi}`} className="flex-1" />;

              const highlight = getKeyHighlight(blackKey);
              const freq = Math.round(midiToFrequency(blackKey.midi));

              let blackBg = 'bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-200';
              if (highlight.isPressed) {
                blackBg = 'bg-yellow-400 text-slate-950 shadow-inner';
              } else if (highlight.isInjectedAccidental) {
                blackBg = 'bg-red-600 text-white border-2 border-red-400 ring-2 ring-red-500/50';
              } else if (highlight.isDominant) {
                blackBg = 'bg-orange-600 text-white border border-orange-400';
              } else if (highlight.isTarget) {
                blackBg = 'bg-emerald-600 text-white border border-emerald-400';
              }

              return (
                <div key={`black-container-${blackMidi}`} className="flex-1 relative">
                  <button
                    type="button"
                    onMouseDown={() => handleKeyDown(blackKey)}
                    onMouseUp={() => handleKeyUp(blackKey)}
                    onMouseLeave={() => {
                      if (pressedMidis.has(blackKey.midi)) handleKeyUp(blackKey);
                      setHoveredKey(null);
                    }}
                    onMouseEnter={() => setHoveredKey(blackKey)}
                    onTouchStart={e => {
                      e.preventDefault();
                      handleKeyDown(blackKey);
                    }}
                    onTouchEnd={e => {
                      e.preventDefault();
                      handleKeyUp(blackKey);
                    }}
                    style={{
                      left: '60%',
                      width: '80%',
                    }}
                    className={`absolute top-0 h-full z-10 border flex flex-col justify-between items-center py-1 transition-all outline-none cursor-pointer pointer-events-auto ${blackBg}`}
                  >
                    {/* Top PC key indicator */}
                    <div className="w-full flex justify-center">
                      {enablePcKeyboard && blackKey.pcKey && (
                        <span className="text-[9px] font-mono font-bold text-amber-300 bg-slate-950/80 px-1 border border-slate-700">
                          {blackKey.pcKey}
                        </span>
                      )}
                    </div>

                    {highlight.isInjectedAccidental && (
                      <span className="text-[8px] font-mono font-bold text-white bg-red-900 px-0.5 py-0.2 mb-0.5">
                        +1 st
                      </span>
                    )}

                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-bold font-mono leading-tight">
                        {blackKey.name}
                      </span>
                      <span className="text-[8px] font-mono opacity-70">{freq}Hz</span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Acoustic Real-Time Harmonic Inspector Bar */}
      <div className="mt-2.5 pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span>INSPECTOR: </span>
            {hoveredKey ? (
              <span className="text-white font-bold ml-1">
                {hoveredKey.name}{hoveredKey.octave} · MIDI {hoveredKey.midi} · {Math.round(midiToFrequency(hoveredKey.midi))} Hz
                {hoveredKey.pcKey && ` · Key [${hoveredKey.pcKey}]`}
              </span>
            ) : (
              <span className="text-slate-500 ml-1">Hover or press keys to test frequencies</span>
            )}
          </div>

          {acousticReadout && (
            <div className="text-amber-400 font-bold bg-amber-950/40 px-2 py-0.5 border border-amber-800/60">
              SOUNDING: {acousticReadout.noteNames.join(' · ')} ({acousticReadout.lowestFreq}Hz – {acousticReadout.highestFreq}Hz)
            </div>
          )}
        </div>

        <div className="text-slate-400 flex items-center gap-3">
          <span>TONAL CENTER: <strong className="text-blue-400 font-bold">{keyRootName} MAJOR</strong></span>
          {selectedDominant && (
            <span>TARGET: <strong className="text-emerald-400 font-bold">{targetScaleDegree?.chordSymbol || selectedDominant.targetRoman}</strong></span>
          )}
        </div>
      </div>
    </div>
  );
};
