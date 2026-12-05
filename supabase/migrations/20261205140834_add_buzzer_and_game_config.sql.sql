/*
# Buzzer + configuration de partie + fin de partie

1. New columns on `games`
   - `rounds` integer not null default 8 — nombre de manches choisies par
     le maître du jeu (1 à 8, parmi les 8 thèmes du catalogue).
   - `tracks_per_round` integer not null default 15 — nombre de morceaux
     par manche (5 à 15, tirés dans le catalogue du thème).
   - `buzzer_open` boolean not null default false — le buzzer des équipes
     est ouvert (les téléphones peuvent buzzzer).

2. New columns on `teams`
   - `buzzed_at` timestamptz — instant du buzz de l'équipe pour la question
     en cours (null = pas de buzz). L'ordre d'arrivée est l'ordre chronologique.

3. Security
   - RLS inchangé (tables publiques partagées, application sans connexion).
   - Le grant UPDATE sur `teams` est étendu à la nouvelle colonne buzzed_at
     (le grant existant était limité en colonnes).
   - `games` a déjà un grant UPDATE table entière pour anon + authenticated.
*/

ALTER TABLE games ADD COLUMN IF NOT EXISTS rounds integer NOT NULL DEFAULT 8;
ALTER TABLE games ADD COLUMN IF NOT EXISTS tracks_per_round integer NOT NULL DEFAULT 15;
ALTER TABLE games ADD COLUMN IF NOT EXISTS buzzer_open boolean NOT NULL DEFAULT false;
ALTER TABLE teams ADD COLUMN IF NOT EXISTS buzzed_at timestamptz;

GRANT UPDATE (name, avatar, score, last_answer, last_answered_at, buzzed_at) ON teams TO anon, authenticated;