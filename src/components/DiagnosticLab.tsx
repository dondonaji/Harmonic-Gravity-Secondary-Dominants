import React, { useState } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { Volume2, CheckCircle2, XCircle, RotateCcw, Award, Lightbulb } from 'lucide-react';

interface QuizQuestion {
  id: string;
  type: 'ear' | 'theory';
  key: string;
  title: string;
  question: string;
  audioPrompt?: {
    chord1Midis: number[];
    chord2Midis: number[];
    chord3Midis: number[];
    isSecondary: boolean;
  };
  options: string[];
  correctIndex: number;
  explanation: string;
  injectedNote?: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'theory',
    key: 'C Major',
    title: 'Theoretical Injected Leading Tone',
    question: 'In C Major, what is the secondary dominant of the supertonic (ii = Dm), and which foreign chromatic accidental does it inject into the key?',
    options: [
      'A7 (V⁷/ii), which injects C# as the leading tone to D',
      'E7 (V⁷/ii), which injects G# as the leading tone to A',
      'D7 (V⁷/ii), which injects F# as the leading tone to G',
      'G7 (V⁷/ii), which injects B as the leading tone to C',
    ],
    correctIndex: 0,
    explanation: 'The supertonic in C major is Dm. The dominant of D is A7 (A - C# - E - G). Because C is natural in C major, raising it to C# creates the leading tone half-step pull directly into D!',
    injectedNote: 'C#',
  },
  {
    id: 'q2',
    type: 'ear',
    key: 'C Major',
    title: 'Aural Tonicization Identification',
    question: 'Listen to this 3-chord cadence (I → [?] → IV). Was the middle chord diatonic or a secondary dominant (V⁷/IV)?',
    audioPrompt: {
      chord1Midis: [48, 52, 55], // C (I)
      chord2Midis: [48, 52, 55, 58], // C7 (V7/IV) with Bb!
      chord3Midis: [53, 57, 60], // F (IV)
      isSecondary: true,
    },
    options: [
      'Secondary Dominant: C7 (V⁷/IV) with injected Bb creating forward blues/gospel pull into F',
      'Diatonic: Pure C major triad with no chromatic alteration',
    ],
    correctIndex: 0,
    explanation: 'You heard the added Bb in C7! While C major contains B natural, lowering it to Bb creates the acoustic tritone with E, which urgently resolves to F and A.',
    injectedNote: 'Bb',
  },
  {
    id: 'q3',
    type: 'theory',
    key: 'G Major',
    title: 'Double Dominant (V⁷/V)',
    question: 'In G Major, what chord acts as the secondary dominant of the dominant (V⁷/V)?',
    options: [
      'A7 (injecting C# to pull into D)',
      'D7 (the primary dominant)',
      'E7 (injecting G# to pull into Am)',
      'B7 (injecting D# to pull into Em)',
    ],
    correctIndex: 0,
    explanation: 'In G major, the dominant (V) is D. The dominant of D is A7. In G major, C is natural, so A7 requires C# to form its major third, creating a double-dominant pull into D.',
    injectedNote: 'C#',
  },
  {
    id: 'q4',
    type: 'ear',
    key: 'F Major',
    title: 'Aural Minor Tonicization',
    question: 'Listen to this progression (I → [?] → vi). Can you detect the raised leading tone into the relative minor?',
    audioPrompt: {
      chord1Midis: [53, 57, 60], // F (I)
      chord2Midis: [52, 56, 59, 62], // E7 (V7/vi) with G#!
      chord3Midis: [50, 53, 57], // Dm (vi)
      isSecondary: true,
    },
    options: [
      'Yes, E7 (V⁷/vi) injects G# which pulls up to Dm (used in "Yesterday")',
      'No, it remained diatonic throughout',
    ],
    correctIndex: 0,
    explanation: 'In F major, G is natural. E7 injects G# to serve as the leading tone to A (the fifth of Dm) and sharp third of E7, giving it that classic nostalgic bite.',
    injectedNote: 'G#',
  },
  {
    id: 'q5',
    type: 'theory',
    key: 'Any Key',
    title: 'Scientific Limit: Why no V⁷/vii°?',
    question: 'Why is there conventionally no secondary dominant for the vii° (diminished) degree in classical tonal harmony?',
    options: [
      'Because a diminished triad lacks an acoustic perfect fifth (3:2 ratio) to serve as a stable harmonic resting tonic',
      'Because diminished chords are too loud in frequency',
      'Because keyboard instruments do not have enough keys',
      'Because the circle of fifths cannot turn clockwise',
    ],
    correctIndex: 0,
    explanation: 'To be "tonicized", a chord must sound like a temporary tonic center. A diminished triad contains an inherent tritone and lacks the stable 3:2 root-fifth anchor, so the ear cannot accept it as an arrival point!',
  },
];

