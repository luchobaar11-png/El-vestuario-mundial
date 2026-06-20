-- ============================================================
-- EL VESTUARIO MUNDIAL - Complete Database Schema
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- PROFILES (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  alias TEXT NOT NULL UNIQUE,
  whatsapp TEXT NOT NULL,
  instagram TEXT,
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('participant', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TOURNAMENTS
CREATE TABLE public.tournaments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  logo_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'finished')),
  start_date DATE,
  end_date DATE,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MATCHDAYS
CREATE TABLE public.matchdays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  round_number INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'open', 'closed', 'finished')),
  deadline TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MATCHES
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  matchday_id UUID NOT NULL REFERENCES public.matchdays(id) ON DELETE CASCADE,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  home_team TEXT NOT NULL,
  away_team TEXT NOT NULL,
  home_team_flag TEXT,
  away_team_flag TEXT,
  group_name TEXT,
  match_number INT,
  kickoff_time TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'finished', 'cancelled')),
  home_score INT,
  away_score INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- PREDICTIONS
CREATE TABLE public.predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  matchday_id UUID NOT NULL REFERENCES public.matchdays(id) ON DELETE CASCADE,
  home_score_pred INT NOT NULL CHECK (home_score_pred >= 0),
  away_score_pred INT NOT NULL CHECK (away_score_pred >= 0),
  is_double BOOLEAN NOT NULL DEFAULT FALSE,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMPTZ,
  points_earned INT NOT NULL DEFAULT 0,
  result_type TEXT CHECK (result_type IN ('exact', 'correct', 'wrong')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, match_id)
);

-- PREDICTION SUBMISSIONS (batch lock)
CREATE TABLE public.prediction_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  matchday_id UUID NOT NULL REFERENCES public.matchdays(id) ON DELETE CASCADE,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address INET,
  UNIQUE(user_id, matchday_id)
);

-- STANDINGS (cached ranking)
CREATE TABLE public.standings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  total_points INT NOT NULL DEFAULT 0,
  exact_scores INT NOT NULL DEFAULT 0,
  correct_results INT NOT NULL DEFAULT 0,
  wrong_predictions INT NOT NULL DEFAULT 0,
  predictions_count INT NOT NULL DEFAULT 0,
  position INT,
  last_submission_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, tournament_id)
);

-- NOTIFICATIONS
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('registration_received','registration_approved','registration_rejected','prediction_reminder','results_published','ranking_update','general')),
  channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (channel IN ('whatsapp', 'email', 'push')),
  recipient_phone TEXT,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),
  sent_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AUDIT LOGS
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_matches_matchday ON public.matches(matchday_id);
CREATE INDEX idx_predictions_user ON public.predictions(user_id);
CREATE INDEX idx_predictions_match ON public.predictions(match_id);
CREATE INDEX idx_standings_tournament ON public.standings(tournament_id);
CREATE INDEX idx_standings_points ON public.standings(tournament_id, total_points DESC);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matchdays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prediction_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_approved() RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND status = 'approved');
$$ LANGUAGE SQL SECURITY DEFINER;

