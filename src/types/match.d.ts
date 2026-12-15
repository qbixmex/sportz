export type MatchStatus = 'scheduled' | 'live' | 'finished';

export interface Match {
  id: string;
  sport: string;
  homeTeam: string;
  awayTeam: string;
  status: MatchStatus;
  startTime: number | string | Date | null;
  endTime: number | string | Date | null;
  homeScore: number;
  awayScore: number;
  createdAt: Date;
  updatedAt: Date;
}