export const DiagnosticLab: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const currentQ = QUIZ_QUESTIONS[currentIdx];
  const isAnswered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === currentQ.correctIndex;

  const playQuizAudio = () => {
    if (!currentQ.audioPrompt) return;
    setIsPlayingAudio(true);

    const { chord1Midis, chord2Midis, chord3Midis } = currentQ.audioPrompt;
    audioEngine.playChord(chord1Midis, 1.1);

    setTimeout(() => {
      audioEngine.playChord(chord2Midis, 1.3);
    }, 1200);

    setTimeout(() => {
      audioEngine.playChord(chord3Midis, 1.6);
      setIsPlayingAudio(false);
    }, 2600);
  };

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedAnswer(index);
    setAnsweredCount(prev => prev + 1);
    if (index === currentQ.correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedAnswer(null);
    setCurrentIdx(prev => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnsweredCount(0);
  };

  return (
    <div className="flex flex-col bg-slate-900/90 rounded-xl border border-slate-800 p-4 md:p-5 shadow-xl backdrop-blur-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/80">
        <div>
          <h3 className="text-base font-semibold text-slate-100 font-serif tracking-tight flex items-center gap-2">
            Interactive Diagnostic Trainer & Ear Lab
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Test your acoustic recognition and theoretical mastery of secondary dominant mechanics.
          </p>
        </div>

        {/* Score & Progress */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 font-mono">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-300">
              Score: <strong className="text-amber-300">{score}</strong> / {answeredCount}
            </span>
          </div>

          <span className="text-slate-500 font-mono">
            Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
          </span>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-semibold uppercase">
            {currentQ.type === 'ear' ? 'Ear Training Challenge' : 'Acoustic Theory'}
          </span>
          <span className="text-xs text-slate-400 font-mono">Key: {currentQ.key}</span>
        </div>

        <h4 className="text-sm md:text-base font-semibold text-slate-100 mb-3 leading-snug">
          {currentQ.question}
        </h4>

        {/* Audio prompt button if ear training */}
        {currentQ.audioPrompt && (
          <div className="mb-4">
            <button
              type="button"
              onClick={playQuizAudio}
              disabled={isPlayingAudio}
              className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Volume2 className="w-4 h-4" />
              <span>{isPlayingAudio ? 'Synthesizing Cadence...' : 'Play Auditory Cadence (Listen Carefully)'}</span>
            </button>
          </div>
        )}

        {/* Options */}
        <div className="space-y-2 mb-4">
          {currentQ.options.map((option, idx) => {
            let optionStyles = 'bg-slate-900/90 border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-300';

            if (isAnswered) {
              if (idx === currentQ.correctIndex) {
                optionStyles = 'bg-emerald-950/70 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500';
              } else if (idx === selectedAnswer) {
                optionStyles = 'bg-rose-950/70 border-rose-500 text-rose-200';
              } else {
                optionStyles = 'bg-slate-900/40 border-slate-800/40 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                disabled={isAnswered}
                className={`w-full text-left p-3 rounded-lg border text-xs md:text-sm font-medium transition-all flex items-start gap-3 cursor-pointer ${optionStyles}`}
              >
                <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] shrink-0 font-mono">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1 leading-relaxed">{option}</span>
                {isAnswered && idx === currentQ.correctIndex && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                )}
                {isAnswered && idx === selectedAnswer && idx !== currentQ.correctIndex && (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Banner when answered */}
        {isAnswered && (
          <div
            className={`p-3.5 rounded-lg border text-xs leading-relaxed mb-4 flex items-start gap-2.5 ${
              isCorrect
                ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                : 'bg-amber-950/40 border-amber-800/60 text-amber-200'
            }`}
          >
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold mb-1">
                {isCorrect ? 'Correct Analysis!' : 'Scientific Insight:'}
              </div>
              <p>{currentQ.explanation}</p>
            </div>
          </div>
        )}

        {/* Navigation Action */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Restart Trainer
          </button>

          {isAnswered && (
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 bg-slate-100 hover:bg-white text-slate-900 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Next Question →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
