/**
 * Music Theory and Acoustic Physics Engine
 * Scientific representations of pitch classes, frequencies, scales,
 * intervals, overtone ratios, and secondary dominant harmonic mechanics.
 */

export type KeyQuality = 'major' | 'minor';

export interface NoteInfo {
  name: string;
  pitchClass: number; // 0 = C, 1 = C#, ..., 11 = B
  midi: number;
  frequency: number; // Hz
}

export interface ScaleDegree {
  degree: number; // 1 to 7
  roman: string;
  name: string;
  note: string;
  pitchClass: number;
  chordType: 'maj' | 'min' | 'dim' | 'aug' | 'dom7' | 'min7' | 'maj7' | 'm7b5';
  chordSymbol: string;
  chordNotes: string[];
  chordMidis: number[];
  secondaryDominant?: SecondaryDominantInfo;
}

export interface VoiceLeadingMovement {
  voiceName: string; // 'Bass', 'Tenor', 'Alto', 'Soprano'
  fromNote: string;
  fromMidi: number;
  toNote: string;
  toMidi: number;
  semitoneDelta: number;
  motionType: 'contrary' | 'oblique' | 'parallel' | 'similar';
  ruleDescription: string;
  isLeadingToneResolution?: boolean;
  isTritoneResolution?: boolean;
}

export interface SecondaryDominantInfo {
  targetDegree: number; // e.g. 2 for ii, 5 for V
  targetRoman: string; // e.g. 'ii'
  targetChordName: string; // e.g. 'Dm'
  targetRoot: string; // e.g. 'D'
  dominantRoman: string; // e.g. 'V⁷/ii'
  dominantName: string; // e.g. 'A7'
  dominantRoot: string; // e.g. 'A'
  dominantNotes: string[]; // e.g. ['A', 'C#', 'E', 'G']
  dominantMidis: number[];
  targetMidis: number[];
  injectedAccidentals: {
    note: string;
    role: 'Leading Tone' | 'Added 7th' | 'Chromatic 5th';
    description: string;
  }[];
  tritonePair: {
    note1: string; // 3rd (leading tone)
    note2: string; // b7th
    intervalName: 'Augmented 4th / Diminished 5th';
    cents: number; // ~600 cents
    ratio: string; // 45:32 or sqrt(2)
  };
  acousticPullVector: {
    leadingToneResolution: string; // 'C# ↑ D (+1 semitone)'
    seventhResolution: string; // 'G ↓ F (-2 semitones)'
    bassLeap: string; // 'A ↓ D (-7 semitones / P5 descent)'
  };
  scientificExplanation: string;
  voiceLeadings: VoiceLeadingMovement[];
}

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export const ALL_KEYS: { name: string; root: string; rootPitch: number }[] = [
  { name: 'C Major', root: 'C', rootPitch: 0 },
  { name: 'Db Major (5 ♭)', root: 'Db', rootPitch: 1 },
  { name: 'D Major (2 ♯)', root: 'D', rootPitch: 2 },
  { name: 'Eb Major (3 ♭)', root: 'Eb', rootPitch: 3 },
  { name: 'E Major (4 ♯)', root: 'E', rootPitch: 4 },
  { name: 'F Major (1 ♭)', root: 'F', rootPitch: 5 },
  { name: 'F# Major (6 ♯)', root: 'F#', rootPitch: 6 },
  { name: 'G Major (1 ♯)', root: 'G', rootPitch: 7 },
  { name: 'Ab Major (4 ♭)', root: 'Ab', rootPitch: 8 },
  { name: 'A Major (3 ♯)', root: 'A', rootPitch: 9 },
  { name: 'Bb Major (2 ♭)', root: 'Bb', rootPitch: 10 },
  { name: 'B Major (5 ♯)', root: 'B', rootPitch: 11 },
];

// Helper to convert pitch class + octave to MIDI
export function getMidi(pitchClass: number, octave: number = 4): number {
  return 12 * (octave + 1) + pitchClass;
}

// Helper to convert MIDI to Frequency (A4 = 440 Hz standard)
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Major scale intervals: W-W-H-W-W-W-H (0, 2, 4, 5, 7, 9, 11)
const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MAJOR_ROMAN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const MAJOR_NAMES = ['Tonic', 'Supertonic', 'Mediant', 'Subdominant', 'Dominant', 'Submediant', 'Leading Tone'];
const MAJOR_CHORD_TYPES: ('maj' | 'min' | 'dim')[] = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'];

// Enharmonic normalizer
export function formatPitchName(pitchClass: number, preferFlat: boolean = false): string {
  const norm = ((pitchClass % 12) + 12) % 12;
  return preferFlat ? NOTE_NAMES_FLAT[norm] : NOTE_NAMES[norm];
}

// Check if a note uses flat in its key context
export function isFlatKey(keyRoot: string): boolean {
  return ['F', 'Bb', 'Eb', 'Ab', 'Db'].includes(keyRoot);
}

// Generate diatonic scale data for a key
export function getDiatonicScale(keyRootPitch: number, keyRootName: string): ScaleDegree[] {
  const isFlat = isFlatKey(keyRootName);

  return MAJOR_INTERVALS.map((interval, index) => {
    const pitchClass = (keyRootPitch + interval) % 12;
    const noteName = formatPitchName(pitchClass, isFlat && !['B', 'E'].includes(keyRootName));
    const chordType = MAJOR_CHORD_TYPES[index];
    const degree = index + 1;
    const roman = MAJOR_ROMAN[index];
    const name = MAJOR_NAMES[index];

    // Build triad pitch classes
    let thirdInterval = 4;
    let fifthInterval = 7;
    if (chordType === 'min') {
      thirdInterval = 3;
    } else if (chordType === 'dim') {
      thirdInterval = 3;
      fifthInterval = 6;
    }

    const thirdPitch = (pitchClass + thirdInterval) % 12;
    const fifthPitch = (pitchClass + fifthInterval) % 12;

    const chordNotes = [
      noteName,
      formatPitchName(thirdPitch, isFlat),
      formatPitchName(fifthPitch, isFlat),
    ];

    const baseOctave = 3;
    const chordMidis = [
      getMidi(pitchClass, baseOctave),
      getMidi(thirdPitch, baseOctave + (thirdPitch < pitchClass ? 1 : 0)),
      getMidi(fifthPitch, baseOctave + (fifthPitch < pitchClass ? 1 : 0)),
    ];

    let chordSymbol = noteName;
    if (chordType === 'min') chordSymbol += 'm';
    if (chordType === 'dim') chordSymbol += '°';

    return {
      degree,
      roman,
      name,
      note: noteName,
      pitchClass,
      chordType,
      chordSymbol,
      chordNotes,
      chordMidis,
    };
  });
}

