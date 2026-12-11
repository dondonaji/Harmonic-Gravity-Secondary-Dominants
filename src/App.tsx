import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  getDiatonicScale,
  getSecondaryDominants,
  ALL_KEYS,
  SecondaryDominantInfo,
  ScaleDegree,
  ActivePlayingChord,
  formatPitchName,
} from './lib/musicTheory';
import { audioEngine } from './lib/audioEngine';
import { PianoKeyboard } from './components/PianoKeyboard';
import { HarmonicOrbit } from './components/HarmonicOrbit';
import { VoiceLeadingVisualizer } from './components/VoiceLeadingVisualizer';
import { SongExplorer } from './components/SongExplorer';
import { HarmonicArcade } from './components/HarmonicArcade';
import { InteractiveCurriculum } from './components/InteractiveCurriculum';
import { HarmonicColorLegend } from './components/HarmonicColorLegend';
import { KeyAndDegreeSelector } from './components/KeyAndDegreeSelector';
import {
  InteractiveProgressionBuilder,
  ProgressionItem,
} from './components/InteractiveProgressionBuilder';
import { SoundEngineDrawer } from './components/SoundEngineDrawer';
import { Language } from './lib/i18n';
import {
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  BookOpen,
  Trophy,
  Info,
  Layers,
  Zap,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Keyboard,
  Menu,
  ChevronLeft,
  ChevronRight,
  Radio,
  Sliders,
  HelpCircle,
  Cpu,
} from 'lucide-react';

interface ToastNotification {
  id: string;
  title: string;
  description?: string;
  type?: 'info' | 'success' | 'warning';
}

