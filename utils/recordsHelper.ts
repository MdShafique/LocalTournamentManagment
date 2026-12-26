import { Match, Team, MatchStatus, BattingStats, BowlingStats } from '../types';

export interface TeamInningsRecord {
  matchId: string;
  match: Match;
  teamId: string;
  teamName: string;
  teamLogo?: string;
  opponentName: string;
  runs: number;
  wickets: number;
  overs: number;
  balls: number;
  date: string;
  groupStage: string;
}

export interface WinMarginRecord {
  matchId: string;
  match: Match;
  winnerId: string;
  winnerName: string;
  winnerLogo?: string;
  loserName: string;
  margin: number;
  scoreText: string;
  date: string;
  groupStage: string;
}

export interface MatchAggregateRecord {
  matchId: string;
  match: Match;
  teamAName: string;
  teamBName: string;
  totalRuns: number;
  totalWickets: number;
  scoreAText: string;
  scoreBText: string;
  date: string;
  groupStage: string;
}

export interface ExtrasRecord {
  matchId: string;
  match: Match;
  concedingTeamId: string;
  concedingTeamName: string;
  concedingTeamLogo?: string;
  opponentName: string;
  total: number;
  wide: number;
  noBall: number;
  bye: number;
  legBye: number;
  date: string;
}

export interface TeamWinRecord {
  teamId: string;
  teamName: string;
  teamLogo?: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  winRate: number;
}

export interface IndividualScoreRecord {
  matchId: string;
  match: Match;
  playerId: string;
  playerName: string;
  playerImage?: string;
  teamId: string;
  teamName: string;
  opponentName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  strikeRate: number;
  date: string;
}

export interface PlayerBattingSummaryRecord {
  playerId: string;
  playerName: string;
  playerImage?: string;
  teamId: string;
  teamName: string;
  matchesPlayed: number;
  innings: number;
  runs: number;
  balls: number;
  dismissals: number;
  fours: number;
  sixes: number;
  boundaries: number;
  thirties: number;      // 30-49
  thirtiesPlus: number;  // 30+
  fifties: number;       // 50-99
  fiftiesPlus: number;   // 50+
  hundreds: number;      // 100+
  ducks: number;         // 0 and out
  highest: number;
  highestNotOut: boolean;
  strikeRate: number;
  average: number;
}

export interface BestBowlingRecord {
  matchId: string;
  match: Match;
  playerId: string;
  playerName: string;
  playerImage?: string;
  teamId: string;
  teamName: string;
  opponentName: string;
  wickets: number;
  runsConceded: number;
  overs: number;
  ballsBowled: number;
  maidens: number;
  economy: number;
  date: string;
}

export interface PlayerBowlingSummaryRecord {
  playerId: string;
  playerName: string;
  playerImage?: string;
  teamId: string;
  teamName: string;
  innings: number;
  wickets: number;
  runsConceded: number;
  ballsBowled: number;
  maidens: number;
  threeWickets: number;
  fourWickets: number;
  fiveWickets: number;
  economy: number;
  average: number;
  bestWickets: number;
  bestRuns: number;
}

export interface CountRecord {
  playerId: string;
  playerName: string;
  playerImage?: string;
  teamId: string;
  teamName: string;
  count: number;
}

export interface TournamentSummary {
  totalMatches: number;
  completedMatches: number;
  totalRuns: number;
  totalWickets: number;
  totalFours: number;
  totalSixes: number;
  totalExtras: number;
  totalThirtiesPlus: number;
  totalFiftiesPlus: number;
  totalHundreds: number;
  totalDucks: number;
  totalMaidens: number;
}

