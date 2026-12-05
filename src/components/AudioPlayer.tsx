import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, RotateCcw } from 'lucide-react';

interface AudioPlayerProps {
  previewUrl: string;
  playing: boolean;
  onEnded?: () => void;
  onToggle: (playing: boolean) => void;
  className?: string;
}

export function AudioPlayer({ previewUrl, playing, onEnded, onToggle, className }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    if (playing) {
      audio.play().catch(() => { setError(true); onToggle(false); });
    } else {
      audio.pause();
    }
  }, [playing, previewUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    const onEnd = () => {
      onToggle(false);
      onEnded?.();
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    const onError = () => setError(true);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('error', onError);
    };
  }, [onEnded, onToggle]);

  useEffect(() => { setError(false); setProgress(0); }, [previewUrl]);

  if (!previewUrl) {
    return (
      <div className={`flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-white/50 text-sm ${className ?? ''}`}>
        <Volume2 className="w-5 h-5" />
        Extrait indisponible pour ce morceau
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 ${className ?? ''}`}>
      <audio ref={audioRef} src={previewUrl} preload="auto" />
      <button
        onClick={() => onToggle(!playing)}
        className="w-12 h-12 rounded-full bg-white text-slate-900 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shrink-0"
      >
        {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
      </button>
      <div className="flex-1">
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-[width] duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <p className="text-xs text-white/40 mt-1">
          {playing ? 'Lecture en cours…' : 'Extrait de 30 secondes'}
        </p>
      </div>
      <button
        onClick={() => {
          if (audioRef.current) audioRef.current.currentTime = 0;
          setProgress(0);
        }}
        className="p-2 text-white/40 hover:text-white transition-colors"
        title="Rejouer depuis le début"
      >
        <RotateCcw className="w-5 h-5" />
      </button>
      {error && <p className="text-xs text-red-400">Erreur de lecture</p>}
    </div>
  );
}
