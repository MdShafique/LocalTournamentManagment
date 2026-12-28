import { Match, Team, MatchStatus } from '../types';

export interface MatchResultInfo {
  /** Full readable result text (e.g. "Team A won by 15 runs" or "Match Tied") */
  fullText: string;
  /** Compact winner/margin text suitable for MatchCard footer */
  cardText: string;
  /** Winner team name, if a specific team won */
  winnerName?: string;
  /** Margin text like "15 runs" or "4 wickets" when calculable */
  marginText?: string;
  /** True when the match result is a tie */
  isTie: boolean;
  /** True when decided manually by the committee */
  isManual: boolean;
  /** True when match is abandoned */
  isAbandoned: boolean;
  /** Committee note / reason explaining the result */
  note?: string;
}

export const getMatchResultInfo = (
  match: Match,
  teamA?: Team,
  teamB?: Team
): MatchResultInfo | null => {
  const note = match.resultNote?.trim() || undefined;
  const isManual = !!match.isManualResult;

  if (match.status === MatchStatus.ABANDONED) {
    return {
      fullText: 'Match Abandoned',
      cardText: 'Match Abandoned',
      isTie: false,
      isManual,
      isAbandoned: true,
      note,
    };
  }

  if (match.status !== MatchStatus.COMPLETED || !match.winnerId) {
    return null;
  }

  const nameA = teamA?.name || 'Team A';
  const nameB = teamB?.name || 'Team B';

  if (match.winnerId === 'TIED') {
    return {
      fullText: 'Match Tied',
      cardText: 'Match Tied',
      isTie: true,
      isManual,
      isAbandoned: false,
      note,
    };
  }

  const isTeamAWinner = match.winnerId === match.teamAId;
  const isTeamBWinner = match.winnerId === match.teamBId;
  const winnerName = isTeamAWinner ? nameA : isTeamBWinner ? nameB : undefined;

  if (!winnerName) {
    return null;
  }

  // If decided manually by committee, avoid showing a misleading run/wicket margin
  if (isManual) {
    return {
      fullText: `Winner: ${winnerName}`,
      cardText: `Winner: ${winnerName}`,
      winnerName,
      isTie: false,
      isManual: true,
      isAbandoned: false,
      note,
    };
  }

  const scoreARuns = match.scoreA?.runs ?? 0;
  const scoreBRuns = match.scoreB?.runs ?? 0;
  const scoreBWkts = match.scoreB?.wickets ?? 0;
  const maxWkts = match.maxWickets !== undefined && match.maxWickets !== null ? match.maxWickets : 10;

  let marginText: string | undefined;
  if (isTeamAWinner && scoreARuns > scoreBRuns) {
    const runDiff = scoreARuns - scoreBRuns;
    marginText = `${runDiff} ${runDiff === 1 ? 'run' : 'runs'}`;
  } else if (isTeamBWinner && scoreBRuns > scoreARuns) {
    const wktDiff = Math.max(0, maxWkts - scoreBWkts);
    if (wktDiff > 0) {
      marginText = `${wktDiff} ${wktDiff === 1 ? 'wicket' : 'wickets'}`;
    }
  }

  if (marginText) {
    return {
      fullText: `${winnerName} won by ${marginText}`,
      cardText: `${winnerName} won by ${marginText}`,
      winnerName,
      marginText,
      isTie: false,
      isManual: false,
      isAbandoned: false,
      note,
    };
  }

  return {
    fullText: `Winner: ${winnerName}`,
    cardText: `Winner: ${winnerName}`,
    winnerName,
    isTie: false,
    isManual: false,
    isAbandoned: false,
    note,
  };
};
