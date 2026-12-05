import { useEffect, useState } from 'react';
import { Crown, Smartphone, Code2, Music2 } from 'lucide-react';
import { HostSetup, HostView } from '@/components/HostView';
import { PlayerSetup, PlayerView } from '@/components/PlayerView';
import { useHostGame, useJoinedTeam } from '@/lib/game';
import { ProjectionView } from '@/components/ProjectionView';
import type { Game, Team } from '@/lib/types';

type Role = 'choose' | 'host' | 'player';

export default function Home() {
  const [role, setRole] = useState<Role>('choose');
  const { game: hostGame, teams, loading: hostLoading, setGame: setHostGame, updateGame } = useHostGame();
  const { team, game: playerGame, loading: playerLoading, setTeam, setGame, leave } = useJoinedTeam();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('player') !== null) setRole('player');
    if (params.get('host') !== null) setRole('host');
  }, []);

  const screenCode = new URLSearchParams(location.search).get('screen');
  if (screenCode) return <ProjectionView code={screenCode} />;
  if (hostLoading || playerLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <Music2 className="w-10 h-10 text-emerald-400 animate-pulse" />
      </div>
    );
  }

  // Host resumed
  if (role === 'host' && hostGame) {
    return <HostView key={hostGame.id} game={hostGame} teams={teams} onBack={() => setRole('choose')} updateGame={updateGame} />;
  }
  // Player resumed / joined
  if (role === 'player' && team && playerGame) {
    return <PlayerView team={team} game={playerGame} onLeave={() => { leave(); setRole('player'); }} />;
  }
  if (role === 'host') {
    return <HostSetup onGameCreated={(g: Game) => setHostGame(g)} />;
  }
  if (role === 'player') {
    return (
      <PlayerSetup
        onJoined={(t: Team, g: Game) => {
          setGame(g);
          setTeam(t);
          setRole('player');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* subtle animated background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      <div className="relative text-center max-w-lg">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-1.5 text-sm text-white/60">
          <Code2 className="w-4 h-4" /> Blind Test du Nouvel An
        </span>
        <h1 className="text-5xl font-black mt-6 bg-gradient-to-r from-emerald-300 via-cyan-300 to-amber-300 bg-clip-text text-transparent leading-tight">
          La grande soirée musicale
        </h1>
        <p className="text-white/50 mt-4">
          8 manches · 120 morceaux · des années 70 à 2026. Un écran pour le maître du jeu,
          tous les joueurs sur leur téléphone.
        </p>

        <div className="mt-10 grid sm:grid-cols-2 gap-4 text-left">
          <button
            onClick={() => setRole('host')}
            className="group rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 p-6 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            <Crown className="w-8 h-8" />
            <h2 className="font-bold text-lg mt-3">Maître du jeu</h2>
            <p className="text-white/80 text-sm mt-1">Je lance la musique et les manches sur l'enceinte.</p>
            <span className="inline-block mt-4 text-sm font-semibold bg-black/20 rounded-full px-3 py-1 group-hover:bg-black/30 transition-colors">
              Créer / reprendre une partie
            </span>
          </button>
          <button
            onClick={() => setRole('player')}
            className="group rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-6 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            <Smartphone className="w-8 h-8" />
            <h2 className="font-bold text-lg mt-3">Je suis joueur</h2>
            <p className="text-white/80 text-sm mt-1">J'ai un code de partie et je veux répondre.</p>
            <span className="inline-block mt-4 text-sm font-semibold bg-black/20 rounded-full px-3 py-1 group-hover:bg-black/30 transition-colors">
              Rejoindre avec un code
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