-- RLS Policies
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_update_admin" ON public.profiles FOR UPDATE USING (public.is_admin());
CREATE POLICY "tournaments_select_all" ON public.tournaments FOR SELECT USING (true);
CREATE POLICY "tournaments_manage_admin" ON public.tournaments FOR ALL USING (public.is_admin());
CREATE POLICY "matchdays_select_all" ON public.matchdays FOR SELECT USING (true);
CREATE POLICY "matchdays_manage_admin" ON public.matchdays FOR ALL USING (public.is_admin());
CREATE POLICY "matches_select_all" ON public.matches FOR SELECT USING (true);
CREATE POLICY "matches_manage_admin" ON public.matches FOR ALL USING (public.is_admin());
CREATE POLICY "predictions_select_own" ON public.predictions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "predictions_insert_approved" ON public.predictions FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_approved());
CREATE POLICY "predictions_update_unlocked" ON public.predictions FOR UPDATE USING (auth.uid() = user_id AND is_locked = FALSE AND public.is_approved());
CREATE POLICY "predictions_update_admin" ON public.predictions FOR UPDATE USING (public.is_admin());
CREATE POLICY "standings_select_all" ON public.standings FOR SELECT USING (true);
CREATE POLICY "standings_manage_admin" ON public.standings FOR ALL USING (public.is_admin());
CREATE POLICY "submissions_select_own" ON public.prediction_submissions FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "submissions_insert_own" ON public.prediction_submissions FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_approved());
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "audit_select_admin" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "audit_insert_system" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- Auto updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_tournaments_updated_at BEFORE UPDATE ON public.tournaments FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_matches_updated_at BEFORE UPDATE ON public.matches FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_predictions_updated_at BEFORE UPDATE ON public.predictions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, alias, whatsapp, instagram)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuario'),
    COALESCE(NEW.raw_user_meta_data->>'alias', 'user_' || substr(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    NEW.raw_user_meta_data->>'instagram'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Score a match and recalculate standings
CREATE OR REPLACE FUNCTION public.score_match(p_match_id UUID) RETURNS VOID AS $$
DECLARE
  v_match public.matches%ROWTYPE;
  v_pred RECORD;
  v_points INT;
  v_result_type TEXT;
  v_home_result TEXT;
  v_pred_result TEXT;
BEGIN
  SELECT * INTO v_match FROM public.matches WHERE id = p_match_id;
  IF v_match.home_score IS NULL OR v_match.away_score IS NULL THEN
    RAISE EXCEPTION 'Match result not set';
  END IF;
  v_home_result := CASE WHEN v_match.home_score > v_match.away_score THEN 'home' WHEN v_match.home_score < v_match.away_score THEN 'away' ELSE 'draw' END;
  FOR v_pred IN SELECT * FROM public.predictions WHERE match_id = p_match_id LOOP
    v_pred_result := CASE WHEN v_pred.home_score_pred > v_pred.away_score_pred THEN 'home' WHEN v_pred.home_score_pred < v_pred.away_score_pred THEN 'away' ELSE 'draw' END;
    IF v_pred.home_score_pred = v_match.home_score AND v_pred.away_score_pred = v_match.away_score THEN
      v_result_type := 'exact'; v_points := CASE WHEN v_pred.is_double THEN 10 ELSE 5 END;
    ELSIF v_pred_result = v_home_result THEN
      v_result_type := 'correct'; v_points := CASE WHEN v_pred.is_double THEN 4 ELSE 2 END;
    ELSE
      v_result_type := 'wrong'; v_points := 0;
    END IF;
    UPDATE public.predictions SET points_earned = v_points, result_type = v_result_type, updated_at = NOW() WHERE id = v_pred.id;
  END LOOP;
  -- Recalculate standings
  WITH user_stats AS (
    SELECT p.user_id,
      COALESCE(SUM(p.points_earned), 0) AS total_points,
      COUNT(*) FILTER (WHERE p.result_type = 'exact') AS exact_scores,
      COUNT(*) FILTER (WHERE p.result_type = 'correct') AS correct_results,
      COUNT(*) FILTER (WHERE p.result_type = 'wrong') AS wrong_predictions,
      COUNT(*) FILTER (WHERE p.submitted_at IS NOT NULL) AS predictions_count,
      MAX(ps.submitted_at) AS last_submission_at
    FROM public.predictions p
    LEFT JOIN public.prediction_submissions ps ON ps.user_id = p.user_id AND ps.tournament_id = p.tournament_id
    WHERE p.tournament_id = v_match.tournament_id
    GROUP BY p.user_id
  )
  INSERT INTO public.standings (user_id, tournament_id, total_points, exact_scores, correct_results, wrong_predictions, predictions_count, last_submission_at)
  SELECT user_id, v_match.tournament_id, total_points, exact_scores, correct_results, wrong_predictions, predictions_count, last_submission_at FROM user_stats
  ON CONFLICT (user_id, tournament_id) DO UPDATE SET
    total_points = EXCLUDED.total_points, exact_scores = EXCLUDED.exact_scores,
    correct_results = EXCLUDED.correct_results, wrong_predictions = EXCLUDED.wrong_predictions,
    predictions_count = EXCLUDED.predictions_count, last_submission_at = EXCLUDED.last_submission_at, updated_at = NOW();
  -- Update positions
  WITH ranked AS (
    SELECT user_id, ROW_NUMBER() OVER (ORDER BY total_points DESC, exact_scores DESC, correct_results DESC, last_submission_at ASC NULLS LAST) AS pos
    FROM public.standings WHERE tournament_id = v_match.tournament_id
  )
  UPDATE public.standings s SET position = r.pos FROM ranked r WHERE s.user_id = r.user_id AND s.tournament_id = v_match.tournament_id;
  INSERT INTO public.audit_logs (action, entity_type, entity_id, new_values)
  VALUES ('result_scored', 'match', p_match_id, jsonb_build_object('home_score', v_match.home_score, 'away_score', v_match.away_score));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
