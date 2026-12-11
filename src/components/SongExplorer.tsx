import React, { useState, useEffect, useRef } from 'react';
import {
  SONG_EXAMPLES,
  SongExample,
  HARMONIC_COLORS,
  parseKeyFromSong,
  parseDegreeFromSecondaryDominant,
  ActivePlayingChord,
} from '../lib/musicTheory';
import { audioEngine } from '../lib/audioEngine';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  Music2,
  ArrowRight,
  ExternalLink,
  Layers,
  Activity,
  CheckCircle2,
} from 'lucide-react';

interface SongExplorerProps {
  onPlayChordBroadcast?: (broadcast: ActivePlayingChord) => void;
  onInspectInLab?: (
    keyPitch: number,
    keyName: string,
    degree: number,
    songTitle: string
  ) => void;
  onLoadIntoBuilder?: (
    progression: {
      id: string;
      name: string;
      roman: string;
      midis: number[];
      notes: string[];
      isSecondary?: boolean;
    }[],
    songTitle: string
  ) => void;
}

export const SongExplorer: React.FC<SongExplorerProps> = ({
  onPlayChordBroadcast,
  onInspectInLab,
  onLoadIntoBuilder,
}) => {
  const [selectedSong, setSelectedSong] = useState<SongExample>(SONG_EXAMPLES[0]);
  const [selectedGenreFilter, setSelectedGenreFilter] = useState<string>('All');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentChordIndex, setCurrentChordIndex] = useState<number>(-1);
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  const stopPlayback = () => {
    if (playbackTimerRef.current) {
      clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    audioEngine.stopAllNotes();
    setIsPlaying(false);
    setCurrentChordIndex(-1);
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const genres = [
    'All',
    'Pop / Rock',
    'Jazz / Bossa',
    'Classical / Romantic',
    'Soul / Gospel',
  ];

  const filteredSongs = SONG_EXAMPLES.filter(s => {
    if (selectedGenreFilter === 'All') return true;
    if (selectedGenreFilter === 'Pop / Rock')
      return (
        s.genre.includes('Pop') ||
        s.genre.includes('Rock') ||
        s.genre.includes('Folk')
      );
    if (selectedGenreFilter === 'Jazz / Bossa')
      return s.genre.includes('Jazz') || s.genre.includes('Bossa');
    if (selectedGenreFilter === 'Classical / Romantic')
      return s.genre.includes('Classical') || s.genre.includes('Romantic');
    if (selectedGenreFilter === 'Soul / Gospel')
      return (
        s.genre.includes('Soul') ||
        s.genre.includes('Gospel') ||
        s.genre.includes('Motown')
      );
    return true;
  });

  const playSongProgression = (song: SongExample) => {
    stopPlayback();
    setIsPlaying(true);

    let chordIdx = 0;

    const playNext = () => {
      if (chordIdx >= song.progression.length) {
        stopPlayback();
        return;
      }

      const chord = song.progression[chordIdx];
      setCurrentChordIndex(chordIdx);

      // Broadcast to global active chord & piano keyboard
      onPlayChordBroadcast?.({
        chordName: chord.chord,
        roman: chord.roman,
        midis: chord.midis,
        notes: chord.notes,
        role: chord.isSecondaryDominant
          ? 'dominant'
          : chord.isTarget
          ? 'target'
          : 'custom',
        source: `song:${song.title}`,
        isInjectedAccidental: chord.isSecondaryDominant,
      });

      const durationSec = chord.duration * 0.45;
      audioEngine.playChord(chord.midis, durationSec, 20);

      chordIdx++;
      playbackTimerRef.current = setTimeout(playNext, durationSec * 1000);
    };

    playNext();
  };

  const handleSelectSong = (song: SongExample) => {
    stopPlayback();
    setSelectedSong(song);
  };

  const handleInspectSongInLab = (song: SongExample, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const { rootPitch, rootName } = parseKeyFromSong(song.key);
    const targetDegree = parseDegreeFromSecondaryDominant(song.secondaryDominant);
    onInspectInLab?.(rootPitch, rootName, targetDegree, song.title);
  };

  const handleExportToBuilder = (song: SongExample, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const items = song.progression.map(c => ({
      id: Math.random().toString(),
      name: c.chord,
      roman: c.roman,
      midis: c.midis,
      notes: c.notes,
      isSecondary: c.isSecondaryDominant,
    }));
    onLoadIntoBuilder?.(items, song.title);
  };

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 p-4 md:p-6 text-slate-100">
      {/* Header: Swiss Typographic Standard */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-amber-400 font-bold tracking-widest uppercase">
            <span>[ REAL MASTERWORK ARCHIVE ]</span>
            <span>·</span>
            <span>10 Historical Case Studies</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white mt-1">
            Secondary Dominants in the Wild
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 max-w-2xl">
            Examine how legendary composers from Mozart and Chopin to The Beatles, Stevie Wonder, and Jobim inject chromatic tension to trigger irreversible emotional arrivals.
          </p>
        </div>

        {/* Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          <span className="text-slate-400 mr-1 hidden sm:inline">GENRE:</span>
          {genres.map(g => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGenreFilter(g)}
              className={`px-2.5 py-1 text-xs font-mono transition-colors cursor-pointer ${
                selectedGenreFilter === g
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Song Selector Grid with Direct Cross-Navigation Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 my-4">
        {filteredSongs.map(song => {
          const isSelected = selectedSong.id === song.id;

          return (
            <div
              key={song.id}
              onClick={() => handleSelectSong(song)}
              className={`p-2.5 text-left border transition-all cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? 'bg-amber-950/60 border-amber-500 text-white shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <div>
                <span className="text-[10px] font-mono text-slate-400 block truncate">
                  {song.artist}
                </span>
                <span className="text-xs font-bold text-white block mt-0.5 truncate font-sans">
                  {song.title}
                </span>
              </div>
              <div className="mt-2 pt-1 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                <span className="text-amber-400 font-bold">
                  {song.secondaryDominant.split(' ')[0]}
                </span>
                <span className="text-slate-400">{song.key.split(' ')[0]}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Song Detailed Case Study (Swiss Layout) */}
      <div className="mt-2 p-5 bg-slate-950 border border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-xl md:text-2xl font-bold font-sans text-white tracking-tight">
                {selectedSong.title}
              </h3>
              <span className="px-2 py-0.5 text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700">
                {selectedSong.genre}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono mt-1">
              <span>
                COMPOSER: <strong className="text-white">{selectedSong.artist}</strong>
              </span>
              <span>·</span>
              <span>
                KEY: <strong className="text-white">{selectedSong.key}</strong>
              </span>
              <span>·</span>
              <span>
                SECONDARY DOMINANT:{' '}
                <strong className="text-amber-400">{selectedSong.secondaryDominant}</strong>
              </span>
            </div>
          </div>

          {/* Connected Action Buttons Strip */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <button
              type="button"
              onClick={() => handleInspectSongInLab(selectedSong)}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Set global key and degree to this song and open in Acoustic Lab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>OPEN IN LAB [01]</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportToBuilder(selectedSong)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Load chords into Progression Chain Builder"
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>LOAD INTO BUILDER [05]</span>
            </button>

            <button
              type="button"
              onClick={() =>
                isPlaying ? stopPlayback() : playSongProgression(selectedSong)
              }
              className={`px-4 py-2 font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isPlaying
                  ? 'bg-red-950 text-red-200 border border-red-500 hover:bg-red-900'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  <span>PAUSE PLAYBACK</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>AUDITION FULL SONG</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Music Theory Scientific Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
          <div className="p-3.5 bg-slate-900 border-l-2 border-amber-400 text-xs text-slate-300">
            <span className="font-mono text-amber-400 font-bold block text-[10px] uppercase tracking-wider mb-1">
              COMPOSITIONAL MOTIVATION & ROLE:
            </span>
            <p className="leading-relaxed">{selectedSong.roleExplanation}</p>
          </div>

          <div className="p-3.5 bg-slate-900 border-l-2 border-blue-400 text-xs text-slate-300">
            <span className="font-mono text-blue-400 font-bold block text-[10px] uppercase tracking-wider mb-1">
              ACOUSTIC PHYSICS & VOICE-LEADING ANALYSIS:
            </span>
            <p className="leading-relaxed">{selectedSong.musicalTheoryAnalysis}</p>
          </div>
        </div>

        {/* Real-time Timeline Sequence (Swiss Graphic Grid) */}
        <div className="mt-4 pt-4 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 mb-2 gap-2">
            <span>HARMONIC TIMELINE (CLICK CHORD TO AUDITION INDIVIDUALLY)</span>
            <span className="text-amber-400">
              Orange = Secondary Dominant · Green = Target Arrival
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {selectedSong.progression.map((chord, idx) => {
              const isCurrent = currentChordIndex === idx;

              let cardStyle = 'bg-slate-900 border-slate-800 hover:border-slate-700';
              let badgeColor = 'text-slate-400';

              if (chord.isSecondaryDominant) {
                cardStyle = 'bg-orange-950/50 border-orange-500/80 text-orange-200';
                badgeColor = 'text-orange-400 font-bold';
              } else if (chord.isTarget) {
                cardStyle = 'bg-emerald-950/50 border-emerald-500/80 text-emerald-200';
                badgeColor = 'text-emerald-400 font-bold';
              }

              if (isCurrent) {
                cardStyle =
                  'bg-white border-white text-slate-950 ring-2 ring-amber-400 scale-[1.02] shadow-lg';
                badgeColor = 'text-slate-950 font-bold';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    audioEngine.playChord(chord.midis, 1.2);
                    setCurrentChordIndex(idx);
                    onPlayChordBroadcast?.({
                      chordName: chord.chord,
                      roman: chord.roman,
                      midis: chord.midis,
                      notes: chord.notes,
                      role: chord.isSecondaryDominant
                        ? 'dominant'
                        : chord.isTarget
                        ? 'target'
                        : 'custom',
                      source: `song:${selectedSong.title}`,
                      isInjectedAccidental: chord.isSecondaryDominant,
                    });
                  }}
                  className={`p-3 border text-left transition-all cursor-pointer flex flex-col justify-between ${cardStyle}`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={badgeColor}>{chord.roman}</span>
                    <span className="text-[10px] text-slate-400">
                      BEATS: {chord.duration}
                    </span>
                  </div>

                  <div className="my-2">
                    <span
                      className={`text-xl font-bold font-sans ${
                        isCurrent ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      {chord.chord}
                    </span>
                  </div>

                  <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800/80 truncate">
                    {chord.notes.join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
