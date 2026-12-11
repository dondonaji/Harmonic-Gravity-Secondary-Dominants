import React, { useState, useEffect, useRef } from 'react';
import { audioEngine } from '../lib/audioEngine';
import {
  HARMONIC_RANKS,
  ActivePlayingChord,
  getDiatonicScale,
  getSecondaryDominants,
  ALL_KEYS,
  getMidi,
} from '../lib/musicTheory';
import {
  Trophy,
  Flame,
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Zap,
  Sliders,
  Play,
  Pause,
  ArrowRight,
  Music,
  Disc,
  Radio,
  ExternalLink,
} from 'lucide-react';

interface GameQuestion {
  id: string;
  category: 'Aural Radar' | 'Leading Tone Interceptor' | 'Song Mystery';
  title: string;
  scenario: string;
  question: string;
  harmonicTarget?: {
    keyPitch: number;
    keyName: string;
    degree: number;
    label: string;
  };
  playCadencePrompt?: {
    label: string;
    chord1Midis: number[];
    chord2Midis: number[];
    chord3Midis: number[];
  };
  options: {
    label: string;
    chordName: string;
    midis: number[];
  }[];
  correctIndex: number;
  explanation: string;
  musicTheoryFact: string;
}

const ARCADE_QUESTIONS: GameQuestion[] = [
  {
    id: 'g1',
    category: 'Aural Radar',
    title: 'Aural Detection: Major vs Tonicized Cadence',
    scenario: 'Cadence in C Major: I → [?] → IV',
    question:
      'Listen closely to the audio. Did the middle chord remain diatonic (C triad) or inject a secondary dominant (C7 = V⁷/IV)?',
    harmonicTarget: { keyPitch: 0, keyName: 'C', degree: 4, label: 'V⁷/IV in C Major' },
    playCadencePrompt: {
      label: 'Audition Cadence Sequence',
      chord1Midis: [48, 52, 55], // C
      chord2Midis: [48, 52, 55, 58], // C7 (injected Bb!)
      chord3Midis: [53, 57, 60], // F
    },
    options: [
      {
        label: 'Secondary Dominant V⁷/IV (C7): Injected flat-seventh (Bb) creating urgent pull into F',
        chordName: 'C7 (V⁷/IV)',
        midis: [48, 52, 55, 58],
      },
      {
        label: 'Pure Diatonic C Major: Consonant major triad with no tension tone',
        chordName: 'C Major',
        midis: [48, 52, 55, 60],
      },
    ],
    correctIndex: 0,
    explanation:
      'You caught the injected Bb! Natural B in C major is replaced by Bb, generating an internal acoustic tritone with E that pulls directly into F and A.',
    musicTheoryFact:
      'V⁷/IV is unique among secondary dominants because its root is the tonic note (C), but its 7th (Bb) makes it an active foreign dominant vector.',
  },
  {
    id: 'g2',
    category: 'Leading Tone Interceptor',
    title: 'Chromatic Interception: Target Degree ii (Dm in C Major)',
    scenario: 'Formula: Secondary Dominant V⁷/ii (A7) → Target ii (Dm)',
    question:
      'Which foreign chromatic accidental note must be injected by A7 to serve as the temporary leading tone to D?',
    harmonicTarget: { keyPitch: 0, keyName: 'C', degree: 2, label: 'V⁷/ii in C Major' },
    playCadencePrompt: {
      label: 'Audition A7 → Dm',
      chord1Midis: [48, 52, 55],
      chord2Midis: [45, 52, 57, 61], // A7 (injects C#)
      chord3Midis: [50, 53, 57], // Dm
    },
    options: [
      {
        label: 'C# (Major 3rd of A7): Half-step artificial leading tone snapped into D',
        chordName: 'A7 (with C#)',
        midis: [45, 52, 57, 61],
      },
      {
        label: 'F# (Dominant 5th): Whole step tone',
        chordName: 'D7 (with F#)',
        midis: [50, 54, 57, 60],
      },
      {
        label: 'G# (Leading tone to A): Injected major 7th',
        chordName: 'E7 (with G#)',
        midis: [52, 56, 59, 62],
      },
      {
        label: 'Eb (Diminished 5th): Tritone foreign flat',
        chordName: 'A diminished',
        midis: [45, 51, 57, 60],
      },
    ],
    correctIndex: 0,
    explanation:
      'C natural is diatonic in C major. Raising C to C# forms the major third of A7, acting as the artificial leading tone that climbs half-step into D!',
    musicTheoryFact:
      'Every secondary dominant must have a major 3rd. If the diatonic degree 3rd is naturally minor, it must be sharpened.',
  },
  {
    id: 'g3',
    category: 'Song Mystery',
    title: 'Masterwork Ear Identification: The Wistful Folk Drop',
    scenario: 'Key of F Major: F (I) → [?] → Dm (vi)',
    question:
      'Listen to this chord motion used in The Beatles’ "Yesterday". Which secondary dominant unlocks that poignant nostalgia?',
    harmonicTarget: { keyPitch: 5, keyName: 'F', degree: 6, label: 'V⁷/vi in F Major' },
    playCadencePrompt: {
      label: 'Play "Yesterday" Opening Chords',
      chord1Midis: [53, 57, 60], // F
      chord2Midis: [52, 56, 59, 62], // E7 (V7/vi)
      chord3Midis: [50, 53, 57], // Dm
    },
    options: [
      {
        label: 'E7 (V⁷/vi): Injects G# to tonicize the relative minor (Dm)',
        chordName: 'E7 (V⁷/vi)',
        midis: [52, 56, 59, 62],
      },
      {
        label: 'A7 (V⁷/ii): Injects C# to tonicize the supertonic (Gm)',
        chordName: 'A7 (V⁷/ii)',
        midis: [45, 52, 57, 61],
      },
      {
        label: 'C7 (V7): Standard primary dominant returning to F',
        chordName: 'C7 (V7)',
        midis: [48, 52, 55, 58],
      },
      {
        label: 'D7 (V⁷/V): Double dominant targeting G',
        chordName: 'D7 (V⁷/V)',
        midis: [50, 54, 57, 60],
      },
    ],
    correctIndex: 0,
    explanation:
      'Paul McCartney uses E7 (V⁷/vi). F major contains G natural; raising G to G# creates the artificial leading tone that snaps upward into A and pulls bass smoothly F → E → D.',
    musicTheoryFact:
      'Tonicizing the submediant (vi) is the most widely used emotional pivot in pop and film music to evoke memory and loss.',
  },
  {
    id: 'g4',
    category: 'Aural Radar',
    title: 'Aural Detection: The Double Dominant',
    scenario: 'Cadence in G Major: I → [?] → V',
    question:
      'Listen to the progression. Did the harmony move diatonically or use the Double Dominant (A7 = V⁷/V)?',
    harmonicTarget: { keyPitch: 7, keyName: 'G', degree: 5, label: 'V⁷/V in G Major' },
    playCadencePrompt: {
      label: 'Audition Double Dominant',
      chord1Midis: [55, 59, 62], // G
      chord2Midis: [57, 61, 64, 67], // A7 (injecting C#)
      chord3Midis: [50, 54, 57, 62], // D (V)
    },
    options: [
      {
        label: 'Double Dominant V⁷/V (A7): Injects C# to forcefully energize the arrival at D (dominant)',
        chordName: 'A7 (V⁷/V)',
        midis: [57, 61, 64, 67],
      },
      {
        label: 'Diatonic Predominant (Am): Smooth minor triad without chromatic tension',
        chordName: 'Am (ii)',
        midis: [45, 52, 57, 60],
      },
    ],
    correctIndex: 0,
    explanation:
      'The bright lift you heard was C#! In G major, C is natural. Sharpening it to C# creates the leading tone of D, charging the arrival with maximum forward momentum.',
    musicTheoryFact:
      'V⁷/V is called the Double Dominant because it is the dominant of the dominant. Classical sonatas use it to modulate to the secondary theme.',
  },
  {
    id: 'g5',
    category: 'Leading Tone Interceptor',
    title: 'Chromatic Interception: Target Degree vi (Am in C Major)',
    scenario: 'Formula: Secondary Dominant V⁷/vi (E7) → Target vi (Am)',
    question:
      'To tonicize Am in the key of C major, what note does E7 inject as its leading tone?',
    harmonicTarget: { keyPitch: 0, keyName: 'C', degree: 6, label: 'V⁷/vi in C Major' },
    playCadencePrompt: {
      label: 'Audition E7 → Am',
      chord1Midis: [48, 52, 55],
      chord2Midis: [52, 56, 59, 62], // E7
      chord3Midis: [45, 52, 57, 60], // Am
    },
    options: [
      {
        label: 'G# (half-step below A): Major 3rd of E7',
        chordName: 'E7 (G# injected)',
        midis: [52, 56, 59, 62],
      },
      {
        label: 'B (fifth of E): Diatonic fifth',
        chordName: 'Em (B natural)',
        midis: [52, 55, 59, 64],
      },
      {
        label: 'F# (whole-step below G)',
        chordName: 'D7 (F# injected)',
        midis: [50, 54, 57, 60],
      },
      {
        label: 'C# (major 6th)',
        chordName: 'A7 (C# injected)',
        midis: [45, 52, 57, 61],
      },
    ],
    correctIndex: 0,
    explanation:
      'G is natural in C major. E7 requires a major 3rd (G#) which sits exactly 1 semitone beneath A, pulling upward into the Am root.',
    musicTheoryFact:
      'In classical voice leading, an artificial leading tone like G# must resolve upward into A; resolving it downward is considered a voice-leading error.',
  },
  {
    id: 'g6',
    category: 'Song Mystery',
    title: 'Masterwork Ear Identification: Bossa Nova Saudade',
    scenario: 'Key of F Major: Fmaj7 → [?] → Gm7 → C7',
    question:
      'Listen to Jobim’s "The Girl from Ipanema". What secondary dominant holds the harmony suspended before resolving to Gm7?',
    harmonicTarget: { keyPitch: 5, keyName: 'F', degree: 5, label: 'V⁷/V in F Major' },
    playCadencePrompt: {
      label: 'Play "Girl from Ipanema" Changes',
      chord1Midis: [53, 57, 60, 64], // Fmaj7
      chord2Midis: [55, 59, 62, 65], // G7 (V7/V)
      chord3Midis: [55, 58, 62, 65], // Gm7
    },
    options: [
      {
        label: 'G7 (V⁷/V): Injects B natural to replace Bb, delaying tonic resolution with lush jazz color',
        chordName: 'G7 (V⁷/V)',
        midis: [55, 59, 62, 65],
      },
      {
        label: 'Bb7 (Subdominant 7th): Blues substitution',
        chordName: 'Bb7 (IV7)',
        midis: [46, 53, 58, 62],
      },
      {
        label: 'Db7 (Tritone sub): Chromatic slide',
        chordName: 'Db7 (SubV)',
        midis: [49, 53, 56, 59],
      },
      {
        label: 'A7 (V⁷/vi): Minor pull to Dm',
        chordName: 'A7 (V⁷/vi)',
        midis: [45, 52, 57, 61],
      },
    ],
    correctIndex: 0,
    explanation:
      'Jobim lands on G7 (V⁷/V) for two full measures! Diatonic F has Bb, so injecting B natural creates the acoustic dominant tritone (B-F) that floats effortlessly.',
    musicTheoryFact:
      'In Brazilian Bossa Nova, secondary dominants are often prolonged across multiple measures with altered extensions (9ths, 13ths) before resolving.',
  },
  {
    id: 'g7',
    category: 'Aural Radar',
    title: 'Aural Detection: The Mediant Drama (V⁷/iii)',
    scenario: 'Cadence in C Major: I → [?] → iii (Em)',
    question:
      'Listen to this motion. Is the middle chord B7 (V⁷/iii) injecting two chromatic accidentals, or a standard diatonic step?',
    harmonicTarget: { keyPitch: 0, keyName: 'C', degree: 3, label: 'V⁷/iii in C Major' },
    playCadencePrompt: {
      label: 'Audition V⁷/iii Cadence',
      chord1Midis: [48, 52, 55], // C
      chord2Midis: [47, 51, 54, 57], // B7 (injects D# & F#)
      chord3Midis: [52, 55, 59], // Em
    },
    options: [
      {
        label: 'Secondary Dominant V⁷/iii (B7): Injects D# and F# for dramatic lift into Em',
        chordName: 'B7 (V⁷/iii)',
        midis: [47, 51, 54, 57],
      },
      {
        label: 'Diatonic Progression: Pure diatonic harmony throughout',
        chordName: 'G (V diatonic)',
        midis: [43, 50, 55, 59],
      },
    ],
    correctIndex: 0,
    explanation:
      'B7 injects TWO foreign accidentals into C major: D# (leading tone to E) and F# (acoustic 5th). This produces an intense dark drama commonly used in film scores and romantic literature.',
    musicTheoryFact:
      'V⁷/iii requires two chromatic alterations in major keys (#2 and #4), making it the most acoustically distant secondary dominant.',
  },
  {
    id: 'g8',
    category: 'Song Mystery',
    title: 'Masterwork Ear Identification: Motown Circle Chain',
    scenario: 'Key of E Major: C#m7 → [?] → B7 → E',
    question:
      'In Stevie Wonder’s "Isn\'t She Lovely", what secondary dominant connects vi7 (C#m7) to the primary dominant V7 (B7)?',
    harmonicTarget: { keyPitch: 4, keyName: 'E', degree: 5, label: 'V⁷/V in E Major' },
    playCadencePrompt: {
      label: 'Play Stevie Wonder Cycle',
      chord1Midis: [49, 52, 56, 59], // C#m7
      chord2Midis: [54, 58, 61, 64], // F#7 (V7/V)
      chord3Midis: [47, 51, 54, 57], // B7
    },
    options: [
      {
        label: 'F#7 (V⁷/V): Injects A# to pull the cycle into B7',
        chordName: 'F#7 (V⁷/V)',
        midis: [54, 58, 61, 64],
      },
      {
        label: 'G#7 (V⁷/vi): Pulling to C#m',
        chordName: 'G#7 (V⁷/vi)',
        midis: [44, 51, 56, 60],
      },
      {
        label: 'E7 (V⁷/IV): Pulling to A',
        chordName: 'E7 (V⁷/IV)',
        midis: [52, 56, 59, 62],
      },
      {
        label: 'C7 (Tritone sub)',
        chordName: 'C7 (SubV)',
        midis: [48, 52, 55, 58],
      },
    ],
    correctIndex: 0,
    explanation:
      'Stevie Wonder uses F#7 (V⁷/V)! E major has A natural; F#7 injects A# as the leading tone to B. Chaining C# → F# → B → E loops around the circle of fifths!',
    musicTheoryFact:
      'Circle of fifths chains (VI → II → V → I with all dominant 7ths) form the harmonic spine of ragtime, early swing, and classic soul.',
  },
];

