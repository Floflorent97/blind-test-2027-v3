import { useEffect, useMemo, useState } from 'react';
import { Crown, Users, Play, Trophy, ChevronRight, LogOut, SkipForward, Eye, EyeOff, Sparkles, Timer, Music2, PartyPopper, Send, CheckCircle2, Zap } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { AudioPlayer } from '@/components/AudioPlayer';
import { QUESTIONS, getFreshPreviewUrl } from '@/lib/catalogue';
import { THEMES, themeById, type Game, type Team, type Phase, AVATARS, MAX_TRACKS, MAX_ROUNDS, MIN_TRACKS } from '@/lib/types';
import { createGame, saveHostGame, saveHostTeam, getHostTeamId, useHostGame, selectThemeQuestions, resetTeamRoundState } from '@/lib/game';

const PHASE_LABEL: Record<Phase, string> = {
  lobby: 'Salle d\'attente',
  playing: 'Écoute',
  answer: 'Révélation',
  results: 'Scores',
  finished: 'Terminé',
};

interface HostViewProps {
  game: Game;
  teams: Team[];
  onBack: () => void;
  updateGame: (patch: Partial<Game>) => Promise<void>;
}

export function HostView({ game, teams, onBack, updateGame }: HostViewProps) {
  const [playing, setPlaying] = useState(false);
  const reveal = game.phase === 'answer';
  const [showGuesses, setShowGuesses] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  useEffect(() => { if (!game.deadline || game.phase !== "playing") { setSecondsLeft(null); return; } const tick = () => setSecondsLeft(Math.max(0, Math.ceil((Date.parse(game.deadline!) - Date.now()) / 1000))); tick(); const timer = setInterval(tick, 250); return () => clearInterval(timer); }, [game.deadline, game.phase]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hostAnswer, setHostAnswer] = useState('');
  const [hostAnswerSent, setHostAnswerSent] = useState(false);

  const hostTeamId = getHostTeamId();
  const hostTeam = teams.find((t) => t.id === hostTeamId) ?? null;

  const theme = themeById(game.current_theme_id);
  const themeQuestions = useMemo(
    () => (game.current_theme_id ? selectThemeQuestions(game.id, game.current_theme_id, game.tracks_per_round) : []),
    [game.id, game.current_theme_id, game.tracks_per_round]
  );
  const current = themeQuestions[game.current_index];

  useEffect(() => {
    setPlaying(false);

    setSecondsLeft(null);
    setHostAnswer('');
    setHostAnswerSent(false);
    setPreviewUrl(null);
    if (current) {
      let active = true;
      getFreshPreviewUrl(current.deezer_id).then(url => { if (active) setPreviewUrl(url); });
      return () => { active = false; };
    }
  }, [game.current_theme_id, game.current_index]);

  useEffect(() => {
    if (secondsLeft === 0 && game.phase === 'playing') { setPlaying(false); void updateGame({ buzzer_open: false }); return; }
    if (secondsLeft === null) return;
  }, [secondsLeft]);

  const buzzedTeams = teams
    .filter((t) => t.buzzed_at)
    .sort((a, b) => (a.buzzed_at! < b.buzzed_at! ? -1 : 1));

  const answerTeams = teams
    .filter((t) => t.last_answer && t.last_answered_at)
    .sort((a, b) => (a.last_answered_at! < b.last_answered_at! ? -1 : 1));

  const awardPoints = async (points: number, teamIds: string[]) => {
    const results = await Promise.all(teamIds.map(id => supabase.rpc('increment_team_score', { team_id: id, inc: points })));
    const error = results.find(r => r.error)?.error;
    if (error) alert(error.message);
  };

  const sendHostAnswer = async () => {
    if (!hostTeam || !hostAnswer.trim()) return;
    const { error } = await supabase.rpc('submit_blindtest', { p_team: hostTeam.id, p_theme: game.current_theme_id, p_index: game.current_index, p_answer: hostAnswer.trim() });
    if (error) { alert(error.message); return; }
    setHostAnswerSent(true);
  };

  const startTheme = async (themeId: string) => {
    setPlaying(false);
    await updateGame({ phase: 'answer', buzzer_open: false });
    await resetTeamRoundState(game.id);
    await updateGame({ current_theme_id: themeId, current_index: 0, phase: 'playing', buzzer_open: true, deadline: null });
  };

  const nextQuestion = async () => {
    if (!theme) return;
    const next = game.current_index + 1;
    setPlaying(false);
    await updateGame({ phase: 'answer', buzzer_open: false });
    await resetTeamRoundState(game.id);
    if (next >= themeQuestions.length) {
      await updateGame({ phase: 'results', buzzer_open: false });
    } else {
      await updateGame({ current_index: next, phase: 'playing', buzzer_open: true, deadline: null });
    }
  };

  if (!theme) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <HostHeader game={game} teams={teams} onBack={onBack} hostTeam={hostTeam} />
        <div className="max-w-5xl mx-auto px-6 py-10">
          <h2 className="text-3xl font-bold mb-2">Choisissez la première manche</h2>
          <p className="text-white/50 mb-8">{game.rounds} manches de {game.tracks_per_round} morceaux</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {THEMES.slice(0, game.rounds).map((t) => (
              <button
                key={t.id}
                onClick={() => startTheme(t.id)}
                className={`text-left rounded-2xl p-6 bg-gradient-to-br ${t.gradient} hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-lg`}
              >
                <span className="text-4xl">{t.emoji}</span>
                <h3 className="font-bold text-lg mt-3 leading-snug">{t.title}</h3>
                <p className="text-white/70 text-sm mt-1">{t.subtitle}</p>
                <span className="inline-flex items-center gap-1 mt-4 text-sm font-semibold bg-black/20 rounded-full px-3 py-1">
                  <Play className="w-3.5 h-3.5" /> Lancer la manche
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <HostHeader game={game} teams={teams} onBack={onBack} hostTeam={hostTeam} />

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className={`rounded-2xl p-6 bg-gradient-to-r ${theme.gradient} shadow-xl mb-6`}>
          <p className="text-white/70 text-sm font-medium uppercase tracking-wide">Manche {theme.number} sur {game.rounds}</p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">{theme.emoji} {theme.title}</h2>
          <p className="text-white/80 mt-1">{theme.subtitle}</p>
        </div>

        {game.phase === 'results' ? (
          <ThemeResults
            teams={teams}
            theme={theme}
            isLastRound={theme.number >= game.rounds}
            onNextTheme={() => {
              const nextTheme = THEMES.find((t) => t.number === theme.number + 1);
              if (nextTheme && theme.number < game.rounds) startTheme(nextTheme.id);
              else updateGame({ phase: 'finished', buzzer_open: false });
            }}
          />
        ) : game.phase === 'finished' ? (
          <FinalResults teams={teams} onRestart={async () => { const { error } = await supabase.from('teams').update({ score: 0, scored: false, last_answer: null, last_answered_at: null, buzzed_at: null }).eq('game_id', game.id); if (error) { alert(error.message); return; } await updateGame({ phase: 'lobby', current_theme_id: null, current_index: 0, buzzer_open: false, deadline: null }); }} />
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-white/50">
                    Morceau {game.current_index + 1} / {themeQuestions.length}
                  </span>
                  <div className="flex gap-1">
                    {themeQuestions.map((_, i) => (
                      <span key={i} className={`w-2 h-2 rounded-full ${i < game.current_index ? 'bg-emerald-400' : i === game.current_index ? 'bg-white' : 'bg-white/20'}`} />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <Music2 className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-xl font-semibold">
                    {reveal ? `${current.track} — ${current.artist}` : 'À vous de jouer…'}
                  </h3>
                </div>

                {current && (
                  <AudioPlayer
                    previewUrl={previewUrl ?? ''}
                    playing={playing}
                    onToggle={setPlaying}
                  />
                )}

                {current?.hint && !reveal && (
                  <p className="text-sm text-amber-300/80 mt-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Indice : {current.hint}
                  </p>
                )}

                {secondsLeft !== null && (
                  <div className="mt-4 flex items-center gap-3">
                    <Timer className="w-5 h-5 text-white/50" />
                    <span className="text-2xl font-bold tabular-nums">{secondsLeft}s</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-white/40 transition-all duration-1000" style={{ width: `${Math.max(0, (secondsLeft / 30)) * 100}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 mt-5">
                  {!reveal ? (
                    <button
                      onClick={() => { setPlaying(false); setSecondsLeft(null); void updateGame({ phase: 'answer', buzzer_open: false }); }}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-2.5 transition-colors"
                    >
                      <Eye className="w-4 h-4" /> Révéler la réponse
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-5 py-2.5 font-semibold">
                      <PartyPopper className="w-4 h-4" /> {current.track} — {current.artist} ({current.year})
                    </span>
                  )}
                  <button
                    disabled={reveal}
                    onClick={() => { const start = secondsLeft === null || secondsLeft === 0; setSecondsLeft(start ? 30 : null); void updateGame({ deadline: start ? new Date(Date.now() + 30000).toISOString() : new Date().toISOString(), buzzer_open: start }); }}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 hover:bg-white/10 px-5 py-2.5 font-medium transition-colors"
                  >
                    <Timer className="w-4 h-4" /> {secondsLeft === null || secondsLeft === 0 ? 'Minuteur 30 s' : 'Arrêter le minuteur'}
                  </button>
                  <button
                    onClick={nextQuestion}
                    className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-950 hover:bg-white/90 font-semibold px-5 py-2.5 transition-colors"
                  >
                    {game.current_index + 1 >= themeQuestions.length ? 'Voir les scores' : 'Morceau suivant'} <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                {/* Host's own answer */}
                {hostTeam && (
                  <div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-500/5 p-4">
                    <p className="text-sm font-medium text-amber-300 flex items-center gap-2">
                      <Crown className="w-4 h-4" /> Votre réponse ({hostTeam.avatar} {hostTeam.name})
                    </p>
                    {!hostAnswerSent ? (
                      <div className="flex gap-2 mt-3">
                        <input
                          value={hostAnswer}
                          onChange={(e) => setHostAnswer(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && sendHostAnswer()}
                          placeholder="Titre et/ou artiste…"
                          className="flex-1 rounded-xl bg-white/5 border border-white/15 focus:border-amber-400 focus:outline-none px-4 py-2.5"
                        />
                        <button
                          onClick={sendHostAnswer}
                          disabled={!hostAnswer.trim()}
                          className="rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold px-4 transition-colors"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-amber-300 text-sm mt-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Réponse enregistrée — retrouvez-la dans la liste.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {buzzedTeams.length > 0 && (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-400/40 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold flex items-center gap-2 text-amber-300">
                      <Zap className="w-4 h-4" /> Buzzers ({buzzedTeams.length})
                    </h3>
                    <div className="flex gap-2">
                      <button
                        disabled={reveal}
                        onClick={() => updateGame({ buzzer_open: !game.buzzer_open })}
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10 transition-colors"
                      >
                        {game.buzzer_open ? 'Fermer le buzzer' : 'Ouvrir le buzzer'}
                      </button>
                      <button
                        onClick={() => supabase.from('teams').update({ buzzed_at: null }).eq('game_id', game.id)}
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10 transition-colors"
                      >
                        Réinitialiser
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {buzzedTeams.map((t, i) => (
                      <span
                        key={t.id}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold border ${
                          i === 0
                            ? 'bg-amber-400 text-slate-950 border-amber-300 animate-pulse'
                            : 'bg-white/5 border-white/15 text-white/70'
                        }`}
                      >
                        {i === 0 && <Zap className="w-3.5 h-3.5" />}
                        {i + 1}. {t.avatar} {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {showGuesses && answerTeams.length > 0 && (
                <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Users className="w-4 h-4 text-cyan-400" /> Réponses des équipes ({answerTeams.length}/{teams.length})
                    </h3>
                    <button onClick={() => setShowGuesses(false)} className="text-white/40 hover:text-white">
                      <EyeOff className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {answerTeams.map((t) => (
                      <div key={t.id} className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {t.id === hostTeamId && <Crown className="inline w-4 h-4 text-amber-400 mr-1 -mt-0.5" />}
                            {t.avatar} {t.name}
                          </p>
                          <p className="text-white/60 text-sm truncate">{t.last_answer}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            disabled={!reveal || t.scored}
                            onClick={() => awardPoints(1, [t.id])}
                            className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1.5 text-sm font-semibold hover:bg-emerald-500/30"
                          >
                            +{theme.number === game.rounds ? 2 : 1}
                          </button>
                          <button
                            disabled={!reveal || t.scored}
                            onClick={() => awardPoints(2, [t.id])}
                            className="rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30 px-3 py-1.5 text-sm font-semibold hover:bg-amber-500/30"
                          >
                            +{theme.number === game.rounds ? 4 : 2}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <h3 className="font-semibold flex items-center gap-2 mb-4">
                  <Trophy className="w-4 h-4 text-amber-400" /> Classement
                </h3>
                {teams.length === 0 ? (
                  <p className="text-white/40 text-sm">Les équipes rejoignent avec le code <span className="font-mono font-bold text-white">{game.code}</span></p>
                ) : (
                  <ul className="space-y-2">
                    {[...teams].sort((a, b) => b.score - a.score).map((t, i) => (
                      <li key={t.id} className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-2.5">
                        <span className="w-6 text-center font-bold text-white/40">{i + 1}</span>
                        <span className="text-xl">{t.avatar}</span>
                        <span className="flex-1 font-medium truncate">
                          {t.id === hostTeamId && <Crown className="inline w-4 h-4 text-amber-400 mr-1 -mt-0.5" />}
                          {t.name}
                        </span>
                        <span className="font-bold tabular-nums">{t.score}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                onClick={() => updateGame({ phase: 'results', buzzer_open: false })}
                className="w-full rounded-2xl border border-white/20 hover:bg-white/10 px-5 py-3 font-medium transition-colors flex items-center justify-center gap-2"
              >
                Terminer la manche <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateGame({ phase: 'finished', buzzer_open: false })}
                className="w-full rounded-2xl border border-red-400/30 text-red-300 hover:bg-red-500/10 px-5 py-3 font-medium transition-colors"
              >
                Terminer la partie
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function HostHeader({ game, teams, onBack, hostTeam }: { game: Game; teams: Team[]; onBack: () => void; hostTeam: Team | null }) {
  return (
    <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
        <button onClick={onBack} className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors" title="Quitter l'écran maître du jeu">
          <LogOut className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 font-bold text-lg">
          <Crown className="w-5 h-5 text-amber-400" /> Maître du jeu
        </div>
        {hostTeam && (
          <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-sm text-amber-300">
            {hostTeam.avatar} {hostTeam.name} · {hostTeam.score} pts
          </span>
        )}
        <a href={`?screen=${game.code}`} target="_blank" rel="noopener" className="rounded-lg border border-amber-400/40 px-3 py-2 text-amber-300">Écran TV</a>
        <div className="ml-auto flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-white/40 uppercase tracking-wide">Code de la partie</p>
            <p className="font-mono text-2xl font-bold tracking-[0.3em] text-emerald-400">{game.code}</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-2 text-sm">
            <Users className="w-4 h-4 text-cyan-400" /> {teams.length} équipe{teams.length > 1 ? 's' : ''}
          </div>
        </div>
      </div>
    </header>
  );
}

function ThemeResults({ teams, theme, isLastRound, onNextTheme }: { teams: Team[]; theme: NonNullable<ReturnType<typeof themeById>>; isLastRound: boolean; onNextTheme: () => void }) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center">
        <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-2xl font-bold mt-4">Fin de la manche {theme.number} — {theme.title}</h2>
        <ul className="mt-6 space-y-2 text-left">
          {[...teams].sort((a, b) => b.score - a.score).map((t, i) => (
            <li key={t.id} className="flex items-center gap-3 rounded-xl bg-white/5 px-5 py-3">
              <span className="font-bold text-white/40 w-8">{i + 1}.</span>
              <span className="text-2xl">{t.avatar}</span>
              <span className="flex-1 font-semibold">{t.name}</span>
              <span className="text-xl font-bold tabular-nums">{t.score} pts</span>
            </li>
          ))}
        </ul>
        <button
          onClick={onNextTheme}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white text-slate-950 font-semibold px-6 py-3 hover:bg-white/90 transition-colors"
        >
          {isLastRound ? 'Tableau d\'honneur' : `Manche ${theme.number + 1}`} <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function FinalResults({ teams, onRestart }: { teams: Team[]; onRestart: () => void }) {
  const podium = [...teams].sort((a, b) => b.score - a.score);
  const top = podium[0];
  const medals = ['🥇', '🥈', '🥉'];
  return (
    <div className="max-w-3xl mx-auto text-center py-10 px-4">
      <div className="flex justify-center gap-2 items-end">
        {podium[1] && <PodiumSlot team={podium[1]} rank={2} height="h-20" medal="🥈" />}
        {top && <PodiumSlot team={top} rank={1} height="h-28" medal="🥇" />}
        {podium[2] && <PodiumSlot team={podium[2]} rank={3} height="h-16" medal="🥉" />}
      </div>
      <h2 className="text-4xl font-black mt-8 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent">
        {top ? `${top.avatar} ${top.name}` : 'Aucune équipe'}
      </h2>
      <p className="text-white/50 mt-2">remporte ce blind test du Nouvel An !</p>

      <h3 className="text-xl font-bold mt-10 mb-4 flex items-center justify-center gap-2">
        <Trophy className="w-5 h-5 text-amber-400" /> Tableau d'honneur
      </h3>
      <ul className="space-y-2 text-left">
        {podium.map((t, i) => (
          <li
            key={t.id}
            className={`flex items-center gap-3 rounded-xl px-5 py-3 border ${
              i === 0 ? 'bg-amber-400/10 border-amber-400/40' : 'bg-white/5 border-white/10'
            }`}
          >
            <span className="font-bold text-white/40 w-8">{medals[i] ?? `${i + 1}.`}</span>
            <span className="text-2xl">{t.avatar}</span>
            <span className="flex-1 font-semibold truncate">{t.name}</span>
            <span className="text-xl font-bold tabular-nums">{t.score} pts</span>
          </li>
        ))}
      </ul>
      <button onClick={onRestart} className="mt-8 rounded-xl bg-white text-slate-950 font-semibold px-6 py-3 hover:bg-white/90 transition-colors">
        Nouvelle partie
      </button>
    </div>
  );
}

function PodiumSlot({ team, rank, height, medal }: { team: Team; rank: number; height: string; medal: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-3xl mb-1">{team.avatar}</span>
      <span className="font-semibold text-sm max-w-24 truncate">{team.name}</span>
      <div className={`${height} w-20 rounded-t-xl bg-gradient-to-t from-amber-600/40 to-amber-400/20 border border-amber-400/30 flex items-center justify-center`}>
        <span className="text-3xl">{medal}</span>
      </div>
      <span className="text-sm font-bold mt-1">{team.score} pts</span>
      <span className="sr-only">Rang {rank}</span>
    </div>
  );
}

export function HostSetup({ onGameCreated }: { onGameCreated: (g: Game) => void }) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [rounds, setRounds] = useState(8);
  const [tracksPerRound, setTracksPerRound] = useState(10);

  const create = async () => {
    setCreating(true);
    setError(null);
    try {
      const g = await createGame({ rounds, tracks_per_round: tracksPerRound });
      if (name.trim()) {
        const { data: team, error: teamError } = await supabase
          .from('teams')
          .insert({ game_id: g.id, name: name.trim(), avatar })
          .select()
          .maybeSingle();
        if (teamError || !team) throw teamError ?? new Error('Erreur création équipe');
        saveHostTeam(team.id);
      }
      saveHostGame(g.id);
      onGameCreated(g);
    } catch (e: any) {
      setError(e.message ?? 'Erreur inconnue');
    } finally {
      setCreating(false);
    }
  };

  const estimatedMinutes = Math.round((rounds * tracksPerRound * 45) / 60);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-6 py-10">
      <Crown className="w-14 h-14 text-amber-400" />
      <h1 className="text-3xl font-bold mt-4">Écran Maître du jeu</h1>
      <p className="text-white/50 mt-2 text-center max-w-md">
        Cet écran diffuse la musique sur les enceintes, révèle les réponses et tient le score.
        Les joueurs rejoignent depuis leur téléphone avec le code de partie.
      </p>

      <div className="w-full max-w-sm mt-8 rounded-2xl bg-white/5 border border-white/10 p-5">
        <p className="text-sm text-white/60 font-medium mb-4">Format de la soirée</p>
        <div className="flex items-center justify-between gap-4 mb-2">
          <span className="text-sm">Manches</span>
          <div className="flex items-center gap-3">
            <button onClick={() => setRounds(Math.max(1, rounds - 1))} className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 font-bold transition-colors">−</button>
            <span className="w-8 text-center font-bold text-lg tabular-nums">{rounds}</span>
            <button onClick={() => setRounds(Math.min(MAX_ROUNDS, rounds + 1))} className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 font-bold transition-colors">+</button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 mb-2">
          <span className="text-sm">Morceaux par manche</span>
          <div className="flex items-center gap-3">
            <button onClick={() => setTracksPerRound(Math.max(MIN_TRACKS, tracksPerRound - 1))} className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 font-bold transition-colors">−</button>
            <span className="w-8 text-center font-bold text-lg tabular-nums">{tracksPerRound}</span>
            <button onClick={() => setTracksPerRound(Math.min(MAX_TRACKS, tracksPerRound + 1))} className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 font-bold transition-colors">+</button>
          </div>
        </div>
        <p className="text-xs text-white/40">
          {rounds * tracksPerRound} morceaux au total · environ {estimatedMinutes >= 60 ? `${Math.floor(estimatedMinutes / 60)} h ${estimatedMinutes % 60 ? `${estimatedMinutes % 60} min` : ''}`.trim() : `${estimatedMinutes} min`} de jeu
        </p>
      </div>

      <div className="w-full max-w-sm mt-4 rounded-2xl bg-white/5 border border-white/10 p-5">
        <p className="text-sm text-white/60 font-medium mb-3">
          Votre équipe <span className="text-white/40">(facultatif)</span>
        </p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 20))}
          placeholder="Nom de votre équipe"
          className="w-full rounded-xl bg-white/5 border border-white/15 focus:border-amber-400 focus:outline-none px-4 py-3 mb-3"
        />
        <div className="grid grid-cols-8 gap-2">
          {AVATARS.map((a) => (
            <button
              key={a}
              onClick={() => setAvatar(a)}
              className={`aspect-square rounded-lg text-2xl flex items-center justify-center border transition-all ${
                avatar === a ? 'bg-amber-400/20 border-amber-400 scale-110' : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
        <p className="text-xs text-white/40 mt-3">
          Avec une équipe, vous participez aussi : répondez depuis cet écran et attribuez-vous vos points.
        </p>
      </div>

      <button
        onClick={create}
        disabled={creating}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-8 py-4 text-lg transition-colors"
      >
        <Play className="w-5 h-5" /> {creating ? 'Création…' : 'Créer une partie'}
      </button>
      {error && <p className="text-red-400 mt-4">{error}</p>}
    </div>
  );
}
