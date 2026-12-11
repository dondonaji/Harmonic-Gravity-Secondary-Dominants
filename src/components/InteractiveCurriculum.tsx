import React, { useState } from 'react';
import {
  Language,
  CURRICULUM_LESSONS_EN,
  CURRICULUM_LESSONS_ES,
  CurriculumLessonI18n,
} from '../lib/i18n';
import { audioEngine } from '../lib/audioEngine';
import { ActivePlayingChord } from '../lib/musicTheory';
import {
  BookOpen,
  Play,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Volume2,
  ChevronRight,
  ExternalLink,
  Flame,
  Activity,
  Layers,
} from 'lucide-react';

interface InteractiveCurriculumProps {
  language?: Language;
  onInspectInLab?: (
    keyPitch: number,
    keyName: string,
    degree: number,
    label: string
  ) => void;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
}

// Maps each lesson module to its representative secondary dominant degree in C
const LESSON_HARMONIC_MAP: Record<
  string,
  { keyPitch: number; keyName: string; degree: number; label: string }
> = {
  '01': { keyPitch: 0, keyName: 'C', degree: 2, label: 'Lesson 1: V⁷/ii in C' },
  '02': { keyPitch: 0, keyName: 'C', degree: 5, label: 'Lesson 2: Double Dominant V⁷/V' },
  '03': { keyPitch: 0, keyName: 'C', degree: 4, label: 'Lesson 3: Blues Pivot V⁷/IV' },
  '04': { keyPitch: 0, keyName: 'C', degree: 2, label: 'Lesson 4: Voice Leading to ii (Dm)' },
  '05': { keyPitch: 0, keyName: 'C', degree: 5, label: 'Lesson 5: Cycle Chaining V⁷/V/V' },
};

