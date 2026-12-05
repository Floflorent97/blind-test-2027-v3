export type Phase = 'lobby' | 'playing' | 'answer' | 'results' | 'finished';

export interface Game {
  id: string;
  code: string;
  current_theme_id: string | null;
  current_index: number;
  phase: Phase;
  rounds: number;
  tracks_per_round: number;
  buzzer_open: boolean;
  deadline: string | null;
  created_at: string;
}

export interface Team {
  id: string;
  game_id: string;
  name: string;
  avatar: string;
  score: number;
  scored: boolean;
  last_answer: string | null;
  last_answered_at: string | null;
  buzzed_at: string | null;
  created_at: string;
}

export type { Question } from '@/lib/catalogue';

export interface ThemeInfo {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
}

export const THEMES: ThemeInfo[] = [
  { id: 'theme-1', number: 1, title: 'Les classiques intergénérationnels', subtitle: 'Queen · ABBA · Michael Jackson', emoji: '👑', gradient: 'from-amber-500 to-red-600' },
  { id: 'theme-2', number: 2, title: 'Grandir dans les années 2000', subtitle: 'Britney · Shakira · Black Eyed Peas', emoji: '💿', gradient: 'from-pink-500 to-rose-600' },
  { id: 'theme-3', number: 3, title: 'Les incontournables des années 2010', subtitle: 'Avicii · Rihanna · David Guetta', emoji: '🎧', gradient: 'from-cyan-500 to-blue-600' },
  { id: 'theme-4', number: 4, title: 'Les tubes francophones', subtitle: 'Stromae · Orelsan · Indochine · Gims', emoji: '🇫🇷', gradient: 'from-blue-600 to-indigo-700' },
  { id: 'theme-5', number: 5, title: 'Films et séries cultes', subtitle: 'Harry Potter · Interstellar · Stranger Things', emoji: '🎬', gradient: 'from-emerald-500 to-teal-700' },
  { id: 'theme-6', number: 6, title: 'Retour en enfance', subtitle: 'Pokémon · Disney · Totally Spies · Bob l\'éponge', emoji: '🧸', gradient: 'from-orange-400 to-amber-600' },
  { id: 'theme-7', number: 7, title: 'Reprises et versions originales', subtitle: 'Madcon · Måneskin · Disturbed', emoji: '🔁', gradient: 'from-slate-500 to-slate-700' },
  { id: 'theme-8', number: 8, title: 'Les tubes de soirée', subtitle: 'Cascada · LMFAO · Pitbull · Gala', emoji: '🪩', gradient: 'from-fuchsia-500 to-purple-700' },
];

export const AVATARS = ['🎉', '🎤', '🎸', '🚀', '🦄', '🐙', '🍕', '⚡', '🌈', '🦊', '🎩', '🔥', '⭐', '🐬', '🍀', '🎲'];

export const MIN_TRACKS = 5;
export const MAX_TRACKS = 15;
export const MAX_ROUNDS = 8;

export function themeById(id: string | null): ThemeInfo | null {
  if (!id) return null;
  return THEMES.find((t) => t.id === id) ?? null;
}


