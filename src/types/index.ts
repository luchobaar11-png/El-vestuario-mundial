// Re-export from database.ts for backwards compatibility
export type {
  Profile,
  Tournament,
  Matchday,
  Match,
  Prediction,
  Standing,
  Database,
} from './database'

// Additional UI types
export type MatchStatus = 'upcoming' | 'live' | 'finished' | 'cancelled'
export type ParticipantStatus = 'pending' | 'approved' | 'rejected'

export interface PredictionForm {
  match_id: string
  home_score: string
  away_score: string
  is_double: boolean
}
