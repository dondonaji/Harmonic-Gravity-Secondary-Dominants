import React, { useState, useEffect, useRef } from 'react';
import {
  ScaleDegree,
  SecondaryDominantInfo,
  HARMONIC_COLORS,
  formatPitchName,
  midiToFrequency,
} from '../lib/musicTheory';
import { Play, Activity, Orbit, Zap, ArrowRight, ShieldAlert, Sparkles, Volume2, Maximize2, Layers } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { ActivePlayingChord } from '../lib/musicTheory';
import { Language } from '../lib/i18n';

interface HarmonicOrbitProps {
  language?: Language;
  scale: ScaleDegree[];
  secondaryDominants: Record<number, SecondaryDominantInfo>;
  selectedDegree: number;
  onSelectDegree: (degree: number) => void;
  keyRootName: string;
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
  onSendToBuilder?: (dom: SecondaryDominantInfo, target: ScaleDegree) => void;
}

type OrbitMode = 'vectors' | 'tritone' | 'circle12';

export const HarmonicOrbit: React.FC<HarmonicOrbitProps> = ({
  language = 'es',
  scale,
  secondaryDominants,
  selectedDegree,
  onSelectDegree,
  keyRootName,
  onPlayChordBroadcast,
  onSendToBuilder,
}) => {
  const isEs = language === 'es';
  const [orbitMode, setOrbitMode] = useState<OrbitMode>('vectors');
  const [isPlayingCadence, setIsPlayingCadence] = useState<boolean>(false);
  const [pulseActive, setPulseActive] = useState<boolean>(false);
  const [isTritoneCollapsed, setIsTritoneCollapsed] = useState<boolean>(false);


  const activeDominant: SecondaryDominantInfo | undefined = secondaryDominants[selectedDegree];
  const activeTarget: ScaleDegree | undefined = scale[selectedDegree - 1];

  // SVG coordinate dimensions
  const width = 640;
  const height = 480;
  const cx = width / 2;
  const cy = height / 2;

  // Radii
  const innerRadius = 112; // Diatonic inner ring
  const outerRadius = 196; // Secondary dominants outer ring

  // Diatonic active targets: 1 (I), 2 (ii), 3 (iii), 4 (IV), 5 (V), 6 (vi)
  const diatonicDegrees = [1, 2, 3, 4, 5, 6];
  const angleStep = (2 * Math.PI) / diatonicDegrees.length;

  const nodePositions = diatonicDegrees.map((deg, i) => {
    // Offset by -PI/2 so I (Tonic) is at the top (12 o'clock)
    const angle = i * angleStep - Math.PI / 2;
    const innerX = cx + innerRadius * Math.cos(angle);
    const innerY = cy + innerRadius * Math.sin(angle);
    const outerX = cx + outerRadius * Math.cos(angle);
    const outerY = cy + outerRadius * Math.sin(angle);

    return {
      degree: deg,
      angle,
      innerX,
      innerY,
      outerX,
      outerY,
    };
  });

  // Play full cadence with gravitational particle pulse
  const handlePlayCadence = () => {
    if (!activeDominant || !activeTarget || isPlayingCadence) return;
    setIsPlayingCadence(true);
    setPulseActive(true);

    // Step 1: broadcast dominant
    onPlayChordBroadcast?.({
      chordName: activeDominant.dominantName,
      roman: activeDominant.dominantRoman,
      midis: activeDominant.dominantMidis,
      notes: activeDominant.dominantNotes,
      role: 'dominant',
      source: 'orbit',
      isInjectedAccidental: true,
    });
    audioEngine.playCadence(activeDominant.dominantMidis, activeTarget.chordMidis);

    setTimeout(() => {
      setPulseActive(false);
      // Step 2: broadcast target
      onPlayChordBroadcast?.({
        chordName: activeTarget.chordSymbol,
        roman: activeTarget.roman,
        midis: activeTarget.chordMidis,
        notes: activeTarget.chordNotes,
        role: 'target',
        source: 'orbit',
      });
    }, 1300);

    setTimeout(() => {
      setIsPlayingCadence(false);
    }, 2800);
  };

  // Play Dominant only
  const handlePlayDominant = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeDominant) {
      onPlayChordBroadcast?.({
        chordName: activeDominant.dominantName,
        roman: activeDominant.dominantRoman,
        midis: activeDominant.dominantMidis,
        notes: activeDominant.dominantNotes,
        role: 'dominant',
        source: 'orbit',
        isInjectedAccidental: true,
      });
      audioEngine.playChord(activeDominant.dominantMidis, 1.4);
    }
  };

  // Play Target only
  const handlePlayTarget = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (activeTarget) {
      onPlayChordBroadcast?.({
        chordName: activeTarget.chordSymbol,
        roman: activeTarget.roman,
        midis: activeTarget.chordMidis,
        notes: activeTarget.chordNotes,
        role: 'target',
        source: 'orbit',
      });
      audioEngine.playChord(activeTarget.chordMidis, 1.4);
    }
  };

  // Play Tritone Collapse
  const handlePlayTritoneCollapse = () => {
    if (!activeDominant || !activeTarget) return;
    setIsTritoneCollapsed(false);

    // 1. Play Tritone Tension (3rd and b7th)
    const tritoneMidis = [activeDominant.dominantMidis[1], activeDominant.dominantMidis[3]];
    onPlayChordBroadcast?.({
      chordName: `Tritone (${activeDominant.tritonePair.note1}-${activeDominant.tritonePair.note2})`,
      midis: tritoneMidis,
      role: 'tritone',
      source: 'orbit:tritone',
      isInjectedAccidental: true,
    });
    audioEngine.playChord(tritoneMidis, 1.0);

    // 2. Animate and play Resolution Dyad (Target Root and 3rd)
    setTimeout(() => {
      setIsTritoneCollapsed(true);
      const resolutionMidis = [activeTarget.chordMidis[0] + 12, activeTarget.chordMidis[1]];
      onPlayChordBroadcast?.({
        chordName: `Resolution (${activeTarget.chordSymbol})`,
        midis: resolutionMidis,
        role: 'target',
        source: 'orbit:resolution',
      });
      audioEngine.playChord(resolutionMidis, 1.5);
    }, 1100);

    // Reset visual state after 3s
    setTimeout(() => {
      setIsTritoneCollapsed(false);
    }, 3200);
  };

  // 12-TET Circle of Fifths order starting from C
  const circleOfFifthsPitches = [
    { name: 'C', pc: 0 },
    { name: 'G', pc: 7 },
    { name: 'D', pc: 2 },
    { name: 'A', pc: 9 },
    { name: 'E', pc: 4 },
    { name: 'B', pc: 11 },
    { name: 'F#', pc: 6 },
    { name: 'Db', pc: 1 },
    { name: 'Ab', pc: 8 },
    { name: 'Eb', pc: 3 },
    { name: 'Bb', pc: 10 },
    { name: 'F', pc: 5 },
  ];

  return (
    <div className="flex flex-col bg-[#0A0A0C] border border-white/15 p-4 md:p-5 text-white/90">
      {/* Industrial Cyber-Bauhaus Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-blue-400 font-bold uppercase tracking-wider">
            <span>{isEs ? '[ 06 ] MECÁNICA ORBITAL' : '[ SEC. 03 · MECHANICS ]'}</span>
            <span>·</span>
            <span>{isEs ? 'ÓRBITA GRAVITACIONAL ACÚSTICA' : 'ACOUSTIC GRAVITATIONAL ORBIT'}</span>
          </div>
          <h3 className="text-lg md:text-xl font-bold font-mono text-white tracking-tight mt-0.5">
            {isEs
              ? 'Campo Orbital Armónico: Vectores de Fuerza Newton-Helmholtz'
              : 'Harmonic Orbit Field: Newtonian-Helmholtz Vector Space'}
          </h3>
          <p className="text-xs text-white/60 mt-0.5">
            {isEs
              ? 'Las dominantes secundarias (V⁷/x) orbitan fuera del hogar, inyectando notas prestadas para ejercer un tirón gravitacional de 5ª Justa (3:2) hacia su destino.'
              : 'Secondary dominants (V⁷/x) orbit outside the home key, injecting foreign accidentals to exert a 3:2 Perfect Fifth gravitational pull into target scale degrees.'}
          </p>
        </div>

        {/* Orbit Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-black border border-white/15 text-xs font-mono">
          <button
            type="button"
            onClick={() => setOrbitMode('vectors')}
            className={`px-2.5 py-1 transition-all cursor-pointer ${
              orbitMode === 'vectors'
                ? 'bg-blue-600 text-white font-bold'
                : 'text-white/40 hover:text-white'
            }`}
          >
            {isEs ? '[ 01 ] VECTORES' : '[ 01 ] GRAVITY VECTORS'}
          </button>
          <button
            type="button"
            onClick={() => setOrbitMode('tritone')}
            className={`px-2.5 py-1 transition-all cursor-pointer ${
              orbitMode === 'tritone'
                ? 'bg-purple-600 text-white font-bold'
                : 'text-white/40 hover:text-white'
            }`}
          >
            {isEs ? '[ 02 ] TRITONO' : '[ 02 ] TRITONE COLLAPSE'}
          </button>
          <button
            type="button"
            onClick={() => setOrbitMode('circle12')}
            className={`px-2.5 py-1 transition-all cursor-pointer ${
              orbitMode === 'circle12'
                ? 'bg-amber-600 text-white font-bold'
                : 'text-white/40 hover:text-white'
            }`}
          >
            {isEs ? '[ 03 ] RADAR 12-TET' : '[ 03 ] 12-TET RADAR'}
          </button>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full flex items-center justify-center overflow-hidden py-2 bg-slate-950 border border-slate-800/80">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[620px] h-auto select-none"
        >
          <defs>
            {/* Swiss Grid Background Pattern */}
            <pattern id="swissGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" strokeOpacity="0.5" />
            </pattern>

            {/* Central Sun Glow */}
            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#2563eb" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </radialGradient>

            {/* Inactive & Active Vector Arrowhead Markers */}
            <marker id="arrow-neutral" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#475569" />
            </marker>
            <marker id="arrow-active" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#ea580c" />
            </marker>
            <marker id="arrow-tritone" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#9333ea" />
            </marker>
            <marker id="arrow-leading" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#dc2626" />
            </marker>
          </defs>

          {/* Grid background */}
          <rect width={width} height={height} fill="url(#swissGrid)" />

          {/* MODE 1: Gravitational Vector Space */}
          {orbitMode === 'vectors' && (
            <>
              {/* Central Gravity Well (Tonic Attraction) */}
              <circle cx={cx} cy={cy} r={innerRadius + 45} fill="url(#sunGlow)" />

              {/* Equipotential Orbit Rings */}
              <circle cx={cx} cy={cy} r={innerRadius} fill="none" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={cx} cy={cy} r={outerRadius} fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="2 4" />

              {/* Radius Annotations */}
              <text x={cx + 10} y={cy - innerRadius - 6} fill="#64748b" className="text-[9px] font-mono">
                {isEs ? 'R1 = ANILLO DE ESTABILIDAD DIATÓNICA (12-TET)' : 'R1 = DIATONIC STABILITY RING (12-TET)'}
              </text>
              <text x={cx + 10} y={cy - outerRadius - 6} fill="#ea580c" className="text-[9px] font-mono">
                {isEs ? 'R2 = CAPA DE DOMINANTES SECUNDARIAS CROMÁTICAS (VECTOR 3:2)' : 'R2 = CHROMATIC SECONDARY DOMINANT SHELL (3:2 VECTOR)'}
              </text>

              {/* Gravitational Vector Lines Connecting Dominant to Target */}
              {nodePositions.map(pos => {
                if (pos.degree === 1) return null; // Tonic does not have secondary dominant
                const isSelected = selectedDegree === pos.degree;
                const dom = secondaryDominants[pos.degree];

                return (
                  <g key={`vector-${pos.degree}`}>
                    {/* Background hit area */}
                    <line
                      x1={pos.outerX}
                      y1={pos.outerY}
                      x2={pos.innerX}
                      y2={pos.innerY}
                      stroke="transparent"
                      strokeWidth="20"
                      className="cursor-pointer"
                      onClick={() => onSelectDegree(pos.degree)}
                    />

                    {/* Visible vector line */}
                    <line
                      x1={pos.outerX}
                      y1={pos.outerY}
                      x2={pos.innerX}
                      y2={pos.innerY}
                      stroke={isSelected ? '#ea580c' : '#334155'}
                      strokeWidth={isSelected ? 3 : 1.5}
                      strokeDasharray={isSelected ? 'none' : '4 4'}
                      markerEnd={isSelected ? 'url(#arrow-active)' : 'url(#arrow-neutral)'}
                      className="transition-all duration-300"
                    />

                    {/* Animated Pulse Particle flowing on selected vector */}
                    {isSelected && pulseActive && (
                      <circle r="5" fill="#f97316" className="animate-ping">
                        <animateMotion
                          path={`M ${pos.outerX} ${pos.outerY} L ${pos.innerX} ${pos.innerY}`}
                          dur="0.8s"
                          repeatCount="1"
                        />
                      </circle>
                    )}

                    {/* Accidental / Interval Tag on Vector Midpoint */}
                    {dom && (
                      <g
                        transform={`translate(${
                          (pos.outerX + pos.innerX) / 2
                        }, ${(pos.outerY + pos.innerY) / 2})`}
                        onClick={() => {
                          onSelectDegree(pos.degree);
                          onPlayChordBroadcast?.({
                            chordName: dom.dominantName,
                            roman: dom.dominantRoman,
                            midis: dom.dominantMidis,
                            notes: dom.dominantNotes,
                            role: 'dominant',
                            source: 'orbit:midpoint',
                            isInjectedAccidental: true,
                          });
                          audioEngine.playCadence(dom.dominantMidis, scale[pos.degree - 1]?.chordMidis || []);
                        }}
                        className="cursor-pointer hover:scale-105 transition-transform"
                      >
                        <rect
                          x="-26"
                          y="-10"
                          width="52"
                          height="20"
                          fill={isSelected ? '#7c2d12' : '#090d16'}
                          stroke={isSelected ? '#ea580c' : '#334155'}
                          strokeWidth={isSelected ? '1.5' : '1'}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="text-[9px] font-mono font-bold"
                          fill={isSelected ? '#fed7aa' : '#94a3b8'}
                        >
                          {dom.injectedAccidentals[0]?.note
                            ? `+${dom.injectedAccidentals[0].note} (3:2)`
                            : '3:2 P5'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Central Key Home Node (Tonic Anchor) - Interactive on click */}
              <g
                transform={`translate(${cx}, ${cy})`}
                onClick={() => {
                  const tonic = scale[0];
                  if (tonic) {
                    onPlayChordBroadcast?.({
                      chordName: `${keyRootName} Major`,
                      roman: 'I',
                      midis: tonic.chordMidis,
                      notes: tonic.chordNotes,
                      role: 'tonic',
                      source: 'orbit:central',
                    });
                    audioEngine.playChord(tonic.chordMidis, 1.3);
                  }
                }}
                className="cursor-pointer group hover:scale-105 transition-transform"
              >
                <circle cx="0" cy="0" r="38" fill="#0f172a" stroke="#2563eb" strokeWidth="2.5" className="group-hover:stroke-blue-400 transition-colors" />
                <rect x="-30" y="-30" width="60" height="60" fill="none" stroke="#1d4ed8" strokeWidth="0.5" strokeDasharray="2 2" />
                <text x="0" y="-8" textAnchor="middle" fill="#60a5fa" className="text-[10px] font-mono font-bold uppercase tracking-wider">
                  TONIC [ I ]
                </text>
                <text x="0" y="14" textAnchor="middle" fill="#ffffff" className="text-lg font-bold font-sans">
                  {keyRootName}
                </text>
              </g>

              {/* Inner Diatonic Planetary Nodes */}
              {nodePositions.map(pos => {
                const scaleDeg = scale[pos.degree - 1];
                const isTargetOfSelected = selectedDegree === pos.degree;
                const isTonic = pos.degree === 1;

                // Functional Color assignment
                let nodeFill = '#0f172a';
                let nodeStroke = '#475569';
                let textColor = '#cbd5e1';

                if (isTonic) {
                  nodeFill = '#1e3a8a';
                  nodeStroke = '#2563eb';
                  textColor = '#bfdbfe';
                } else if (isTargetOfSelected) {
                  nodeFill = '#064e3b';
                  nodeStroke = '#059669';
                  textColor = '#a7f3d0';
                } else if (pos.degree === 4 || pos.degree === 2) {
                  nodeStroke = '#059669'; // Subdominant family
                } else if (pos.degree === 5) {
                  nodeStroke = '#d97706'; // Primary Dominant
                }

                return (
                  <g
                    key={`inner-${pos.degree}`}
                    transform={`translate(${pos.innerX}, ${pos.innerY})`}
                    onClick={() => {
                      if (pos.degree > 1) onSelectDegree(pos.degree);
                      if (scaleDeg) {
                        onPlayChordBroadcast?.({
                          chordName: scaleDeg.chordSymbol,
                          roman: scaleDeg.roman,
                          midis: scaleDeg.chordMidis,
                          notes: scaleDeg.chordNotes,
                          role: isTonic ? 'tonic' : isTargetOfSelected ? 'target' : 'custom',
                          source: 'orbit:planet',
                        });
                        audioEngine.playChord(scaleDeg.chordMidis, 1.2);
                      }
                    }}
                    className="cursor-pointer group hover:scale-105 transition-transform"
                  >
                    {/* Selection ring indicator */}
                    {isTargetOfSelected && (
                      <circle r="27" fill="none" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
                    )}

                    <circle
                      r={isTargetOfSelected ? 22 : 19}
                      fill={nodeFill}
                      stroke={nodeStroke}
                      strokeWidth={isTargetOfSelected ? 2.5 : 1.5}
                      className="transition-all duration-200 group-hover:stroke-emerald-400"
                    />

                    <text textAnchor="middle" y="-2" className="text-xs font-mono font-bold fill-white pointer-events-none">
                      {scaleDeg?.chordSymbol || ''}
                    </text>
                    <text textAnchor="middle" y="11" className="text-[9px] font-mono fill-slate-400 pointer-events-none">
                      {scaleDeg?.roman || ''}
                    </text>
                  </g>
                );
              })}

              {/* Outer Secondary Dominant Satellites */}
              {nodePositions.map(pos => {
                if (pos.degree === 1) return null;
                const dom = secondaryDominants[pos.degree];
                if (!dom) return null;

                const isSelected = selectedDegree === pos.degree;

                return (
                  <g
                    key={`outer-${pos.degree}`}
                    transform={`translate(${pos.outerX}, ${pos.outerY})`}
                    onClick={() => {
                      onSelectDegree(pos.degree);
                      onPlayChordBroadcast?.({
                        chordName: dom.dominantName,
                        roman: dom.dominantRoman,
                        midis: dom.dominantMidis,
                        notes: dom.dominantNotes,
                        role: 'dominant',
                        source: 'orbit:satellite',
                        isInjectedAccidental: true,
                      });
                      audioEngine.playChord(dom.dominantMidis, 1.3);
                    }}
                    className="cursor-pointer group hover:scale-105 transition-transform"
                  >
                    {/* Orbit halo when selected */}
                    {isSelected && (
                      <rect
                        x="-32"
                        y="-32"
                        width="64"
                        height="64"
                        fill="none"
                        stroke="#ea580c"
                        strokeWidth="1.5"
                        strokeDasharray="4 2"
                        className="animate-spin"
                        style={{ transformOrigin: 'center', animationDuration: '14s' }}
                      />
                    )}

                    <rect
                      x={isSelected ? -28 : -24}
                      y={isSelected ? -28 : -24}
                      width={isSelected ? 56 : 48}
                      height={isSelected ? 56 : 48}
                      fill={isSelected ? '#7c2d12' : '#090d16'}
                      stroke={isSelected ? '#ea580c' : '#64748b'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                      className="transition-all duration-200 group-hover:stroke-orange-400"
                    />

                    <text
                      textAnchor="middle"
                      y="-4"
                      className={`text-xs font-mono font-bold pointer-events-none ${
                        isSelected ? 'fill-orange-200' : 'fill-slate-200'
                      }`}
                    >
                      {dom.dominantName}
                    </text>
                    <text
                      textAnchor="middle"
                      y="11"
                      className="text-[9px] font-mono fill-orange-400 pointer-events-none font-bold"
                    >
                      {dom.dominantRoman}
                    </text>

                    {/* Audio Preview Icon on Corner */}
                    <g
                      transform="translate(14, -14)"
                      onClick={e => {
                        e.stopPropagation();
                        onSelectDegree(pos.degree);
                        audioEngine.playCadence(dom.dominantMidis, scale[pos.degree - 1]?.chordMidis || []);
                      }}
                      className="hover:scale-110 transition-transform"
                    >
                      <rect x="-8" y="-8" width="16" height="16" fill="#ea580c" />
                      <polygon points="-3,-5 4,0 -3,5" fill="#ffffff" />
                    </g>
                  </g>
                );
              })}
            </>
          )}

          {/* MODE 2: Tritone Polarity & Contrary Collapse Engine */}
          {orbitMode === 'tritone' && activeDominant && activeTarget && (
            <g transform={`translate(${cx}, ${cy})`}>
              {/* Outer container grid */}
              <rect x="-240" y="-180" width="480" height="360" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />

              {/* Title & Subtitle */}
              <text x="-220" y="-150" fill="#9333ea" className="text-xs font-mono font-bold uppercase">
                [ SUB-ATOMIC HARMONIC CORE ] TRITONE COLLAPSE MATRIX
              </text>
              <text x="-220" y="-132" fill="#64748b" className="text-[10px] font-mono">
                {activeDominant.dominantName} ({activeDominant.dominantRoman}) → {activeTarget.chordSymbol} ({activeTarget.roman}) · 600 CENTS TENSION AXIS
              </text>

              {/* Visual Pole A: Major 3rd (Leading Tone) */}
              <g transform={isTritoneCollapsed ? 'translate(-80, -30)' : 'translate(-140, -60)'} className="transition-all duration-700 ease-out">
                <rect x="-45" y="-30" width="90" height="60" fill="#7f1d1d" stroke="#dc2626" strokeWidth="2" />
                <text x="0" y="-8" textAnchor="middle" fill="#fca5a5" className="text-[10px] font-mono font-bold uppercase">
                  3rd · LEADING TONE
                </text>
                <text x="0" y="16" textAnchor="middle" fill="#ffffff" className="text-xl font-bold font-mono">
                  {activeDominant.dominantNotes[1]}
                </text>
              </g>

              {/* Resolution Arrow A: Leading tone UP into Target Root */}
              <line
                x1={isTritoneCollapsed ? -30 : -90}
                y1={isTritoneCollapsed ? -30 : -60}
                x2="0"
                y2="-30"
                stroke="#dc2626"
                strokeWidth="2.5"
                strokeDasharray="4 2"
                markerEnd="url(#arrow-leading)"
                className="transition-all duration-700 ease-out"
              />
              <text x="-50" y="-45" fill="#fca5a5" className="text-[10px] font-mono font-bold">
                +1 st ↑
              </text>

              {/* Visual Pole B: minor 7th (Tendency Tone) */}
              <g transform={isTritoneCollapsed ? 'translate(80, -30)' : 'translate(140, -60)'} className="transition-all duration-700 ease-out">
                <rect x="-45" y="-30" width="90" height="60" fill="#581c87" stroke="#9333ea" strokeWidth="2" />
                <text x="0" y="-8" textAnchor="middle" fill="#d8b4fe" className="text-[10px] font-mono font-bold uppercase">
                  7th · TENDENCY TONE
                </text>
                <text x="0" y="16" textAnchor="middle" fill="#ffffff" className="text-xl font-bold font-mono">
                  {activeDominant.dominantNotes[3]}
                </text>
              </g>

              {/* Resolution Arrow B: 7th DOWN into Target 3rd */}
              <line
                x1={isTritoneCollapsed ? 30 : 90}
                y1={isTritoneCollapsed ? -30 : -60}
                x2="0"
                y2="40"
                stroke="#9333ea"
                strokeWidth="2.5"
                strokeDasharray="4 2"
                markerEnd="url(#arrow-tritone)"
                className="transition-all duration-700 ease-out"
              />
              <text x="45" y="-10" fill="#d8b4fe" className="text-[10px] font-mono font-bold">
                -1 / -2 st ↓
              </text>

              {/* Tritone Tension Line Connecting 3rd and 7th */}
              <line
                x1={isTritoneCollapsed ? -40 : -95}
                y1={isTritoneCollapsed ? -30 : -60}
                x2={isTritoneCollapsed ? 40 : 95}
                y2={isTritoneCollapsed ? -30 : -60}
                stroke="#a855f7"
                strokeWidth="2"
                strokeDasharray="3 3"
              />

              {/* Central Tritone Energy Badge */}
              <g transform={isTritoneCollapsed ? 'translate(0, -60)' : 'translate(0, -90)'} className="transition-all duration-700">
                <rect x="-60" y="-12" width="120" height="24" fill="#3b0764" stroke="#a855f7" strokeWidth="1" />
                <text x="0" y="4" textAnchor="middle" fill="#f3e8ff" className="text-[10px] font-mono font-bold">
                  {isTritoneCollapsed ? 'TENSION DISSIPATED' : 'TRITONE · 600 CENTS'}
                </text>
              </g>

              {/* Destination Dyad (Target Root & 3rd) */}
              <g transform="translate(0, 50)">
                <rect x="-120" y="-35" width="240" height="70" fill="#064e3b" stroke="#059669" strokeWidth="2" />
                <text x="0" y="-12" textAnchor="middle" fill="#6ee7b7" className="text-xs font-mono font-bold uppercase tracking-wider">
                  TARGET CONSONANCE: {activeTarget.chordSymbol} ({activeTarget.roman})
                </text>
                <text x="0" y="16" textAnchor="middle" fill="#ffffff" className="text-base font-bold font-mono">
                  {activeTarget.note} (Root) + {activeTarget.chordNotes[1]} (3rd)
                </text>
              </g>

              {/* Footnote readout */}
              <text x="0" y="150" textAnchor="middle" fill="#94a3b8" className="text-[10px] font-mono">
                Contrary motion collapse: The unstable interval (45:32 ratio) resolves outward/inward into a restful 3rd (5:4 or 6:5 ratio).
              </text>
            </g>
          )}

          {/* MODE 3: 12-TET Cycle of Fifths Radar */}
          {orbitMode === 'circle12' && (
            <g transform={`translate(${cx}, ${cy})`}>
              <circle cx="0" cy="0" r="180" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="2 3" />
              <circle cx="0" cy="0" r="120" fill="none" stroke="#1e293b" strokeWidth="1" />

              {/* Draw 12 Pitches along Circle of Fifths */}
              {circleOfFifthsPitches.map((p, idx) => {
                const angle = (idx * 2 * Math.PI) / 12 - Math.PI / 2;
                const px = 180 * Math.cos(angle);
                const py = 180 * Math.sin(angle);

                // Is pitch diatonic in current key?
                const isDiatonic = scale.some(s => s.pitchClass === p.pc);
                // Is pitch injected accidental in selected secondary dominant?
                const isInjected = activeDominant?.injectedAccidentals.some(
                  a => a.note.replace('b', '#') === p.name || a.note === p.name
                );
                // Is pitch dominant root?
                const isDomRoot = activeDominant?.dominantRoot === p.name;
                // Is pitch target root?
                const isTargetRoot = activeTarget?.note === p.name;

                let nodeFill = '#090d16';
                let strokeColor = '#334155';
                let textColor = '#64748b';

                if (isInjected) {
                  nodeFill = '#7f1d1d';
                  strokeColor = '#dc2626';
                  textColor = '#fecaca';
                } else if (isDomRoot) {
                  nodeFill = '#7c2d12';
                  strokeColor = '#ea580c';
                  textColor = '#fed7aa';
                } else if (isTargetRoot) {
                  nodeFill = '#064e3b';
                  strokeColor = '#059669';
                  textColor = '#a7f3d0';
                } else if (isDiatonic) {
                  nodeFill = '#1e3a8a';
                  strokeColor = '#2563eb';
                  textColor = '#bfdbfe';
                }

                return (
                  <g key={p.name} transform={`translate(${px}, ${py})`}>
                    <rect
                      x="-18"
                      y="-18"
                      width="36"
                      height="36"
                      fill={nodeFill}
                      stroke={strokeColor}
                      strokeWidth={isInjected || isDomRoot || isTargetRoot ? 2 : 1}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="text-xs font-mono font-bold"
                      fill={textColor}
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}

              {/* Center Radar Readout */}
              <rect x="-90" y="-40" width="180" height="80" fill="#090d16" stroke="#334155" strokeWidth="1" />
              <text x="0" y="-18" textAnchor="middle" fill="#60a5fa" className="text-[10px] font-mono font-bold uppercase">
                12-TET CHROMATIC RADAR
              </text>
              <text x="0" y="2" textAnchor="middle" fill="#ffffff" className="text-xs font-mono font-bold">
                Home: {keyRootName} Major
              </text>
              <text x="0" y="20" textAnchor="middle" fill="#ea580c" className="text-[10px] font-mono">
                {activeDominant?.dominantName} shoots into {activeTarget?.chordSymbol}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Orbit Footer Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-white/10 text-xs font-mono">
        {/* Metric Data Readouts */}
        <div className="flex flex-wrap items-center gap-3 text-white/80">
          <div>
            <span className="text-white/40 uppercase text-[10px] block">{isEs ? 'DESTINO ACTIVO:' : 'ACTIVE TARGET:'}</span>
            <strong className="text-emerald-400 text-sm">
              {activeTarget?.chordSymbol} ({activeTarget?.roman})
            </strong>
          </div>
          <div className="border-l border-white/10 pl-3">
            <span className="text-white/40 uppercase text-[10px] block">{isEs ? 'VECTOR SECUNDARIO:' : 'SECONDARY VECTOR:'}</span>
            <strong className="text-orange-400 text-sm">
              {activeDominant?.dominantName} ({activeDominant?.dominantRoman})
            </strong>
          </div>
          <div className="border-l border-white/10 pl-3 hidden sm:block">
            <span className="text-white/40 uppercase text-[10px] block">{isEs ? 'NOTA INVASORA:' : 'INJECTED ACCIDENTAL:'}</span>
            <strong className="text-red-400">
              {activeDominant?.injectedAccidentals[0]?.note
                ? `+${activeDominant.injectedAccidentals[0].note} (${activeDominant.injectedAccidentals[0].role})`
                : (isEs ? 'Dominante diatónica' : 'Diatonic dominant')}
            </strong>
          </div>
        </div>

        {/* Live Audition Actions */}
        <div className="flex items-center gap-2">
          {orbitMode === 'tritone' ? (
            <button
              type="button"
              onClick={handlePlayTritoneCollapse}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shadow-md shadow-purple-600/20"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>{isEs ? 'ACTIVAR COLAPSO DE TRITONO' : 'TRIGGER TRITONE COLLAPSE'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handlePlayDominant}
                className="px-3 py-1.5 bg-black hover:bg-white/10 text-orange-300 border border-orange-600/70 font-bold transition-all cursor-pointer"
                title={isEs ? 'Audicionar acorde dominante en solitario' : 'Audition dominant chord alone'}
              >
                {isEs ? 'TOCAR' : 'PLAY'} {activeDominant?.dominantName}
              </button>

              {onSendToBuilder && activeDominant && activeTarget && (
                <button
                  type="button"
                  onClick={() => onSendToBuilder(activeDominant, activeTarget)}
                  className="px-3 py-1.5 bg-black hover:bg-white/10 border border-white/15 text-white/80 font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  title={isEs ? 'Enviar esta cadencia al Constructor' : 'Send this dominant-target cadence into the Chain Builder'}
                >
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">{isEs ? '+ CONSTRUCTOR' : '+ BUILDER'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePlayCadence}
                disabled={isPlayingCadence}
                className={`px-4 py-1.5 font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  isPlayingCadence
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/60 animate-pulse'
                    : 'bg-white hover:bg-white/90 text-black'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {isPlayingCadence
                    ? (isEs ? 'EJERCIENDO GRAVEDAD...' : 'PULLING GRAVITY...')
                    : (isEs ? `TOCAR CADENCIA (${activeDominant?.dominantName} → ${activeTarget?.chordSymbol})` : `AUDITION CADENCE (${activeDominant?.dominantName} → ${activeTarget?.chordSymbol})`)}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
