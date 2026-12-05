-- Existing games and teams tables must exist (original Bolt database).
BEGIN;
ALTER TABLE public.games ADD COLUMN IF NOT EXISTS owner_id uuid DEFAULT auth.uid();
ALTER TABLE public.games ADD COLUMN IF NOT EXISTS deadline timestamptz;
ALTER TABLE public.teams ADD COLUMN IF NOT EXISTS owner_id uuid DEFAULT auth.uid();
ALTER TABLE public.teams ADD COLUMN IF NOT EXISTS scored boolean NOT NULL DEFAULT false;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
DO $$ DECLARE p record; BEGIN
 FOR p IN SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname='public' AND tablename IN ('games','teams') LOOP
 EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename);
 END LOOP;
END $$;
REVOKE INSERT, UPDATE, DELETE ON public.games, public.teams FROM anon, authenticated;
REVOKE UPDATE (name, avatar, score, last_answer, last_answered_at, buzzed_at) ON public.teams FROM anon, authenticated;
GRANT SELECT ON public.games, public.teams TO anon, authenticated;
GRANT INSERT (code, rounds, tracks_per_round), UPDATE (current_theme_id,current_index,phase,buzzer_open,deadline) ON public.games TO authenticated;
GRANT INSERT (game_id,name,avatar), UPDATE (score,scored,last_answer,last_answered_at,buzzed_at) ON public.teams TO authenticated;
CREATE POLICY blind_games_read ON public.games FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY blind_teams_read ON public.teams FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY blind_games_create ON public.games FOR INSERT TO authenticated WITH CHECK (owner_id=auth.uid());
CREATE POLICY blind_games_host ON public.games FOR UPDATE TO authenticated USING (owner_id=auth.uid()) WITH CHECK (owner_id=auth.uid());
CREATE POLICY blind_teams_create ON public.teams FOR INSERT TO authenticated WITH CHECK (owner_id=auth.uid() AND EXISTS (SELECT 1 FROM public.games g WHERE g.id=game_id AND (g.phase='lobby' OR g.owner_id=auth.uid())));
CREATE POLICY blind_teams_host ON public.teams FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.games g WHERE g.id=game_id AND g.owner_id=auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.games g WHERE g.id=game_id AND g.owner_id=auth.uid()));
CREATE OR REPLACE FUNCTION public.submit_blindtest(p_team uuid,p_theme text,p_index integer,p_answer text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE g public.games%ROWTYPE; tid uuid;
BEGIN
 SELECT game_id INTO tid FROM public.teams WHERE id=p_team AND owner_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Équipe non autorisée'; END IF;
 SELECT * INTO g FROM public.games WHERE id=tid FOR UPDATE;
 IF g.phase <> 'playing' OR g.current_theme_id::text IS DISTINCT FROM p_theme OR g.current_index <> p_index OR (g.deadline IS NOT NULL AND clock_timestamp() >= g.deadline) THEN RAISE EXCEPTION 'Réponses fermées'; END IF;
 IF p_answer IS NULL THEN
  IF NOT g.buzzer_open THEN RAISE EXCEPTION 'Buzzer fermé'; END IF;
  UPDATE public.teams SET buzzed_at=clock_timestamp() WHERE id=p_team AND buzzed_at IS NULL;
 ELSE
  IF length(trim(p_answer)) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Réponse invalide'; END IF;
  UPDATE public.teams SET last_answer=trim(p_answer),last_answered_at=clock_timestamp() WHERE id=p_team;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.submit_blindtest(uuid,text,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_blindtest(uuid,text,integer,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.increment_team_score(team_id uuid, inc integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE g public.games%ROWTYPE; tid uuid;
BEGIN
 IF inc NOT IN (1,2) THEN RAISE EXCEPTION 'Score invalide'; END IF;
 SELECT game_id INTO tid FROM public.teams WHERE id=team_id;
 SELECT * INTO g FROM public.games WHERE id=tid FOR UPDATE;
 IF NOT FOUND OR g.owner_id IS DISTINCT FROM auth.uid() OR auth.uid() IS NULL OR g.phase <> 'answer' THEN RAISE EXCEPTION 'Attribution non autorisée'; END IF;
 UPDATE public.teams SET score=score+inc*(CASE WHEN g.current_theme_id::text='theme-'||g.rounds::text THEN 2 ELSE 1 END),scored=true WHERE id=team_id AND NOT scored AND last_answer IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.increment_team_score(uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.increment_team_score(uuid,integer) TO authenticated;
COMMIT;