export const InteractiveCurriculum: React.FC<InteractiveCurriculumProps> = ({
  language = 'en',
  onInspectInLab,
  onPlayChordBroadcast,
}) => {
  const isEs = language === 'es';
  const lessons: CurriculumLessonI18n[] = isEs ? CURRICULUM_LESSONS_ES : CURRICULUM_LESSONS_EN;

  const [selectedLessonIdx, setSelectedLessonIdx] = useState<number>(0);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const lesson = lessons[selectedLessonIdx] || lessons[0];

  const handlePlayCadence = () => {
    if (!lesson.interactiveDemo || isPlayingAudio) return;
    setIsPlayingAudio(true);

    const { chord1Midis, chord2Midis, chord1Name, chord2Name } = lesson.interactiveDemo;

    // Broadcast chord 1 (dominant)
    onPlayChordBroadcast?.({
      chordName: chord1Name,
      midis: chord1Midis,
      role: 'dominant',
      source: `curriculum:lesson${lesson.stepNumber}`,
      isInjectedAccidental: true,
    });
    audioEngine.playChord(chord1Midis, 1.2);

    setTimeout(() => {
      // Broadcast chord 2 (target)
      onPlayChordBroadcast?.({
        chordName: chord2Name,
        midis: chord2Midis,
        role: 'target',
        source: `curriculum:lesson${lesson.stepNumber}`,
      });
      audioEngine.playChord(chord2Midis, 1.5);
    }, 1300);

    setTimeout(() => {
      setIsPlayingAudio(false);
    }, 2800);
  };

  const handleSelectAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);

    if (idx === lesson.checkpointQuestion.correctIndex) {
      audioEngine.playSuccessChime();
      setCompletedLessons(prev => new Set(prev).add(lesson.id));
    } else {
      audioEngine.playFailureBuzz();
    }
  };

  const handleNextLesson = () => {
    setSelectedAnswer(null);
    if (selectedLessonIdx < lessons.length - 1) {
      setSelectedLessonIdx(prev => prev + 1);
    }
  };

  const handleOpenInLab = () => {
    const config = LESSON_HARMONIC_MAP[lesson.stepNumber] || {
      keyPitch: 0,
      keyName: 'C',
      degree: 5,
      label: lesson.title,
    };
    onInspectInLab?.(config.keyPitch, config.keyName, config.degree, config.label);
  };

  const progressPercent = Math.round(
    (completedLessons.size / lessons.length) * 100
  );

  return (
    <div className="space-y-6">
      {/* Hardware OLED Module Header */}
      <div className="bg-[#0A0A0C] border border-white/20 p-4 md:p-6 hairline-bezel">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-blue-400 font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>[ {isEs ? 'CURRÍCULO TEÓRICO PEDAGÓGICO' : 'THEORETICAL PEDAGOGICAL CURRICULUM'} ]</span>
              <span className="text-white/30">|</span>
              <span className="text-white/60">
                {isEs ? 'Laboratorio Científico de Armonía' : 'Scientific Music Theory Lab'}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-mono tracking-tight text-white mt-1">
              {isEs ? 'Dominantes Secundarias: Masterclass Integral' : 'Secondary Dominants Masterclass'}
            </h2>
            <p className="text-xs text-white/60 mt-1 max-w-2xl font-mono leading-relaxed">
              {isEs
                ? 'Progresión científica paso a paso desde los fundamentos acústicos hasta ciclos avanzados de Bebop y leyes de conducción de voces.'
                : 'A step-by-step scientific progression from acoustic foundations to advanced cyclic jazz turnarounds and voice leading laws.'}
            </p>
          </div>

          {/* Curriculum Completion Progress Telemetry */}
          <div className="flex items-center gap-3 bg-black/90 px-4 py-2 border border-white/15 font-mono text-xs">
            <div>
              <div className="text-[10px] text-white/40 uppercase">
                {isEs ? 'DOMINIO CURRICULAR' : 'CURRICULUM MASTERY'}
              </div>
              <div className="text-sm font-bold text-white">
                {completedLessons.size} / {lessons.length}{' '}
                <span className="text-white/50 font-normal">({progressPercent}%)</span>
              </div>
            </div>
            <div className="w-24 bg-white/10 h-2 overflow-hidden border border-white/20">
              <div
                className="bg-blue-500 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Horizontal Step Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-4 font-mono text-xs">
          {lessons.map((item, idx) => {
            const isSelected = selectedLessonIdx === idx;
            const isDone = completedLessons.has(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedLessonIdx(idx);
                  setSelectedAnswer(null);
                }}
                className={`p-2.5 text-left border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-950/80 border-blue-400 text-white shadow-lg'
                    : isDone
                    ? 'bg-black/80 border-emerald-500/50 text-emerald-300'
                    : 'bg-black/60 border-white/15 text-white/50 hover:border-white/30 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className={isSelected ? 'text-blue-400 font-bold' : 'text-white/40'}>
                    MOD {item.stepNumber}
                  </span>
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    isSelected && <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  )}
                </div>
                <div className="font-bold text-xs mt-1 truncate">
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Lesson Content: Cyber-Bauhaus Dual Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Col 7): The Theory & Axiom */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 bg-[#0A0A0C] border border-white/20 hairline-bezel">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-mono text-blue-400">
                <span className="font-bold">LESSON {lesson.stepNumber}</span>
                <span className="text-white/30">|</span>
                <span className="text-white/70">{lesson.subtitle}</span>
              </div>

              {/* Direct Link to Acoustic Lab */}
              <button
                type="button"
                onClick={handleOpenInLab}
                className="px-2.5 py-1 text-xs font-mono bg-blue-950 hover:bg-blue-900 border border-blue-600 text-blue-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                title={isEs ? 'Abrir este vector armónico en la Consola Principal' : 'Open this harmonic vector in Workstation'}
              >
                <ExternalLink className="w-3 h-3" />
                <span>{isEs ? 'EXPLORAR EN CONSOLA [01]' : 'EXPLORE IN WORKSTATION [01]'}</span>
              </button>
            </div>

            <h3 className="text-xl md:text-2xl font-bold font-mono text-white">
              {lesson.title}
            </h3>

            {/* Acoustic Axiom Highlight */}
            <div className="my-4 p-3.5 bg-blue-950/40 border-l-2 border-blue-400 text-xs text-blue-200 font-mono">
              <span className="block font-bold text-blue-400 text-[10px] uppercase tracking-wider mb-1">
                {isEs ? 'AXIOMA ACÚSTICO Y LEY FÍSICA:' : 'ACOUSTIC AXIOM & MATHEMATICAL LAW:'}
              </span>
              {lesson.acousticAxiom}
            </div>

            {/* In-depth explanation */}
            <div className="space-y-3 text-xs md:text-sm text-white/80 leading-relaxed font-mono">
              <p>{lesson.theoreticalExplanation}</p>
            </div>

            {/* Key Takeaway Box */}
            <div className="mt-4 p-3.5 bg-black/80 border border-white/15 flex items-start gap-2.5 font-mono">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-white/80">
                <strong className="text-amber-400 block text-[10px] uppercase tracking-wider mb-0.5">
                  {isEs ? 'CONCLUSIÓN CLAVE:' : 'CORE TAKEAWAY:'}
                </strong>
                {lesson.keyTakeaway}
              </div>
            </div>
          </div>

          {/* Interactive Auditory Demonstration */}
          <div className="p-5 bg-[#0A0A0C] border border-white/20 hairline-bezel">
            <div className="flex items-center justify-between text-xs font-mono text-white/50 mb-2">
              <span className="text-orange-400 font-bold uppercase flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" />
                {isEs ? 'EXPERIMENTO AUDITIVO INTERACTIVO' : 'INTERACTIVE AURAL EXPERIMENT'}
              </span>
              <span>{isEs ? 'SINCRONIZADO CON EL PIANO' : 'SYNCHRONIZED WITH OSCILLOSCOPE'}</span>
            </div>

            <h4 className="text-sm font-bold text-white font-mono mb-1">
              {lesson.interactiveDemo.label}
            </h4>
            <p className="text-xs text-white/60 font-mono mb-4">
              {lesson.interactiveDemo.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-black/90 border border-white/15">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2.5 py-1 bg-orange-950 text-orange-300 border border-orange-700 font-bold">
                  {lesson.interactiveDemo.chord1Name}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-white/40" />
                <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold">
                  {lesson.interactiveDemo.chord2Name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayCadence}
                  disabled={isPlayingAudio}
                  className={`px-4 py-2 text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 animate-pulse'
                      : 'bg-white hover:bg-slate-200 text-black'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {isPlayingAudio
                      ? (isEs ? 'Audicionando Cadencia...' : 'Auditioning Cadence...')
                      : (isEs ? 'Audicionar Cadencia' : 'Audition Cadence')}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Col 5): Comprehension Checkpoint Question */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="p-5 bg-[#0A0A0C] border border-white/20 hairline-bezel flex-1 flex flex-col justify-between font-mono">
            <div>
              <div className="flex items-center justify-between text-xs text-white/50 pb-2 border-b border-white/10 mb-3">
                <span className="text-emerald-400 font-bold uppercase flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isEs ? 'PREGUNTA DE VERIFICACIÓN' : 'CHECKPOINT QUESTION'}
                </span>
                <span>MODULE {lesson.stepNumber}</span>
              </div>

              <p className="text-xs md:text-sm font-semibold text-white leading-relaxed mb-4">
                {lesson.checkpointQuestion.question}
              </p>

              <div className="space-y-2">
                {lesson.checkpointQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswer === optIdx;
                  const isCorrect = optIdx === lesson.checkpointQuestion.correctIndex;
                  const hasAnswered = selectedAnswer !== null;

                  let style =
                    'bg-black/60 border-white/15 hover:border-white/30 text-white/80';
                  if (hasAnswered) {
                    if (isCorrect) {
                      style = 'bg-emerald-950/80 border-emerald-400 text-emerald-200';
                    } else if (isSelected) {
                      style = 'bg-red-950/80 border-red-400 text-red-200';
                    } else {
                      style = 'bg-black/30 border-white/5 text-white/30 opacity-40';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectAnswer(optIdx)}
                      disabled={hasAnswered}
                      className={`w-full p-3 border text-left text-xs transition-all cursor-pointer flex items-start gap-2.5 ${style}`}
                    >
                      <span className="font-bold text-white/50 text-xs shrink-0 mt-0.5">
                        [{optIdx + 1}]
                      </span>
                      <div className="flex-1 leading-relaxed">{opt}</div>
                      {hasAnswered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {hasAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Answer Explanation Box */}
            {selectedAnswer !== null && (
              <div className="mt-4 p-3 bg-black/90 border border-white/15 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {selectedAnswer === lesson.checkpointQuestion.correctIndex ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isEs ? 'MÓDULO VERIFICADO CON ÉXITO' : 'MODULE VERIFIED'}
                    </span>
                  ) : (
                    <span className="text-red-400 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      {isEs ? 'REVISAR CONCEPTOS TEÓRICOS' : 'REVIEW CONCEPTS'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/70 leading-relaxed">
                  {lesson.checkpointQuestion.explanation}
                </p>

                {selectedLessonIdx < lessons.length - 1 && (
                  <button
                    type="button"
                    onClick={handleNextLesson}
                    className="w-full mt-2 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>
                      {isEs
                        ? `AVANZAR A LA LECCIÓN ${lessons[selectedLessonIdx + 1].stepNumber}`
                        : `ADVANCE TO LESSON ${lessons[selectedLessonIdx + 1].stepNumber}`}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