/**
 * Calculates Secondary Dominants for a given key.
 * Any diatonic degree other than I and vii° can be tonicized by a V7.
 * Degree 2 (ii), Degree 3 (iii), Degree 4 (IV), Degree 5 (V), Degree 6 (vi).
 */
export function getSecondaryDominants(keyRootPitch: number, keyRootName: string): Record<number, SecondaryDominantInfo> {
  const scale = getDiatonicScale(keyRootPitch, keyRootName);
  const diatonicPitchClasses = new Set(scale.map(s => s.pitchClass));
  const isFlat = isFlatKey(keyRootName);

  const targets = [2, 3, 4, 5, 6];
  const results: Record<number, SecondaryDominantInfo> = {};

  targets.forEach(degreeNum => {
    const targetScaleDegree = scale[degreeNum - 1];
    const targetRootPitch = targetScaleDegree.pitchClass;
    
    // The dominant is a Perfect 5th ABOVE (or P4 below) the target root (+7 semitones)
    const dominantRootPitch = (targetRootPitch + 7) % 12;
    const dominantRootName = formatPitchName(dominantRootPitch, isFlat && dominantRootPitch !== 11);

    // Dominant 7th structure: Root (0), Major 3rd (+4), Perfect 5th (+7), Minor 7th (+10)
    const thirdPitch = (dominantRootPitch + 4) % 12;
    const fifthPitch = (dominantRootPitch + 7) % 12;
    const seventhPitch = (dominantRootPitch + 10) % 12;

    const domNotes = [
      dominantRootName,
      formatPitchName(thirdPitch, isFlat),
      formatPitchName(fifthPitch, isFlat),
      formatPitchName(seventhPitch, isFlat),
    ];

    // Midi voicings for playback
    const baseOct = 3;
    const dominantMidis = [
      getMidi(dominantRootPitch, baseOct),
      getMidi(thirdPitch, baseOct + (thirdPitch < dominantRootPitch ? 1 : 0)),
      getMidi(fifthPitch, baseOct + (fifthPitch < dominantRootPitch ? 1 : 0)),
      getMidi(seventhPitch, baseOct + (seventhPitch < dominantRootPitch ? 1 : 0)),
    ];

    const targetThirdPitch = (targetRootPitch + (targetScaleDegree.chordType === 'min' ? 3 : 4)) % 12;
    const targetFifthPitch = (targetRootPitch + 7) % 12;

    const targetMidis = [
      getMidi(targetRootPitch, baseOct),
      getMidi(targetThirdPitch, baseOct + (targetThirdPitch < targetRootPitch ? 1 : 0)),
      getMidi(targetFifthPitch, baseOct + (targetFifthPitch < targetRootPitch ? 1 : 0)),
      getMidi(targetRootPitch, baseOct + 1),
    ];

    // Detect chromatic alterations (notes not in diatonic scale)
    const injectedAccidentals: SecondaryDominantInfo['injectedAccidentals'] = [];

    // The 3rd of the dominant is the temporary LEADING TONE to the target root
    const thirdIsChromatic = !diatonicPitchClasses.has(thirdPitch);
    if (thirdIsChromatic) {
      injectedAccidentals.push({
        note: domNotes[1],
        role: 'Leading Tone',
        description: `Temporary leading tone created to pull forcefully upward by semitone to target root (${targetScaleDegree.note}).`,
      });
    }

    // The 7th of the dominant
    const seventhIsChromatic = !diatonicPitchClasses.has(seventhPitch);
    if (seventhIsChromatic) {
      injectedAccidentals.push({
        note: domNotes[3],
        role: 'Added 7th',
        description: `Chromatic flat-seventh introducing acoustic dissonance against the 3rd to demand resolution.`,
      });
    }

    // Sometimes 5th is also altered or root is chromatic
    const fifthIsChromatic = !diatonicPitchClasses.has(fifthPitch);
    if (fifthIsChromatic && !injectedAccidentals.find(a => a.note === domNotes[2])) {
      injectedAccidentals.push({
        note: domNotes[2],
        role: 'Chromatic 5th',
        description: `Chromatic fifth supporting the acoustic harmonic overtone series of ${dominantRootName}.`,
      });
    }

    // Tritone pair: 3rd and 7th
    const tritonePair = {
      note1: domNotes[1], // 3rd
      note2: domNotes[3], // b7th
      intervalName: 'Augmented 4th / Diminished 5th' as const,
      cents: 600,
      ratio: '45:32 (Acoustic Tritone)',
    };

    // Voice leading mechanics
    const voiceLeadings: VoiceLeadingMovement[] = [
      {
        voiceName: 'Bass',
        fromNote: dominantRootName,
        fromMidi: dominantMidis[0],
        toNote: targetScaleDegree.note,
        toMidi: targetMidis[0],
        semitoneDelta: (targetRootPitch - dominantRootPitch + 12) % 12 === 5 ? 5 : -7,
        motionType: 'contrary',
        ruleDescription: 'Root moves by descending Perfect 5th (or ascending 4th), obeying fundamental acoustic overtone gravitation.',
      },
      {
        voiceName: 'Tenor / Voice 2',
        fromNote: domNotes[1], // 3rd (leading tone)
        fromMidi: dominantMidis[1],
        toNote: targetScaleDegree.note,
        toMidi: targetMidis[0] + 12,
        semitoneDelta: 1,
        motionType: 'contrary',
        ruleDescription: 'Leading tone resolves strictly UP by half step to the target root, providing melodic arrival.',
        isLeadingToneResolution: true,
      },
      {
        voiceName: 'Alto / Voice 3',
        fromNote: domNotes[3], // 7th
        fromMidi: dominantMidis[3],
        toNote: formatPitchName(targetThirdPitch, isFlat),
        toMidi: targetMidis[1],
        semitoneDelta: targetScaleDegree.chordType === 'min' ? -2 : -1,
        motionType: 'contrary',
        ruleDescription: '7th resolves strictly DOWN by step to the 3rd of the target chord, completing the tritone collapse.',
        isTritoneResolution: true,
      },
      {
        voiceName: 'Soprano / Voice 4',
        fromNote: domNotes[2], // 5th
        fromMidi: dominantMidis[2],
        toNote: formatPitchName(targetFifthPitch, isFlat),
        toMidi: targetMidis[2],
        semitoneDelta: 0,
        motionType: 'oblique',
        ruleDescription: 'Common tone or smooth step connects smoothly to the target fifth.',
      }
    ];

    const targetRoman = targetScaleDegree.roman;
    const dominantRoman = `V⁷/${targetRoman}`;

    const explanations: Record<number, string> = {
      2: `V⁷/ii (${dominantRootName}7 → ${targetScaleDegree.chordSymbol}) injects ${domNotes[1]} to tonicize the supertonic. Common in jazz ii-V-I progressions and cycle-of-fifths turnarounds.`,
      3: `V⁷/iii (${dominantRootName}7 → ${targetScaleDegree.chordSymbol}) creates a dark, dramatic lift toward the mediant minor, frequently found in romantic and film themes.`,
      4: `V⁷/IV (${dominantRootName}7 → ${targetScaleDegree.chordSymbol}) transforms the stable home tonic into an active dominant 7th by injecting ${domNotes[3]}, sparking immediate blues/gospel forward drive.`,
      5: `V⁷/V (${dominantRootName}7 → ${targetScaleDegree.chordSymbol}) is the famous 'Secondary Dominant of the Dominant' (Double Dominant). Injects ${domNotes[1]} to establish maximum acoustic pull before the final cadence to tonic.`,
      6: `V⁷/vi (${dominantRootName}7 → ${targetScaleDegree.chordSymbol}) tonicizes the relative minor (vi), introducing a poignant, bittersweet emotional shift (used famously in 'Yesterday' and pop ballads).`,
    };

    results[degreeNum] = {
      targetDegree: degreeNum,
      targetRoman,
      targetChordName: targetScaleDegree.chordSymbol,
      targetRoot: targetScaleDegree.note,
      dominantRoman,
      dominantName: `${dominantRootName}7`,
      dominantRoot: dominantRootName,
      dominantNotes: domNotes,
      dominantMidis,
      targetMidis,
      injectedAccidentals,
      tritonePair,
      acousticPullVector: {
        leadingToneResolution: `${domNotes[1]} ↑ ${targetScaleDegree.note} (+1 st)`,
        seventhResolution: `${domNotes[3]} ↓ ${formatPitchName(targetThirdPitch, isFlat)} (${targetScaleDegree.chordType === 'min' ? '-2' : '-1'} st)`,
        bassLeap: `${dominantRootName} ↓ ${targetScaleDegree.note} (P5 descent)`,
      },
      scientificExplanation: explanations[degreeNum] || '',
      voiceLeadings,
    };
  });

  return results;
}