export interface TournamentRecords {
  summary: TournamentSummary;
  // Team Records
  highestTeamScores: TeamInningsRecord[];
  lowestTeamScores: TeamInningsRecord[];
  biggestWinsByRuns: WinMarginRecord[];
  biggestWinsByWickets: WinMarginRecord[];
  highestMatchAggregates: MatchAggregateRecord[];
  mostExtrasConceded: ExtrasRecord[];
  mostWins: TeamWinRecord[];
  // Batting Records
  highestIndividualScores: IndividualScoreRecord[];
  mostFours: PlayerBattingSummaryRecord[];
  mostSixes: PlayerBattingSummaryRecord[];
  mostFoursInMatch: IndividualScoreRecord[];
  mostSixesInMatch: IndividualScoreRecord[];
  mostBoundaries: PlayerBattingSummaryRecord[];
  mostThirtiesPlus: PlayerBattingSummaryRecord[];
  mostFiftiesPlus: PlayerBattingSummaryRecord[];
  mostHundreds: PlayerBattingSummaryRecord[];
  mostDucks: PlayerBattingSummaryRecord[];
  bestStrikeRates: PlayerBattingSummaryRecord[];
  bestBattingAverages: PlayerBattingSummaryRecord[];
  // Bowling Records
  bestBowlingFigures: BestBowlingRecord[];
  mostMaidens: PlayerBowlingSummaryRecord[];
  mostThreePlusWickets: PlayerBowlingSummaryRecord[];
  mostFourPlusWickets: PlayerBowlingSummaryRecord[];
  mostFivePlusWickets: PlayerBowlingSummaryRecord[];
  bestEconomies: PlayerBowlingSummaryRecord[];
  bestBowlingAverages: PlayerBowlingSummaryRecord[];
  mostExpensiveSpells: BestBowlingRecord[];
  // Special Records
  mostManOfTheMatch: CountRecord[];
  mostCatches: CountRecord[];
}

export const formatOversFromBalls = (balls: number): string => {
  const full = Math.floor(balls / 6);
  const rem = balls % 6;
  return `${full}.${rem}`;
};

