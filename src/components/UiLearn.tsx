import React, { useState } from 'react';
import { Language } from '../lib/i18n';
import { audioEngine } from '../lib/audioEngine';
import { ActivePlayingChord } from '../lib/musicTheory';
import {
  Sliders,
  Layers,
  Sparkles,
  Zap,
  Volume2,
  Play,
  RotateCcw,
  CheckCircle2,
  Activity,
  ArrowRight,
  MousePointerClick,
  Compass,
  Radio,
  Target,
  Eye,
  Flame,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  HelpCircle,
  AlertTriangle,
} from 'lucide-react';

interface UiLearnProps {
  language: Language;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
  onNavigateToTab?: (tab: 'lab' | 'learn' | 'arcade' | 'songs' | 'builder' | 'orbit') => void;
}

export const UiLearn: React.FC<UiLearnProps> = ({
  language,
  onPlayChordBroadcast,
  onNavigateToTab,
}) => {
  const isEs = language === 'es';
  const [activeSection, setActiveSection] = useState<number>(0);
  const [demoTensionVal, setDemoTensionVal] = useState<number>(50);
  const [demoFamily, setDemoFamily] = useState<'secDom' | 'ext251' | 'subV7'>('secDom');

  const playDemoAppliedChord = () => {
    const targetMidis = [55, 59, 62, 67]; // G

    if (demoFamily === 'ext251') {
      onPlayChordBroadcast?.({
        chordName: 'Am7 (ii/V)',
        midis: [57, 60, 64, 67],
        role: 'dominant',
        source: 'uilearn:demo',
      });
      audioEngine.playChord([57, 60, 64, 67], 0.7);

      setTimeout(() => {
        onPlayChordBroadcast?.({
          chordName: 'D7 (V/V)',
          midis: [50, 62, 66, 69, 72],
          role: 'dominant',
          source: 'uilearn:demo',
        });
        audioEngine.playChord([50, 62, 66, 69, 72], 0.8);
      }, 700);

      setTimeout(() => {
        onPlayChordBroadcast?.({
          chordName: 'G (Diana V)',
          midis: [55, 59, 62, 67],
          role: 'target',
          source: 'uilearn:demo',
        });
        audioEngine.playChord([55, 59, 62, 67], 1.2);
      }, 1500);
      return;
    } else if (demoFamily === 'subV7') {
      const midis = [44, 56, 60, 63, 66]; // Ab7
      onPlayChordBroadcast?.({
        chordName: 'Ab7 (subV⁷/V)',
        midis,
        role: 'dominant',
        source: 'uilearn:demo',
      });
      audioEngine.playCadence(midis, targetMidis);
      return;
    }

    const midis = [50, 62, 66, 69, 72]; // D7
    onPlayChordBroadcast?.({
      chordName: 'D7 (V⁷/V)',
      midis,
      role: 'dominant',
      source: 'uilearn:demo',
    });
    audioEngine.playCadence(midis, targetMidis);
  };

  const sections = [
    {
      id: 'target-chord',
      num: '01',
      titleEn: 'What is the Target Chord (Acorde Diana)?',
      titleEs: '¿Qué es el Acorde Diana?',
      badgeEn: 'CORE FOUNDATIONAL CONCEPT',
      badgeEs: 'CONCEPTO FUNDAMENTAL CLAVE',
      descEn:
        'In tonal music, the "Target Chord" is the diatonic destination degree (ii, iii, IV, V, or vi) that the secondary dominant aims to reach. Think of it as a temporary home or arrival bullseye: the secondary dominant creates a localized acoustic tension that crowns this target as a temporary tonic before the music continues in the home key.',
      descEs:
        'En la música tonal, el «Acorde Diana» es el grado diatónico de destino (ii, iii, IV, V o vi) al que apunta la dominante secundaria. Imagínalo como una diana u objetivo de llegada: la dominante secundaria genera una tensión acústica focalizada que corona a este acorde diana como una «tónica temporal» antes de reanudar el viaje en la tonalidad matriz.',
    },
    {
      id: 'injected-leading-tone',
      num: '02',
      titleEn: 'The Acoustic Arrow & Injected Accidental',
      titleEs: 'La Flecha Acústica y la Sensible Artificial',
      badgeEn: 'HARMONIC INERTIA',
      badgeEs: 'INERCIA ARMÓNICA',
      descEn:
        'A chord becomes a secondary dominant by borrowing a foreign chromatic accidental (sharp or flat) that sits exactly one half-step below the target root. This creates a temporary leading tone with powerful upward acoustic inertia (+1 semitone).',
      descEs:
        'Un acorde se convierte en dominante secundaria al tomar prestada una alteración cromática foránea (sostenido o bemol) situada exactamente a medio tono por debajo de la fundamental de la diana. Esto engendra una sensible artificial con una potente inercia acústica ascendente (+1 semitono).',
    },
    {
      id: 'voice-leading-laws',
      num: '03',
      titleEn: 'Voice-Leading Laws (Contrary Motion)',
      titleEs: 'Leyes de Conducción de Voces (Movimiento Contrario)',
      badgeEn: 'ACOUSTIC RESOLUTION',
      badgeEs: 'RESOLUCIÓN ACÚSTICA',
      descEn:
        'The resolution of a secondary dominant follows 2 strict physical rules: (1) The injected leading tone MUST resolve UP by half-step (+1 st) to the target root, and (2) The minor 7th MUST resolve DOWN by step (-1 or -2 st) to the target 3rd. This contrary motion collapses the dissonant tritone into consonance.',
      descEs:
        'La resolución de una dominante secundaria sigue 2 leyes físicas estrictas: (1) La sensible inyectada DEBE resolver obligatoriamente hacia ARRIBA por medio tono (+1 st) a la fundamental de la diana, y (2) La 7ª menor DEBE resolver hacia ABAJO por grado conjunto (-1 o -2 st) a la 3ª de la diana. Este movimiento contrario colapsa el tritono disonante en consonancia.',
    },
    {
      id: 'three-families',
      num: '04',
      titleEn: 'The 3 Applied Chord Families',
      titleEs: 'Las 3 Familias de Acordes Aplicados',
      badgeEn: 'EXPANDED VOCABULARY',
      badgeEs: 'VOCABULARIO ARMÓNICO',
      descEn:
        'There are 3 primary ways to approach a target: (1) V7/x: Pure secondary dominant. (2) ii-V/x: Extended jazz pair with an interpolated minor chord. (3) subV7/x: Tritone substitution descending by a chromatic half-step.',
      descEs:
        'Existen 3 formas principales de abordar una diana: (1) V7/x: Dominante secundaria pura. (2) ii-V/x: Par 2-5-1 de jazz con un acorde menor interpolado. (3) subV7/x: Sustitución de tritono con aproximación cromática descendente de medio tono.',
    },
    {
      id: 'tension-slider',
      num: '05',
      titleEn: 'Tension Modulation & One-Tap Resolution',
      titleEs: 'Modulación de Tensión y Resolución en 1 Toque',
      badgeEn: 'TACTILE CONTROL',
      badgeEs: 'CONTROL TÁCTIL',
      descEn:
        'Use the horizontal tension fader to scrub smoothly between maximal dominant tritone tension (0%) and restful target arrival (100%), or click "Resolve Cadence" to trigger the automated voice leading in real time.',
      descEs:
        'Usa el modulador horizontal para interpolar suavemente entre la máxima tensión del tritono (0%) y el reposo en la diana (100%), o pulsa «Resolver Cadencia» para ejecutar el enlace de voces automático en tiempo real.',
    },
    {
      id: 'silent-reading',
      num: '06',
      titleEn: 'Visual Cheat Sheet (Silent Reading Mode)',
      titleEs: 'Lectura Visual Rápida (Modo Silencioso)',
      badgeEn: 'NO-AUDIO REFERENCE',
      badgeEs: 'REFERENCIA SIN AUDIO',
      descEn:
        'When you cannot play audio (on a train, at night, or in class), use the color codes: Orange = Dominant Tension, Emerald = Target Resolution, Purple = Tritone Axis, and Red = Injected Chromatic Leading Tone (+ accidental badge).',
      descEs:
        'Cuando no puedas reproducir sonido (en el transporte, de noche o en clase), guíate por los códigos de color: Naranja = Tensión Dominante, Esmeralda = Acorde Diana de Reposo, Violeta = Eje del Tritono, y Rojo = Sensible Artificial Inyectada (+ insignia de alteración).',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#0A0A0C] border border-white/20 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-cyan-400 font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>[ {isEs ? 'GUÍA RÁPIDA Y REFERENCIA VISUAL' : 'QUICK GUIDE & VISUAL REFERENCE'} ]</span>
              <span className="text-white/30">|</span>
              <span className="text-white/60">
                {isEs ? 'Lectura Clara Sin Fricción' : 'Frictionless Visual Companion'}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-mono tracking-tight text-white mt-1">
              {isEs ? 'Manual de Conceptos Armónicos & Guía de Interfaz' : 'Harmonic Concepts Manual & Interface Guide'}
            </h2>
            <p className="text-xs text-white/60 mt-1 max-w-2xl font-mono leading-relaxed">
              {isEs
                ? 'Una guía concisa para repasar qué es el Acorde Diana, cómo viajan las voces y cómo interpretar la consola visualmente, incluso cuando no puedas activar el sonido.'
                : 'A concise cheat sheet explaining the Target Chord, voice leading paths, and visual color coding—ideal for silent study and rapid reference.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToTab?.('lab')}
            className="px-4 py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 font-mono text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{isEs ? 'IR A LA CONSOLA' : 'BACK TO WORKSTATION'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Section Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-4 font-mono text-xs">
          {sections.map((sec, idx) => {
            const isSelected = activeSection === idx;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(idx)}
                className={`p-2.5 text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-lg'
                    : 'bg-black/60 border-white/15 text-white/50 hover:border-white/30 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className={isSelected ? 'text-cyan-400 font-bold' : 'text-white/40'}>
                    SEC {sec.num}
                  </span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                </div>
                <div className="text-xs font-bold mt-1 line-clamp-1">
                  {isEs ? sec.titleEs : sec.titleEn}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Focus Card: Selected Section */}
      {(() => {
        const sec = sections[activeSection];
        return (
          <div className="bg-[#0A0A0C] border border-white/20 p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Detailed Specification & Axiom */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-bold">
                  SECTION {sec.num}
                </span>
                <span className="text-white/40">/</span>
                <span className="text-amber-400 font-bold">
                  {isEs ? sec.badgeEs : sec.badgeEn}
                </span>
              </div>

              <h3 className="text-xl md:text-2xl font-bold font-mono text-white">
                {isEs ? sec.titleEs : sec.titleEn}
              </h3>

              <p className="text-sm text-white/80 font-mono leading-relaxed bg-black/80 p-4 border border-white/10">
                {isEs ? sec.descEs : sec.descEn}
              </p>

              {/* Special visual breakdown for Section 01 (Target Chord) */}
              {sec.id === 'target-chord' && (
                <div className="p-4 bg-emerald-950/40 border border-emerald-500/50 text-xs font-mono space-y-3">
                  <div className="font-bold text-emerald-300 uppercase flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span>{isEs ? 'MAPA DE ACORDES DIANA EN MODO MAYOR:' : 'TARGET CHORD MAP IN MAJOR KEYS:'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-white/80">
                    <div className="p-2 bg-black/60 border border-white/10">
                      <strong className="text-emerald-300 block">ii (Supertonica menor)</strong>
                      {isEs ? 'Diana tonicalizada por V⁷/ii (ej: A7 → Dm)' : 'Target tonicized by V⁷/ii (e.g. A7 → Dm)'}
                    </div>
                    <div className="p-2 bg-black/60 border border-white/10">
                      <strong className="text-emerald-300 block">iii (Mediante menor)</strong>
                      {isEs ? 'Diana tonicalizada por V⁷/iii (ej: B7 → Em)' : 'Target tonicized by V⁷/iii (e.g. B7 → Em)'}
                    </div>
                    <div className="p-2 bg-black/60 border border-white/10">
                      <strong className="text-emerald-300 block">IV (Subdominante mayor)</strong>
                      {isEs ? 'Diana tonicalizada por V⁷/IV (ej: C7 → F)' : 'Target tonicized by V⁷/IV (e.g. C7 → F)'}
                    </div>
                    <div className="p-2 bg-black/60 border border-white/10">
                      <strong className="text-emerald-300 block">V (Dominante primaria)</strong>
                      {isEs ? 'Diana tonicalizada por V⁷/V (ej: D7 → G)' : 'Target tonicized by V⁷/V (e.g. D7 → G)'}
                    </div>
                    <div className="p-2 bg-black/60 border border-white/10">
                      <strong className="text-emerald-300 block">vi (Relativa menor)</strong>
                      {isEs ? 'Diana tonicalizada por V⁷/vi (ej: E7 → Am)' : 'Target tonicized by V⁷/vi (e.g. E7 → Am)'}
                    </div>
                    <div className="p-2 bg-red-950/40 border border-red-800/60 text-red-200">
                      <strong className="text-red-400 block">vii° (Sensible disminuida)</strong>
                      {isEs ? 'OMITIDA: Tríada disminuida inestable sin 5ª justa' : 'OMITTED: Unstable diminished triad without P5'}
                    </div>
                  </div>
                </div>
              )}

              {/* Special breakdown for Voice Leading */}
              {sec.id === 'voice-leading-laws' && (
                <div className="p-4 bg-orange-950/40 border border-orange-500/50 text-xs font-mono space-y-2">
                  <div className="font-bold text-orange-300 uppercase">
                    {isEs ? 'RESOLUCIÓN POR MOVIMIENTO CONTRARIO:' : 'CONTRARY MOTION RESOLUTION:'}
                  </div>
                  <div className="space-y-1.5 text-white/80">
                    <p className="flex items-center gap-2">
                      <span className="text-red-400 font-bold">1. Sensible Artificial:</span>
                      <span>{isEs ? 'Asciende +1 semitono a la fundamental de la diana' : 'Snaps strictly UP +1 st to target root'}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="text-blue-400 font-bold">2. Séptima Menor:</span>
                      <span>{isEs ? 'Desciende -1 o -2 semitonos a la tercera de la diana' : 'Descends -1 or -2 st to target 3rd'}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <span className="text-emerald-400 font-bold">3. Bajo:</span>
                      <span>{isEs ? 'Salta una 5ª justa hacia abajo (o 4ª hacia arriba)' : 'Leaps down a Perfect 5th (or up a P4)'}</span>
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Live Interactive Sandbox / Visual Demonstrator */}
            <div className="lg:col-span-5 bg-black/90 border border-white/20 p-5 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between text-[11px] border-b border-white/10 pb-2 text-white/50">
                <span className="text-white font-bold uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  {isEs ? 'EXPERIMENTO INTERACTIVO' : 'INTERACTIVE DEMO'}
                </span>
                <span>{isEs ? 'PRUEBA DIRECTA' : 'LIVE AUDITION'}</span>
              </div>

              {/* Interactive Demo for Applied Families */}
              <div className="space-y-3">
                <div className="text-white/60">
                  {isEs ? 'Selecciona una arquitectura y audiciónala:' : 'Select an applied chord type to hear:'}
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: 'secDom', label: 'V7 / x' },
                    { id: 'ext251', label: 'ii - V / x' },
                    { id: 'subV7', label: 'subV7 / x' },
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDemoFamily(f.id as typeof demoFamily)}
                      className={`py-2 px-1 text-center font-bold text-[11px] transition-colors cursor-pointer border ${
                        demoFamily === f.id
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-black/60 text-white/50 border-white/15 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="p-3 bg-black border border-white/15 text-xs text-white/80">
                  {demoFamily === 'secDom' && (
                    <div>
                      <span className="text-amber-400 font-bold block mb-1">D7 → G</span>
                      {isEs
                        ? 'Dominante secundaria directa: inyecta F# como sensible que resuelve en Sol.'
                        : 'Direct secondary dominant: injects F# as leading tone snapping into G.'}
                    </div>
                  )}
                  {demoFamily === 'ext251' && (
                    <div>
                      <span className="text-cyan-400 font-bold block mb-1">[Am7 → D7] → G</span>
                      {isEs
                        ? 'Par 2-5-1 extendido: añade un acorde menor previo para mayor anticipación.'
                        : 'Extended 2-5-1 pair: prepends related minor chord for compound motion.'}
                    </div>
                  )}
                  {demoFamily === 'subV7' && (
                    <div>
                      <span className="text-purple-400 font-bold block mb-1">Ab7 → G</span>
                      {isEs
                        ? 'Sustitución de tritono: desciende un semitono cromático directo hacia la diana.'
                        : 'Tritone substitution: resolves downward by chromatic half-step.'}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={playDemoAppliedChord}
                  className="w-full py-2.5 bg-white hover:bg-slate-200 text-black font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isEs ? 'AUDICIONAR RESOLUCIÓN' : 'AUDITION RESOLUTION'}</span>
                </button>
              </div>

              {/* Quick Jump to Workstation */}
              <div className="pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onNavigateToTab?.('lab')}
                  className="w-full py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{isEs ? 'ABRIR EN LA CONSOLA PRINCIPAL [01]' : 'OPEN IN WORKSTATION [01]'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
