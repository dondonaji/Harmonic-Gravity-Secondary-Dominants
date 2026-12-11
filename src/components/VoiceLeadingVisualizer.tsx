import React from 'react';
import {
  SecondaryDominantInfo,
  ScaleDegree,
  HARMONIC_COLORS,
  ActivePlayingChord,
} from '../lib/musicTheory';
import { audioEngine } from '../lib/audioEngine';
import { Language } from '../lib/i18n';
import { ArrowRight, Volume2, ShieldCheck, Activity } from 'lucide-react';

interface VoiceLeadingVisualizerProps {
  language?: Language;
  dominantInfo: SecondaryDominantInfo;
  targetScaleDegree: ScaleDegree;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
}

export const VoiceLeadingVisualizer: React.FC<VoiceLeadingVisualizerProps> = ({
  language = 'es',
  dominantInfo,
  targetScaleDegree,
  onPlayChordBroadcast,
}) => {
  const isEs = language === 'es';

  const handlePlayVoice = (voice: typeof dominantInfo.voiceLeadings[0]) => {
    onPlayChordBroadcast?.({
      chordName: `${voice.voiceName}: ${voice.fromNote} → ${voice.toNote}`,
      midis: [voice.fromMidi],
      role: 'dominant',
      source: 'voiceleading',
    });
    audioEngine.startNote(voice.fromMidi, 0.85);

    setTimeout(() => {
      audioEngine.stopNote(voice.fromMidi);
      onPlayChordBroadcast?.({
        chordName: `${voice.voiceName}: ${voice.toNote}`,
        midis: [voice.toMidi],
        role: 'target',
        source: 'voiceleading',
      });
      audioEngine.startNote(voice.toMidi, 0.85);
      setTimeout(() => audioEngine.stopNote(voice.toMidi), 900);
    }, 800);
  };

  const handlePlayCadence = () => {
    onPlayChordBroadcast?.({
      chordName: dominantInfo.dominantName,
      roman: dominantInfo.dominantRoman,
      midis: dominantInfo.dominantMidis,
      notes: dominantInfo.dominantNotes,
      role: 'dominant',
      source: 'voiceleading',
      isInjectedAccidental: true,
    });
    audioEngine.playCadence(dominantInfo.dominantMidis, dominantInfo.targetMidis);

    setTimeout(() => {
      onPlayChordBroadcast?.({
        chordName: dominantInfo.targetChordName,
        roman: targetScaleDegree.roman,
        midis: dominantInfo.targetMidis,
        notes: targetScaleDegree.chordNotes,
        role: 'target',
        source: 'voiceleading',
      });
    }, 1300);
  };

  const handlePlayArpeggiated = () => {
    onPlayChordBroadcast?.({
      chordName: dominantInfo.dominantName,
      roman: dominantInfo.dominantRoman,
      midis: dominantInfo.dominantMidis,
      notes: dominantInfo.dominantNotes,
      role: 'dominant',
      source: 'voiceleading:arpeggio',
      isInjectedAccidental: true,
    });
    audioEngine.playArpeggio(dominantInfo.dominantMidis, 0.22);

    setTimeout(() => {
      onPlayChordBroadcast?.({
        chordName: dominantInfo.targetChordName,
        roman: targetScaleDegree.roman,
        midis: dominantInfo.targetMidis,
        notes: targetScaleDegree.chordNotes,
        role: 'target',
        source: 'voiceleading:arpeggio',
      });
      audioEngine.playArpeggio(dominantInfo.targetMidis, 0.22);
    }, dominantInfo.dominantMidis.length * 220 + 300);
  };

  return (
    <div className="flex flex-col bg-[#0A0A0C] border border-white/15 p-4 md:p-5 text-white/90">
      {/* Header (Industrial Cyber-Bauhaus) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400 font-bold tracking-widest uppercase">
            <span>{isEs ? '[ 06 ] ENLACE DE VOCES' : '[ 06 ] GALILEAN COUNTERPOINT'}</span>
            <span>·</span>
            <span>{isEs ? 'CONDUCCIÓN A 4 PARTES' : '4-PART VOICE LEADING'}</span>
          </div>
          <h3 className="text-lg md:text-xl font-bold font-mono tracking-tight text-white mt-0.5">
            {isEs
              ? `Mecánica de Enlace: ${dominantInfo.dominantName} → ${dominantInfo.targetChordName}`
              : `Voice-Leading Mechanics: ${dominantInfo.dominantName} → ${dominantInfo.targetChordName}`}
          </h3>
          <p className="text-xs text-white/60 mt-0.5">
            {isEs
              ? 'Vectores de resolución estricta: Salto de 5ª en el bajo, sensible que asciende (+1 st), y 7ª que desciende (-1/-2 st).'
              : 'Strict resolution vectors: Bass P5 leap, leading tone semitone climb, and 7th downward step.'}
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={handlePlayCadence}
            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-orange-600/20"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isEs ? 'TOCAR CADENCIA' : 'PLAY CADENCE'}</span>
          </button>
          <button
            type="button"
            onClick={handlePlayArpeggiated}
            className="px-3 py-1.5 bg-black hover:bg-white/10 text-white/80 border border-white/15 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>{isEs ? 'ARPEGIAR VOCES' : 'ARPEGGIATE VOICES'}</span>
          </button>
        </div>
      </div>

      {/* Voice leading channels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        {dominantInfo.voiceLeadings.map((voice, idx) => {
          const isUp = voice.semitoneDelta > 0;
          const deltaSign = isUp ? `+${voice.semitoneDelta}` : voice.semitoneDelta;

          let cardBorder = 'border-white/10 bg-[#08080B]';
          let badgeColor = 'text-white/60 bg-black border-white/10';

          if (voice.isLeadingToneResolution) {
            cardBorder = 'border-red-600/70 bg-red-950/20';
            badgeColor = 'text-red-300 bg-red-950/80 border-red-700 font-bold';
          } else if (voice.isTritoneResolution) {
            cardBorder = 'border-purple-600/70 bg-purple-950/20';
            badgeColor = 'text-purple-300 bg-purple-950/80 border-purple-700 font-bold';
          }

          const translatedVoiceName = isEs
            ? voice.voiceName === 'Bass'
              ? 'Bajo'
              : voice.voiceName === 'Tenor'
              ? 'Tenor'
              : voice.voiceName === 'Alto'
              ? 'Contralto'
              : voice.voiceName === 'Soprano'
              ? 'Soprano'
              : voice.voiceName
            : voice.voiceName;

          return (
            <div
              key={idx}
              className={`p-3.5 border transition-all ${cardBorder}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-white/80 uppercase">
                  {translatedVoiceName}
                </span>

                <button
                  type="button"
                  onClick={() => handlePlayVoice(voice)}
                  className="text-[10px] font-mono text-white/70 hover:text-white flex items-center gap-1 px-2 py-0.5 bg-black border border-white/15 cursor-pointer hover:bg-white/10"
                  title={isEs ? 'Audicionar movimiento de esta voz en solitario' : 'Audition this voice movement in isolation'}
                >
                  <Volume2 className="w-3 h-3 text-cyan-400" />
                  {isEs ? 'Aislar Voz' : 'Isolate Voice'}
                </button>
              </div>

              {/* Pitch Motion Vector */}
              <div className="flex items-center justify-between my-2 p-2 bg-black/60 border border-white/10 font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-white">
                    {voice.fromNote}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/40" />
                  <span className="text-base font-bold text-emerald-400">
                    {voice.toNote}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 text-xs font-bold border ${badgeColor}`}>
                    {deltaSign} st
                  </span>
                  <span className="text-[10px] text-white/50 uppercase">
                    {voice.motionType}
                  </span>
                </div>
              </div>

              <p className="text-xs text-white/70 leading-relaxed font-sans">
                {voice.ruleDescription}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tritone Collapse Scientific Summary */}
      <div className="p-3.5 bg-black/80 border border-white/15 text-xs font-mono text-white/80">
        <div className="flex items-center gap-2 text-purple-400 font-bold mb-1">
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <span>
            {isEs
              ? 'VECTOR DE RESOLUCIÓN CONTRARIA DEL TRITONO (PROPORCIÓN 45:32):'
              : 'TRITONE CONTRARY RESOLUTION VECTOR (45:32 RATIO):'}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
          <div className="p-2 bg-[#08080B] border border-white/10">
            <span className="text-red-400 font-bold block mb-0.5">
              {isEs ? '3ª (Sensible Inyectada Asciende +1 st):' : '3rd (Leading Tone Snap):'}
            </span>
            <span className="text-white">{dominantInfo.acousticPullVector.leadingToneResolution}</span>
          </div>
          <div className="p-2 bg-[#08080B] border border-white/10">
            <span className="text-purple-400 font-bold block mb-0.5">
              {isEs ? '7ª (Nota de Tendencia Desciende Conjunta):' : '7th (Tendency Tone Step):'}
            </span>
            <span className="text-white">{dominantInfo.acousticPullVector.seventhResolution}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

