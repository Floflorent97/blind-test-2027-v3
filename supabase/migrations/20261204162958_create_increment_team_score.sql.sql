/*
# Fonction increment_team_score

1. Purpose
   Permet au maître du jeu d'ajouter des points à une équipe en un appel
   atomique (pas de lecture-écriture en deux temps, donc pas d'écrasement
   de score si deux clics arrivent vite).

2. Definition
   - `increment_team_score(team_id uuid, inc integer)` → void
   - SECURITY DEFINER n'est PAS utilisé : la fonction s'exécute avec les
     droits de l'appelant, et la politique UPDATE sur `teams` (anon +
     authenticated, jeu public) s'applique.

3. Security
   - EXECUTE retiré de PUBLIC et anon par défaut, accordé à anon,
     authenticated et service_role (l'app est sans connexion).
   - search_path épinglé pour éviter toute injection de schéma.
*/

CREATE OR REPLACE FUNCTION public.increment_team_score(team_id uuid, inc integer)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  UPDATE teams SET score = score + inc WHERE id = team_id;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_team_score(uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_team_score(uuid, integer) TO anon, authenticated, service_role;