import { Language } from '../lib/i18n';

interface HarmonicArcadeProps {
  language?: Language;
  onInspectInLab?: (
    keyPitch: number,
    keyName: string,
    degree: number,
    label: string
  ) => void;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
}

export const HarmonicArcade: React.FC<HarmonicArcadeProps> = ({
  language = 'es',
  onInspectInLab,
  onPlayChordBroadcast,
}) => {
  const isEs = language === 'es';
  // Modes: 01 = Tactile Drills (Instrument Ear Radar), 02 = Hardware Cadence Sequencer (Groove Room)
  const [activeMode, setActiveMode] = useState<'drills' | 'groove'>('drills');

  // Drill States
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [committedOption, setCommittedOption] = useState<number | null>(null);
  const [xp, setXp] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [correctAnswers, setCorrectAnswers] = useState<number>(0);
  const [totalAnswered, setTotalAnswered] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [drillScrubVal, setDrillScrubVal] = useState<number>(0);

  // Hardware Sequencer States (Elektron / Teenage Engineering style)
  const [seqKeyPitch, setSeqKeyPitch] = useState<number>(0); // C
  const [seqKeyName, setSeqKeyName] = useState<string>('C');
  const [seqTargetDegree, setSeqTargetDegree] = useState<number>(2); // V7/ii
  const [seqBpm, setSeqBpm] = useState<number>(108);
  const [seqIsRunning, setSeqIsRunning] = useState<boolean>(false);
  const [seqCurrentStep, setSeqCurrentStep] = useState<number>(-1);
  const [seqMutes, setSeqMutes] = useState<boolean[]>([false, false, false, false]);
  const [seqActiveFx, setSeqActiveFx] = useState<string | null>(null);
  const seqTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Filtered question set
  const filteredQuestions = ARCADE_QUESTIONS.filter(q =>
    filterCategory === 'All' ? true : q.category === filterCategory
  );
  const activeQuestion = filteredQuestions[currentIdx % filteredQuestions.length];

  // Derived rank
  const currentRank =
    [...HARMONIC_RANKS].reverse().find(r => xp >= r.minXp) || HARMONIC_RANKS[0];

  // =========================================================================
  // DRILL ENGINE: Play Whole Cadence Sequence
  // =========================================================================
  const handlePlayCadencePrompt = () => {
    if (!activeQuestion.playCadencePrompt || isPlayingAudio) return;
    setIsPlayingAudio(true);

    const { chord1Midis, chord2Midis, chord3Midis } = activeQuestion.playCadencePrompt;

    // Chord 1 (Tonic)
    onPlayChordBroadcast?.({
      chordName: '1. Tonic Base',
      midis: chord1Midis,
      role: 'tonic',
      source: 'play_room',
      durationMs: 1000,
    });
    audioEngine.playChord(chord1Midis, 1.0);

    // Chord 2 (Injected Secondary Dominant)
    setTimeout(() => {
      onPlayChordBroadcast?.({
        chordName: '2. Tension (Injected)',
        midis: chord2Midis,
        role: 'dominant',
        source: 'play_room',
        isInjectedAccidental: true,
        durationMs: 1200,
      });
      audioEngine.playChord(chord2Midis, 1.2);
    }, 1100);

    // Chord 3 (Arrival)
    setTimeout(() => {
      onPlayChordBroadcast?.({
        chordName: '3. Resolution Target',
        midis: chord3Midis,
        role: 'target',
        source: 'play_room',
        durationMs: 1400,
      });
      audioEngine.playChord(chord3Midis, 1.4);
    }, 2400);

    setTimeout(() => {
      setIsPlayingAudio(false);
    }, 3900);
  };

  // Double Zone Touch on Question Options ("any chord make sound")
  const handleAuditionOption = (idx: number, isDownOctave: boolean) => {
    setSelectedOption(idx);
    const opt = activeQuestion.options[idx];
    if (!opt) return;

    const shift = isDownOctave ? -12 : 0;
    const shiftedMidis = opt.midis.map(m => Math.max(24, m + shift));

    onPlayChordBroadcast?.({
      chordName: `${opt.chordName}${isDownOctave ? ' (▼ -1 OCT)' : ''}`,
      midis: shiftedMidis,
      role: idx === activeQuestion.correctIndex ? 'dominant' : 'custom',
      source: 'play_room:option_trig',
      isInjectedAccidental: true,
      durationMs: 1300,
    });

    audioEngine.playChord(shiftedMidis, 1.3, 14);
  };

  // Lock In & Execute Answer
  const handleCommitAnswer = () => {
    if (selectedOption === null || committedOption !== null) return;
    setCommittedOption(selectedOption);
    setTotalAnswered(prev => prev + 1);

    const isCorrect = selectedOption === activeQuestion.correctIndex;

    if (isCorrect) {
      audioEngine.playSuccessChime();
      const streakBonus = Math.min(streak * 15, 60);
      const earnedXp = 60 + streakBonus;
      setXp(prev => prev + earnedXp);
      setStreak(prev => {
        const next = prev + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
      setCorrectAnswers(prev => prev + 1);
    } else {
      audioEngine.playFailureBuzz();
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setCommittedOption(null);
    setDrillScrubVal(0);
    setCurrentIdx(prev => (prev + 1) % filteredQuestions.length);
  };

  const handleResetGame = () => {
    setSelectedOption(null);
    setCommittedOption(null);
    setCurrentIdx(0);
    setXp(0);
    setStreak(0);
    setCorrectAnswers(0);
    setTotalAnswered(0);
  };

  // Drill Cadence Scrub
  const handleDrillScrub = (val: number) => {
    setDrillScrubVal(val);
    if (!activeQuestion.playCadencePrompt) return;
    const { chord2Midis, chord3Midis } = activeQuestion.playCadencePrompt;

    if (val < 50) {
      audioEngine.playChord(chord2Midis, 0.4, 5);
      onPlayChordBroadcast?.({
        chordName: 'Tension Scrub',
        midis: chord2Midis,
        role: 'dominant',
        source: 'arcade:scrub',
        durationMs: 500,
        isInjectedAccidental: true,
      });
    } else {
      audioEngine.playChord(chord3Midis, 0.4, 5);
      onPlayChordBroadcast?.({
        chordName: 'Resolution Scrub',
        midis: chord3Midis,
        role: 'target',
        source: 'arcade:scrub',
        durationMs: 500,
      });
    }
  };

  // =========================================================================
  // HARDWARE GROOVE SEQUENCER ENGINE (Elektron Cadence Looper)
  // =========================================================================
  const scale = getDiatonicScale(seqKeyPitch, seqKeyName);
  const secDoms = getSecondaryDominants(seqKeyPitch, seqKeyName);
  const currentDom = secDoms[seqTargetDegree];
  const targetDeg = scale[seqTargetDegree - 1];
  const tonicDeg = scale[0];
  const dominantDeg = scale[4]; // V

  const seqSteps = [
    {
      name: tonicDeg?.chordSymbol || 'I',
      roman: 'I',
      role: 'tonic' as const,
      midis: tonicDeg?.chordMidis || [60, 64, 67],
    },
    {
      name: currentDom?.dominantName || 'V⁷/x',
      roman: currentDom?.dominantRoman || 'V⁷/x',
      role: 'dominant' as const,
      midis: currentDom?.dominantMidis || [60, 64, 67, 70],
      isInjected: true,
    },
    {
      name: targetDeg?.chordSymbol || 'x',
      roman: targetDeg?.roman || 'x',
      role: 'target' as const,
      midis: targetDeg?.chordMidis || [62, 65, 69],
    },
    {
      name: dominantDeg?.chordSymbol || 'V',
      roman: 'V',
      role: 'dominant' as const,
      midis: dominantDeg?.chordMidis || [55, 59, 62],
    },
  ];

  const stopSequencer = () => {
    if (seqTimerRef.current) {
      clearTimeout(seqTimerRef.current);
      seqTimerRef.current = null;
    }
    audioEngine.stopAllNotes();
    setSeqIsRunning(false);
    setSeqCurrentStep(-1);
    setSeqActiveFx(null);
  };

  const startSequencer = () => {
    stopSequencer();
    setSeqIsRunning(true);
    let step = 0;
    const stepDurationMs = (60 / seqBpm) * 1000 * 1.5;

    const tick = () => {
      setSeqCurrentStep(step);
      const isMuted = seqMutes[step];
      const stepData = seqSteps[step];

      if (!isMuted && stepData) {
        onPlayChordBroadcast?.({
          chordName: stepData.name,
          roman: stepData.roman,
          midis: stepData.midis,
          role: stepData.role,
          source: 'groove_sequencer',
          isInjectedAccidental: stepData.isInjected,
          durationMs: stepDurationMs * 0.9,
        });

        audioEngine.playChord(stepData.midis, stepDurationMs / 1000 * 0.85, 18);
      }

      step = (step + 1) % seqSteps.length;
      seqTimerRef.current = setTimeout(tick, stepDurationMs);
    };

    tick();
  };

  useEffect(() => {
    return () => stopSequencer();
  }, []);

  // Punch-In FX
  const handlePunchInFx = (fx: 'arp' | 'bass' | 'latch' | 'strum') => {
    setSeqActiveFx(fx);
    const stepData = seqSteps[seqCurrentStep >= 0 ? seqCurrentStep : 1];
    if (!stepData) return;

    if (fx === 'arp') {
      audioEngine.playArpeggio(stepData.midis, 0.12);
    } else if (fx === 'bass') {
      const subMidis = stepData.midis.map(m => Math.max(24, m - 12));
      audioEngine.playChord(subMidis, 1.2, 10);
    } else if (fx === 'strum') {
      audioEngine.playStrum(stepData.midis, 1.2, 25);
    } else if (fx === 'latch') {
      audioEngine.toggleLatch(stepData.midis);
    }

    setTimeout(() => setSeqActiveFx(null), 1200);
  };

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 p-4 md:p-6 text-slate-100 select-none">
      {/* ========================================================================= */}
      {/* EAR RADAR & AUDITORY TRAINING HEADER                                      */}
      {/* ========================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/15">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-orange-400 font-bold tracking-widest uppercase">
            <span className="w-2 h-2 bg-orange-500 rounded-none inline-block animate-pulse" />
            <span>[ {isEs ? 'ENTRENADOR AUDITIVO // RADAR DE OÍDO' : 'AURAL TRAINING // HARMONIC RADAR'} ]</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold font-mono tracking-tight text-white mt-1">
            {isEs ? 'Laboratorio de Entrenamiento Auditivo' : 'Harmonic Ear Radar & Cadence Lab'}
          </h2>
          <p className="text-xs text-white/60 mt-0.5 font-mono">
            {isEs
              ? 'Entrena tu oído para detectar dominantes secundarias, notas sensibles inyectadas y resoluciones en acordes diana.'
              : 'Train your ear to detect secondary dominants, foreign leading tones, and target chord arrivals.'}
          </p>
        </div>

        {/* Telemetry Display Bar: Clean Musical Metrics */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="px-3 py-1.5 bg-blue-950/80 border border-blue-600/70 flex items-center gap-2">
            <div>
              <span className="text-[9px] text-white/50 block leading-none">{isEs ? 'PRECISIÓN' : 'ACCURACY'}</span>
              <span className="text-xs font-bold text-white">
                {totalAnswered > 0 ? `${correctAnswers} / ${totalAnswered} (${Math.round((correctAnswers / totalAnswered) * 100)}%)` : '0 / 0'}
              </span>
            </div>
          </div>

          <div className="px-3 py-1.5 bg-orange-950/70 border border-orange-600/80 flex items-center gap-2">
            <Flame className="w-3.5 h-3.5 text-orange-400 fill-current" />
            <div>
              <span className="text-[9px] text-white/50 block leading-none">{isEs ? 'RACHA CONSECUTIVA' : 'STREAK'}</span>
              <span className="text-xs font-bold text-orange-300">
                {streak} {isEs ? 'aciertos seguidos' : 'in a row'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetGame}
            className="p-2 border border-white/20 bg-black hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
            title={isEs ? 'Reiniciar estadísticas' : 'Reset metrics'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mode Switcher: 01 DRILLS vs 02 HARDWARE GROOVE SEQUENCER */}
      <div className="flex items-center gap-1 my-4 p-1 bg-black border border-white/15 font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveMode('drills')}
          className={`flex-1 py-2 px-3 font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeMode === 'drills'
              ? 'bg-orange-600 text-white shadow-sm'
              : 'text-white/40 hover:text-white'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>{isEs ? '[ 01 ] RADAR DE OÍDO & EJERCICIOS' : '[ 01 ] EAR RADAR & DRILLS'}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode('groove')}
          className={`flex-1 py-2 px-3 font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeMode === 'groove'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-white/40 hover:text-white'
          }`}
        >
          <Disc className="w-3.5 h-3.5" />
          <span>{isEs ? '[ 02 ] SECUENCIADOR DE CADENCIA & LOOP' : '[ 02 ] CADENCE GROOVE SEQUENCER'}</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: EAR RADAR & INSTRUMENT DRILLS (TACTILE HARDWARE TRIG KEYS)        */}
      {/* ========================================================================= */}
      {activeMode === 'drills' && (
        <div className="flex flex-col gap-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="text-slate-400 mr-2">DISCIPLINE:</span>
            {['All', 'Aural Radar', 'Leading Tone Interceptor', 'Song Mystery'].map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFilterCategory(cat);
                  setSelectedOption(null);
                  setCommittedOption(null);
                  setCurrentIdx(0);
                }}
                className={`px-2.5 py-1 transition-all cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-slate-800 text-white border-b-2 border-orange-500 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Active Question Hardware Card */}
          <div className="p-4 md:p-5 bg-slate-950 border border-slate-800 flex flex-col gap-4 font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <span className="text-[11px] text-orange-400 uppercase font-bold tracking-wider">
                CHALLENGE #{currentIdx + 1} OF {filteredQuestions.length}: {activeQuestion.scenario}
              </span>
              <span className="text-slate-500 text-[10px]">
                DISCIPLINE: {activeQuestion.category.toUpperCase()}
              </span>
            </div>

            {/* Prompt Statement */}
            <h3 className="text-base md:text-lg font-sans font-bold text-white tracking-tight leading-snug">
              {activeQuestion.question}
            </h3>

            {/* Cadence Audition & Tension Scrub Strip */}
            {activeQuestion.playCadencePrompt && (
              <div className="p-3 bg-slate-900 border border-slate-800 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handlePlayCadencePrompt}
                    disabled={isPlayingAudio}
                    className={`px-4 py-2 font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      isPlayingAudio
                        ? 'bg-orange-950 text-orange-200 border border-orange-500 animate-pulse'
                        : 'bg-orange-600 hover:bg-orange-500 text-white'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isPlayingAudio ? 'AUDITIONING PHRASE...' : activeQuestion.playCadencePrompt.label}</span>
                  </button>

                  <span className="text-[11px] text-slate-400">
                    Hear I → [?] → Target resolution
                  </span>
                </div>

                {/* Tactile Scrub Slider */}
                <div className="flex items-center gap-3 pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-orange-400 font-bold whitespace-nowrap flex items-center gap-1">
                    <Sliders className="w-3 h-3" />
                    SCRUB TENSION:
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={drillScrubVal}
                    onChange={e => handleDrillScrub(Number(e.target.value))}
                    className="w-full accent-orange-500 bg-slate-800 h-2 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500 whitespace-nowrap">
                    [ SLIDE TO MORPH ]
                  </span>
                </div>
              </div>
            )}

            {/* Hardware Trig Keys for Options ("any chord make sound") */}
            <div className="flex flex-col gap-2 mt-1">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>SELECT TRIG PAD (UPPER = NORMAL · LOWER = ▼ -1 OCT BASS):</span>
                <span className="text-orange-400 text-[11px]">Clicking any option plays audio!</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCommitted = committedOption !== null;
                  const isCorrectAnswer = idx === activeQuestion.correctIndex;

                  let borderStyle = 'border-slate-800 hover:border-slate-700 bg-slate-900';
                  if (isCommitted) {
                    if (isCorrectAnswer) {
                      borderStyle = 'bg-emerald-950/70 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500';
                    } else if (isSelected) {
                      borderStyle = 'bg-red-950/70 border-red-500 text-red-200';
                    }
                  } else if (isSelected) {
                    borderStyle = 'bg-orange-950/60 border-orange-500 text-orange-200 ring-1 ring-orange-500';
                  }

                  return (
                    <div
                      key={idx}
                      className={`flex flex-col border transition-all overflow-hidden ${borderStyle}`}
                    >
                      {/* Upper Zone: Normal Trig */}
                      <button
                        type="button"
                        onClick={() => handleAuditionOption(idx, false)}
                        className="p-3 text-left transition-colors cursor-pointer group active:bg-white/10"
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-orange-400 group-hover:text-orange-300">
                            [ TRIG {idx + 1} ]
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 bg-black/40 border border-slate-700 text-slate-300">
                            {opt.chordName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 mt-2 font-sans font-medium leading-relaxed">
                          {opt.label}
                        </p>
                      </button>

                      {/* Lower Zone: -1 Octave Bass Strike */}
                      <button
                        type="button"
                        onClick={() => handleAuditionOption(idx, true)}
                        className="py-1 px-3 bg-black/40 hover:bg-white/10 text-[9px] font-mono text-slate-400 hover:text-white transition-colors cursor-pointer border-t border-black/30 flex items-center justify-between"
                      >
                        <span>AUDITION IN -1 OCTAVE (SUB-BASS)</span>
                        <span>▼ 8vb</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Answer Execution Strip */}
            <div className="mt-2 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {committedOption === null ? (
                  <button
                    type="button"
                    onClick={handleCommitAnswer}
                    disabled={selectedOption === null}
                    className={`px-5 py-2 font-mono text-xs font-bold transition-all cursor-pointer ${
                      selectedOption === null
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm active:scale-[0.98]'
                    }`}
                  >
                    LOCK & EXECUTE TRIG
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>NEXT CHALLENGE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {activeQuestion.harmonicTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      const t = activeQuestion.harmonicTarget;
                      if (t) onInspectInLab?.(t.keyPitch, t.keyName, t.degree, t.label);
                    }}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-mono text-xs transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3 text-orange-400" />
                    <span>INSPECT IN LAB</span>
                  </button>
                )}
              </div>

              {committedOption !== null && (
                <div className="flex items-center gap-2 text-xs font-bold">
                  {committedOption === activeQuestion.correctIndex ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      EXACT HARMONIC RESOLUTION (+XP)
                    </span>
                  ) : (
                    <span className="text-red-400 flex items-center gap-1">
                      <XCircle className="w-4 h-4" />
                      ACOUSTIC DISSONANCE (STREAK RESET)
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Detailed Theoretical Explanation on Commit */}
            {committedOption !== null && (
              <div className="p-3.5 bg-slate-900 border-l-2 border-orange-500 text-xs text-slate-300 font-mono mt-2 leading-relaxed">
                <span className="text-orange-400 font-bold block mb-1">
                  THEORETICAL EXPLANATION:
                </span>
                <p>{activeQuestion.explanation}</p>
                <div className="mt-2 text-slate-400 text-[11px] pt-2 border-t border-slate-800">
                  <strong className="text-white">ACOUSTIC AXIOM:</strong> {activeQuestion.musicTheoryFact}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: HARDWARE CADENCE SEQUENCER & GROOVE ROOM (Elektron Style Looper)  */}
      {/* ========================================================================= */}
      {activeMode === 'groove' && (
        <div className="p-4 md:p-5 bg-slate-950 border border-slate-800 flex flex-col gap-4 font-mono">
          {/* Sequencer Control Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Disc className="w-4 h-4 animate-spin text-blue-400" style={{ animationDuration: '6s' }} />
                CADENCE GROOVE ENGINE:
              </span>

              {/* Tonal Key Quick Selector */}
              <div className="flex items-center gap-1 p-0.5 bg-slate-900 border border-slate-800 text-xs">
                <span className="text-slate-500 px-1 text-[10px]">KEY:</span>
                {ALL_KEYS.slice(0, 6).map(k => (
                  <button
                    key={k.root}
                    type="button"
                    onClick={() => {
                      setSeqKeyPitch(k.rootPitch);
                      setSeqKeyName(k.root);
                    }}
                    className={`px-1.5 py-0.5 transition-colors cursor-pointer ${
                      seqKeyPitch === k.rootPitch ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {k.root}
                  </button>
                ))}
              </div>

              {/* Vector Selector */}
              <div className="flex items-center gap-1 p-0.5 bg-slate-900 border border-slate-800 text-xs">
                <span className="text-slate-500 px-1 text-[10px]">VECTOR:</span>
                {[2, 4, 5, 6].map(deg => {
                  const d = secDoms[deg];
                  if (!d) return null;
                  return (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setSeqTargetDegree(deg)}
                      className={`px-1.5 py-0.5 transition-colors cursor-pointer ${
                        seqTargetDegree === deg ? 'bg-orange-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {d.dominantRoman}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sequencer Transport & BPM */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 text-[10px]">TEMPO:</span>
                <input
                  type="range"
                  min="60"
                  max="180"
                  value={seqBpm}
                  onChange={e => setSeqBpm(Number(e.target.value))}
                  className="w-20 accent-blue-500 cursor-pointer"
                />
                <span className="w-8 font-bold text-white text-right">{seqBpm}</span>
              </div>

              <button
                type="button"
                onClick={seqIsRunning ? stopSequencer : startSequencer}
                className={`px-4 py-2 font-mono text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  seqIsRunning
                    ? 'bg-red-950 text-red-200 border border-red-500 animate-pulse'
                    : 'bg-white hover:bg-slate-200 text-slate-950 shadow-sm'
                }`}
              >
                {seqIsRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>STOP GROOVE</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>START CADENCE LOOP</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 4-Step Hardware Sequencer Grid (Elektron Style Step Chase) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-2">
            {seqSteps.map((step, idx) => {
              const isActive = seqCurrentStep === idx;
              const isMuted = seqMutes[idx];

              let borderClass = 'border-slate-800 bg-slate-900';
              if (isActive) {
                borderClass = step.isInjected
                  ? 'border-orange-400 bg-orange-950/70 ring-2 ring-orange-500 shadow-lg'
                  : 'border-blue-400 bg-blue-950/70 ring-2 ring-blue-500 shadow-lg';
              }

              return (
                <div
                  key={idx}
                  className={`p-3.5 border flex flex-col justify-between transition-all ${borderClass}`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      {/* Step Chase LED */}
                      <span
                        className={`w-2.5 h-2.5 rounded-none inline-block ${
                          isActive
                            ? 'bg-white shadow-md animate-ping'
                            : 'bg-slate-700'
                        }`}
                      />
                      <span className="font-bold text-slate-400">STEP 0{idx + 1}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next = [...seqMutes];
                        next[idx] = !next[idx];
                        setSeqMutes(next);
                      }}
                      className={`text-[9px] px-1 py-0.5 border cursor-pointer ${
                        isMuted
                          ? 'bg-red-950 text-red-400 border-red-800 font-bold'
                          : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-white'
                      }`}
                    >
                      {isMuted ? 'MUTED' : 'ACTIVE'}
                    </button>
                  </div>

                  {/* Chord Identity */}
                  <div className="my-3">
                    <span className="text-[10px] text-slate-500 block">
                      {step.role.toUpperCase()} ({step.roman})
                    </span>
                    <span className="text-xl font-bold font-sans text-white block mt-0.5">
                      {step.name}
                    </span>
                  </div>

                  {/* Double Zone Trigger for Step */}
                  <div className="grid grid-cols-2 gap-1 pt-2 border-t border-slate-800/80 text-[9px]">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playChord(step.midis, 1.0, 15);
                        onPlayChordBroadcast?.({
                          chordName: step.name,
                          roman: step.roman,
                          midis: step.midis,
                          role: step.role,
                          source: 'step_manual',
                        });
                      }}
                      className="py-1 bg-slate-950 hover:bg-white/10 text-slate-300 text-center border border-slate-800 cursor-pointer"
                    >
                      TRIG NORM
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const shifted = step.midis.map(m => m - 12);
                        audioEngine.playChord(shifted, 1.0, 15);
                        onPlayChordBroadcast?.({
                          chordName: `${step.name} (-1 OCT)`,
                          roman: step.roman,
                          midis: shifted,
                          role: step.role,
                          source: 'step_manual',
                        });
                      }}
                      className="py-1 bg-slate-950 hover:bg-white/10 text-slate-400 text-center border border-slate-800 cursor-pointer"
                    >
                      ▼ -1 OCT
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Teenage Engineering Pocket Operator Style Punch-in FX Pads */}
          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            <span className="text-xs text-orange-400 font-bold tracking-wider">
              PUNCH-IN PERFORMANCE FX PADS (PRESS DURING PLAYBACK):
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handlePunchInFx('arp')}
                className={`p-2.5 border text-center font-mono text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-1 active:scale-[0.98] ${
                  seqActiveFx === 'arp'
                    ? 'bg-amber-600 text-slate-950 border-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Disc className="w-4 h-4 text-amber-400" />
                <span>[FX 1: 16th ARP]</span>
                <span className="text-[9px] text-slate-400 font-normal">Fast cascade roll</span>
              </button>

              <button
                type="button"
                onClick={() => handlePunchInFx('strum')}
                className={`p-2.5 border text-center font-mono text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-1 active:scale-[0.98] ${
                  seqActiveFx === 'strum'
                    ? 'bg-orange-600 text-slate-950 border-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Music className="w-4 h-4 text-orange-400" />
                <span>[FX 2: TACTILE STRUM]</span>
                <span className="text-[9px] text-slate-400 font-normal">Harp/Guitar rake</span>
              </button>

              <button
                type="button"
                onClick={() => handlePunchInFx('bass')}
                className={`p-2.5 border text-center font-mono text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-1 active:scale-[0.98] ${
                  seqActiveFx === 'bass'
                    ? 'bg-blue-600 text-white border-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Zap className="w-4 h-4 text-blue-400" />
                <span>[FX 3: SUB-OCTAVE]</span>
                <span className="text-[9px] text-slate-400 font-normal">Deep bass weight</span>
              </button>

              <button
                type="button"
                onClick={() => handlePunchInFx('latch')}
                className={`p-2.5 border text-center font-mono text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-1 active:scale-[0.98] ${
                  seqActiveFx === 'latch'
                    ? 'bg-red-600 text-white border-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Radio className="w-4 h-4 text-red-400" />
                <span>[FX 4: DRONE FREEZE]</span>
                <span className="text-[9px] text-slate-400 font-normal">Infinite sustain pad</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
