import { useEffect, useState } from 'react';
import { Music2, Send, Trophy, Users, LogOut, CheckCircle2, Timer, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { themeById, type Game, type Team, AVATARS } from '@/lib/types';
import { joinGame, saveTeam, useJoinedTeam } from '@/lib/game';

export function PlayerSetup({ onJoined }: { onJoined: (t: Team, g: Game) => void }) {
  const [code, setCode] = useState(new URLSearchParams(location.search).get('code')?.toUpperCase().slice(0, 4) ?? '');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const join = async () => {
    if (code.trim().length < 4 || !name.trim()) {
      setError('Entrez le code de la partie et un nom d\'équipe.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { game, team } = await joinGame(code, name.trim(), avatar);
      saveTeam(team.id);
      onJoined(team, game);
    } catch (e: any) {
      setError(e.message ?? 'Erreur');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Music2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h1 className="text-2xl font-bold mt-3">Rejoindre le blind test</h1>
          <p className="text-white/50 mt-1 text-sm">Entrez le code affiché à l'écran</p>
        </div>

        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 4))}
          placeholder="CODE"
          inputMode="text"
          autoCapitalize="characters"
          className="w-full rounded-xl bg-white/5 border border-white/15 focus:border-emerald-400 focus:outline-none text-center font-mono text-3xl tracking-[0.4em] py-4 mb-4"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 20))}
          placeholder="Nom de votre équipe"
          className="w-full rounded-xl bg-white/5 border border-white/15 focus:border-emerald-400 focus:outline-none px-4 py-3 mb-4"
        />
        <div className="grid grid-cols-8 gap-2 mb-6">
          {AVATARS.map((a) => (
            <button
              key={a}
              onClick={() => setAvatar(a)}
              className={`aspect-square rounded-lg text-2xl flex items-center justify-center border transition-all ${
                avatar === a ? 'bg-emerald-400/20 border-emerald-400 scale-110' : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <button
          onClick={join}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-4 text-lg transition-colors"
        >
          <Users className="w-5 h-5" /> {busy ? 'Connexion…' : 'Rejoindre'}
        </button>
        {error && <p className="text-red-400 mt-4 text-center text-sm">{error}</p>}
      </div>
    </div>
  );
}

export function PlayerView({ team, game, onLeave }: { team: Team; game: Game; onLeave: () => void }) {
  const [answer, setAnswer] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [buzzing, setBuzzing] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer); }, []);
  const open = game.phase === 'playing' && (!game.deadline || now < Date.parse(game.deadline));
  const theme = themeById(game.current_theme_id);

  useEffect(() => {
    setAnswer('');
    setSent(false);
    setError('');
  }, [game.current_theme_id, game.current_index]);

  const buzz = async () => {
    if (!open || buzzing || !game.buzzer_open || team.buzzed_at) return;
    setBuzzing(true);
    const { error } = await supabase.rpc('submit_blindtest', { p_team: team.id, p_theme: game.current_theme_id, p_index: game.current_index, p_answer: null });
    setError(error?.message ?? '');
    setBuzzing(false);
  };

  const send = async () => {
    if (!open || !answer.trim() || sending) return;
    setSending(true);
    const { error } = await supabase.rpc('submit_blindtest', { p_team: team.id, p_theme: game.current_theme_id, p_index: game.current_index, p_answer: answer.trim() });
    setSending(false);
    setError(error?.message ?? '');
    setSent(!error);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 sticky top-0 bg-slate-950/90 backdrop-blur z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">{team.avatar}</span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{team.name}</p>
            <p className="text-xs text-white/40">Code {game.code}</p>
          </div>
          <div className="text-right mr-2">
            <p className="text-xs text-white/40 uppercase">Score</p>
            <p className="font-bold text-emerald-400 text-lg">{team.score}</p>
          </div>
          <button onClick={onLeave} className="p-2 rounded-lg hover:bg-white/10 text-white/50" title="Quitter la partie">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6">
        {error && <p role="alert" className="text-red-400 mb-4">{error}</p>}
        {game.phase === 'finished' ? (
          <div className="text-center py-12">
            <Trophy className="w-14 h-14 text-amber-400 mx-auto" />
            <h2 className="text-2xl font-bold mt-4">C'est fini !</h2>
            <p className="text-white/50 mt-2">Merci d'avoir joué — regardez l'écran pour le classement final.</p>
          </div>
        ) : !theme ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-cyan-400 mx-auto animate-pulse" />
            <h2 className="text-xl font-bold mt-4">En attente du maître du jeu…</h2>
            <p className="text-white/50 mt-2 text-sm">La manche va bientôt commencer, restez prêt !</p>
          </div>
        ) : game.phase === 'results' ? (
          <div className="text-center py-12">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <h2 className="text-xl font-bold mt-4">Fin de la manche {theme.number} !</h2>
            <p className="text-white/50 mt-2 text-sm">Regardez l'écran pour les scores.</p>
          </div>
        ) : (
          <>
            <div className={`rounded-2xl p-5 bg-gradient-to-r ${theme.gradient} mb-6`}>
              <p className="text-white/70 text-xs uppercase tracking-wide">Manche {theme.number}</p>
              <h2 className="font-bold text-lg">{theme.emoji} {theme.title}</h2>
              <p className="text-white/80 text-sm mt-1 flex items-center gap-2">
                <Timer className="w-4 h-4" /> Morceau {game.current_index + 1} / {game.tracks_per_round}
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <button
                onClick={buzz}
                disabled={!open || !game.buzzer_open || !!team.buzzed_at || buzzing}
                className={`w-full rounded-2xl py-8 font-black text-2xl transition-all active:scale-95 flex flex-col items-center gap-2 ${
                  team.buzzed_at
                    ? 'bg-amber-400 text-slate-950 shadow-[0_0_40px_rgba(251,191,36,0.4)]'
                    : game.buzzer_open
                      ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg hover:brightness-110'
                      : 'bg-white/5 text-white/30 border border-white/10'
                }`}
              >
                <Zap className={`w-10 h-10 ${team.buzzed_at ? '' : game.buzzer_open ? 'animate-pulse' : ''}`} />
                {team.buzzed_at ? 'BUZZ ! Envoyé !' : game.buzzer_open ? 'BUZZER' : 'Buzzer fermé'}
              </button>
              {team.buzzed_at && (
                <p className="text-amber-300 text-sm mt-2 text-center">Buzz envoyé — premier arrivé, premier servi !</p>
              )}
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 mt-4">
              <label className="text-sm text-white/60 font-medium">Votre réponse : titre et/ou artiste</label>
              <div className="flex gap-2 mt-3">
                <input
                  disabled={!open}
                  maxLength={200}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && send()}
                  placeholder="Ex : Bohemian Rhapsody, Queen…"
                  className="flex-1 rounded-xl bg-white/5 border border-white/15 focus:border-emerald-400 focus:outline-none px-4 py-3"
                />
                <button
                  onClick={send}
                  disabled={!open || !answer.trim() || sending}
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold px-5 transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              {sent && (
                <p className="text-emerald-400 text-sm mt-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Réponse envoyée au maître du jeu !
                </p>
              )}
              {sent && (
                <button
                  onClick={() => setSent(false)}
                  className="text-white/40 hover:text-white text-sm mt-2 underline"
                >
                  Modifier ma réponse
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