export const calculateTournamentRecords = (
  teams: Team[],
  matches: Match[],
  limit: number = 10
): TournamentRecords => {
  const teamMap = new Map<string, Team>();
  teams.forEach(t => teamMap.set(t.id, t));

  const findPlayerInTeam = (team: Team | undefined, playerId: string) =>
    team?.players?.find(p => p.id === playerId);

  const findPlayerAcrossTeams = (playerId: string) => {
    for (const t of teams) {
      const p = t.players?.find(pl => pl.id === playerId);
      if (p) return { player: p, team: t };
    }
    return null;
  };

  const summary: TournamentSummary = {
    totalMatches: matches.length,
    completedMatches: 0,
    totalRuns: 0,
    totalWickets: 0,
    totalFours: 0,
    totalSixes: 0,
    totalExtras: 0,
    totalThirtiesPlus: 0,
    totalFiftiesPlus: 0,
    totalHundreds: 0,
    totalDucks: 0,
    totalMaidens: 0,
  };

  const highestTeamScores: TeamInningsRecord[] = [];
  const lowestTeamScores: TeamInningsRecord[] = [];
  const biggestWinsByRuns: WinMarginRecord[] = [];
  const biggestWinsByWickets: WinMarginRecord[] = [];
  const highestMatchAggregates: MatchAggregateRecord[] = [];
  const mostExtrasConceded: ExtrasRecord[] = [];

  const teamWinMap: Record<string, TeamWinRecord> = {};
  teams.forEach(t => {
    teamWinMap[t.id] = {
      teamId: t.id,
      teamName: t.name,
      teamLogo: t.logo,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      winRate: 0,
    };
  });

  const individualScores: IndividualScoreRecord[] = [];
  const bowlingSpells: BestBowlingRecord[] = [];
  const batAggMap: Record<string, PlayerBattingSummaryRecord> = {};
  const bowlAggMap: Record<string, PlayerBowlingSummaryRecord> = {};
  const matchPlayedTracker: Record<string, Set<string>> = {};
  const momMap: Record<string, CountRecord> = {};
  const catchesMap: Record<string, CountRecord> = {};

  const ensureBatAgg = (playerId: string, fallbackName: string, team: Team | undefined) => {
    if (!batAggMap[playerId]) {
      const p = findPlayerInTeam(team, playerId);
      batAggMap[playerId] = {
        playerId,
        playerName: p?.name || fallbackName || 'Unknown',
        playerImage: p?.image,
        teamId: team?.id || '',
        teamName: team?.name || 'Unknown Team',
        matchesPlayed: 0,
        innings: 0,
        runs: 0,
        balls: 0,
        dismissals: 0,
        fours: 0,
        sixes: 0,
        boundaries: 0,
        thirties: 0,
        thirtiesPlus: 0,
        fifties: 0,
        fiftiesPlus: 0,
        hundreds: 0,
        ducks: 0,
        highest: 0,
        highestNotOut: false,
        strikeRate: 0,
        average: 0,
      };
    }
    return batAggMap[playerId];
  };

  const ensureBowlAgg = (playerId: string, fallbackName: string, team: Team | undefined) => {
    if (!bowlAggMap[playerId]) {
      const p = findPlayerInTeam(team, playerId);
      bowlAggMap[playerId] = {
        playerId,
        playerName: p?.name || fallbackName || 'Unknown',
        playerImage: p?.image,
        teamId: team?.id || '',
        teamName: team?.name || 'Unknown Team',
        innings: 0,
        wickets: 0,
        runsConceded: 0,
        ballsBowled: 0,
        maidens: 0,
        threeWickets: 0,
        fourWickets: 0,
        fiveWickets: 0,
        economy: 0,
        average: 0,
        bestWickets: -1,
        bestRuns: 9999,
      };
    }
    return bowlAggMap[playerId];
  };

  const markPlayed = (playerId: string, matchId: string) => {
    if (!matchPlayedTracker[playerId]) matchPlayedTracker[playerId] = new Set();
    matchPlayedTracker[playerId].add(matchId);
  };

  const processBattingList = (
    battingList: BattingStats[] | undefined,
    battingTeam: Team | undefined,
    bowlingTeam: Team | undefined,
    match: Match
  ) => {
    if (!battingList) return;
    battingList.forEach(entry => {
      if (!entry.playerId) return;
      const runs = entry.runs || 0;
      const balls = entry.balls || 0;
      const fours = entry.fours || 0;
      const sixes = entry.sixes || 0;
      const isOut = !!entry.isOut;

      // Parse catches from dismissal text: "c Fielder Name b Bowler Name"
      if (isOut && entry.dismissal && bowlingTeam) {
        const catchMatch = entry.dismissal.match(/^c\s+(.+?)\s+b\s+/i);
        if (catchMatch && catchMatch[1]) {
          const fielderName = catchMatch[1].trim();
          if (fielderName && fielderName.toLowerCase() !== 'fielder') {
            const matchedPlayer = bowlingTeam.players?.find(
              p => p.name.trim().toLowerCase() === fielderName.toLowerCase()
            );
            const catchKey = matchedPlayer ? matchedPlayer.id : `name:${fielderName.toLowerCase()}`;
            if (!catchesMap[catchKey]) {
              catchesMap[catchKey] = {
                playerId: matchedPlayer?.id || '',
                playerName: matchedPlayer?.name || fielderName,
                playerImage: matchedPlayer?.image,
                teamId: bowlingTeam.id,
                teamName: bowlingTeam.name,
                count: 0,
              };
            }
            catchesMap[catchKey].count += 1;
          }
        }
      }

      if (balls === 0 && !isOut && runs === 0) return;

      markPlayed(entry.playerId, match.id);
      const agg = ensureBatAgg(entry.playerId, entry.playerName, battingTeam);
      agg.innings += 1;
      agg.runs += runs;
      agg.balls += balls;
      if (isOut) agg.dismissals += 1;
      agg.fours += fours;
      agg.sixes += sixes;
      agg.boundaries += fours + sixes;

      summary.totalFours += fours;
      summary.totalSixes += sixes;

      if (runs >= 100) {
        agg.hundreds += 1;
        summary.totalHundreds += 1;
      } else if (runs >= 50) {
        agg.fifties += 1;
      } else if (runs >= 30) {
        agg.thirties += 1;
      }

      if (runs >= 50) {
        agg.fiftiesPlus += 1;
        summary.totalFiftiesPlus += 1;
      }
      if (runs >= 30) {
        agg.thirtiesPlus += 1;
        summary.totalThirtiesPlus += 1;
      }
      if (runs === 0 && isOut) {
        agg.ducks += 1;
        summary.totalDucks += 1;
      }

      if (runs > agg.highest || (runs === agg.highest && !isOut && agg.highestNotOut === false)) {
        agg.highest = runs;
        agg.highestNotOut = !isOut;
      }

      const player = findPlayerInTeam(battingTeam, entry.playerId);
      individualScores.push({
        matchId: match.id,
        match,
        playerId: entry.playerId,
        playerName: player?.name || entry.playerName || 'Unknown',
        playerImage: player?.image,
        teamId: battingTeam?.id || '',
        teamName: battingTeam?.name || 'Unknown Team',
        opponentName: bowlingTeam?.name || 'Opponent',
        runs,
        balls,
        fours,
        sixes,
        isOut,
        strikeRate: balls > 0 ? (runs / balls) * 100 : 0,
        date: match.date,
      });
    });
  };

  const processBowlingList = (
    bowlingList: BowlingStats[] | undefined,
    bowlingTeam: Team | undefined,
    battingTeam: Team | undefined,
    match: Match
  ) => {
    if (!bowlingList) return;
    bowlingList.forEach(entry => {
      if (!entry.playerId) return;
      const ballsBowled = entry.ballsBowled || 0;
      const runsConceded = entry.runsConceded || 0;
      const wickets = entry.wickets || 0;
      const maidens = entry.maidens || 0;

      if (ballsBowled === 0 && wickets === 0 && runsConceded === 0) return;

      markPlayed(entry.playerId, match.id);
      const agg = ensureBowlAgg(entry.playerId, entry.playerName, bowlingTeam);
      agg.innings += 1;
      agg.wickets += wickets;
      agg.runsConceded += runsConceded;
      agg.ballsBowled += ballsBowled;
      agg.maidens += maidens;
      summary.totalMaidens += maidens;

      if (wickets >= 5) agg.fiveWickets += 1;
      if (wickets >= 4) agg.fourWickets += 1;
      if (wickets >= 3) agg.threeWickets += 1;

      if (wickets > agg.bestWickets || (wickets === agg.bestWickets && runsConceded < agg.bestRuns)) {
        agg.bestWickets = wickets;
        agg.bestRuns = runsConceded;
      }

      const player = findPlayerInTeam(bowlingTeam, entry.playerId);
      bowlingSpells.push({
        matchId: match.id,
        match,
        playerId: entry.playerId,
        playerName: player?.name || entry.playerName || 'Unknown',
        playerImage: player?.image,
        teamId: bowlingTeam?.id || '',
        teamName: bowlingTeam?.name || 'Unknown Team',
        opponentName: battingTeam?.name || 'Opponent',
        wickets,
        runsConceded,
        overs: entry.overs || 0,
        ballsBowled,
        maidens,
        economy: ballsBowled > 0 ? runsConceded / (ballsBowled / 6) : 0,
        date: match.date,
      });
    });
  };

  matches.forEach(m => {
    const teamA = teamMap.get(m.teamAId);
    const teamB = teamMap.get(m.teamBId);
    const maxWkts = m.maxWickets !== undefined && m.maxWickets !== null ? m.maxWickets : 10;
    const oversBallsLimit = (m.totalOvers || 20) * 6;
    const isCompleted = m.status === MatchStatus.COMPLETED;
    const isAbandoned = m.status === MatchStatus.ABANDONED;

    if (isCompleted) {
      summary.completedMatches += 1;
    }

    const scoreARuns = m.scoreA?.runs || 0;
    const scoreAWkts = m.scoreA?.wickets || 0;
    const scoreABalls = m.scoreA?.balls || 0;
    const scoreBRuns = m.scoreB?.runs || 0;
    const scoreBWkts = m.scoreB?.wickets || 0;
    const scoreBBalls = m.scoreB?.balls || 0;

    if (!isAbandoned) {
      summary.totalRuns += scoreARuns + scoreBRuns;
      summary.totalWickets += scoreAWkts + scoreBWkts;
    }

    // Team innings records
    const innAStarted = scoreABalls > 0 || scoreARuns > 0 || scoreAWkts > 0;
    const innBStarted = scoreBBalls > 0 || scoreBRuns > 0 || scoreBWkts > 0;

    const innACompleted =
      innAStarted &&
      !isAbandoned &&
      (isCompleted || !!m.scoreA?.isDeclared || scoreAWkts >= maxWkts || scoreABalls >= oversBallsLimit);

    // For Team B: don't treat an easy small chase win (e.g. 20/0) as a lowest team score
    const innBCompletedForLowest =
      innBStarted &&
      isCompleted &&
      (scoreBRuns <= scoreARuns || scoreBWkts >= maxWkts || scoreBBalls >= oversBallsLimit);

    if (innAStarted && !isAbandoned) {
      const recA: TeamInningsRecord = {
        matchId: m.id,
        match: m,
        teamId: m.teamAId,
        teamName: teamA?.name || 'Team A',
        teamLogo: teamA?.logo,
        opponentName: teamB?.name || 'Team B',
        runs: scoreARuns,
        wickets: scoreAWkts,
        overs: m.scoreA?.overs || 0,
        balls: scoreABalls,
        date: m.date,
        groupStage: m.groupStage || '',
      };
      highestTeamScores.push(recA);
      if (innACompleted) {
        lowestTeamScores.push(recA);
      }
    }

    if (innBStarted && !isAbandoned) {
      const recB: TeamInningsRecord = {
        matchId: m.id,
        match: m,
        teamId: m.teamBId,
        teamName: teamB?.name || 'Team B',
        teamLogo: teamB?.logo,
        opponentName: teamA?.name || 'Team A',
        runs: scoreBRuns,
        wickets: scoreBWkts,
        overs: m.scoreB?.overs || 0,
        balls: scoreBBalls,
        date: m.date,
        groupStage: m.groupStage || '',
      };
      highestTeamScores.push(recB);
      if (innBCompletedForLowest) {
        lowestTeamScores.push(recB);
      }
    }

    // Match aggregate
    if ((innAStarted || innBStarted) && !isAbandoned) {
      highestMatchAggregates.push({
        matchId: m.id,
        match: m,
        teamAName: teamA?.name || 'Team A',
        teamBName: teamB?.name || 'Team B',
        totalRuns: scoreARuns + scoreBRuns,
        totalWickets: scoreAWkts + scoreBWkts,
        scoreAText: `${scoreARuns}/${scoreAWkts}`,
        scoreBText: `${scoreBRuns}/${scoreBWkts}`,
        date: m.date,
        groupStage: m.groupStage || '',
      });
    }

    // Extras conceded (scorecard.A.extras is conceded by Team B; scorecard.B.extras is conceded by Team A)
    if (m.scorecard?.A?.extras && !isAbandoned) {
      const ex = m.scorecard.A.extras;
      const tot = (ex.wide || 0) + (ex.noBall || 0) + (ex.bye || 0) + (ex.legBye || 0);
      if (tot > 0) {
        summary.totalExtras += tot;
        mostExtrasConceded.push({
          matchId: m.id,
          match: m,
          concedingTeamId: m.teamBId,
          concedingTeamName: teamB?.name || 'Team B',
          concedingTeamLogo: teamB?.logo,
          opponentName: teamA?.name || 'Team A',
          total: tot,
          wide: ex.wide || 0,
          noBall: ex.noBall || 0,
          bye: ex.bye || 0,
          legBye: ex.legBye || 0,
          date: m.date,
        });
      }
    }
    if (m.scorecard?.B?.extras && !isAbandoned) {
      const ex = m.scorecard.B.extras;
      const tot = (ex.wide || 0) + (ex.noBall || 0) + (ex.bye || 0) + (ex.legBye || 0);
      if (tot > 0) {
        summary.totalExtras += tot;
        mostExtrasConceded.push({
          matchId: m.id,
          match: m,
          concedingTeamId: m.teamAId,
          concedingTeamName: teamA?.name || 'Team A',
          concedingTeamLogo: teamA?.logo,
          opponentName: teamB?.name || 'Team B',
          total: tot,
          wide: ex.wide || 0,
          noBall: ex.noBall || 0,
          bye: ex.bye || 0,
          legBye: ex.legBye || 0,
          date: m.date,
        });
      }
    }

    // Completed match win records & margins
    if (isCompleted) {
      const wA = teamWinMap[m.teamAId];
      const wB = teamWinMap[m.teamBId];
      const isTie = m.winnerId === 'TIED' || (scoreARuns === scoreBRuns && scoreARuns > 0);

      if (wA && wB) {
        wA.played += 1;
        wB.played += 1;
        if (isTie) {
          wA.tied += 1;
          wB.tied += 1;
        } else if (m.winnerId === m.teamAId) {
          wA.won += 1;
          wB.lost += 1;
        } else if (m.winnerId === m.teamBId) {
          wB.won += 1;
          wA.lost += 1;
        }
      }

      if (!isTie && m.winnerId === m.teamAId && scoreARuns > scoreBRuns) {
        biggestWinsByRuns.push({
          matchId: m.id,
          match: m,
          winnerId: m.teamAId,
          winnerName: teamA?.name || 'Team A',
          winnerLogo: teamA?.logo,
          loserName: teamB?.name || 'Team B',
          margin: scoreARuns - scoreBRuns,
          scoreText: `${scoreARuns}/${scoreAWkts} vs ${scoreBRuns}/${scoreBWkts}`,
          date: m.date,
          groupStage: m.groupStage || '',
        });
      } else if (!isTie && m.winnerId === m.teamBId && scoreBRuns > scoreARuns) {
        const wktsLeft = Math.max(0, maxWkts - scoreBWkts);
        if (wktsLeft > 0) {
          biggestWinsByWickets.push({
            matchId: m.id,
            match: m,
            winnerId: m.teamBId,
            winnerName: teamB?.name || 'Team B',
            winnerLogo: teamB?.logo,
            loserName: teamA?.name || 'Team A',
            margin: wktsLeft,
            scoreText: `${scoreBRuns}/${scoreBWkts} vs ${scoreARuns}/${scoreAWkts}`,
            date: m.date,
            groupStage: m.groupStage || '',
          });
        }
      }
    }

    // Scorecard batting & bowling (note: scorecard.A.bowling belongs to Team A players, scorecard.B.bowling to Team B players)
    if (m.scorecard && !isAbandoned) {
      processBattingList(m.scorecard.A?.batting, teamA, teamB, m);
      processBattingList(m.scorecard.B?.batting, teamB, teamA, m);
      processBowlingList(m.scorecard.A?.bowling, teamA, teamB, m);
      processBowlingList(m.scorecard.B?.bowling, teamB, teamA, m);
    }

    // Man of the Match
    if (m.manOfTheMatch) {
      const found = findPlayerAcrossTeams(m.manOfTheMatch);
      if (found) {
        if (!momMap[m.manOfTheMatch]) {
          momMap[m.manOfTheMatch] = {
            playerId: found.player.id,
            playerName: found.player.name,
            playerImage: found.player.image,
            teamId: found.team.id,
            teamName: found.team.name,
            count: 0,
          };
        }
        momMap[m.manOfTheMatch].count += 1;
      }
    }
  });

  // Finalize aggregates
  const batAggList = Object.values(batAggMap).map(p => ({
    ...p,
    matchesPlayed: matchPlayedTracker[p.playerId]?.size || p.innings,
    strikeRate: p.balls > 0 ? (p.runs / p.balls) * 100 : 0,
    average: p.dismissals > 0 ? p.runs / p.dismissals : (p.innings > 0 ? p.runs : 0),
  }));

  const bowlAggList = Object.values(bowlAggMap).map(p => ({
    ...p,
    economy: p.ballsBowled > 0 ? p.runsConceded / (p.ballsBowled / 6) : 0,
    average: p.wickets > 0 ? p.runsConceded / p.wickets : 0,
  }));

  const teamWinsList = Object.values(teamWinMap)
    .filter(t => t.played > 0)
    .map(t => ({
      ...t,
      winRate: t.played > 0 ? (t.won / t.played) * 100 : 0,
    }))
    .sort((a, b) => b.won - a.won || b.winRate - a.winRate);

  return {
    summary,
    // Team Records
    highestTeamScores: [...highestTeamScores]
      .sort((a, b) => b.runs - a.runs || a.wickets - b.wickets)
      .slice(0, limit),
    lowestTeamScores: [...lowestTeamScores]
      .sort((a, b) => a.runs - b.runs || b.wickets - a.wickets)
      .slice(0, limit),
    biggestWinsByRuns: [...biggestWinsByRuns]
      .sort((a, b) => b.margin - a.margin)
      .slice(0, limit),
    biggestWinsByWickets: [...biggestWinsByWickets]
      .sort((a, b) => b.margin - a.margin)
      .slice(0, limit),
    highestMatchAggregates: [...highestMatchAggregates]
      .sort((a, b) => b.totalRuns - a.totalRuns)
      .slice(0, limit),
    mostExtrasConceded: [...mostExtrasConceded]
      .sort((a, b) => b.total - a.total)
      .slice(0, limit),
    mostWins: teamWinsList.slice(0, limit),

    // Batting Records
    highestIndividualScores: [...individualScores]
      .sort((a, b) => b.runs - a.runs || a.balls - b.balls || (a.isOut === b.isOut ? 0 : a.isOut ? 1 : -1))
      .slice(0, limit),
    mostFours: batAggList
      .filter(p => p.fours > 0)
      .sort((a, b) => b.fours - a.fours || b.runs - a.runs)
      .slice(0, limit),
    mostSixes: batAggList
      .filter(p => p.sixes > 0)
      .sort((a, b) => b.sixes - a.sixes || b.runs - a.runs)
      .slice(0, limit),
    mostFoursInMatch: [...individualScores]
      .filter(p => p.fours > 0)
      .sort((a, b) => b.fours - a.fours || b.runs - a.runs)
      .slice(0, limit),
    mostSixesInMatch: [...individualScores]
      .filter(p => p.sixes > 0)
      .sort((a, b) => b.sixes - a.sixes || b.runs - a.runs)
      .slice(0, limit),
    mostBoundaries: batAggList
      .filter(p => p.boundaries > 0)
      .sort((a, b) => b.boundaries - a.boundaries || b.runs - a.runs)
      .slice(0, limit),
    mostThirtiesPlus: batAggList
      .filter(p => p.thirtiesPlus > 0)
      .sort((a, b) => b.thirtiesPlus - a.thirtiesPlus || b.runs - a.runs)
      .slice(0, limit),
    mostFiftiesPlus: batAggList
      .filter(p => p.fiftiesPlus > 0)
      .sort((a, b) => b.fiftiesPlus - a.fiftiesPlus || b.runs - a.runs)
      .slice(0, limit),
    mostHundreds: batAggList
      .filter(p => p.hundreds > 0)
      .sort((a, b) => b.hundreds - a.hundreds || b.runs - a.runs)
      .slice(0, limit),
    mostDucks: batAggList
      .filter(p => p.ducks > 0)
      .sort((a, b) => b.ducks - a.ducks || a.runs - b.runs)
      .slice(0, limit),
    bestStrikeRates: batAggList
      .filter(p => p.balls >= 10 && p.runs >= 15)
      .sort((a, b) => b.strikeRate - a.strikeRate || b.runs - a.runs)
      .slice(0, limit),
    bestBattingAverages: batAggList
      .filter(p => p.innings >= 2 && p.runs >= 20)
      .sort((a, b) => b.average - a.average || b.runs - a.runs)
      .slice(0, limit),

    // Bowling Records
    bestBowlingFigures: [...bowlingSpells]
      .filter(s => s.wickets > 0)
      .sort((a, b) => b.wickets - a.wickets || a.runsConceded - b.runsConceded || b.maidens - a.maidens)
      .slice(0, limit),
    mostMaidens: bowlAggList
      .filter(p => p.maidens > 0)
      .sort((a, b) => b.maidens - a.maidens || b.wickets - a.wickets)
      .slice(0, limit),
    mostThreePlusWickets: bowlAggList
      .filter(p => p.threeWickets > 0)
      .sort((a, b) => b.threeWickets - a.threeWickets || b.wickets - a.wickets)
      .slice(0, limit),
    mostFourPlusWickets: bowlAggList
      .filter(p => p.fourWickets > 0)
      .sort((a, b) => b.fourWickets - a.fourWickets || b.wickets - a.wickets)
      .slice(0, limit),
    mostFivePlusWickets: bowlAggList
      .filter(p => p.fiveWickets > 0)
      .sort((a, b) => b.fiveWickets - a.fiveWickets || b.wickets - a.wickets)
      .slice(0, limit),
    bestEconomies: bowlAggList
      .filter(p => p.ballsBowled >= 12)
      .sort((a, b) => a.economy - b.economy || b.wickets - a.wickets)
      .slice(0, limit),
    bestBowlingAverages: bowlAggList
      .filter(p => p.wickets >= 2)
      .sort((a, b) => a.average - b.average || b.wickets - a.wickets)
      .slice(0, limit),
    mostExpensiveSpells: [...bowlingSpells]
      .filter(s => s.runsConceded > 0)
      .sort((a, b) => b.runsConceded - a.runsConceded || a.wickets - b.wickets)
      .slice(0, limit),

    // Special Records
    mostManOfTheMatch: Object.values(momMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, limit),
    mostCatches: Object.values(catchesMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, limit),
  };
};
