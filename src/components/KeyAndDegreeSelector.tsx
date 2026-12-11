import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ALL_KEYS,
  ScaleDegree,
  SecondaryDominantInfo,
  ActivePlayingChord,
  getMidi,
  getExtended251s,
  getTritoneSubstitutions,
  VII_DIMINISHED_AVOID_EXPLANATION,
} from '../lib/musicTheory';
import {
  Play,
  Volume2,
  ArrowRight,
  Flame,
  Zap,
  Sliders,
  Music,
  Radio,
  Disc,
  Layers,
  Sparkles,
  Compass,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { Language } from '../lib/i18n';

interface KeyAndDegreeSelectorProps {
  language?: Language;
  selectedKeyRootPitch: number;
  selectedKeyName: string;
  onSelectKey: (rootPitch: number, rootName: string) => void;
  scale: ScaleDegree[];
  secondaryDominants: Record<number, SecondaryDominantInfo>;
  selectedDegree: number;
  onSelectDegree: (degree: number) => void;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
}

export type AppliedChordFamily = 'v7' | 'two_five_one' | 'tritone_sub';

export const KeyAndDegreeSelector: React.FC<KeyAndDegreeSelectorProps> = ({
  language = 'en',
  selectedKeyRootPitch,
  selectedKeyName,
  onSelectKey,
  scale,
  secondaryDominants,
  selectedDegree,
  onSelectDegree,
  onPlayChordBroadcast,
}) => {
  const isEs = language === 'es';

  // Swappable Applied Chord Families
  const [activeFamily, setActiveFamily] = useState<AppliedChordFamily>('v7');

  // Performance & Experiment States
  const [activeTrigStep, setActiveTrigStep] = useState<0 | 1 | 2 | 3>(0);
  const [isLatched, setIsLatched] = useState<boolean>(false);
  const [scrubPosition, setScrubPosition] = useState<number>(0); // 0 to 100
  const [showAvoidExplanation, setShowAvoidExplanation] = useState<boolean>(false);

  // Harmonic Bridge (1 ➔ 2) Interactive States
  const [bridgeFeedback, setBridgeFeedback] = useState<string | null>(null);
  const [bridgeActiveChord, setBridgeActiveChord] = useState<'origin' | 'bridge' | 'destination' | null>(null);
  const [isPlayingBridge, setIsPlayingBridge] = useState<boolean>(false);

  // Compute Extended 2-5-1s & Tritone Substitutions
  const extended251s = useMemo(() => {
    return getExtended251s(selectedKeyRootPitch, selectedKeyName);
  }, [selectedKeyRootPitch, selectedKeyName]);

  const tritoneSubs = useMemo(() => {
    return getTritoneSubstitutions(selectedKeyRootPitch, selectedKeyName);
  }, [selectedKeyRootPitch, selectedKeyName]);

  const currentDominant = secondaryDominants[selectedDegree];
  const targetDegree = scale[selectedDegree - 1];
  const current251 = extended251s[selectedDegree];
  const currentTritoneSub = tritoneSubs[selectedDegree];
  const tonicDegree = scale[0];

  // Clean latch on unmount
  useEffect(() => {
    return () => {
      audioEngine.releaseLatch();
    };
  }, []);

  // Compute rich key tonic midis (full voicing with bass foundation)
  const getKeyTonicMidis = (rootPitch: number): number[] => {
    const r4 = getMidi(rootPitch, 4);
    const m3 = getMidi((rootPitch + 4) % 12, 4 + (rootPitch + 4 >= 12 ? 1 : 0));
    const p5 = getMidi((rootPitch + 7) % 12, 4 + (rootPitch + 7 >= 12 ? 1 : 0));
    const bass = getMidi(rootPitch, 3);
    return [bass, r4, m3, p5];
  };

  // Play Key Tonic
  const handleKeyTouch = (rootPitch: number, rootName: string) => {
    onSelectKey(rootPitch, rootName);
    const midis = getKeyTonicMidis(rootPitch);

    onPlayChordBroadcast?.({
      chordName: `${rootName} Major`,
      roman: 'I',
      midis,
      role: 'tonic',
      source: 'selector:key',
      durationMs: 1200,
    });

    audioEngine.playChord(midis, 1.2, 14);
  };

  // Play Diatonic Scale Degree
  const handleDiatonicTouch = (deg: ScaleDegree) => {
    if (deg.degree >= 2 && deg.degree <= 6) {
      onSelectDegree(deg.degree);
    }
    const midis = deg.chordMidis;

    onPlayChordBroadcast?.({
      chordName: deg.chordSymbol,
      roman: deg.roman,
      midis,
      notes: deg.chordNotes,
      role: deg.degree === 1 || deg.degree === 8 ? 'tonic' : 'target',
      source: 'selector:diatonic',
      durationMs: 1200,
    });

    audioEngine.playChord(midis, 1.2, 14);
  };

  // Play Secondary Dominant
  const handleDominantTouch = (degreeNum: number) => {
    onSelectDegree(degreeNum);
    const dom = secondaryDominants[degreeNum];
    if (!dom) return;

    setActiveTrigStep(1);
    setTimeout(() => setActiveTrigStep(0), 600);

    onPlayChordBroadcast?.({
      chordName: dom.dominantName,
      roman: dom.dominantRoman,
      midis: dom.dominantMidis,
      notes: dom.dominantNotes,
      role: 'dominant',
      source: 'selector:dominant',
      isInjectedAccidental: true,
      durationMs: 1300,
    });

    audioEngine.playChord(dom.dominantMidis, 1.3, 14);
  };

  // Play Extended 2-5-1 Predominant (iiø7 / ii7)
  const handlePredominantTouch = (degreeNum: number) => {
    onSelectDegree(degreeNum);
    const twoFive = extended251s[degreeNum];
    if (!twoFive) return;

    setActiveTrigStep(1);
    setTimeout(() => setActiveTrigStep(0), 600);

    onPlayChordBroadcast?.({
      chordName: twoFive.predominantName,
      roman: twoFive.predominantRoman,
      midis: twoFive.predominantMidis,
      notes: twoFive.predominantNotes,
      role: 'custom',
      source: 'selector:predominant',
      durationMs: 1300,
    });

    audioEngine.playChord(twoFive.predominantMidis, 1.3, 14);
  };

  // Play Tritone Sub (subV7)
  const handleTritoneSubTouch = (degreeNum: number) => {
    onSelectDegree(degreeNum);
    const sub = tritoneSubs[degreeNum];
    if (!sub) return;

    setActiveTrigStep(1);
    setTimeout(() => setActiveTrigStep(0), 600);

    onPlayChordBroadcast?.({
      chordName: `${sub.subV7Name} (subV⁷)`,
      roman: sub.subV7Roman,
      midis: sub.subV7Midis,
      notes: sub.subV7Notes,
      role: 'dominant',
      source: 'selector:tritone_sub',
      isInjectedAccidental: true,
      durationMs: 1300,
    });

    audioEngine.playChord(sub.subV7Midis, 1.3, 14);
  };

  // Play Target Resolution Chord
  const handleResolveTouch = (degreeNum: number) => {
    onSelectDegree(degreeNum);
    const target = scale[degreeNum - 1];
    if (!target) return;

    setActiveTrigStep(2);
    setTimeout(() => setActiveTrigStep(0), 600);

    onPlayChordBroadcast?.({
      chordName: target.chordSymbol,
      roman: target.roman,
      midis: target.chordMidis,
      notes: target.chordNotes,
      role: 'target',
      source: 'selector:resolve',
      durationMs: 1400,
    });

    audioEngine.playChord(target.chordMidis, 1.4, 14);
  };

  // =========================================================================
  // 1 ➔ 2 HARMONIC BRIDGE (VECTOR DE VIAJE E INTENCIÓN ARMÓNICA):
  // Compare raw unbridged leap vs magnetizing secondary dominant bridge
  // =========================================================================
  const handleBridgeRawJump = () => {
    if (!tonicDegree || !targetDegree || isPlayingBridge) return;
    setIsPlayingBridge(true);
    setBridgeFeedback(
      isEs
        ? `[ Salto Crudo ] Saltaste de ${tonicDegree.chordSymbol} a ${targetDegree.chordSymbol} sin preparación: el oído no siente atracción ni anticipación; la transición suena seca.`
        : `[ Raw Leap ] Moved directly from ${tonicDegree.chordSymbol} to ${targetDegree.chordSymbol} without bridge: the ear feels zero gravitational pull or anticipation.`
    );

    audioEngine.playProgression([
      {
        midis: tonicDegree.chordMidis,
        durationSec: 1.1,
        onStart: () => {
          setBridgeActiveChord('origin');
          onPlayChordBroadcast?.({
            chordName: `${tonicDegree.chordSymbol} (I)`,
            roman: 'I',
            midis: tonicDegree.chordMidis,
            notes: tonicDegree.chordNotes,
            role: 'tonic',
            source: 'bridge:origin',
            durationMs: 1100,
          });
        },
      },
      {
        midis: targetDegree.chordMidis,
        durationSec: 1.4,
        onStart: () => {
          setBridgeActiveChord('destination');
          onPlayChordBroadcast?.({
            chordName: `${targetDegree.chordSymbol} (${targetDegree.roman})`,
            roman: targetDegree.roman,
            midis: targetDegree.chordMidis,
            notes: targetDegree.chordNotes,
            role: 'target',
            source: 'bridge:destination',
            durationMs: 1400,
          });
        },
      },
    ], () => {
      setBridgeActiveChord(null);
      setIsPlayingBridge(false);
    });
  };

  const handleBridgeConnectedVector = () => {
    if (!tonicDegree || !currentDominant || !targetDegree || isPlayingBridge) return;
    setIsPlayingBridge(true);
    const accidentalNote = currentDominant.injectedAccidentals[0]?.note || 'Sensible';
    setBridgeFeedback(
      isEs
        ? `[ Vector Conectado ] ${tonicDegree.chordSymbol} ➔ ${currentDominant.dominantName} ➔ ${targetDegree.chordSymbol}: ¡La nota invasora +${accidentalNote} magnetiza el oído forzando el reposo en ${targetDegree.chordSymbol}!`
        : `[ Connected Vector ] ${tonicDegree.chordSymbol} ➔ ${currentDominant.dominantName} ➔ ${targetDegree.chordSymbol}: The injected note +${accidentalNote} acts as an auditory magnet pulling into ${targetDegree.chordSymbol}!`
    );

    audioEngine.playProgression([
      {
        midis: tonicDegree.chordMidis,
        durationSec: 1.0,
        onStart: () => {
          setBridgeActiveChord('origin');
          onPlayChordBroadcast?.({
            chordName: `${tonicDegree.chordSymbol} (I)`,
            roman: 'I',
            midis: tonicDegree.chordMidis,
            notes: tonicDegree.chordNotes,
            role: 'tonic',
            source: 'bridge:origin',
            durationMs: 1000,
          });
        },
      },
      {
        midis: currentDominant.dominantMidis,
        durationSec: 1.25,
        onStart: () => {
          setBridgeActiveChord('bridge');
          onPlayChordBroadcast?.({
            chordName: `${currentDominant.dominantName} (${currentDominant.dominantRoman})`,
            roman: currentDominant.dominantRoman,
            midis: currentDominant.dominantMidis,
            notes: currentDominant.dominantNotes,
            role: 'dominant',
            source: 'bridge:dominant',
            isInjectedAccidental: true,
            durationMs: 1250,
          });
        },
      },
      {
        midis: targetDegree.chordMidis,
        durationSec: 1.5,
        onStart: () => {
          setBridgeActiveChord('destination');
          onPlayChordBroadcast?.({
            chordName: `${targetDegree.chordSymbol} (${targetDegree.roman})`,
            roman: targetDegree.roman,
            midis: targetDegree.chordMidis,
            notes: targetDegree.chordNotes,
            role: 'target',
            source: 'bridge:destination',
            durationMs: 1500,
          });
        },
      },
    ], () => {
      setBridgeActiveChord(null);
      setIsPlayingBridge(false);
    });
  };

  // =========================================================================
  // THE CONTRAST EXPERIMENT (EL POR QUÉ):
  // Compare Path A (Diatonic simple) vs Path B (With Secondary Dominant)
  // =========================================================================

  // Path A: Direct Diatonic (Tonic -> Target)
  const handleContrastPathA = () => {
    if (!tonicDegree || !targetDegree) return;

    audioEngine.playProgression([
      {
        midis: tonicDegree.chordMidis,
        durationSec: 1.1,
        onStart: () => {
          onPlayChordBroadcast?.({
            chordName: `${tonicDegree.chordSymbol} (I)`,
            roman: 'I',
            midis: tonicDegree.chordMidis,
            notes: tonicDegree.chordNotes,
            role: 'tonic',
            source: 'contrast:a1',
            durationMs: 1100,
          });
        },
      },
      {
        midis: targetDegree.chordMidis,
        durationSec: 1.4,
        onStart: () => {
          onPlayChordBroadcast?.({
            chordName: `${targetDegree.chordSymbol} (${targetDegree.roman})`,
            roman: targetDegree.roman,
            midis: targetDegree.chordMidis,
            notes: targetDegree.chordNotes,
            role: 'target',
            source: 'contrast:a2',
            durationMs: 1400,
          });
        },
      },
    ]);
  };

  // Path B: Tonicized with Secondary Dominant (Tonic -> V7/x -> Target)
  const handleContrastPathB = () => {
    if (!tonicDegree || !currentDominant || !targetDegree) return;

    audioEngine.playProgression([
      {
        midis: tonicDegree.chordMidis,
        durationSec: 1.0,
        onStart: () => {
          setActiveTrigStep(0);
          onPlayChordBroadcast?.({
            chordName: `${tonicDegree.chordSymbol} (I)`,
            roman: 'I',
            midis: tonicDegree.chordMidis,
            notes: tonicDegree.chordNotes,
            role: 'tonic',
            source: 'contrast:b1',
            durationMs: 1000,
          });
        },
      },
      {
        midis: currentDominant.dominantMidis,
        durationSec: 1.2,
        onStart: () => {
          setActiveTrigStep(1);
          onPlayChordBroadcast?.({
            chordName: `${currentDominant.dominantName} (${currentDominant.dominantRoman})`,
            roman: currentDominant.dominantRoman,
            midis: currentDominant.dominantMidis,
            notes: currentDominant.dominantNotes,
            role: 'dominant',
            source: 'contrast:b2',
            isInjectedAccidental: true,
            durationMs: 1200,
          });
        },
      },
      {
        midis: targetDegree.chordMidis,
        durationSec: 1.5,
        onStart: () => {
          setActiveTrigStep(2);
          onPlayChordBroadcast?.({
            chordName: `${targetDegree.chordSymbol} (${targetDegree.roman})`,
            roman: targetDegree.roman,
            midis: targetDegree.chordMidis,
            notes: targetDegree.chordNotes,
            role: 'target',
            source: 'contrast:b3',
            durationMs: 1500,
          });
        },
      },
    ], () => setActiveTrigStep(0));
  };

  // Audition Injected Leading Tone single note upward snap (+1 semitone to root)
  const handleAuditionLeadingToneSnap = () => {
    if (!currentDominant || !targetDegree) return;
    const leadingToneAccidental = currentDominant.injectedAccidentals[0];
    const leadingToneMidi = currentDominant.dominantMidis[1]; // 3rd of dominant
    const targetRootMidi = targetDegree.chordMidis[0] + 12; // target root octave

    audioEngine.startNote(leadingToneMidi, 0.9);
    onPlayChordBroadcast?.({
      chordName: `${leadingToneAccidental?.note || 'Sensible'} (+1 st)`,
      midis: [leadingToneMidi],
      role: 'dominant',
      source: 'deck:leading_tone',
      isInjectedAccidental: true,
      durationMs: 700,
    });

    setTimeout(() => {
      audioEngine.stopNote(leadingToneMidi);
      audioEngine.startNote(targetRootMidi, 0.9);
      onPlayChordBroadcast?.({
        chordName: `${targetDegree.note} (Fundamental Destino)`,
        midis: [targetRootMidi],
        role: 'target',
        source: 'deck:target_root',
        durationMs: 1000,
      });
      setTimeout(() => audioEngine.stopNote(targetRootMidi), 900);
    }, 700);
  };

  // Audition the pure tritone tension of the dominant
  const handleAuditionTritonePair = () => {
    if (!currentDominant) return;
    const tritoneMidis = [
      currentDominant.dominantMidis[1], // 3rd
      currentDominant.dominantMidis[3], // 7th
    ];

    audioEngine.playChord(tritoneMidis, 1.2);
    onPlayChordBroadcast?.({
      chordName: `Tritono (${currentDominant.tritonePair.note1} - ${currentDominant.tritonePair.note2})`,
      midis: tritoneMidis,
      role: 'dominant',
      source: 'deck:tritone',
      isInjectedAccidental: true,
      durationMs: 1200,
    });
  };

  // Automated One-Tap Voice Leading Resolution Cadence
  const handleAutomatedResolution = (customDegree?: number) => {
    const degNum = customDegree ?? selectedDegree;
    if (customDegree) onSelectDegree(customDegree);

    const target = scale[degNum - 1];
    const dom = secondaryDominants[degNum];
    const twoFive = extended251s[degNum];
    const tritone = tritoneSubs[degNum];

    if (!target) return;

    if (activeFamily === 'v7' && dom) {
      setActiveTrigStep(1);
      onPlayChordBroadcast?.({
        chordName: dom.dominantName,
        roman: dom.dominantRoman,
        midis: dom.dominantMidis,
        notes: dom.dominantNotes,
        role: 'dominant',
        source: 'automated_voice_leading',
        isInjectedAccidental: true,
        durationMs: 1100,
      });

      audioEngine.playCadence(dom.dominantMidis, target.chordMidis, step => {
        if (step === 1) setActiveTrigStep(1);
        else if (step === 2) {
          setActiveTrigStep(2);
          onPlayChordBroadcast?.({
            chordName: target.chordSymbol,
            roman: target.roman,
            midis: target.chordMidis,
            notes: target.chordNotes,
            role: 'target',
            source: 'automated_voice_leading',
            durationMs: 1400,
          });
        } else {
          setActiveTrigStep(0);
        }
      });
    } else if (activeFamily === 'two_five_one' && twoFive) {
      setActiveTrigStep(1);
      audioEngine.playChord(twoFive.predominantMidis, 1.0, 12);
      onPlayChordBroadcast?.({
        chordName: twoFive.predominantName,
        roman: twoFive.predominantRoman,
        midis: twoFive.predominantMidis,
        role: 'custom',
        source: '251:step1',
        durationMs: 1000,
      });

      setTimeout(() => {
        setActiveTrigStep(2);
        audioEngine.playChord(twoFive.dominantMidis, 1.2, 14);
        onPlayChordBroadcast?.({
          chordName: twoFive.dominantName,
          roman: twoFive.dominantRoman,
          midis: twoFive.dominantMidis,
          role: 'dominant',
          source: '251:step2',
          isInjectedAccidental: true,
          durationMs: 1200,
        });
      }, 1050);

      setTimeout(() => {
        setActiveTrigStep(3);
        audioEngine.playChord(target.chordMidis, 1.5, 14);
        onPlayChordBroadcast?.({
          chordName: target.chordSymbol,
          roman: target.roman,
          midis: target.chordMidis,
          role: 'target',
          source: '251:step3',
          durationMs: 1500,
        });
      }, 2300);

      setTimeout(() => setActiveTrigStep(0), 3800);
    } else if (activeFamily === 'tritone_sub' && tritone) {
      setActiveTrigStep(1);
      onPlayChordBroadcast?.({
        chordName: `${tritone.subV7Name} (subV⁷)`,
        roman: tritone.subV7Roman,
        midis: tritone.subV7Midis,
        notes: tritone.subV7Notes,
        role: 'dominant',
        source: 'tritone_sub_resolution',
        isInjectedAccidental: true,
        durationMs: 1100,
      });

      audioEngine.playCadence(tritone.subV7Midis, target.chordMidis, step => {
        if (step === 1) setActiveTrigStep(1);
        else if (step === 2) {
          setActiveTrigStep(2);
          onPlayChordBroadcast?.({
            chordName: target.chordSymbol,
            roman: target.roman,
            midis: target.chordMidis,
            notes: target.chordNotes,
            role: 'target',
            source: 'tritone_sub_resolution',
            durationMs: 1400,
          });
        } else {
          setActiveTrigStep(0);
        }
      });
    }
  };

  // Dynamic Tension Scrub Crossfader
  const handleScrubChange = (value: number) => {
    setScrubPosition(value);
    if (!currentDominant || !targetDegree) return;

    if (value < 45) {
      setActiveTrigStep(1);
      audioEngine.playChord(currentDominant.dominantMidis, 0.4, 12);
      onPlayChordBroadcast?.({
        chordName: currentDominant.dominantName,
        roman: currentDominant.dominantRoman,
        midis: currentDominant.dominantMidis,
        notes: currentDominant.dominantNotes,
        role: 'dominant',
        source: 'deck:scrub_tension',
        isInjectedAccidental: true,
        durationMs: 500,
      });
    } else if (value > 65) {
      setActiveTrigStep(2);
      audioEngine.playChord(targetDegree.chordMidis, 0.5, 12);
      onPlayChordBroadcast?.({
        chordName: targetDegree.chordSymbol,
        roman: targetDegree.roman,
        midis: targetDegree.chordMidis,
        notes: targetDegree.chordNotes,
        role: 'target',
        source: 'deck:scrub_resolve',
        durationMs: 600,
      });
    }
  };

  // Performance Strum
  const handleStrum = () => {
    const midis =
      activeFamily === 'tritone_sub' && currentTritoneSub
        ? currentTritoneSub.subV7Midis
        : currentDominant?.dominantMidis;
    if (!midis) return;
    setActiveTrigStep(1);
    setTimeout(() => setActiveTrigStep(0), 800);
    audioEngine.playStrum(midis, 1.5, 32);
    onPlayChordBroadcast?.({
      chordName: `${currentDominant?.dominantName || 'Applied'} (${isEs ? 'Rasgueo' : 'Strum'})`,
      midis,
      role: 'dominant',
      source: 'deck:strum',
      isInjectedAccidental: true,
      durationMs: 1500,
    });
  };

  // Performance Arp
  const handleArp = () => {
    const midis =
      activeFamily === 'tritone_sub' && currentTritoneSub
        ? currentTritoneSub.subV7Midis
        : currentDominant?.dominantMidis;
    if (!midis) return;
    setActiveTrigStep(1);
    setTimeout(() => setActiveTrigStep(0), 1200);
    audioEngine.playArpeggio(midis, 0.2);
    onPlayChordBroadcast?.({
      chordName: `${currentDominant?.dominantName || 'Applied'} (${isEs ? 'Arpegio' : 'Arp'})`,
      midis,
      role: 'dominant',
      source: 'deck:arp',
      isInjectedAccidental: true,
      durationMs: 1800,
    });
  };

  // Latch Drone
  const handleToggleLatch = () => {
    const midis =
      activeFamily === 'tritone_sub' && currentTritoneSub
        ? currentTritoneSub.subV7Midis
        : currentDominant?.dominantMidis;
    if (!midis) return;
    const nowLatched = audioEngine.toggleLatch(midis);
    setIsLatched(nowLatched);
    if (nowLatched) {
      onPlayChordBroadcast?.({
        chordName: `${currentDominant?.dominantName || 'Applied'} [${isEs ? 'PEDAL SOSTENIDO' : 'SUSTAIN HELD'}]`,
        midis,
        role: 'dominant',
        source: 'deck:latch',
        isInjectedAccidental: true,
        durationMs: 99999,
      });
    } else {
      audioEngine.stopAllNotes();
    }
  };

  return (
    <div className="flex flex-col bg-[#0A0A0C] border border-white/15 p-4 md:p-6 text-white/90 select-none space-y-6">
      {/* ========================================================================= */}
      {/* 1. TONAL CENTER (LA RAÍZ DE REFERENCIA)                                   */}
      {/* ========================================================================= */}
      <div className="pb-4 border-b border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-bold text-cyan-400 tracking-wider uppercase">
              {isEs ? '[ 01 ] TONALIDAD BASE // PUNTO DE PARTIDA:' : '[ 01 ] WORKING KEY // TONAL HOME:'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-white/50">{isEs ? 'HOGAR TONAL:' : 'TONAL HOME:'}</span>
            <span className="px-2.5 py-1 bg-cyan-950/80 border border-cyan-500/60 text-cyan-300 font-bold">
              {selectedKeyName} {isEs ? 'MAYOR' : 'MAJOR'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5 font-mono">
          {ALL_KEYS.map(k => {
            const isSelected = selectedKeyRootPitch === k.rootPitch;
            return (
              <button
                key={k.name}
                type="button"
                onClick={() => handleKeyTouch(k.rootPitch, k.root)}
                className={`py-2.5 px-2 text-center cursor-pointer transition-all border ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-500 text-black font-bold shadow-lg shadow-cyan-500/20'
                    : 'border-white/10 bg-[#08080B] text-white/70 hover:border-white/30 hover:text-white'
                }`}
                title={`Select ${k.name}`}
              >
                <div className="text-sm font-bold tracking-tight">{k.root}</div>
                <div className="text-[9px] opacity-60 mt-0.5">{isEs ? 'Mayor' : 'Maj'}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* [ 02 ] EL PUENTE ARMÓNICO Y DESTINOS // VECTOR DE VIAJE E INTENCIÓN (1 ➔ 2)*/}
      {/* ========================================================================= */}
      <div className="p-4 bg-gradient-to-r from-cyan-950/60 via-black to-emerald-950/60 border border-white/15 font-mono space-y-4">
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-orange-500 animate-pulse rounded-full" />
            <span className="font-bold text-xs uppercase text-orange-300 tracking-wider">
              {isEs
                ? '[ 02 ] EL PUENTE ARMÓNICO Y DESTINOS // VECTOR DE VIAJE E INTENCIÓN (1 ➔ 2):'
                : '[ 02 ] HARMONIC BRIDGE & DESTINATIONS // TRAVEL VECTOR & INTENTION (1 ➔ 2):'}
            </span>
          </div>

          <div className="text-[11px] text-white/50">
            {isEs
              ? 'Elige a qué grado viajar: cada destino activa su propia dominante secundaria imantada'
              : 'Select target degree to reach: each destination unlocks its magnetized secondary dominant'}
          </div>
        </div>

        {/* Unified 7-Degree Diatonic Ribbon with Integrated Emotional Intentions & V7/x */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
          {scale.map((s, idx) => {
            const isTonic = s.degree === 1;
            const isTarget = s.degree === selectedDegree;
            const isSelectableTarget = s.degree >= 2 && s.degree <= 6;
            const dom = secondaryDominants[s.degree];
            const injected = dom?.injectedAccidentals[0]?.note;

            const intentions: Record<number, { es: string; en: string; roleEs: string; roleEn: string }> = {
              2: { es: 'Melancolía Introspectiva', en: 'Introspective Melancholy', roleEs: 'Hacia ii menor', roleEn: 'Towards ii minor' },
              3: { es: 'Misterio Cálido', en: 'Warm Mystery', roleEs: 'Hacia iii menor', roleEn: 'Towards iii minor' },
              4: { es: 'Luminosidad y Apertura', en: 'Luminous Lift', roleEs: 'Hacia IV Mayor', roleEn: 'Towards IV Major' },
              5: { es: 'Máxima Tensión Tonal', en: 'Peak Dominant Pull', roleEs: 'Hacia V Mayor', roleEn: 'Towards V Major' },
              6: { es: 'Giro Dramático y Nostalgia', en: 'Dramatic Shift & Nostalgia', roleEs: 'Hacia vi menor', roleEn: 'Towards vi minor' },
            };

            const intent = intentions[s.degree];

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isTonic) {
                    handleKeyTouch(selectedKeyRootPitch, selectedKeyName);
                  } else if (isSelectableTarget) {
                    onSelectDegree(s.degree);
                    if (dom) {
                      audioEngine.playCadence(dom.dominantMidis, s.chordMidis);
                      onPlayChordBroadcast?.({
                        chordName: dom.dominantName,
                        roman: dom.dominantRoman,
                        midis: dom.dominantMidis,
                        notes: dom.dominantNotes,
                        role: 'dominant',
                        source: 'bridge:intent',
                        isInjectedAccidental: true,
                      });
                    }
                  } else {
                    // vii° diminished: show explanation
                    setShowAvoidExplanation(true);
                    audioEngine.playChord(s.chordMidis, 1.0, 14);
                    onPlayChordBroadcast?.({
                      chordName: s.chordSymbol,
                      roman: s.roman,
                      midis: s.chordMidis,
                      notes: s.chordNotes,
                      role: 'target',
                      source: 'bridge:diminished',
                      durationMs: 1000,
                    });
                  }
                }}
                className={`p-3 text-left border transition-all cursor-pointer flex flex-col justify-between ${
                  isTarget
                    ? 'border-orange-500 bg-orange-950/70 text-white shadow-lg shadow-orange-950/40 ring-1 ring-orange-500'
                    : isTonic
                    ? 'border-cyan-500/60 bg-cyan-950/30 text-cyan-200 hover:border-cyan-400'
                    : isSelectableTarget
                    ? 'border-white/15 bg-black/60 text-white/80 hover:border-orange-500/60 hover:text-white'
                    : 'border-white/10 bg-[#050507] text-white/40 hover:border-red-500/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="font-bold text-white/60">{s.roman}</span>
                    {isTarget && (
                      <span className="px-1.5 py-0.5 bg-orange-500 text-black font-bold text-[8px] uppercase tracking-tight">
                        {isEs ? 'DESTINO' : 'TARGET'}
                      </span>
                    )}
                    {isTonic && (
                      <span className="px-1.5 py-0.5 bg-cyan-600 text-white font-bold text-[8px] uppercase tracking-tight">
                        {isEs ? 'HOGAR' : 'HOME'}
                      </span>
                    )}
                    {!isSelectableTarget && !isTonic && (
                      <span className="px-1.5 py-0.5 bg-zinc-800 text-zinc-400 font-bold text-[8px] uppercase tracking-tight">
                        {isEs ? 'DISM' : 'DIM'}
                      </span>
                    )}
                  </div>

                  <div className="text-base sm:text-lg font-bold tracking-tight text-white">
                    {s.chordSymbol}
                  </div>

                  {intent && (
                    <div className="text-[10px] text-orange-300/90 font-medium leading-tight mt-1 line-clamp-2">
                      {isEs ? intent.es : intent.en}
                    </div>
                  )}
                  {isTonic && (
                    <div className="text-[10px] text-cyan-300/80 leading-tight mt-1">
                      {isEs ? 'Punto de partida y reposo' : 'Tonal base & center'}
                    </div>
                  )}
                  {!isSelectableTarget && !isTonic && (
                    <div className="text-[9px] text-red-400/80 leading-tight mt-1">
                      {isEs ? 'Sin V⁷ (Axioma acústico)' : 'No V⁷ (Acoustic axiom)'}
                    </div>
                  )}
                </div>

                <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px]">
                  {isSelectableTarget ? (
                    <>
                      <span className="text-white/40">V⁷:</span>
                      <span className="text-orange-300 font-bold bg-black/60 px-1 py-0.5 border border-white/10">
                        {dom?.dominantName} {injected ? `(+${injected})` : ''}
                      </span>
                    </>
                  ) : isTonic ? (
                    <span className="text-cyan-400 text-[10px] font-bold">1 ➔ 2 Bridge</span>
                  ) : (
                    <span className="text-zinc-500 text-[9px]">Disonante</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Visual Gravitational Trajectory Vector */}
        {targetDegree && currentDominant && (
          <div className="p-3 bg-black/80 border border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-white/40 uppercase font-bold text-[10px]">
                {isEs ? 'VECTOR ACTIVO:' : 'ACTIVE VECTOR:'}
              </span>

              {/* Origin Badge */}
              <div
                className={`px-2.5 py-1 border transition-all ${
                  bridgeActiveChord === 'origin'
                    ? 'border-cyan-400 bg-cyan-950 text-cyan-200 animate-pulse font-bold'
                    : 'border-cyan-600/40 bg-cyan-950/30 text-cyan-300'
                }`}
              >
                {selectedKeyName} {isEs ? 'Mayor (I: Hogar)' : 'Major (I: Home)'}
              </div>

              <ArrowRight className="w-3.5 h-3.5 text-white/40" />

              {/* Dominant Bridge Badge */}
              <div
                className={`px-2.5 py-1 border transition-all ${
                  bridgeActiveChord === 'bridge'
                    ? 'border-orange-400 bg-orange-950 text-orange-200 animate-pulse font-bold'
                    : 'border-orange-600/50 bg-orange-950/40 text-orange-300'
                }`}
              >
                <span className="font-bold">{currentDominant.dominantName} ({currentDominant.dominantRoman})</span>
                {currentDominant.injectedAccidentals[0] && (
                  <span className="ml-1 text-red-300 font-bold">
                    [+{currentDominant.injectedAccidentals[0].note}]
                  </span>
                )}
              </div>

              <ArrowRight className="w-3.5 h-3.5 text-white/40" />

              {/* Destination Target Badge */}
              <div
                className={`px-2.5 py-1 border transition-all ${
                  bridgeActiveChord === 'destination'
                    ? 'border-emerald-400 bg-emerald-950 text-emerald-200 animate-pulse font-bold'
                    : 'border-emerald-600/50 bg-emerald-950/40 text-emerald-300'
                }`}
              >
                <span className="font-bold">{targetDegree.chordSymbol} ({targetDegree.roman})</span>
              </div>
            </div>

            {/* Instant Bridge Aural Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleBridgeRawJump}
                disabled={isPlayingBridge}
                className="px-3 py-1.5 bg-black hover:bg-white/10 text-white/70 hover:text-white border border-white/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                title={isEs ? 'Escuchar salto directo sin puente' : 'Listen to raw leap without secondary dominant'}
              >
                <Play className="w-3 h-3 fill-current text-white/50" />
                <span>{isEs ? 'Salto Crudo (Sin Puente)' : 'Raw Leap (No Bridge)'}</span>
              </button>

              <button
                type="button"
                onClick={handleBridgeConnectedVector}
                disabled={isPlayingBridge}
                className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-orange-600/30"
                title={isEs ? 'Escuchar vector completo con dominante secundaria' : 'Listen to magnetized vector with secondary dominant'}
              >
                <Flame className="w-3.5 h-3.5 fill-current text-amber-300 animate-pulse" />
                <span>{isEs ? 'Vector Imantado (Con Puente)' : 'Magnetized Vector (With Bridge)'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Real-Time Acoustic Diagnosis Readout */}
        {bridgeFeedback && (
          <div className="p-3 bg-black/90 border border-orange-500/50 text-xs text-orange-200 flex items-start gap-2.5 animate-in fade-in duration-200">
            <Sparkles className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">
              {bridgeFeedback}
            </div>
            <button
              type="button"
              onClick={() => setBridgeFeedback(null)}
              className="text-white/40 hover:text-white cursor-pointer ml-1 text-sm font-mono"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 3. THE CONTRAST EXPERIMENT (EL POR QUÉ): DIRECT DIATONIC VS SECONDARY DOM */}
      {/* ========================================================================= */}
      {targetDegree && currentDominant && (
        <div className="p-4 bg-[#0E0D0C] border border-orange-500/40 font-mono">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-400" />
              <span className="font-bold text-xs uppercase text-orange-300">
                {isEs ? '[ 03 ] EL EXPERIMENTO: ¿POR QUÉ USAR UNA DOMINANTE SECUNDARIA?' : '[ 03 ] THE EXPERIMENT: WHY USE A SECONDARY DOMINANT?'}
              </span>
            </div>
            <div className="text-[11px] text-white/50">
              {isEs ? 'Compara de oído la diferencia antes y después' : 'Compare by ear the difference before and after'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Option A: Direct diatonic path */}
            <button
              type="button"
              onClick={handleContrastPathA}
              className="p-3 border border-white/15 bg-black/60 hover:bg-white/10 text-left transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-white/60 font-bold">
                  {isEs ? 'CAMINO A: DIATÓNICO SIMPLE' : 'PATH A: SIMPLE DIATONIC'}
                </span>
                <Play className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
              </div>
              <div className="text-sm md:text-base font-bold text-white/80 my-1">
                {tonicDegree.chordSymbol} ➔ {targetDegree.chordSymbol} ({tonicDegree.roman} ➔ {targetDegree.roman})
              </div>
              <div className="text-[11px] text-white/40">
                {isEs ? 'Suave, predecible y sin tensión. No genera gravedad ni sorpresa.' : 'Gentle, predictable, zero tension. Lacks gravitational pull.'}
              </div>
            </button>

            {/* Option B: Tonicized path with secondary dominant */}
            <button
              type="button"
              onClick={handleContrastPathB}
              className="p-3 border border-orange-500 bg-orange-950/40 hover:bg-orange-900/50 text-left transition-all cursor-pointer flex flex-col justify-between group shadow-lg shadow-orange-950/30 ring-1 ring-orange-500/50"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-orange-300 font-bold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                  {isEs ? 'CAMINO B: CON DOMINANTE SECUNDARIA' : 'PATH B: WITH SECONDARY DOMINANT'}
                </span>
                <Play className="w-3.5 h-3.5 text-orange-400 group-hover:scale-110" />
              </div>
              <div className="text-sm md:text-base font-bold text-orange-200 my-1">
                {tonicDegree.chordSymbol} ➔ <span className="text-orange-400 underline">{currentDominant.dominantName} ({currentDominant.dominantRoman})</span> ➔ {targetDegree.chordSymbol}
              </div>
              <div className="text-[11px] text-orange-300/80">
                {isEs
                  ? `¡Siente el giro emocional! La nota prestada (+${currentDominant.injectedAccidentals[0]?.note || ''}) fuerza el deseo de resolución.`
                  : `Feel the emotional lift! Injected note (+${currentDominant.injectedAccidentals[0]?.note || ''}) creates an urgent gravitational pull.`}
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. THE CONCEPT: INJECTED FOREIGN LEADING TONE & TRITONE (EL CONCEPTO)    */}
      {/* ========================================================================= */}
      {currentDominant && targetDegree && (
        <div className="p-4 bg-[#08080B] border border-white/15 font-mono space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-xs uppercase text-cyan-300">
                {isEs ? '[ 04 ] EL CONCEPTO: ¿DE DÓNDE SALE LA MAGIA?' : '[ 04 ] THE CONCEPT: WHERE DOES THE MAGIC COME FROM?'}
              </span>
            </div>
            <div className="text-xs text-white/50">
              {isEs ? 'La nota invasora que rompe la escala diatónica' : 'The chromatic intruder that breaks the diatonic field'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Box 1: The Injected Accidental */}
            <div className="p-3 bg-black/60 border border-red-500/50 flex flex-col justify-between">
              <div>
                <div className="text-[10px] text-red-400 font-bold uppercase mb-1">
                  {isEs ? '1. NOTA PRESTADA (SENSIBLE INYECTADA):' : '1. BORROWED NOTE (LEADING TONE):'}
                </div>
                <div className="text-xl font-bold text-red-300 flex items-center gap-2">
                  <span>+{currentDominant.injectedAccidentals[0]?.note || 'Accidental'}</span>
                  <span className="text-xs font-normal text-white/50">
                    ({isEs ? 'Sube +1 semitono a la raíz' : 'Snaps +1 st into root'})
                  </span>
                </div>
                <p className="text-[11px] text-white/60 mt-1 leading-snug">
                  {isEs
                    ? `No existe en ${selectedKeyName} Mayor. Fue prestada de la escala de ${targetDegree.note} para obligar a tu oído a desearla.`
                    : `Does not belong to ${selectedKeyName} Major. Borrowed from ${targetDegree.note} to compel resolution.`}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAuditionLeadingToneSnap}
                className="mt-2.5 py-1.5 px-2 bg-red-950 hover:bg-red-900 text-red-200 border border-red-700 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isEs ? 'Escuchar Salto de Sensible' : 'Audition Leading Tone Snap'}</span>
              </button>
            </div>

            {/* Box 2: The Unstable Tritone */}
            <div className="p-3 bg-black/60 border border-amber-500/50 flex flex-col justify-between">
              <div>
                <div className="text-[10px] text-amber-400 font-bold uppercase mb-1">
                  {isEs ? '2. EL TRITONO INESTABLE:' : '2. THE UNSTABLE TRITONE:'}
                </div>
                <div className="text-xl font-bold text-amber-300">
                  {currentDominant.tritonePair.note1} — {currentDominant.tritonePair.note2}
                </div>
                <p className="text-[11px] text-white/60 mt-1 leading-snug">
                  {isEs
                    ? 'Intervalo de 6 semitonos (3 tonos). La disonancia que genera la necesidad física de colapsar en consonancia.'
                    : '6-semitone dissonance demanding physical acoustic release into the destination chord.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleAuditionTritonePair}
                className="mt-2.5 py-1.5 px-2 bg-amber-950 hover:bg-amber-900 text-amber-200 border border-amber-700 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3 h-3 text-amber-300" />
                <span>{isEs ? 'Escuchar Tritono Aislado' : 'Audition Tritone Dissonance'}</span>
              </button>
            </div>

            {/* Box 3: Target Consonant Rest */}
            <div className="p-3 bg-black/60 border border-emerald-500/50 flex flex-col justify-between">
              <div>
                <div className="text-[10px] text-emerald-400 font-bold uppercase mb-1">
                  {isEs ? '3. REPOSO EN EL DESTINO:' : '3. REST IN DESTINATION:'}
                </div>
                <div className="text-xl font-bold text-emerald-300">
                  {targetDegree.chordSymbol} ({targetDegree.roman})
                </div>
                <p className="text-[11px] text-white/60 mt-1 leading-snug">
                  {isEs
                    ? `Tonicalizado temporalmente como un hogar de llegada consonante en ${selectedKeyName} Mayor.`
                    : `Temporarily tonicized as a consonant home within ${selectedKeyName} Major.`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleResolveTouch(selectedDegree)}
                className="mt-2.5 py-1.5 px-2 bg-emerald-950 hover:bg-emerald-900 text-emerald-200 border border-emerald-700 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isEs ? 'Tocar Reposo en Destino' : 'Play Destination Rest'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. THE USE (EL USO): 3 APPLIED STYLES & PERFORMANCE DECK                  */}
      {/* ========================================================================= */}
      {currentDominant && targetDegree && (
        <div className="p-4 bg-[#08080B] border border-white/15 font-mono space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-orange-400" />
              <span className="font-bold text-xs uppercase text-orange-300">
                {isEs ? '[ 05 ] EL USO: 3 FORMAS DE RESOLVER Y CONTROL DE TENSIÓN' : '[ 05 ] THE USE: 3 RESOLUTION STYLES & TENSION CONTROL'}
              </span>
            </div>

            {/* Avoided vii° Callout Toggle */}
            <button
              type="button"
              onClick={() => setShowAvoidExplanation(prev => !prev)}
              className={`px-2.5 py-1 border transition-colors cursor-pointer flex items-center gap-1.5 text-[11px] ${
                showAvoidExplanation
                  ? 'bg-red-950/80 border-red-500 text-red-300'
                  : 'bg-black/60 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <span>{isEs ? '¿Por qué no hay V⁷/vii°?' : 'Why no V⁷/vii°?'}</span>
            </button>
          </div>

          {/* Explanation if toggled */}
          {showAvoidExplanation && (
            <div className="p-3 bg-red-950/40 border border-red-800/80 text-xs text-red-200 leading-relaxed">
              <span className="font-bold text-red-400 block mb-1">
                {isEs ? '[ PRINCIPIO DE ESTABILIDAD ACÚSTICA ]' : '[ ACOUSTIC STABILITY PRINCIPLE ]'}
              </span>
              <p>
                {isEs
                  ? 'El vii° es una tríada disminuida con un tritono intrínseco. Una dominante secundaria requiere un acorde consonante y estable (mayor o menor) sobre el que descargar su tensión. No se puede tonicalizar una disonancia inestable como reposo temporal.'
                  : VII_DIMINISHED_AVOID_EXPLANATION.reason}
              </p>
            </div>
          )}

          {/* Style Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFamily('v7')}
              className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                activeFamily === 'v7'
                  ? 'bg-orange-600 border-orange-500 text-white shadow-sm'
                  : 'bg-black/60 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isEs ? '1. V⁷ Pura (Pop / Rock / Clásico)' : '1. Pure V⁷ (Pop / Rock / Classical)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFamily('two_five_one')}
              className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                activeFamily === 'two_five_one'
                  ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                  : 'bg-black/60 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isEs ? '2. ii⁷-V⁷ 2-5-1 (Jazz / Bossa)' : '2. ii⁷-V⁷ 2-5-1 (Jazz / Bossa)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFamily('tritone_sub')}
              className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                activeFamily === 'tritone_sub'
                  ? 'bg-purple-600 border-purple-500 text-white shadow-sm'
                  : 'bg-black/60 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isEs ? '3. subV⁷ Sustituto de Tritono (Cromático)' : '3. subV⁷ Tritone Sub (Chromatic)'}</span>
            </button>
          </div>

          {/* Active Bridge Visualization */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-black/50 p-3 border border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-white/40 uppercase font-bold text-[10px]">
                {isEs ? 'ENLACE ARMÓNICO:' : 'HARMONIC LINK:'}
              </span>
              <span className="font-bold text-orange-300 bg-orange-950/80 px-2 py-0.5 border border-orange-600/80">
                {activeFamily === 'v7'
                  ? `${currentDominant.dominantName} (${currentDominant.dominantRoman})`
                  : activeFamily === 'two_five_one'
                  ? `${current251?.predominantName} ➔ ${current251?.dominantName}`
                  : `${currentTritoneSub?.subV7Name} (${currentTritoneSub?.subV7Roman})`}
              </span>
              <ArrowRight className="w-4 h-4 text-white/40" />
              <span className="font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 border border-emerald-600/80">
                {targetDegree.chordSymbol} ({targetDegree.roman})
              </span>
            </div>

            {/* Resolution Step Indicators */}
            <div className="flex items-center gap-2 text-[10px]">
              <span className="text-white/40">{isEs ? 'PASO:' : 'STEP:'}</span>
              <span
                className={`w-4 h-4 border flex items-center justify-center font-bold ${
                  activeTrigStep === 1
                    ? 'bg-orange-500 border-white text-black shadow-sm animate-pulse'
                    : 'bg-black border-white/15 text-white/30'
                }`}
              >
                1
              </span>
              <span
                className={`w-4 h-4 border flex items-center justify-center font-bold ${
                  activeTrigStep === 2
                    ? 'bg-emerald-500 border-white text-black shadow-sm animate-pulse'
                    : 'bg-black border-white/15 text-white/30'
                }`}
              >
                2
              </span>
            </div>
          </div>

          {/* Dynamic Cadence Tension Scrub Ribbon */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <span className="text-xs text-orange-400 font-bold whitespace-nowrap flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              {isEs ? 'MODULADOR DE TENSIÓN:' : 'TENSION SCRUB:'}
            </span>

            <div className="relative flex-1 w-full flex items-center gap-3">
              <span className="text-[10px] text-orange-400 font-mono whitespace-nowrap">
                {isEs ? '[ MÁXIMA TENSIÓN V7 ]' : '[ MAX TENSION V7 ]'}
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={scrubPosition}
                onChange={e => handleScrubChange(Number(e.target.value))}
                className="w-full accent-orange-500 bg-white/10 h-2 cursor-pointer"
                title="Scrub left to hear dominant tension, scrub right to hear consonant resolution"
              />
              <span className="text-[10px] text-emerald-400 font-mono whitespace-nowrap">
                {isEs ? '[ REPOSO EN DESTINO ]' : '[ RESOLVED REST ]'}
              </span>
            </div>
          </div>

          {/* Main Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleAutomatedResolution()}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-orange-600/30 active:scale-[0.98]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {isEs ? 'RESOLVER CADENCIA' : 'RESOLVE CADENCE'} (
                  {activeFamily === 'v7'
                    ? currentDominant.dominantName
                    : activeFamily === 'two_five_one'
                    ? current251?.dominantName
                    : currentTritoneSub?.subV7Name}{' '}
                  ➔ {targetDegree.chordSymbol})
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDominantTouch(selectedDegree)}
                className="px-3.5 py-2 bg-black hover:bg-white/10 text-orange-300 border border-orange-600/50 font-mono text-xs transition-colors cursor-pointer"
              >
                {isEs ? 'Tocar Dominante' : 'Play Dominant'}
              </button>

              <button
                type="button"
                onClick={() => handleResolveTouch(selectedDegree)}
                className="px-3.5 py-2 bg-black hover:bg-white/10 text-emerald-300 border border-emerald-600/50 font-mono text-xs transition-colors cursor-pointer"
              >
                {isEs ? 'Tocar Destino' : 'Play Target'}
              </button>

              <button
                type="button"
                onClick={handleStrum}
                className="px-3 py-2 bg-black hover:bg-white/10 text-white/70 hover:text-white border border-white/15 font-mono text-xs transition-colors cursor-pointer flex items-center gap-1"
                title="Strum"
              >
                <Music className="w-3.5 h-3.5 text-orange-400" />
                <span>{isEs ? 'Rasgueo' : 'Strum'}</span>
              </button>

              <button
                type="button"
                onClick={handleArp}
                className="px-3 py-2 bg-black hover:bg-white/10 text-white/70 hover:text-white border border-white/15 font-mono text-xs transition-colors cursor-pointer flex items-center gap-1"
                title="Arpeggio"
              >
                <Disc className="w-3.5 h-3.5 text-amber-400" />
                <span>{isEs ? 'Arpegio' : 'Arp'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleLatch}
                className={`px-3 py-2 border font-mono text-xs transition-colors cursor-pointer flex items-center gap-1 ${
                  isLatched
                    ? 'bg-red-950 text-red-300 border-red-500 animate-pulse'
                    : 'bg-black hover:bg-white/10 text-white/70 hover:text-white border-white/15'
                }`}
                title="Sustain pedal"
              >
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isLatched ? (isEs ? 'Pedal Activo' : 'Sustain Held') : isEs ? 'Sostener' : 'Sustain'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