export default function App() {
  // Language State (Bilingual English & Spanish)
  const [language, setLanguage] = useState<Language>('es');
  const isEs = language === 'es';

  // State
  const [selectedKeyRootPitch, setSelectedKeyRootPitch] = useState<number>(0); // C
  const [selectedKeyRootName, setSelectedKeyRootName] = useState<string>('C');
  const [selectedDegree, setSelectedDegree] = useState<number>(5); // Default V7/V (Degree 5 target)
  const [activeTab, setActiveTab] = useState<
    'lab' | 'learn' | 'arcade' | 'songs' | 'builder'
  >('lab');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.75);
  const [activePlayingMidis, setActivePlayingMidis] = useState<number[]>([]);
  const [activePlayingChord, setActivePlayingChord] = useState<ActivePlayingChord | null>(null);
  const [showColorLegend, setShowColorLegend] = useState<boolean>(false);
  const [showKeyPicker, setShowKeyPicker] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [showKeyboard, setShowKeyboard] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [importedProgression, setImportedProgression] = useState<{
    items: ProgressionItem[];
    title: string;
  } | null>(null);

  // Swipe gesture tracking on top console
  const touchStartXRef = useRef<number>(0);

  // Trigger temporary notification toast
  const showToast = useCallback(
    (title: string, description?: string, type: 'info' | 'success' | 'warning' = 'info') => {
      const id = Math.random().toString();
      setToast({ id, title, description, type });
      setTimeout(() => {
        setToast(prev => (prev?.id === id ? null : prev));
      }, 4000);
    },
    []
  );

  // Computed music theory models
  const diatonicScale = useMemo(() => {
    return getDiatonicScale(selectedKeyRootPitch, selectedKeyRootName);
  }, [selectedKeyRootPitch, selectedKeyRootName]);

  const secondaryDominants = useMemo(() => {
    return getSecondaryDominants(selectedKeyRootPitch, selectedKeyRootName);
  }, [selectedKeyRootPitch, selectedKeyRootName]);

  const currentDominant: SecondaryDominantInfo | null =
    secondaryDominants[selectedDegree] || null;
  const targetScaleDegree: ScaleDegree | null =
    diatonicScale[selectedDegree - 1] || null;

  // Key change handler
  const handleSelectKey = (rootPitch: number, rootName: string) => {
    setSelectedKeyRootPitch(rootPitch);
    setSelectedKeyRootName(rootName);
    setShowKeyPicker(false);
    showToast(`Tonal Center: ${rootName} Major`, `Diatonic field & secondary vectors re-indexed.`);
  };

  // Instant Transposition (+/- 1 semitone)
  const handleTranspose = (delta: 1 | -1) => {
    const nextPitch = (selectedKeyRootPitch + delta + 12) % 12;
    const match = ALL_KEYS.find(k => k.rootPitch === nextPitch) || {
      name: `${formatPitchName(nextPitch)} Major`,
      root: formatPitchName(nextPitch),
      rootPitch: nextPitch,
    };
    handleSelectKey(match.rootPitch, match.root);
  };

  // Audio mute/unmute
  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioEngine.setMuted(next);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    audioEngine.setVolume(newVol);
    if (isMuted && newVol > 0) {
      setIsMuted(false);
      audioEngine.setMuted(false);
    }
  };

  // Unified audio and visual broadcast handler
  const handleChordBroadcast = useCallback(
    (broadcast: ActivePlayingChord) => {
      setActivePlayingChord(broadcast);
      setActivePlayingMidis(broadcast.midis);

      const durationMs = broadcast.durationMs || 1500;
      setTimeout(() => {
        setActivePlayingChord(prev => (prev?.chordName === broadcast.chordName ? null : prev));
      }, durationMs);
    },
    []
  );

  // Quick Audition: Full Cadence (V7/x -> Target x)
  const handleAuditionCadence = useCallback(() => {
    if (!currentDominant || !targetScaleDegree) return;

    handleChordBroadcast({
      chordName: currentDominant.dominantName,
      roman: currentDominant.dominantRoman,
      midis: currentDominant.dominantMidis,
      notes: currentDominant.dominantNotes,
      role: 'dominant',
      source: 'app:cadence',
      isInjectedAccidental: true,
      durationMs: 1200,
    });

    audioEngine.playCadence(currentDominant.dominantMidis, targetScaleDegree.chordMidis);

    setTimeout(() => {
      handleChordBroadcast({
        chordName: targetScaleDegree.chordSymbol,
        roman: targetScaleDegree.roman,
        midis: targetScaleDegree.chordMidis,
        notes: targetScaleDegree.chordNotes,
        role: 'target',
        source: 'app:cadence',
        durationMs: 1500,
      });
    }, 1300);
  }, [currentDominant, targetScaleDegree, handleChordBroadcast]);

  // Quick Audition: Dominant alone
  const handleAuditionDominant = useCallback(() => {
    if (!currentDominant) return;
    handleChordBroadcast({
      chordName: currentDominant.dominantName,
      roman: currentDominant.dominantRoman,
      midis: currentDominant.dominantMidis,
      notes: currentDominant.dominantNotes,
      role: 'dominant',
      source: 'app:dominant',
      isInjectedAccidental: true,
      durationMs: 1400,
    });
    audioEngine.playChord(currentDominant.dominantMidis, 1.4);
  }, [currentDominant, handleChordBroadcast]);

  // Quick Audition: Target alone
  const handleAuditionTarget = useCallback(() => {
    if (!targetScaleDegree) return;
    handleChordBroadcast({
      chordName: targetScaleDegree.chordSymbol,
      roman: targetScaleDegree.roman,
      midis: targetScaleDegree.chordMidis,
      notes: targetScaleDegree.chordNotes,
      role: 'target',
      source: 'app:target',
      durationMs: 1400,
    });
    audioEngine.playChord(targetScaleDegree.chordMidis, 1.4);
  }, [targetScaleDegree, handleChordBroadcast]);

  // Quick Audition: Tritone pair alone
  const handleAuditionTritone = useCallback(() => {
    if (!currentDominant) return;
    const tritoneMidis = [
      currentDominant.dominantMidis[1],
      currentDominant.dominantMidis[3],
    ];
    handleChordBroadcast({
      chordName: `Tritone (${currentDominant.tritonePair.note1}-${currentDominant.tritonePair.note2})`,
      midis: tritoneMidis,
      role: 'tritone',
      source: 'app:tritone',
      isInjectedAccidental: true,
      durationMs: 1200,
    });
    audioEngine.playChord(tritoneMidis, 1.2);
  }, [currentDominant, handleChordBroadcast]);

  // Cross-Navigation: Inspect any song/lesson/question in Acoustic Lab
  const handleInspectInLab = (
    keyPitch: number,
    keyName: string,
    degree: number,
    label: string
  ) => {
    setSelectedKeyRootPitch(keyPitch);
    setSelectedKeyRootName(keyName);
    setSelectedDegree(degree);
    setActiveTab('lab');

    showToast(
      `Loaded into Lab: ${label}`,
      `Key: ${keyName} Major · Target: Degree ${degree}`,
      'success'
    );

    setTimeout(() => {
      const scale = getDiatonicScale(keyPitch, keyName);
      const doms = getSecondaryDominants(keyPitch, keyName);
      const dom = doms[degree];
      const target = scale[degree - 1];

      if (dom && target) {
        audioEngine.playCadence(dom.dominantMidis, target.chordMidis);
        handleChordBroadcast({
          chordName: dom.dominantName,
          roman: dom.dominantRoman,
          midis: dom.dominantMidis,
          notes: dom.dominantNotes,
          role: 'dominant',
          source: 'inspect',
          isInjectedAccidental: true,
        });
      }
    }, 200);
  };

  // Cross-Navigation: Load any song progression into Chain Builder
  const handleLoadIntoBuilder = (
    items: ProgressionItem[],
    songTitle: string
  ) => {
    setImportedProgression({ items, title: songTitle });
    setActiveTab('builder');
    showToast(
      `Exported: ${songTitle}`,
      `${items.length} chords loaded into Chain Builder.`,
      'info'
    );
  };

  // Send single cadence to builder
  const handleSendToBuilder = (
    dom: SecondaryDominantInfo,
    target: ScaleDegree
  ) => {
    const items: ProgressionItem[] = [
      {
        id: Math.random().toString(),
        name: diatonicScale[0]?.chordSymbol || 'I',
        roman: 'I',
        midis: diatonicScale[0]?.chordMidis || [60, 64, 67],
        notes: diatonicScale[0]?.chordNotes || ['C', 'E', 'G'],
      },
      {
        id: Math.random().toString(),
        name: dom.dominantName,
        roman: dom.dominantRoman,
        midis: dom.dominantMidis,
        notes: dom.dominantNotes,
        isSecondary: true,
      },
      {
        id: Math.random().toString(),
        name: target.chordSymbol,
        roman: target.roman,
        midis: target.chordMidis,
        notes: target.chordNotes,
      },
    ];

    setImportedProgression({
      items,
      title: `${dom.dominantName} → ${target.chordSymbol} Vector`,
    });
    setActiveTab('builder');
    showToast(
      `Cadence Exported to Builder`,
      `${dom.dominantName} → ${target.chordSymbol} appended.`,
      'success'
    );
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white/90 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Floating Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-4 md:right-8 z-50 bg-[#0A0A0C] border border-cyan-500/80 shadow-2xl p-3 md:p-4 max-w-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-3 duration-200 hairline-bezel">
          <div className="p-1 bg-cyan-950 text-cyan-400 border border-cyan-700/60 mt-0.5 shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="flex-1 font-mono text-xs">
            <div className="font-bold text-white uppercase tracking-tight">
              {toast.title}
            </div>
            {toast.description && (
              <div className="text-white/60 mt-0.5 leading-relaxed">
                {toast.description}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/40 hover:text-white cursor-pointer ml-1 text-sm font-mono"
          >
            ×
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MINIMALIST LED STATUS HEADER (Industrial Cyber-Bauhaus Constitution)      */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 bg-[#08080A]/95 backdrop-blur-md border-b border-white/15 px-4 md:px-8 py-2.5 flex items-center justify-between gap-4 font-mono select-none">
        {/* Zone 1: Minimalist LED Indicators & Native Transposition Overlay */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher: Cyber-Bauhaus Dual Toggle [ EN | ES ] */}
          <div className="flex items-center border border-white/20 bg-black/80 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => {
                setLanguage('en');
                showToast('Language: English', 'Pedagogy, manual, and interface set to English');
              }}
              className={`px-2 py-1 cursor-pointer transition-colors ${
                language === 'en'
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
              title="Switch system language to English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage('es');
                showToast('Idioma: Español', 'Pedagogía, manual táctil e interfaz en Español');
              }}
              className={`px-2 py-1 cursor-pointer transition-colors ${
                language === 'es'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
              title="Cambiar idioma del sistema a Español"
            >
              ES
            </button>
          </div>

          {/* TONIC Indicator: Pulsing micro-LED with instant transposition */}
          <div className="relative">
            <div className="flex items-center border border-white/20 bg-black/80">
              <button
                type="button"
                onClick={() => handleTranspose(-1)}
                className="px-1.5 py-1 text-white/40 hover:text-white transition-colors cursor-pointer border-r border-white/15"
                title={isEs ? 'Transponer raíz 1 semitono abajo (←)' : 'Transpose Root Down 1 Semitone (←)'}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowKeyPicker(prev => !prev)}
                className="px-2.5 py-1 text-xs font-bold text-white hover:text-cyan-300 transition-colors cursor-pointer flex items-center gap-1.5"
                title={isEs ? 'Pulsar para seleccionar tonalidad o deslizar ← / →' : 'Click to select Root Key or swipe left/right'}
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-sm" />
                <span>[● {isEs ? 'TÓNICA' : 'TONIC'} {selectedKeyRootName}]</span>
              </button>

              <button
                type="button"
                onClick={() => handleTranspose(1)}
                className="px-1.5 py-1 text-white/40 hover:text-white transition-colors cursor-pointer border-l border-white/15"
                title={isEs ? 'Transponer raíz 1 semitono arriba (→)' : 'Transpose Root Up 1 Semitone (→)'}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Native 12-TET Chromatic Transposition Popover */}
            {showKeyPicker && (
              <div className="absolute top-full left-0 mt-2 z-50 p-2 bg-[#0A0A0C] border border-white/20 shadow-2xl grid grid-cols-4 gap-1 w-64 animate-in fade-in duration-150 hairline-bezel">
                <div className="col-span-4 pb-1 mb-1 border-b border-white/10 text-[9px] text-white/40 uppercase">
                  {isEs ? 'Seleccionar Tonalidad:' : 'Select Key:'}
                </div>
                {ALL_KEYS.map(k => (
                  <button
                    key={k.root}
                    type="button"
                    onClick={() => handleSelectKey(k.rootPitch, k.root)}
                    className={`py-1.5 px-2 text-xs font-bold transition-colors cursor-pointer text-center ${
                      selectedKeyRootPitch === k.rootPitch
                        ? 'bg-cyan-500 text-black'
                        : 'bg-black/60 text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {k.root}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-3 text-xs font-mono">
          <button
            type="button"
            onClick={() => setActiveTab('lab')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'lab'
                ? 'text-cyan-400 font-bold border-b border-cyan-400'
                : 'text-white/40 hover:text-white'
            }`}
          >
            [ 01 ] {isEs ? 'CONSOLA' : 'WORKSTATION'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              activeTab === 'learn'
                ? 'text-blue-400 font-bold border-b border-blue-400'
                : 'text-white/40 hover:text-blue-300'
            }`}
          >
            <span>[ 02 ] {isEs ? 'TEORÍA' : 'THEORY'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('arcade')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              activeTab === 'arcade'
                ? 'text-orange-400 font-bold border-b border-orange-400'
                : 'text-white/40 hover:text-orange-300'
            }`}
          >
            <span>[ 03 ] {isEs ? 'ENTRENADOR' : 'EAR TRAINING'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('songs')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'songs'
                ? 'text-amber-400 font-bold border-b border-amber-400'
                : 'text-white/40 hover:text-white'
            }`}
          >
            [ 04 ] {isEs ? 'CANCIONES' : 'SONGS'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`py-1 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'builder'
                ? 'text-white font-bold border-b border-white'
                : 'text-white/40 hover:text-white'
            }`}
          >
            [ 05 ] {isEs ? 'CONSTRUCTOR' : 'BUILDER'}
          </button>
        </nav>

        {/* Zone 3: Audio Controls & Legend Toggle */}
        <div className="flex items-center gap-2">
          {/* Active Sound Indicator */}
          {activePlayingChord && (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 border border-cyan-500/40 bg-cyan-950/40 text-cyan-300 text-[11px] animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span className="font-bold truncate max-w-[140px]">{activePlayingChord.chordName}</span>
            </div>
          )}

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 border border-white/15 bg-black/60 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
            title="Toggle Mute"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-red-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-white" />
            )}
          </button>

          {/* Color Code Toggle */}
          <button
            type="button"
            onClick={() => setShowColorLegend(prev => !prev)}
            className={`px-2 py-1 text-[11px] border transition-colors cursor-pointer hidden md:flex items-center gap-1 ${
              showColorLegend
                ? 'bg-blue-950 text-blue-300 border-blue-500'
                : 'bg-black/60 text-white/40 border-white/15 hover:text-white'
            }`}
            title="Toggle Theory Color Legend"
          >
            <Info className="w-3 h-3" />
            <span>{isEs ? 'LEYENDA' : 'LEGEND'}</span>
          </button>
        </div>
      </header>

      {/* Synthesis Parameters Drawer */}
      <SoundEngineDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        isMuted={isMuted}
        onToggleMute={toggleMute}
      />

      {/* Music Theory Functional Color Legend (Collapsible) */}
      {showColorLegend && (
        <section className="max-w-7xl w-full mx-auto px-4 md:px-8 pt-3">
          <HarmonicColorLegend />
        </section>
      )}

      {/* Main Scientific Console */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-4 space-y-5">
        {/* Mobile Navigation Strip */}
        <div className="flex lg:hidden overflow-x-auto gap-1 p-1 bg-black border border-white/15 text-xs font-mono">
          {[
            { id: 'lab', label: isEs ? 'Consola' : 'Workstation' },
            { id: 'learn', label: isEs ? 'Teoría' : 'Theory' },
            { id: 'arcade', label: isEs ? 'Entrenador' : 'Ear Training' },
            { id: 'songs', label: isEs ? 'Canciones' : 'Songs' },
            { id: 'builder', label: isEs ? 'Constructor' : 'Builder' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3 py-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-black font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ======================================================================= */}
        {/* TAB 1: CONSOLA / WORKSTATION (El Instrumento Musical Táctil)             */}
        {/* ======================================================================= */}
        {activeTab === 'lab' && (
          <div className="space-y-6">
            {/* 1. Pasos [ 01 ] a [ 05 ]: Tonalidad, Puente 1->2, Experimento, Concepto y Uso */}
            <KeyAndDegreeSelector
              language={language}
              selectedKeyRootPitch={selectedKeyRootPitch}
              selectedKeyName={selectedKeyRootName}
              onSelectKey={handleSelectKey}
              scale={diatonicScale}
              secondaryDominants={secondaryDominants}
              selectedDegree={selectedDegree}
              onSelectDegree={deg => setSelectedDegree(deg)}
              onPlayChordBroadcast={handleChordBroadcast}
            />

            {/* 2. Paso [ 06 ]: Enlace de Voces y Órbita Armónica (Mecánica Física y Gravitacional) */}
            <div className="space-y-3 font-mono">
              <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                  <span className="font-bold text-blue-300 uppercase tracking-wider">
                    {isEs
                      ? '[ 06 ] ENLACE DE VOCES Y ÓRBITA ARMÓNICA // GRAVEDAD Y CONTRAPUNTO:'
                      : '[ 06 ] VOICE LEADING & HARMONIC ORBIT // GRAVITY & COUNTERPOINT:'}
                  </span>
                </div>
                <div className="text-[11px] text-white/50">
                  {isEs ? 'Trayectorias de notas y física acústica en tiempo real' : 'Voice trajectories & acoustic physics in real time'}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-5">
                  <HarmonicOrbit
                    language={language}
                    scale={diatonicScale}
                    secondaryDominants={secondaryDominants}
                    selectedDegree={selectedDegree}
                    onSelectDegree={deg => setSelectedDegree(deg)}
                    keyRootName={selectedKeyRootName}
                    onPlayChordBroadcast={handleChordBroadcast}
                    onSendToBuilder={handleSendToBuilder}
                  />
                </div>
                <div className="lg:col-span-5 space-y-5">
                  {currentDominant && targetScaleDegree && (
                    <VoiceLeadingVisualizer
                      language={language}
                      dominantInfo={currentDominant}
                      targetScaleDegree={targetScaleDegree}
                      onPlayChordBroadcast={handleChordBroadcast}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 3. Companion: Teclado Acústico con iluminación armónica (Colapsable) */}
            <div className="border border-white/15 bg-[#08080B] font-mono">
              <div className="p-3 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full" />
                  <span className="font-bold text-white uppercase tracking-wider">
                    {isEs ? 'TECLADO ACÚSTICO // AUDICIÓN MANUAL TÁCTIL' : 'ACOUSTIC KEYBOARD // MANUAL AUDITION'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKeyboard(prev => !prev)}
                  className="px-2.5 py-1 text-xs border border-white/20 bg-black/60 hover:bg-white/10 text-white/80 transition-colors cursor-pointer"
                >
                  {showKeyboard
                    ? isEs ? '[ OCULTAR TECLADO ▲ ]' : '[ HIDE KEYBOARD ▲ ]'
                    : isEs ? '[ MOSTRAR TECLADO ▼ ]' : '[ SHOW KEYBOARD ▼ ]'}
                </button>
              </div>

              {showKeyboard && (
                <div className="p-3">
                  <PianoKeyboard
                    language={language}
                    keyRootPitch={selectedKeyRootPitch}
                    keyRootName={selectedKeyRootName}
                    selectedDominant={currentDominant}
                    targetScaleDegree={targetScaleDegree}
                    activePlayingMidis={activePlayingMidis}
                    activePlayingChord={activePlayingChord}
                    onPlayNote={midi => {
                      handleChordBroadcast({
                        chordName: `Note ${midi}`,
                        midis: [midi],
                        source: 'keyboard:manual',
                      });
                    }}
                    onAuditionCadence={handleAuditionCadence}
                    onAuditionDominant={handleAuditionDominant}
                    onAuditionTarget={handleAuditionTarget}
                    onAuditionTritone={handleAuditionTritone}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* TAB 2: TEORÍA Y MASTERCLASS (Lectura, Axiomas Acústicos y Audio)          */}
        {/* ======================================================================= */}
        {activeTab === 'learn' && (
          <InteractiveCurriculum
            language={language}
            onInspectInLab={handleInspectInLab}
            onPlayChordBroadcast={handleChordBroadcast}
          />
        )}

        {/* ======================================================================= */}
        {/* TAB 3: ENTRENADOR AUDITIVO (Ear Radar & Retos Aurales)                   */}
        {/* ======================================================================= */}
        {activeTab === 'arcade' && (
          <HarmonicArcade
            language={language}
            onInspectInLab={handleInspectInLab}
            onPlayChordBroadcast={handleChordBroadcast}
          />
        )}

        {/* ======================================================================= */}
        {/* TAB 4: CANCIONES REALES (Casos de Estudio Armónico)                     */}
        {/* ======================================================================= */}
        {activeTab === 'songs' && (
          <SongExplorer
            onPlayChordBroadcast={handleChordBroadcast}
            onInspectInLab={handleInspectInLab}
            onLoadIntoBuilder={handleLoadIntoBuilder}
          />
        )}

        {/* ======================================================================= */}
        {/* TAB 5: CONSTRUCTOR DE PROGRESIONES                                      */}
        {/* ======================================================================= */}
        {activeTab === 'builder' && (
          <InteractiveProgressionBuilder
            scale={diatonicScale}
            secondaryDominants={secondaryDominants}
            activeDominant={currentDominant}
            activeTarget={targetScaleDegree}
            onPlayChords={midis => audioEngine.playChord(midis, 1.2)}
            onPlayChordBroadcast={handleChordBroadcast}
            onInspectInLab={(deg, lbl) =>
              handleInspectInLab(selectedKeyRootPitch, selectedKeyRootName, deg, lbl)
            }
            importedProgression={importedProgression}
          />
        )}
      </main>
    </div>
  );
}
