import React, { useMemo, useState } from 'react';
import { Match, Team } from '../types';
import { calculateTournamentRecords, formatOversFromBalls } from '../utils/recordsHelper';
import {
  Flame,
  Trophy,
  TrendingUp,
  TrendingDown,
  Zap,
  Target,
  Shield,
  Award,
  Star,
  AlertTriangle,
  Crosshair,
  Hand,
  BarChart3,
  Activity,
  Gauge,
} from 'lucide-react';

interface RecordsTabProps {
  teams: Team[];
  matches: Match[];
  onPlayerClick: (playerId: string, teamId: string) => void;
  onMatchClick: (match: Match) => void;
}

type CategoryFilter = 'all' | 'team' | 'batting' | 'bowling' | 'special';

interface RecordRowItem {
  key: string;
  primary: string;
  secondary?: string;
  meta?: string;
  image?: string;
  value: string | number;
  subValue?: string;
  onClick?: () => void;
}

const RecordCard: React.FC<{
  title: string;
  subtitle?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentClass: string;
  badgeBgClass: string;
  valueColorClass: string;
  items: RecordRowItem[];
  emptyText?: string;
}> = ({
  title,
  subtitle,
  icon: Icon,
  accentClass,
  badgeBgClass,
  valueColorClass,
  items,
  emptyText = 'No record data available yet.',
}) => {
  return (
    <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 shadow-lg overflow-hidden flex flex-col">
      <div className={`px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex items-center gap-3 ${accentClass}`}>
        <div className={`p-2 rounded-xl shadow-sm shrink-0 ${badgeBgClass}`}>
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <h4 className="font-black text-xs sm:text-sm uppercase tracking-wider text-slate-900 truncate">
            {title}
          </h4>
          {subtitle && (
            <p className="text-[10px] font-bold text-slate-500 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
        {items.length > 0 && (
          <span className="ml-auto text-[10px] font-black uppercase tracking-widest bg-white/80 text-slate-600 px-2.5 py-1 rounded-full border border-slate-200/70 shrink-0">
            Top {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400 italic">{emptyText}</div>
      ) : (
        <div className="divide-y divide-slate-50">
          {items.map((item, idx) => {
            const isTop = idx === 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                disabled={!item.onClick}
                className={`w-full px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                  item.onClick ? 'hover:bg-slate-50 cursor-pointer' : 'cursor-default'
                } ${isTop ? 'bg-amber-50/30' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                      idx === 0
                        ? 'bg-yellow-400 text-yellow-950 shadow-sm'
                        : idx === 1
                        ? 'bg-slate-200 text-slate-700'
                        : idx === 2
                        ? 'bg-amber-200 text-amber-900'
                        : 'text-slate-400 bg-slate-100'
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center font-black text-slate-400 text-xs uppercase">
                    {item.image ? (
                      <img src={item.image} alt={item.primary} className="w-full h-full object-cover" />
                    ) : (
                      <span>{item.primary ? item.primary[0] : '?'}</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="font-extrabold text-xs sm:text-[13px] text-slate-900 truncate">
                      {item.primary}
                    </p>
                    {item.secondary && (
                      <p className="text-[10px] font-bold text-slate-500 truncate">{item.secondary}</p>
                    )}
                    {item.meta && (
                      <p className="text-[9px] font-semibold text-slate-400 truncate mt-0.5">{item.meta}</p>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className={`font-black text-base sm:text-lg tracking-tight leading-none ${valueColorClass}`}>
                    {item.value}
                  </p>
                  {item.subValue && (
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1 whitespace-nowrap">
                      {item.subValue}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const RecordsTab: React.FC<RecordsTabProps> = ({
  teams,
  matches,
  onPlayerClick,
  onMatchClick,
}) => {
  const [category, setCategory] = useState<CategoryFilter>('all');

  const records = useMemo(() => calculateTournamentRecords(teams, matches, 5), [teams, matches]);
  const { summary } = records;

  const showSection = (sec: CategoryFilter) => category === 'all' || category === sec;

  const categories: { id: CategoryFilter; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'all', label: 'All Records', icon: Flame },
    { id: 'team', label: 'Team', icon: Trophy },
    { id: 'batting', label: 'Batting', icon: Zap },
    { id: 'bowling', label: 'Bowling', icon: Target },
    { id: 'special', label: 'Special', icon: Award },
  ];

  const handlePlayerSafeClick = (playerId: string, teamId: string) => {
    if (!playerId || !teamId) return undefined;
    return () => onPlayerClick(playerId, teamId);
  };

  return (
    <div className="space-y-8 sm:space-y-10 animate-fade-in-up px-1 pb-10">
      {/* Tournament Summary Header */}
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 text-white shadow-2xl border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-400/20 border border-yellow-400/40 text-yellow-300 rounded-2xl">
              <Flame size={24} />
            </div>
            <div>
              <h2 className="text-xl sm:text-3xl font-black uppercase tracking-tight leading-none">
                Tournament Records
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-200/80 font-medium mt-1">
                All-time team, batting, bowling & fielding milestones
              </p>
            </div>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest bg-white/10 border border-white/15 px-3 py-1.5 rounded-full text-emerald-200 self-start sm:self-auto">
            {summary.completedMatches} / {summary.totalMatches} Matches Done
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {[
            { label: 'Total Runs', value: summary.totalRuns, color: 'text-yellow-300' },
            { label: 'Total Wickets', value: summary.totalWickets, color: 'text-purple-300' },
            { label: 'Total 4s', value: summary.totalFours, color: 'text-emerald-300' },
            { label: 'Total 6s', value: summary.totalSixes, color: 'text-orange-300' },
            { label: '30+ / 50+ / 100+', value: `${summary.totalThirtiesPlus}/${summary.totalFiftiesPlus}/${summary.totalHundreds}`, color: 'text-sky-300' },
            { label: 'Maidens / Ducks', value: `${summary.totalMaidens}/${summary.totalDucks}`, color: 'text-rose-300' },
          ].map(stat => (
            <div
              key={stat.label}
              className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-3.5 text-center backdrop-blur-sm"
            >
              <p className={`text-lg sm:text-2xl font-black tracking-tight ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-300/80 mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex overflow-x-auto gap-2 no-scrollbar pb-1">
        {categories.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-4 py-2 rounded-full font-bold text-[10px] sm:text-xs uppercase tracking-wider whitespace-nowrap flex items-center gap-1.5 border transition-all ${
              category === cat.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <cat.icon size={13} />
            {cat.label}
          </button>
        ))}
      </div>

      {/* TEAM RECORDS */}
      {showSection('team') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 px-1">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <Trophy size={18} />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg uppercase tracking-tight text-slate-900 leading-none">
                Team Records
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                Highest, Lowest, Victory Margins & Extras
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            <RecordCard
              title="Highest Team Score"
              subtitle="Top innings totals in a match"
              icon={TrendingUp}
              accentClass="bg-emerald-50/60"
              badgeBgClass="bg-emerald-100 text-emerald-700"
              valueColorClass="text-emerald-700"
              items={records.highestTeamScores.map((r, i) => ({
                key: `ht-${r.matchId}-${r.teamId}-${i}`,
                primary: r.teamName,
                secondary: `vs ${r.opponentName}`,
                meta: `${r.date || ''}${r.groupStage ? ` • ${r.groupStage}` : ''}`,
                image: r.teamLogo,
                value: `${r.runs}/${r.wickets}`,
                subValue: `${formatOversFromBalls(r.balls)} ov`,
                onClick: () => onMatchClick(r.match),
              }))}
            />

            <RecordCard
              title="Lowest Team Score"
              subtitle="Completed innings only (excludes easy chases)"
              icon={TrendingDown}
              accentClass="bg-rose-50/60"
              badgeBgClass="bg-rose-100 text-rose-700"
              valueColorClass="text-rose-600"
              items={records.lowestTeamScores.map((r, i) => ({
                key: `lt-${r.matchId}-${r.teamId}-${i}`,
                primary: r.teamName,
                secondary: `vs ${r.opponentName}`,
                meta: `${r.date || ''}${r.groupStage ? ` • ${r.groupStage}` : ''}`,
                image: r.teamLogo,
                value: `${r.runs}/${r.wickets}`,
                subValue: `${formatOversFromBalls(r.balls)} ov`,
                onClick: () => onMatchClick(r.match),
              }))}
              emptyText="No completed innings available yet."
            />

            <RecordCard
              title="Biggest Win (by Runs)"
              subtitle="Largest run margin victories"
              icon={Award}
              accentClass="bg-sky-50/60"
              badgeBgClass="bg-sky-100 text-sky-700"
              valueColorClass="text-sky-700"
              items={records.biggestWinsByRuns.map((r, i) => ({
                key: `bwr-${r.matchId}-${i}`,
                primary: r.winnerName,
                secondary: `beat ${r.loserName}`,
                meta: r.scoreText,
                image: r.winnerLogo,
                value: `${r.margin}`,
                subValue: 'runs',
                onClick: () => onMatchClick(r.match),
              }))}
            />

            <RecordCard
              title="Biggest Win (by Wickets)"
              subtitle="Largest wicket margin chases"
              icon={Shield}
              accentClass="bg-indigo-50/60"
              badgeBgClass="bg-indigo-100 text-indigo-700"
              valueColorClass="text-indigo-700"
              items={records.biggestWinsByWickets.map((r, i) => ({
                key: `bww-${r.matchId}-${i}`,
                primary: r.winnerName,
                secondary: `beat ${r.loserName}`,
                meta: r.scoreText,
                image: r.winnerLogo,
                value: `${r.margin}`,
                subValue: r.margin === 1 ? 'wicket' : 'wickets',
                onClick: () => onMatchClick(r.match),
              }))}
            />

            <RecordCard
              title="Highest Match Aggregate"
              subtitle="Most combined runs in a single match"
              icon={Activity}
              accentClass="bg-amber-50/60"
              badgeBgClass="bg-amber-100 text-amber-700"
              valueColorClass="text-amber-700"
              items={records.highestMatchAggregates.map((r, i) => ({
                key: `hma-${r.matchId}-${i}`,
                primary: `${r.teamAName} vs ${r.teamBName}`,
                secondary: `${r.scoreAText}  •  ${r.scoreBText}`,
                meta: `${r.date || ''}${r.groupStage ? ` • ${r.groupStage}` : ''}`,
                value: r.totalRuns,
                subValue: `${r.totalWickets} wkts`,
                onClick: () => onMatchClick(r.match),
              }))}
            />

            <RecordCard
              title="Most Extras Conceded"
              subtitle="Highest extra runs given in an innings"
              icon={AlertTriangle}
              accentClass="bg-orange-50/60"
              badgeBgClass="bg-orange-100 text-orange-700"
              valueColorClass="text-orange-600"
              items={records.mostExtrasConceded.map((r, i) => ({
                key: `ex-${r.matchId}-${r.concedingTeamId}-${i}`,
                primary: r.concedingTeamName,
                secondary: `vs ${r.opponentName}`,
                meta: `WD:${r.wide}  NB:${r.noBall}  B:${r.bye}  LB:${r.legBye}`,
                image: r.concedingTeamLogo,
                value: r.total,
                subValue: 'extras',
                onClick: () => onMatchClick(r.match),
              }))}
            />

            <RecordCard
              title="Most Match Wins"
              subtitle="Teams with most victories"
              icon={Trophy}
              accentClass="bg-teal-50/60"
              badgeBgClass="bg-teal-100 text-teal-700"
              valueColorClass="text-teal-700"
              items={records.mostWins.map(t => ({
                key: `mw-${t.teamId}`,
                primary: t.teamName,
                secondary: `Played: ${t.played}  •  Lost: ${t.lost}${t.tied ? `  •  Tied: ${t.tied}` : ''}`,
                meta: `Win Rate: ${t.winRate.toFixed(1)}%`,
                image: t.teamLogo,
                value: t.won,
                subValue: t.won === 1 ? 'win' : 'wins',
              }))}
            />
          </div>
        </section>
      )}

      {/* BATTING RECORDS */}
      {showSection('batting') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 px-1">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <Zap size={18} />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg uppercase tracking-tight text-slate-900 leading-none">
                Batting Records
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                Highest Scores, 4s, 6s, 30s, 50s, 100s, SR & Ducks
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            <RecordCard
              title="Highest Individual Score"
              subtitle="Best single-innings batting performances"
              icon={Star}
              accentClass="bg-orange-50/60"
              badgeBgClass="bg-orange-100 text-orange-600"
              valueColorClass="text-orange-600"
              items={records.highestIndividualScores.map((r, i) => ({
                key: `hs-${r.matchId}-${r.playerId}-${i}`,
                primary: r.playerName,
                secondary: `${r.teamName} vs ${r.opponentName}`,
                meta: `4s: ${r.fours} • 6s: ${r.sixes} • SR: ${r.strikeRate.toFixed(1)}`,
                image: r.playerImage,
                value: `${r.runs}${r.isOut ? '' : '*'}`,
                subValue: `${r.balls} balls`,
                onClick: handlePlayerSafeClick(r.playerId, r.teamId),
              }))}
            />

            <RecordCard
              title="Most Fours (4s) — Top 5"
              subtitle="Total tournament fours hit by player"
              icon={Zap}
              accentClass="bg-emerald-50/60"
              badgeBgClass="bg-emerald-100 text-emerald-700"
              valueColorClass="text-emerald-700"
              items={records.mostFours.map(p => ({
                key: `m4-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${p.runs} runs in ${p.innings} inn`,
                image: p.playerImage,
                value: p.fours,
                subValue: 'fours',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
            />

            <RecordCard
              title="Most Sixes (6s) — Top 5"
              subtitle="Total tournament sixes hit by player"
              icon={Flame}
              accentClass="bg-amber-50/60"
              badgeBgClass="bg-amber-100 text-amber-700"
              valueColorClass="text-amber-600"
              items={records.mostSixes.map(p => ({
                key: `m6-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${p.runs} runs in ${p.innings} inn`,
                image: p.playerImage,
                value: p.sixes,
                subValue: 'sixes',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
            />

            <RecordCard
              title="Most Fours in a Match"
              subtitle="Highest 4s in a single innings"
              icon={Zap}
              accentClass="bg-lime-50/60"
              badgeBgClass="bg-lime-100 text-lime-700"
              valueColorClass="text-lime-700"
              items={records.mostFoursInMatch.map((r, i) => ({
                key: `m4m-${r.matchId}-${r.playerId}-${i}`,
                primary: r.playerName,
                secondary: `${r.teamName} vs ${r.opponentName}`,
                meta: `Score: ${r.runs}${r.isOut ? '' : '*'} (${r.balls})`,
                image: r.playerImage,
                value: r.fours,
                subValue: 'fours',
                onClick: handlePlayerSafeClick(r.playerId, r.teamId),
              }))}
            />

            <RecordCard
              title="Most Sixes in a Match"
              subtitle="Highest 6s in a single innings"
              icon={Flame}
              accentClass="bg-red-50/60"
              badgeBgClass="bg-red-100 text-red-600"
              valueColorClass="text-red-600"
              items={records.mostSixesInMatch.map((r, i) => ({
                key: `m6m-${r.matchId}-${r.playerId}-${i}`,
                primary: r.playerName,
                secondary: `${r.teamName} vs ${r.opponentName}`,
                meta: `Score: ${r.runs}${r.isOut ? '' : '*'} (${r.balls})`,
                image: r.playerImage,
                value: r.sixes,
                subValue: 'sixes',
                onClick: handlePlayerSafeClick(r.playerId, r.teamId),
              }))}
            />

            <RecordCard
              title="Most Boundaries (4s + 6s)"
              subtitle="Combined fours and sixes"
              icon={BarChart3}
              accentClass="bg-cyan-50/60"
              badgeBgClass="bg-cyan-100 text-cyan-700"
              valueColorClass="text-cyan-700"
              items={records.mostBoundaries.map(p => ({
                key: `mb-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `4s: ${p.fours}  •  6s: ${p.sixes}`,
                image: p.playerImage,
                value: p.boundaries,
                subValue: 'boundaries',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
            />

            <RecordCard
              title="Most 30+ Run Matches"
              subtitle="Number of innings with 30 or more runs"
              icon={TrendingUp}
              accentClass="bg-blue-50/60"
              badgeBgClass="bg-blue-100 text-blue-700"
              valueColorClass="text-blue-700"
              items={records.mostThirtiesPlus.map(p => ({
                key: `m30-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `30–49: ${p.thirties} • 50+: ${p.fiftiesPlus} • Total: ${p.runs}`,
                image: p.playerImage,
                value: p.thirtiesPlus,
                subValue: p.thirtiesPlus === 1 ? 'match' : 'matches',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No 30+ scores recorded yet."
            />

            <RecordCard
              title="Most 50+ Run Matches (Half-Centuries)"
              subtitle="Number of innings with 50 or more runs"
              icon={Star}
              accentClass="bg-yellow-50/70"
              badgeBgClass="bg-yellow-100 text-yellow-700"
              valueColorClass="text-yellow-700"
              items={records.mostFiftiesPlus.map(p => ({
                key: `m50-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `HS: ${p.highest}${p.highestNotOut ? '*' : ''} • Total: ${p.runs} (${p.innings} inn)`,
                image: p.playerImage,
                value: p.fiftiesPlus,
                subValue: p.fiftiesPlus === 1 ? 'match' : 'matches',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No 50+ scores recorded yet."
            />

            {records.mostHundreds.length > 0 && (
              <RecordCard
                title="Most 100+ Run Matches (Centuries)"
                subtitle="Number of innings with 100 or more runs"
                icon={Trophy}
                accentClass="bg-amber-50/80"
                badgeBgClass="bg-amber-200 text-amber-800"
                valueColorClass="text-amber-700"
                items={records.mostHundreds.map(p => ({
                  key: `m100-${p.playerId}`,
                  primary: p.playerName,
                  secondary: p.teamName,
                  meta: `HS: ${p.highest}${p.highestNotOut ? '*' : ''} • Total: ${p.runs}`,
                  image: p.playerImage,
                  value: p.hundreds,
                  subValue: p.hundreds === 1 ? 'century' : 'centuries',
                  onClick: handlePlayerSafeClick(p.playerId, p.teamId),
                }))}
              />
            )}

            <RecordCard
              title="Best Batting Strike Rate"
              subtitle="Min. 10 balls faced & 15 runs"
              icon={Gauge}
              accentClass="bg-violet-50/60"
              badgeBgClass="bg-violet-100 text-violet-700"
              valueColorClass="text-violet-700"
              items={records.bestStrikeRates.map(p => ({
                key: `bsr-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${p.runs} runs (${p.balls} balls)`,
                image: p.playerImage,
                value: p.strikeRate.toFixed(1),
                subValue: 'SR',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="Needs players with min. 10 balls & 15 runs."
            />

            <RecordCard
              title="Best Batting Average"
              subtitle="Min. 2 innings & 20 runs"
              icon={BarChart3}
              accentClass="bg-emerald-50/60"
              badgeBgClass="bg-emerald-100 text-emerald-700"
              valueColorClass="text-emerald-700"
              items={records.bestBattingAverages.map(p => ({
                key: `bavg-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${p.runs} runs • ${p.innings} inn • ${p.dismissals} outs`,
                image: p.playerImage,
                value: p.average.toFixed(1),
                subValue: 'AVG',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="Needs players with min. 2 innings & 20 runs."
            />

            <RecordCard
              title="Most Ducks (0 Runs)"
              subtitle="Dismissed for zero runs"
              icon={AlertTriangle}
              accentClass="bg-slate-100/80"
              badgeBgClass="bg-slate-200 text-slate-700"
              valueColorClass="text-slate-700"
              items={records.mostDucks.map(p => ({
                key: `duck-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${p.innings} inn • ${p.runs} total runs`,
                image: p.playerImage,
                value: p.ducks,
                subValue: p.ducks === 1 ? 'duck' : 'ducks',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No ducks recorded yet."
            />
          </div>
        </section>
      )}

      {/* BOWLING RECORDS */}
      {showSection('bowling') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 px-1">
            <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
              <Target size={18} />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg uppercase tracking-tight text-slate-900 leading-none">
                Bowling Records
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                Best Bowling, Maidens, 3W/4W/5W Hauls & Economy
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            <RecordCard
              title="Best Bowling Figures (Match)"
              subtitle="Highest wickets in a single match"
              icon={Target}
              accentClass="bg-purple-50/60"
              badgeBgClass="bg-purple-100 text-purple-700"
              valueColorClass="text-purple-700"
              items={records.bestBowlingFigures.map((r, i) => ({
                key: `bbf-${r.matchId}-${r.playerId}-${i}`,
                primary: r.playerName,
                secondary: `${r.teamName} vs ${r.opponentName}`,
                meta: `${formatOversFromBalls(r.ballsBowled)} ov • ${r.maidens} M • Econ ${r.economy.toFixed(2)}`,
                image: r.playerImage,
                value: `${r.wickets}/${r.runsConceded}`,
                subValue: 'wkts/runs',
                onClick: handlePlayerSafeClick(r.playerId, r.teamId),
              }))}
            />

            <RecordCard
              title="Most Maidens"
              subtitle="Bowlers with most maiden overs"
              icon={Shield}
              accentClass="bg-indigo-50/60"
              badgeBgClass="bg-indigo-100 text-indigo-700"
              valueColorClass="text-indigo-700"
              items={records.mostMaidens.map(p => ({
                key: `mm-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${formatOversFromBalls(p.ballsBowled)} ov • ${p.wickets} wkts`,
                image: p.playerImage,
                value: p.maidens,
                subValue: p.maidens === 1 ? 'maiden' : 'maidens',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No maiden overs recorded yet."
            />

            <RecordCard
              title="Most 3+ Wicket Hauls"
              subtitle="Matches with 3 or more wickets"
              icon={Crosshair}
              accentClass="bg-fuchsia-50/60"
              badgeBgClass="bg-fuchsia-100 text-fuchsia-700"
              valueColorClass="text-fuchsia-700"
              items={records.mostThreePlusWickets.map(p => ({
                key: `m3w-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `Best: ${p.bestWickets}/${p.bestRuns} • Total: ${p.wickets} wkts`,
                image: p.playerImage,
                value: p.threeWickets,
                subValue: p.threeWickets === 1 ? 'match' : 'matches',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No 3+ wicket hauls recorded yet."
            />

            {records.mostFourPlusWickets.length > 0 && (
              <RecordCard
                title="Most 4+ Wicket Hauls"
                subtitle="Matches with 4 or more wickets"
                icon={Crosshair}
                accentClass="bg-purple-50/70"
                badgeBgClass="bg-purple-200 text-purple-800"
                valueColorClass="text-purple-800"
                items={records.mostFourPlusWickets.map(p => ({
                  key: `m4w-${p.playerId}`,
                  primary: p.playerName,
                  secondary: p.teamName,
                  meta: `Best: ${p.bestWickets}/${p.bestRuns} • Total: ${p.wickets} wkts`,
                  image: p.playerImage,
                  value: p.fourWickets,
                  subValue: p.fourWickets === 1 ? 'match' : 'matches',
                  onClick: handlePlayerSafeClick(p.playerId, p.teamId),
                }))}
              />
            )}

            {records.mostFivePlusWickets.length > 0 && (
              <RecordCard
                title="Most 5+ Wicket Hauls"
                subtitle="Matches with 5 or more wickets"
                icon={Trophy}
                accentClass="bg-amber-50/70"
                badgeBgClass="bg-amber-100 text-amber-800"
                valueColorClass="text-amber-700"
                items={records.mostFivePlusWickets.map(p => ({
                  key: `m5w-${p.playerId}`,
                  primary: p.playerName,
                  secondary: p.teamName,
                  meta: `Best: ${p.bestWickets}/${p.bestRuns} • Total: ${p.wickets} wkts`,
                  image: p.playerImage,
                  value: p.fiveWickets,
                  subValue: p.fiveWickets === 1 ? 'match' : 'matches',
                  onClick: handlePlayerSafeClick(p.playerId, p.teamId),
                }))}
              />
            )}

            <RecordCard
              title="Best Economy Rate"
              subtitle="Lowest runs per over (min. 2 overs)"
              icon={Gauge}
              accentClass="bg-teal-50/60"
              badgeBgClass="bg-teal-100 text-teal-700"
              valueColorClass="text-teal-700"
              items={records.bestEconomies.map(p => ({
                key: `becon-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${formatOversFromBalls(p.ballsBowled)} ov • ${p.runsConceded} runs • ${p.wickets} wkts`,
                image: p.playerImage,
                value: p.economy.toFixed(2),
                subValue: 'econ',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="Needs bowlers with min. 2 overs bowled."
            />

            <RecordCard
              title="Best Bowling Average"
              subtitle="Lowest runs per wicket (min. 2 wickets)"
              icon={BarChart3}
              accentClass="bg-sky-50/60"
              badgeBgClass="bg-sky-100 text-sky-700"
              valueColorClass="text-sky-700"
              items={records.bestBowlingAverages.map(p => ({
                key: `bwlavg-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                meta: `${p.wickets} wkts • ${p.runsConceded} runs conceded`,
                image: p.playerImage,
                value: p.average.toFixed(2),
                subValue: 'avg',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="Needs bowlers with min. 2 wickets."
            />

            <RecordCard
              title="Most Expensive Bowling Spell"
              subtitle="Highest runs conceded in a match"
              icon={AlertTriangle}
              accentClass="bg-rose-50/60"
              badgeBgClass="bg-rose-100 text-rose-700"
              valueColorClass="text-rose-600"
              items={records.mostExpensiveSpells.map((r, i) => ({
                key: `mes-${r.matchId}-${r.playerId}-${i}`,
                primary: r.playerName,
                secondary: `${r.teamName} vs ${r.opponentName}`,
                meta: `${formatOversFromBalls(r.ballsBowled)} ov • ${r.wickets} wkts • Econ ${r.economy.toFixed(2)}`,
                image: r.playerImage,
                value: `${r.runsConceded}`,
                subValue: 'runs',
                onClick: handlePlayerSafeClick(r.playerId, r.teamId),
              }))}
            />
          </div>
        </section>
      )}

      {/* SPECIAL RECORDS */}
      {showSection('special') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2.5 px-1">
            <div className="p-2 bg-yellow-100 text-yellow-700 rounded-xl">
              <Award size={18} />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg uppercase tracking-tight text-slate-900 leading-none">
                Special & Fielding Records
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                Man of the Match & Catches
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            <RecordCard
              title="Most Man of the Match"
              subtitle="Top match-winning performers"
              icon={Award}
              accentClass="bg-yellow-50/70"
              badgeBgClass="bg-yellow-100 text-yellow-700"
              valueColorClass="text-yellow-700"
              items={records.mostManOfTheMatch.map(p => ({
                key: `mom-${p.playerId}`,
                primary: p.playerName,
                secondary: p.teamName,
                image: p.playerImage,
                value: p.count,
                subValue: p.count === 1 ? 'award' : 'awards',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No Man of the Match awards assigned yet."
            />

            <RecordCard
              title="Most Catches (Fielding)"
              subtitle="Parsed from scorecard dismissal details"
              icon={Hand}
              accentClass="bg-emerald-50/60"
              badgeBgClass="bg-emerald-100 text-emerald-700"
              valueColorClass="text-emerald-700"
              items={records.mostCatches.map((p, i) => ({
                key: `cat-${p.playerId || p.playerName}-${i}`,
                primary: p.playerName,
                secondary: p.teamName,
                image: p.playerImage,
                value: p.count,
                subValue: p.count === 1 ? 'catch' : 'catches',
                onClick: handlePlayerSafeClick(p.playerId, p.teamId),
              }))}
              emptyText="No caught dismissals recorded yet."
            />
          </div>
        </section>
      )}
    </div>
  );
};