// Curated Song Catalog demonstrating Secondary Dominants in context
export interface SongExample {
  id: string;
  title: string;
  artist: string;
  genre: string;
  key: string;
  secondaryDominant: string;
  targetChord: string;
  roleExplanation: string;
  musicalTheoryAnalysis: string;
  progression: {
    chord: string;
    roman: string;
    duration: number; // in beats
    isSecondaryDominant?: boolean;
    isTarget?: boolean;
    notes: string[];
    midis: number[];
  }[];
}

export const SONG_EXAMPLES: SongExample[] = [
  {
    id: 'yesterday',
    title: 'Yesterday',
    artist: 'The Beatles',
    genre: 'Classic Pop / Folk',
    key: 'F Major',
    secondaryDominant: 'V⁷/vi (E7)',
    targetChord: 'vi (Dm)',
    roleExplanation: 'Paul McCartney opens on F (I), then introduces E7 (V⁷/vi) with G# pulling upward into Dm (vi), establishing the wistful nostalgia.',
    musicalTheoryAnalysis: 'In F major, G is diatonic (natural). The injection of G# forms the major 3rd of E7, serving as an artificial leading tone that climbs half-step into the root of Dm. The chromatic descent F → E → D in the bass/inner voices creates irresistible momentum.',
    progression: [
      { chord: 'F', roman: 'I', duration: 4, notes: ['F', 'A', 'C'], midis: [53, 57, 60] },
      { chord: 'E7', roman: 'V⁷/vi', duration: 4, isSecondaryDominant: true, notes: ['E', 'G#', 'B', 'D'], midis: [52, 56, 59, 62] },
      { chord: 'Dm', roman: 'vi', duration: 4, isTarget: true, notes: ['D', 'F', 'A'], midis: [50, 53, 57] },
      { chord: 'Bb', roman: 'IV', duration: 2, notes: ['Bb', 'D', 'F'], midis: [46, 50, 53] },
      { chord: 'C7', roman: 'V7', duration: 2, notes: ['C', 'E', 'G', 'Bb'], midis: [48, 52, 55, 58] },
      { chord: 'F', roman: 'I', duration: 4, notes: ['F', 'A', 'C'], midis: [53, 57, 60] },
    ],
  },
  {
    id: 'isnt_she_lovely',
    title: "Isn't She Lovely",
    artist: 'Stevie Wonder',
    genre: 'Motown / Soul',
    key: 'E Major',
    secondaryDominant: 'V⁷/V (F#7)',
    targetChord: 'V (B7)',
    roleExplanation: 'Stevie Wonder orchestrates a cyclic dominant chain: C#m7 → F#7 (V⁷/V) → B7 (V7) → E (I), producing continuous forward buoyancy.',
    musicalTheoryAnalysis: 'F#7 injects A# (a chromatic sharp in E major) to create a temporary leading tone into B (the dominant). By chaining secondary dominants back-to-back around the circle of fifths (C# → F# → B → E), each chord becomes the acoustic resolution of the previous one.',
    progression: [
      { chord: 'C#m7', roman: 'vi7', duration: 4, notes: ['C#', 'E', 'G#', 'B'], midis: [49, 52, 56, 59] },
      { chord: 'F#7', roman: 'V⁷/V', duration: 4, isSecondaryDominant: true, notes: ['F#', 'A#', 'C#', 'E'], midis: [54, 58, 61, 64] },
      { chord: 'B7', roman: 'V7', duration: 4, isTarget: true, notes: ['B', 'D#', 'F#', 'A'], midis: [47, 51, 54, 57] },
      { chord: 'E', roman: 'I', duration: 4, notes: ['E', 'G#', 'B'], midis: [52, 56, 59] },
    ],
  },
  {
    id: 'girl_from_ipanema',
    title: 'The Girl from Ipanema',
    artist: 'Antônio Carlos Jobim',
    genre: 'Bossa Nova / Jazz',
    key: 'F Major',
    secondaryDominant: 'V⁷/V (G7)',
    targetChord: 'ii (Gm7) / V7 (C7)',
    roleExplanation: 'Jobim moves from Fmaj7 directly into G7 (V⁷/V), holding the listener suspended in lush Brazilian saudade before descending through Gm7 to C7.',
    musicalTheoryAnalysis: 'The second chord G7 injects B natural (diatonic F major has Bb). The resulting tritone between B and F gives G7 its acoustic dominant tension, postponing tonic resolution and establishing the laid-back Bossa swing.',
    progression: [
      { chord: 'Fmaj7', roman: 'Imaj7', duration: 4, notes: ['F', 'A', 'C', 'E'], midis: [53, 57, 60, 64] },
      { chord: 'G7', roman: 'V⁷/V', duration: 4, isSecondaryDominant: true, notes: ['G', 'B', 'D', 'F'], midis: [55, 59, 62, 65] },
      { chord: 'Gm7', roman: 'ii7', duration: 4, isTarget: true, notes: ['G', 'Bb', 'D', 'F'], midis: [55, 58, 62, 65] },
      { chord: 'C7', roman: 'V7', duration: 4, notes: ['C', 'E', 'G', 'Bb'], midis: [48, 52, 55, 58] },
      { chord: 'Fmaj7', roman: 'Imaj7', duration: 4, notes: ['F', 'A', 'C', 'E'], midis: [53, 57, 60, 64] },
    ],
  },
  {
    id: 'creep',
    title: 'Creep',
    artist: 'Radiohead',
    genre: 'Alternative Rock',
    key: 'G Major',
    secondaryDominant: 'V⁷/vi or III (B / B7)',
    targetChord: 'IV (C) via chromatic resolution',
    roleExplanation: 'Thom Yorke shifts from G to B major, injecting D# and F# to create a startling spike in emotional tension right before opening into C and Cm.',
    musicalTheoryAnalysis: 'B major is theoretically V/vi (dominant of Em). Instead of resolving to Em, Radiohead executes a deceptive resolution to C (IV), creating an iconic yearning lift followed by the modal mixture borrowed iv chord (Cm).',
    progression: [
      { chord: 'G', roman: 'I', duration: 4, notes: ['G', 'B', 'D'], midis: [55, 59, 62] },
      { chord: 'B', roman: 'V/vi', duration: 4, isSecondaryDominant: true, notes: ['B', 'D#', 'F#'], midis: [47, 51, 54] },
      { chord: 'C', roman: 'IV', duration: 4, isTarget: true, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
      { chord: 'Cm', roman: 'iv', duration: 4, notes: ['C', 'Eb', 'G'], midis: [48, 51, 55] },
    ],
  },
  {
    id: 'piano_man',
    title: 'Piano Man',
    artist: 'Billy Joel',
    genre: 'Classic Rock / Folk',
    key: 'C Major',
    secondaryDominant: 'V⁷/IV (C7)',
    targetChord: 'IV (F)',
    roleExplanation: 'Billy Joel transitions from the waltz verse into the chorus by adding a flat-7th (Bb) to the home C tonic, converting it into C7 (V⁷/IV).',
    musicalTheoryAnalysis: 'C major chord contains natural B. By lowering B to Bb, the home tonic loses its acoustic rest and becomes an unstable dominant 7th. The tritone between E and Bb forcefully pulls outward into F and A.',
    progression: [
      { chord: 'C', roman: 'I', duration: 4, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
      { chord: 'G/B', roman: 'V6', duration: 2, notes: ['B', 'D', 'G'], midis: [47, 50, 55] },
      { chord: 'C7', roman: 'V⁷/IV', duration: 4, isSecondaryDominant: true, notes: ['C', 'E', 'G', 'Bb'], midis: [48, 52, 55, 58] },
      { chord: 'F', roman: 'IV', duration: 4, isTarget: true, notes: ['F', 'A', 'C'], midis: [53, 57, 60] },
      { chord: 'G7', roman: 'V7', duration: 4, notes: ['G', 'B', 'D', 'F'], midis: [55, 59, 62, 65] },
      { chord: 'C', roman: 'I', duration: 4, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
    ],
  },
  {
    id: 'take_the_a_train',
    title: "Take the 'A' Train",
    artist: 'Duke Ellington / Billy Strayhorn',
    genre: 'Swing / Big Band Jazz',
    key: 'C Major',
    secondaryDominant: 'V⁷/V (D7b5 / D7)',
    targetChord: 'ii (Dm7) / V7 (G7)',
    roleExplanation: 'Strayhorn kicks off the signature melodic theme using D7 (V⁷/V) directly over the C tonic, generating the classic high-energy big-band bounce.',
    musicalTheoryAnalysis: 'D7 introduces F# (the raised 4th of C major, #11 or Lydian inflection). The F# pulls upward by semitone to G, making D7 the definitive jazz vehicle for driving into the ii-V-I cadence.',
    progression: [
      { chord: 'Cmaj7', roman: 'Imaj7', duration: 4, notes: ['C', 'E', 'G', 'B'], midis: [48, 52, 55, 59] },
      { chord: 'D7', roman: 'V⁷/V', duration: 4, isSecondaryDominant: true, notes: ['D', 'F#', 'A', 'C'], midis: [50, 54, 57, 60] },
      { chord: 'Dm7', roman: 'ii7', duration: 4, isTarget: true, notes: ['D', 'F', 'A', 'C'], midis: [50, 53, 57, 60] },
      { chord: 'G7', roman: 'V7', duration: 4, notes: ['G', 'B', 'D', 'F'], midis: [55, 59, 62, 65] },
      { chord: 'C', roman: 'I', duration: 4, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
    ],
  },
  {
    id: 'bohemian_rhapsody',
    title: 'Bohemian Rhapsody',
    artist: 'Queen (Freddie Mercury)',
    genre: 'Progressive / Operatic Rock',
    key: 'Bb Major',
    secondaryDominant: 'V⁷/ii (G7)',
    targetChord: 'ii (Cm)',
    roleExplanation: 'In the ballad intro, Freddie Mercury moves from Bb to Gm to Cm, but heightens the operatic drama by inserting G7 (V⁷/ii) before Cm.',
    musicalTheoryAnalysis: 'Bb major diatonic pitch class has natural B flat. G7 injects B natural as a secondary leading tone that aggressively resolves upward to C (root of Cm). This classical opera device amplifies harmonic weight.',
    progression: [
      { chord: 'Bb', roman: 'I', duration: 4, notes: ['Bb', 'D', 'F'], midis: [46, 50, 53] },
      { chord: 'Gm', roman: 'vi', duration: 4, notes: ['G', 'Bb', 'D'], midis: [43, 46, 50] },
      { chord: 'G7', roman: 'V⁷/ii', duration: 4, isSecondaryDominant: true, notes: ['G', 'B', 'D', 'F'], midis: [43, 47, 50, 53] },
      { chord: 'Cm', roman: 'ii', duration: 4, isTarget: true, notes: ['C', 'Eb', 'G'], midis: [48, 51, 55] },
      { chord: 'F7', roman: 'V7', duration: 4, notes: ['F', 'A', 'C', 'Eb'], midis: [53, 57, 60, 63] },
      { chord: 'Bb', roman: 'I', duration: 4, notes: ['Bb', 'D', 'F'], midis: [46, 50, 53] },
    ],
  },
  {
    id: 'lean_on_me',
    title: 'Lean On Me',
    artist: 'Bill Withers',
    genre: 'Gospel / Soul',
    key: 'C Major',
    secondaryDominant: 'V⁷/IV (C7)',
    targetChord: 'IV (F)',
    roleExplanation: 'Bill Withers steps up the keyboard diatonically (C → Dm → Em → F), then on the repetition drops in C7 to give the arrival at F gospel buoyancy.',
    musicalTheoryAnalysis: 'The added Bb turns the acoustic root triad into a dynamic overtone dominant 7th, making the subdominant (F) sound joyful, warm, and communal.',
    progression: [
      { chord: 'C', roman: 'I', duration: 2, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
      { chord: 'Dm', roman: 'ii', duration: 2, notes: ['D', 'F', 'A'], midis: [50, 53, 57] },
      { chord: 'Em', roman: 'iii', duration: 2, notes: ['E', 'G', 'B'], midis: [52, 55, 59] },
      { chord: 'C7', roman: 'V⁷/IV', duration: 2, isSecondaryDominant: true, notes: ['C', 'E', 'G', 'Bb'], midis: [48, 52, 55, 58] },
      { chord: 'F', roman: 'IV', duration: 4, isTarget: true, notes: ['F', 'A', 'C'], midis: [53, 57, 60] },
      { chord: 'C', roman: 'I', duration: 4, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
    ],
  },
  {
    id: 'mozart_sonata',
    title: 'Sonata in C (K. 545)',
    artist: 'W. A. Mozart',
    genre: 'Classical / Sonata-Allegro',
    key: 'C Major',
    secondaryDominant: 'V⁷/V (D7)',
    targetChord: 'V (G)',
    roleExplanation: 'In classical sonata form, the bridge modulates from tonic (C) to dominant (G) using D7 (V⁷/V) to permanently establish the new key area.',
    musicalTheoryAnalysis: 'Mozart introduces F# to destabilize the home key of C and crown G as the temporary tonic center. The bass drops by a fifth from D to G while the F# climbs to G, satisfying the Galilean counterpoint requirement.',
    progression: [
      { chord: 'C', roman: 'I', duration: 4, notes: ['C', 'E', 'G'], midis: [48, 52, 55] },
      { chord: 'G', roman: 'V', duration: 4, notes: ['G', 'B', 'D'], midis: [55, 59, 62] },
      { chord: 'D7', roman: 'V⁷/V', duration: 4, isSecondaryDominant: true, notes: ['D', 'F#', 'A', 'C'], midis: [50, 54, 57, 60] },
      { chord: 'G', roman: 'V', duration: 4, isTarget: true, notes: ['G', 'B', 'D'], midis: [55, 59, 62] },
    ],
  },
  {
    id: 'chopin_nocturne',
    title: 'Nocturne in Eb (Op. 9 No. 2)',
    artist: 'Frédéric Chopin',
    genre: 'Romantic Piano Literature',
    key: 'Eb Major',
    secondaryDominant: 'V⁷/ii (C7)',
    targetChord: 'ii (Fm)',
    roleExplanation: 'Chopin weaves secondary dominants into his bel-canto melodies, using C7 (V⁷/ii) to melt from the home Eb into an expressive Fm yearning.',
    musicalTheoryAnalysis: 'Eb major naturally has E flat and B flat. C7 introduces E natural as the leading tone to F. This half-step chromatic sigh exemplifies 19th-century romantic emotional inflection.',
    progression: [
      { chord: 'Eb', roman: 'I', duration: 4, notes: ['Eb', 'G', 'Bb'], midis: [51, 55, 58] },
      { chord: 'C7', roman: 'V⁷/ii', duration: 4, isSecondaryDominant: true, notes: ['C', 'E', 'G', 'Bb'], midis: [48, 52, 55, 58] },
      { chord: 'Fm', roman: 'ii', duration: 4, isTarget: true, notes: ['F', 'Ab', 'C'], midis: [53, 56, 60] },
      { chord: 'Bb7', roman: 'V7', duration: 4, notes: ['Bb', 'D', 'F', 'Ab'], midis: [46, 50, 53, 56] },
      { chord: 'Eb', roman: 'I', duration: 4, notes: ['Eb', 'G', 'Bb'], midis: [51, 55, 58] },
    ],
  },
];

// Music Theory Harmonic Function Colors (Swiss functional color hierarchy)
export const HARMONIC_COLORS = {
  tonic: {
    name: 'Tonic (Home / Rest)',
    role: 'Primary gravitational anchor (I, vi, iii)',
    bg: 'bg-blue-950/70',
    border: 'border-blue-500/70',
    text: 'text-blue-400',
    badge: 'bg-blue-600 text-white',
    hex: '#2563eb',
  },
  subdominant: {
    name: 'Subdominant (Predominant)',
    role: 'Departure from home, plagal motion (IV, ii)',
    bg: 'bg-emerald-950/70',
    border: 'border-emerald-500/70',
    text: 'text-emerald-400',
    badge: 'bg-emerald-600 text-white',
    hex: '#059669',
  },
  primaryDominant: {
    name: 'Primary Dominant (V / V7)',
    role: 'Diatonic overtone tension demanding resolution to I',
    bg: 'bg-amber-950/70',
    border: 'border-amber-500/70',
    text: 'text-amber-400',
    badge: 'bg-amber-500 text-slate-950',
    hex: '#d97706',
  },
  secondaryDominant: {
    name: 'Secondary Dominant (V7/x)',
    role: 'Chromatic injection tonicizing target scale degree x',
    bg: 'bg-orange-950/70',
    border: 'border-orange-500/80',
    text: 'text-orange-400',
    badge: 'bg-orange-600 text-white',
    hex: '#ea580c',
  },
  leadingTone: {
    name: 'Injected Leading Tone (Raised 3rd)',
    role: 'Foreign accidental pulling up by +1 semitone to target root',
    bg: 'bg-red-950/70',
    border: 'border-red-500/80',
    text: 'text-red-400',
    badge: 'bg-red-600 text-white',
    hex: '#dc2626',
  },
  tritone: {
    name: 'Acoustic Tritone (600 Cents / √2)',
    role: 'Instability axis between 3rd & 7th forcing contrary collapse',
    bg: 'bg-purple-950/70',
    border: 'border-purple-500/80',
    text: 'text-purple-400',
    badge: 'bg-purple-600 text-white',
    hex: '#9333ea',
  },
};

// Interactive Learning Masterclass Curriculum Modules
export interface CurriculumLesson {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  acousticAxiom: string;
  theoreticalExplanation: string;
  keyTakeaway: string;
  interactiveDemo: {
    label: string;
    description: string;
    chord1Name: string;
    chord1Midis: number[];
    chord2Name: string;
    chord2Midis: number[];
  };
  checkpointQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const LESSON_MODULES: CurriculumLesson[] = [
  {
    id: 'lesson_1',
    stepNumber: '01',
    title: 'Tonicization vs. Modulation',
    subtitle: 'The Mechanics of Temporary Gravitational Capture',
    acousticAxiom: 'Energy Conservation in Harmonic Fields: A chord can sound like a tonic center without abandoning the parent key.',
    theoreticalExplanation:
      'Modulation permanently relocates the gravitational center of a piece, requiring formal cadence confirmation and sustained thematic statement in the new key. Tonicization, by contrast, is a momentary optical illusion: a single foreign chord (the secondary dominant) points an acoustic arrow at a diatonic chord, crowning it "temporary tonic" for a single breath before the piece resumes its parent key journey.',
    keyTakeaway:
      'Secondary dominants create local high-gravity points without destroying global home key loyalty.',
    interactiveDemo: {
      label: 'Compare Diatonic vs Tonicized Motion to ii (Dm)',
      description: 'Hear how inserting A7 (V⁷/ii) dramatically energizes the arrival at Dm compared to standard diatonic motion.',
      chord1Name: 'A7 (V⁷/ii)',
      chord1Midis: [45, 57, 61, 64, 67],
      chord2Name: 'Dm (ii)',
      chord2Midis: [50, 57, 62, 65],
    },
    checkpointQuestion: {
      question: 'What is the primary operational difference between tonicization and modulation?',
      options: [
        'Tonicization is momentary and returns to the parent key; modulation formally establishes a new permanent key center',
        'Tonicization requires acoustic synthesizers while modulation requires an orchestra',
        'Tonicization only works with minor chords and modulation only with major chords',
        'There is no difference; they are identical musical terms',
      ],
      correctIndex: 0,
      explanation: 'Precisely! Tonicization borrows the dominant chord of a target scale degree for a fleeting moment, without abandoning the original key.',
    },
  },
  {
    id: 'lesson_2',
    stepNumber: '02',
    title: 'The Acoustic Tritone Engine',
    subtitle: '600 Cents of Mathematical & Physical Instability',
    acousticAxiom: 'Frequency Ratio 45:32 (or √2): The exact midpoint of an octave generates maximal acoustic roughness that demands collapse.',
    theoreticalExplanation:
      'Every secondary dominant contains a dominant seventh structure: Root, Major 3rd, Perfect 5th, and minor 7th. The 3rd and the 7th form an interval of an Augmented 4th / Diminished 5th (the tritone). In acoustic physics, this interval has complex non-harmonic beating. The 3rd (leading tone) has acoustic inertia pulling UP (+1 semitone), while the 7th has inertia pulling DOWN (-1 or -2 semitones). When they resolve in contrary motion, the tension completely dissipates.',
    keyTakeaway:
      'The tritone is the engine of tonal movement: its contrary-motion collapse into root & third is the bedrock of Western harmony.',
    interactiveDemo: {
      label: 'Hear the Tritone Tension Collapse',
      description: 'Listen to the C# and G tritone inside A7 collapse directly into the D and F notes of D minor.',
      chord1Name: 'A7 Tritone Core (C#4 + G4)',
      chord1Midis: [61, 67],
      chord2Name: 'Resolved Dyad (D4 + F4)',
      chord2Midis: [62, 65],
    },
    checkpointQuestion: {
      question: 'In the secondary dominant V⁷/V (D7 in C major), which two notes form the acoustic tritone?',
      options: [
        'F# (the 3rd) and C (the 7th)',
        'D (the root) and A (the 5th)',
        'C and G',
        'F# and D',
      ],
      correctIndex: 0,
      explanation: 'Correct! F# is the major third (secondary leading tone) and C is the minor 7th. Their interval is a diminished 5th (tritone), pulling to G and B.',
    },
  },
  {
    id: 'lesson_3',
    stepNumber: '03',
    title: 'The Five Secondary Dominants',
    subtitle: 'Cataloging V⁷/ii, V⁷/iii, V⁷/IV, V⁷/V, and V⁷/vi',
    acousticAxiom: 'Acoustic Root Stability: Only degrees with a consonant perfect 5th triad (3:2) can sustain tonicization.',
    theoreticalExplanation:
      'In any major key, five degrees can be tonicized: ii, iii, IV, V, and vi. Degree I cannot have a secondary dominant because its dominant is the primary dominant (V7). Degree vii° cannot be tonicized in functional tonal harmony because a diminished triad lacks the stable perfect fifth needed to sound like a restful tonic arrival. Each of the five secondary dominants injects a specific foreign accidental: V⁷/ii injects #1, V⁷/iii injects #2 and #5, V⁷/IV injects b7, V⁷/V injects #4, and V⁷/vi injects #5.',
    keyTakeaway:
      'Only 5 secondary dominants exist in major keys. Memorizing their injected accidentals (#1, #2, b7, #4, #5) unlocks instant score analysis.',
    interactiveDemo: {
      label: 'Audition V⁷/IV (Blues / Gospel Shift)',
      description: 'Hear C7 inject Bb to transform the home C chord into an active vector launching toward F major.',
      chord1Name: 'C7 (V⁷/IV)',
      chord1Midis: [48, 52, 55, 58],
      chord2Name: 'F (IV)',
      chord2Midis: [53, 57, 60],
    },
    checkpointQuestion: {
      question: 'Why does the leading tone degree (vii°) in major keys not have a functional secondary dominant (V⁷/vii°)?',
      options: [
        'Because the vii° triad is diminished and lacks the stable 3:2 perfect fifth needed for the ear to accept it as a resting tonic',
        'Because vii° already has too many sharps',
        'Because Bach forbade the use of vii° in choral music',
        'Because diminished chords only exist in jazz',
      ],
      correctIndex: 0,
      explanation: 'Spot on! The ear requires a stable perfect fifth (3:2 frequency ratio) to perceive a chord as a tonic arrival point.',
    },
  },
  {
    id: 'lesson_4',
    stepNumber: '04',
    title: 'Voice Leading Architecture',
    subtitle: 'Strict Four-Part Galilean Motion Rules',
    acousticAxiom: 'Minimal Effort Principle: Voices should travel the shortest acoustic distance to release maximal harmonic tension.',
    theoreticalExplanation:
      'When resolving a secondary dominant to its target chord, voice leading follows 4 scientific laws: 1. Bass leaps down a P5 (or up a P4) obeying the circle of fifths. 2. The injected leading tone (3rd) MUST resolve UP by half-step (+1 st) to the target root. 3. The 7th MUST resolve DOWN by step (-1 or -2 st) to the target 3rd. 4. The 5th moves smoothly to a common tone or step to the target 5th.',
    keyTakeaway:
      'Violating leading-tone resolution robs the secondary dominant of its gravitational payoff.',
    interactiveDemo: {
      label: 'Experience Leading Tone Upward Snap',
      description: 'Listen to the leading tone C# in A7 snap strictly up by 1 semitone into D.',
      chord1Name: 'A7 Voice Leading Voicing',
      chord1Midis: [45, 57, 61, 67],
      chord2Name: 'Dm Voice Leading Voicing',
      chord2Midis: [50, 57, 62, 65],
    },
    checkpointQuestion: {
      question: 'In four-part harmony, what is the mandatory resolution direction for the minor 7th of any dominant chord?',
      options: [
        'Strictly DOWN by step to the 3rd of the target chord',
        'Strictly UP by half-step to the octave',
        'It must remain on the same note as a pedal tone',
        'It leaps freely by an octave',
      ],
      correctIndex: 0,
      explanation: 'Accurate! The 7th resolves downward by step to complete the tritone collapse into the target chord third.',
    },
  },
  {
    id: 'lesson_5',
    stepNumber: '05',
    title: 'Extended Chains & Secondary ii-V Pairs',
    subtitle: 'Jazz Cycles and Chain Reactions ($V/V/V$)',
    acousticAxiom: 'Recursive Harmonic Induction: Any dominant chord can itself be tonicized by its own secondary dominant.',
    theoreticalExplanation:
      'In Bebop and American Songbook standards (like Stevie Wonder, Duke Ellington, and Charlie Parker), secondary dominants are chained around the circle of fifths: E7 → A7 → D7 → G7 → C. Furthermore, jazz composers frequently interpolate a related minor chord in front of any secondary dominant, creating a "secondary ii-V" pair (e.g. [Em7b5 - A7] → Dm). This compounds harmonic anticipation.',
    keyTakeaway:
      'Chain reactions around the circle of fifths create unstoppable forward momentum in jazz, funk, and musical theater.',
    interactiveDemo: {
      label: 'Play a 3-Link Dominant Chain',
      description: 'Hear A7 → D7 → G7 → C resolve recursively around the circle of fifths.',
      chord1Name: 'A7 → D7 Chain Link',
      chord1Midis: [45, 57, 61, 67],
      chord2Name: 'D7 → G7 Chain Link',
      chord2Midis: [50, 54, 57, 60],
    },
    checkpointQuestion: {
      question: 'If you want to tonicize the secondary dominant D7 (which is V⁷/V in C), what chord would be V⁷/V/V?',
      options: [
        'A7 (the dominant of D)',
        'E7',
        'G7',
        'B7',
      ],
      correctIndex: 0,
      explanation: 'Brilliant! D is the dominant of G, and A is the dominant of D. Therefore, A7 is the dominant of the dominant of the dominant (V⁷/V/V)!',
    },
  },
];

// Gamification Ranks & Badges
export interface HarmonicRank {
  title: string;
  minXp: number;
  badge: string;
  description: string;
}

export interface ActivePlayingChord {
  chordName: string;
  roman?: string;
  midis: number[];
  notes?: string[];
  role?: 'tonic' | 'dominant' | 'target' | 'tritone' | 'custom' | 'cadence' | 'melody';
  source?: string;
  isInjectedAccidental?: boolean;
  durationMs?: number;
}

export function parseKeyFromSong(keyStr: string): { rootPitch: number; rootName: string } {
  if (keyStr.startsWith('C#') || keyStr.startsWith('Db')) return { rootPitch: 1, rootName: 'Db' };
  if (keyStr.startsWith('D#') || keyStr.startsWith('Eb')) return { rootPitch: 3, rootName: 'Eb' };
  if (keyStr.startsWith('F#') || keyStr.startsWith('Gb')) return { rootPitch: 6, rootName: 'F#' };
  if (keyStr.startsWith('G#') || keyStr.startsWith('Ab')) return { rootPitch: 8, rootName: 'Ab' };
  if (keyStr.startsWith('A#') || keyStr.startsWith('Bb')) return { rootPitch: 10, rootName: 'Bb' };
  if (keyStr.startsWith('C')) return { rootPitch: 0, rootName: 'C' };
  if (keyStr.startsWith('D')) return { rootPitch: 2, rootName: 'D' };
  if (keyStr.startsWith('E')) return { rootPitch: 4, rootName: 'E' };
  if (keyStr.startsWith('F')) return { rootPitch: 5, rootName: 'F' };
  if (keyStr.startsWith('G')) return { rootPitch: 7, rootName: 'G' };
  if (keyStr.startsWith('A')) return { rootPitch: 9, rootName: 'A' };
  if (keyStr.startsWith('B')) return { rootPitch: 11, rootName: 'B' };
  return { rootPitch: 0, rootName: 'C' };
}

export function parseDegreeFromSecondaryDominant(secDomStr: string): number {
  if (secDomStr.includes('ii') || secDomStr.includes('V⁷/ii') || secDomStr.includes('V7/ii')) return 2;
  if (secDomStr.includes('iii') || secDomStr.includes('V⁷/iii') || secDomStr.includes('V7/iii')) return 3;
  if (secDomStr.includes('IV') || secDomStr.includes('V⁷/IV') || secDomStr.includes('V7/IV')) return 4;
  if (secDomStr.includes('vi') || secDomStr.includes('V⁷/vi') || secDomStr.includes('V7/vi') || secDomStr.includes('V/vi')) return 6;
  if (secDomStr.includes('V') || secDomStr.includes('V⁷/V') || secDomStr.includes('V7/V')) return 5;
  return 5;
}

export const HARMONIC_RANKS: HarmonicRank[] = [
  {
    title: 'Diatonic Apprentice',
    minXp: 0,
    badge: 'LVL 1',
    description: 'Mastering diatonic scale bounds and noticing foreign accidental intruders.',
  },
  {
    title: 'Tonicization Scout',
    minXp: 120,
    badge: 'LVL 2',
    description: 'Distinguishing temporary tonicization from permanent modulation.',
  },
  {
    title: 'Acoustic Vectorist',
    minXp: 300,
    badge: 'LVL 3',
    description: 'Predicting injected leading tones and 45:32 tritone tensions by ear.',
  },
  {
    title: 'Voice Leading Engineer',
    minXp: 550,
    badge: 'LVL 4',
    description: 'Executing strict Galilean counterpoint and contrary-motion collapses.',
  },
  {
    title: 'Harmonic Gravity Maestro',
    minXp: 850,
    badge: 'LVL 5',
    description: 'Flawlessly chaining secondary dominants and transcribing masterworks in real-time.',
  },
];

// Why V7/vii° is typically avoided
export const VII_DIMINISHED_AVOID_EXPLANATION = {
  rule: 'V⁷ / vii° is omitted in functional tonal practice.',
  reason:
    'The vii° degree is an unstable diminished triad containing an intrinsic tritone (diminished 5th). In acoustic physics and tonal grammar, a dominant chord requires a stable, consonant triad or tonic center (major or minor) to resolve its gravitational tension into. You cannot temporarily "tonicize" an inherently dissonant diminished chord as a stable harmonic home.',
  exception:
    'In late Romanticism and modern jazz, composers sometimes use fully diminished 7th chords or altered passing dominants, but vii° never functions as a stable resolution target.',
};

export interface ExtendedSecondary251 {
  targetDegree: number;
  targetRoman: string;
  targetName: string;
  targetMidis: number[];
  predominantName: string;
  predominantRoman: string;
  predominantMidis: number[];
  predominantNotes: string[];
  dominantName: string;
  dominantRoman: string;
  dominantMidis: number[];
  dominantNotes: string[];
  theoreticalConcept: string;
}

export function getExtended251s(
  keyRootPitch: number,
  keyRootName: string
): Record<number, ExtendedSecondary251> {
  const scale = getDiatonicScale(keyRootPitch, keyRootName);
  const secDoms = getSecondaryDominants(keyRootPitch, keyRootName);
  const result: Record<number, ExtendedSecondary251> = {};
  const isFlat = isFlatKey(keyRootName);

  [2, 3, 4, 5, 6].forEach(degreeNum => {
    const target = scale[degreeNum - 1];
    const dom = secDoms[degreeNum];
    if (!target || !dom) return;

    const isMinorTarget = target.chordType === 'min';
    // The secondary ii is a whole step (2 semitones) above the target root
    const preRootPitch = (target.pitchClass + 2) % 12;
    const preRootName = formatPitchName(preRootPitch, isFlat);

    // Minor targets take half-diminished iiø7 (m7b5); Major targets take minor 7th (m7)
    let preName = '';
    let preRoman = '';
    let preMidis: number[] = [];
    let preNotes: string[] = [];

    const baseOct = 3;
    if (isMinorTarget) {
      preName = `${preRootName}m7b5`;
      preRoman = `iiø⁷/${target.roman}`;
      // m7b5 = 0, 3, 6, 10
      const b3 = (preRootPitch + 3) % 12;
      const b5 = (preRootPitch + 6) % 12;
      const b7 = (preRootPitch + 10) % 12;
      preMidis = [
        getMidi(preRootPitch, baseOct),
        getMidi(b3, baseOct + (b3 < preRootPitch ? 1 : 0)),
        getMidi(b5, baseOct + (b5 < preRootPitch ? 1 : 0)),
        getMidi(b7, baseOct + (b7 < preRootPitch ? 1 : 0)),
      ];
      preNotes = [
        preRootName,
        formatPitchName(b3, isFlat),
        formatPitchName(b5, isFlat),
        formatPitchName(b7, isFlat),
      ];
    } else {
      preName = `${preRootName}m7`;
      preRoman = `ii⁷/${target.roman}`;
      // m7 = 0, 3, 7, 10
      const b3 = (preRootPitch + 3) % 12;
      const p5 = (preRootPitch + 7) % 12;
      const b7 = (preRootPitch + 10) % 12;
      preMidis = [
        getMidi(preRootPitch, baseOct),
        getMidi(b3, baseOct + (b3 < preRootPitch ? 1 : 0)),
        getMidi(p5, baseOct + (p5 < preRootPitch ? 1 : 0)),
        getMidi(b7, baseOct + (b7 < preRootPitch ? 1 : 0)),
      ];
      preNotes = [
        preRootName,
        formatPitchName(b3, isFlat),
        formatPitchName(p5, isFlat),
        formatPitchName(b7, isFlat),
      ];
    }

    result[degreeNum] = {
      targetDegree: degreeNum,
      targetRoman: target.roman,
      targetName: target.chordSymbol,
      targetMidis: target.chordMidis,
      predominantName: preName,
      predominantRoman: preRoman,
      predominantMidis: preMidis,
      predominantNotes: preNotes,
      dominantName: dom.dominantName,
      dominantRoman: dom.dominantRoman,
      dominantMidis: dom.dominantMidis,
      dominantNotes: dom.dominantNotes,
      theoreticalConcept: `Secondary 2-5-1: Interpolating [${preName} - ${dom.dominantName}] before landing on ${target.chordSymbol}. Creates compound cadence momentum.`,
    };
  });

  return result;
}

export interface TritoneSubstitutionInfo {
  targetDegree: number;
  targetRoman: string;
  targetName: string;
  targetMidis: number[];
  primaryDominantName: string;
  subV7Name: string;
  subV7Roman: string;
  subV7Root: string;
  subV7Midis: number[];
  subV7Notes: string[];
  sharedTritone: {
    note1: string;
    note2: string;
  };
  downwardHalfStepMotion: string;
  theoreticalConcept: string;
}

export function getTritoneSubstitutions(
  keyRootPitch: number,
  keyRootName: string
): Record<number, TritoneSubstitutionInfo> {
  const scale = getDiatonicScale(keyRootPitch, keyRootName);
  const secDoms = getSecondaryDominants(keyRootPitch, keyRootName);
  const result: Record<number, TritoneSubstitutionInfo> = {};
  const isFlat = isFlatKey(keyRootName);

  [2, 3, 4, 5, 6].forEach(degreeNum => {
    const target = scale[degreeNum - 1];
    const dom = secDoms[degreeNum];
    if (!target || !dom) return;

    // Tritone sub root is 1 half-step (semitone) above the target root,
    // which is exactly a tritone (6 semitones) away from the dominant root!
    const subRootPitch = (target.pitchClass + 1) % 12;
    const subRootName = formatPitchName(subRootPitch, true); // Prefer flat for subV
    const subV7Name = `${subRootName}7`;
    const subV7Roman = `subV⁷/${target.roman}`;

    // Dominant 7th intervals: 0, 4, 7, 10
    const m3 = (subRootPitch + 4) % 12;
    const p5 = (subRootPitch + 7) % 12;
    const b7 = (subRootPitch + 10) % 12;

    const baseOct = 3;
    const subV7Midis = [
      getMidi(subRootPitch, baseOct),
      getMidi(m3, baseOct + (m3 < subRootPitch ? 1 : 0)),
      getMidi(p5, baseOct + (p5 < subRootPitch ? 1 : 0)),
      getMidi(b7, baseOct + (b7 < subRootPitch ? 1 : 0)),
    ];

    const subV7Notes = [
      subRootName,
      formatPitchName(m3, true),
      formatPitchName(p5, true),
      formatPitchName(b7, true),
    ];

    result[degreeNum] = {
      targetDegree: degreeNum,
      targetRoman: target.roman,
      targetName: target.chordSymbol,
      targetMidis: target.chordMidis,
      primaryDominantName: dom.dominantName,
      subV7Name,
      subV7Roman,
      subV7Root: subRootName,
      subV7Midis,
      subV7Notes,
      sharedTritone: {
        note1: dom.tritonePair.note1,
        note2: dom.tritonePair.note2,
      },
      downwardHalfStepMotion: `${subRootName} ↓ ${target.note} (-1 semitone chromatic descent in bass)`,
      theoreticalConcept: `Tritone Sub: ${subV7Name} shares the exact same acoustic tritone (${dom.tritonePair.note1}-${dom.tritonePair.note2}) as ${dom.dominantName}, but resolves smoothly down by a chromatic half step!`,
    };
  });

  return result;
}

