import { useEffect, useState } from 'react';
import { supabase, ensureIdentity } from '@/lib/supabase';
import { QUESTIONS, type Question } from '@/lib/catalogue';
import type { Game, Team } from '@/lib/types';

const HOST_KEY = 'blindtest-host-game';
const HOST_TEAM_KEY = 'blindtest-host-team';
const TEAM_KEY = 'blindtest-team';

function randomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export async function createGame(config: { rounds: number; tracks_per_round: number }): Promise<Game> {
  await ensureIdentity();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode();
    const { data, error } = await supabase
      .from('games')
      .insert({ code, rounds: config.rounds, tracks_per_round: config.tracks_per_round })
      .select()
      .maybeSingle();
    if (!error && data) return data as Game;
    if (error && !error.message.includes('duplicate')) throw error;
  }
  throw new Error('Impossible de créer la partie');
}

export async function joinGame(code: string, name: string, avatar: string): Promise<{ game: Game; team: Team }> {
  await ensureIdentity();
  const { data: game, error: gameError } = await supabase
    .from('games')
    .select()
    .eq('code', code.toUpperCase().trim())
    .maybeSingle();
  if (gameError) throw gameError;
  if (!game) throw new Error('Aucune partie avec ce code');

  const { data: team, error: teamError } = await supabase
    .from('teams')
    .insert({ game_id: game.id, name, avatar })
    .select()
    .maybeSingle();
  if (teamError || !team) throw teamError ?? new Error('Erreur en rejoignant la partie');
  return { game: game as Game, team: team as Team };
}

export function useHostGame() {
  const [game, setGame] = useState<Game | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedId = localStorage.getItem(HOST_KEY);
    if (!savedId) {
      setLoading(false);
      return;
    }
    supabase
      .from('games')
      .select()
      .eq('id', savedId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setGame(data as Game);
        else localStorage.removeItem(HOST_KEY);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!game) return;
    const channel = supabase
      .channel(`host-${game.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams', filter: `game_id=eq.${game.id}` },
        () => {
          supabase
            .from('teams')
            .select()
            .eq('game_id', game.id)
            .order('created_at')
            .then(({ data }) => {
              if (data) setTeams(data as Team[]);
            });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${game.id}` },
        (payload) => setGame(payload.new as Game)
      )
      .subscribe();

    supabase
      .from('teams')
      .select()
      .eq('game_id', game.id)
      .order('created_at')
      .then(({ data }) => {
        if (data) setTeams(data as Team[]);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [game?.id]);

  const updateGame = async (patch: Partial<Game>) => {
    if (!game) return;
    const { data, error } = await supabase
      .from('games')
      .update(patch)
      .eq('id', game.id)
      .select()
      .maybeSingle();
    if (error || !data) { const message = error?.message ?? 'Modification refusée'; alert(message); throw new Error(message); }
    setGame(data as Game);
  };

  return { game, setGame, teams, loading, updateGame };
}

export function useJoinedTeam() {
  const [team, setTeam] = useState<Team | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(TEAM_KEY);
    if (!saved) {
      setLoading(false);
      return;
    }
    try {
      const { teamId } = JSON.parse(saved);
      supabase
        .from('teams')
        .select('*, games(*)')
        .eq('id', teamId)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            setTeam(data as Team);
            setGame((data as any).games as Game);
          } else {
            localStorage.removeItem(TEAM_KEY);
          }
          setLoading(false);
        });
    } catch {
      localStorage.removeItem(TEAM_KEY);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!game) return;
    const channel = supabase
      .channel(`team-${game.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${game.id}` },
        (payload) => setGame(payload.new as Game)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'teams', filter: `id=eq.${team?.id}` },
        (payload) => setTeam(payload.new as Team)
      )
      .subscribe();
    const refresh = async () => {
      const [g, t] = await Promise.all([supabase.from('games').select('*').eq('id', game.id).maybeSingle(), supabase.from('teams').select('*').eq('id', team!.id).maybeSingle()]);
      if (g.data) setGame(g.data as Game);
      if (t.data) setTeam(t.data as Team);
    };
    const timer = setInterval(refresh, 3000);
    return () => { clearInterval(timer); supabase.removeChannel(channel); };
  }, [game?.id, team?.id]);

  const leave = () => {
    // Keep the team and its score when leaving the screen.
    localStorage.removeItem(TEAM_KEY);
    setTeam(null);
    setGame(null);
  };

  return { team, setTeam, game, setGame, loading, leave };
}

export function saveHostGame(id: string) {
  localStorage.setItem(HOST_KEY, id);
}

export function saveHostTeam(teamId: string) {
  localStorage.setItem(HOST_TEAM_KEY, teamId);
}

export function getHostTeamId(): string | null {
  return localStorage.getItem(HOST_TEAM_KEY);
}

export function saveTeam(teamId: string) {
  localStorage.setItem(TEAM_KEY, JSON.stringify({ teamId }));
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function selectThemeQuestions(gameId: string, themeId: string, count: number): Question[] {
  const pool = QUESTIONS.filter((q) => q.theme_id === themeId);
  if (count >= pool.length) return [...pool];
  const rand = mulberry32(hashSeed(`${gameId}:${themeId}`));
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count).sort((a, b) => a.position - b.position);
}

export async function resetTeamRoundState(gameId: string) {
  const { error } = await supabase.from('teams').update({ buzzed_at: null, last_answer: null, last_answered_at: null, scored: false }).eq('game_id', gameId);
  if (error) { alert(error.message); throw error; }
}
