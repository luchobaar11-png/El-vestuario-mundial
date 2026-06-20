export type Profile = {
  id: string
  full_name: string
  alias: string
  whatsapp: string
  instagram: string | null
  avatar_url: string | null
  status: 'pending' | 'approved' | 'rejected'
  role: 'participant' | 'admin'
  created_at: string
  updated_at: string
}

export type Tournament = {
  id: string
  name: string
  slug: string
  description: string | null
  logo_url: string | null
  status: 'upcoming' | 'active' | 'finished'
  start_date: string | null
  end_date: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export type Matchday = {
  id: string
  tournament_id: string
  name: string
  round_number: number
  status: 'upcoming' | 'open' | 'closed' | 'finished'
  deadline: string | null
  created_at: string
  updated_at: string
}

export type Match = {
  id: string
  matchday_id: string
  tournament_id: string
  home_team: string
  away_team: string
  home_team_flag: string | null
  away_team_flag: string | null
  group_name: string | null
  match_number: number | null
  kickoff_time: string
  status: 'upcoming' | 'live' | 'finished' | 'cancelled'
  home_score: number | null
  away_score: number | null
  created_at: string
  updated_at: string
}

export type Prediction = {
  id: string
  user_id: string
  match_id: string
  tournament_id: string
  matchday_id: string
  home_score_pred: number
  away_score_pred: number
  is_double: boolean
  is_locked: boolean
  submitted_at: string | null
  points_earned: number
  result_type: 'exact' | 'correct' | 'wrong' | null
  created_at: string
  updated_at: string
}

export type Standing = {
  id: string
  user_id: string
  tournament_id: string
  total_points: number
  exact_scores: number
  correct_results: number
  wrong_predictions: number
  predictions_count: number
  position: number | null
  last_submission_at: string | null
  updated_at: string
  profiles?: Profile
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> }
      tournaments: { Row: Tournament; Insert: Partial<Tournament>; Update: Partial<Tournament> }
      matchdays: { Row: Matchday; Insert: Partial<Matchday>; Update: Partial<Matchday> }
      matches: { Row: Match; Insert: Partial<Match>; Update: Partial<Match> }
      predictions: { Row: Prediction; Insert: Partial<Prediction>; Update: Partial<Prediction> }
      standings: { Row: Standing; Insert: Partial<Standing>; Update: Partial<Standing> }
    }
    Functions: {
      score_match: { Args: { p_match_id: string }; Returns: void }
      is_admin: { Args: Record<never, never>; Returns: boolean }
      is_approved: { Args: Record<never, never>; Returns: boolean }
    }
  }
}
