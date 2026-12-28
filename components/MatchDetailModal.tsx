import React, { useState } from 'react';
import { Match, Team, MatchStatus } from '../types';
import { X, Calendar, MapPin, Clock, Users, User, Trophy, MessageSquareText } from 'lucide-react';
import { getMatchResultInfo } from '../utils/matchResultHelper';

interface Props {
  match: Match;
  teamA: Team;
  teamB: Team;
  onClose: () => void;
  onPlayerClick?: (playerId: string, teamId: string) => void;
}

export const MatchDetailModal: React.FC<Props> = ({ match, teamA, teamB, onClose, onPlayerClick }) => {
  const [activeInnings, setActiveInnings] = useState<'A' | 'B'>('A');
  const resultInfo = getMatchResultInfo(match, teamA, teamB);

  const renderInnings = (teamKey: 'A' | 'B') => {
    const battingTeam = teamKey === 'A' ? teamA : teamB;
    const bowlingTeam = teamKey === 'A' ? teamB : teamA;
    
    const battingInnings = (match.scorecard && match.scorecard[teamKey]) || { batting: [], bowling: [], extras: { wide: 0, noBall: 0, bye: 0, legBye: 0 } };
    const otherKey = teamKey === 'A' ? 'B' : 'A';
    const bowlingInnings = (match.scorecard && match.scorecard[otherKey]);
    const bowlingStats = bowlingInnings?.bowling || [];
    
    const ex = battingInnings.extras || { wide: 0, noBall: 0, bye: 0, legBye: 0 };
    const totalExtras = (Number(ex.wide) || 0) + (Number(ex.noBall) || 0) + (Number(ex.bye) || 0) + (Number(ex.legBye) || 0);
    const scoreSummary = teamKey === 'A' ? match.scoreA : match.scoreB;

    return (
      <div className="space-y-4 sm:space-y-5 animate-fade-in-up">
        {/* Batting Table - Fixed Layout for Zero Scroll */}
        <div>
          <h4 className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Batting: {battingTeam.name}</h4>
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 overflow-hidden shadow-sm w-full">
            <table className="w-full text-left text-[10px] sm:text-sm table-fixed">
              <thead className="bg-slate-50 text-[8px] sm:text-[9px] font-black text-slate-400 uppercase">
                <tr>
                  <th className="px-2 py-3 sm:px-5 w-auto">Batsman</th>
                  <th className="px-0.5 py-3 text-center w-8 sm:w-12">R</th>
                  <th className="px-0.5 py-3 text-center w-8 sm:w-12">B</th>
                  <th className="px-0.5 py-3 text-center w-6 sm:w-10">4s</th>
                  <th className="px-0.5 py-3 text-center w-6 sm:w-10">6s</th>
                  <th className="px-1 py-3 text-right w-11 sm:w-20">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {battingInnings.batting.map((b) => (
                  <tr key={b.playerId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-2 py-3 sm:px-5 truncate">
                      <div className="font-bold text-slate-900 truncate">{b.playerName}</div>
                      <div className="text-[7px] sm:text-[9px] text-slate-400 font-bold uppercase tracking-tight truncate">
                          {b.isOut ? (b.dismissal || 'Out') : 'Not Out'}
                      </div>
                    </td>
                    <td className="px-0.5 py-3 text-center font-black text-slate-900">{b.runs}</td>
                    <td className="px-0.5 py-3 text-center text-slate-400">{b.balls}</td>
                    <td className="px-0.5 py-3 text-center text-slate-300">{b.fours}</td>
                    <td className="px-0.5 py-3 text-center text-slate-300">{b.sixes}</td>
                    <td className="px-1 py-3 text-right font-mono font-bold text-emerald-600">
                      {b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50/50 font-black border-t">
                {/* Extras Row - Aligned with R column */}
                <tr className="border-b border-slate-100">
                  <td className="px-2 py-2 sm:px-5 font-bold text-slate-400 uppercase text-[8px] sm:text-[9px]">
                    Extras
                  </td>
                  <td className="px-0.5 py-2 text-center font-bold text-slate-600 text-[10px] sm:text-sm">
                    {totalExtras}
                  </td>
                  <td colSpan={4} className="px-2 py-2 text-left text-[7px] sm:text-[9px] text-slate-300 font-normal lowercase tracking-tight">
                    (w {ex.wide}, nb {ex.noBall}, b {ex.bye}, lb {ex.legBye})
                  </td>
                </tr>
                {/* Total Row */}
                <tr className="bg-emerald-50/30">
                  <td className="px-2 py-3 sm:px-5 truncate">
                    <span className="text-emerald-800 uppercase tracking-widest text-[8px] sm:text-[10px]">Total Score</span>
                  </td>
                  <td className="px-0.5 py-3 text-center text-base sm:text-2xl font-black text-emerald-700">{scoreSummary.runs}/{scoreSummary.wickets}</td>
                  <td className="px-2 py-3 text-right text-[8px] sm:text-[10px] font-black text-emerald-600 uppercase" colSpan={4}>({scoreSummary.overs})</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Bowling Table - Fixed Layout for Zero Scroll */}
        <div>
          <h4 className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Bowling: {bowlingTeam.name}</h4>
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 overflow-hidden shadow-sm w-full">
            <table className="w-full text-left text-[10px] sm:text-sm table-fixed">
              <thead className="bg-slate-50 text-[8px] sm:text-[9px] font-black text-slate-400 uppercase">
                <tr>
                  <th className="px-2 py-3 sm:px-5 w-auto">Bowler</th>
                  <th className="px-0.5 py-3 text-center w-10 sm:w-12">O</th>
                  <th className="px-0.5 py-3 text-center w-6 sm:w-10">M</th>
                  <th className="px-0.5 py-3 text-center w-8 sm:w-12">R</th>
                  <th className="px-0.5 py-3 text-center w-8 sm:w-12">W</th>
                  <th className="px-1 py-3 text-right w-11 sm:w-20">Eco</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {bowlingStats.map((bw) => (
                  <tr key={bw.playerId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-2 py-3 sm:px-5 font-bold text-slate-800 truncate">{bw.playerName}</td>
                    <td className="px-0.5 py-3 text-center font-mono">{bw.overs}</td>
                    <td className="px-0.5 py-3 text-center font-bold text-slate-900">{bw.maidens || 0}</td>
                    <td className="px-0.5 py-3 text-center text-slate-600">{bw.runsConceded}</td>
                    <td className="px-0.5 py-3 text-center font-black text-blue-600">{bw.wickets}</td>
                    <td className="px-1 py-3 text-right font-mono text-slate-400">
                      {bw.ballsBowled > 0 ? (bw.runsConceded / (bw.ballsBowled / 6)).toFixed(1) : '0.0'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderSquadColumn = (team: Team, accentClass: string, badgeBgClass: string) => {
    const players = team?.players || [];
    return (
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col min-w-0">
        {/* Team Header */}
        <div className={`p-2.5 sm:p-4 border-b border-slate-100 ${accentClass}`}>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
              {team?.logo ? (
                <img src={team.logo} alt={team.name} className="w-full h-full object-cover" />
              ) : (
                <span className="font-black text-xs sm:text-base text-slate-400 uppercase">{team?.name?.[0] || 'T'}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-black text-[11px] sm:text-sm text-slate-900 truncate uppercase tracking-tight" title={team?.name}>
                {team?.name}
              </h4>
              <span className={`inline-flex items-center gap-1 text-[8px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full mt-0.5 ${badgeBgClass}`}>
                <Users size={9} /> {players.length} Players
              </span>
            </div>
          </div>
        </div>

        {/* Squad Player List */}
        <div className="p-2 sm:p-3 space-y-1.5 sm:space-y-2 flex-1">
          {players.length > 0 ? (
            players.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onPlayerClick && team?.id && onPlayerClick(p.id, team.id)}
                className="w-full flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2.5 rounded-xl bg-slate-50/70 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-300 transition-all text-left group min-w-0"
              >
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <User size={13} className="text-slate-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[10px] sm:text-xs text-slate-800 truncate leading-tight group-hover:text-emerald-700">
                    <span className="text-slate-400 font-mono mr-1 text-[9px] sm:text-[10px]">{idx + 1}.</span>
                    {p.name}
                  </p>
                  <p className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-wider truncate mt-0.5">
                    {p.role}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-8 px-2">
              <p className="text-[9px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">No players added yet</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-[70] p-0 sm:p-4">
      <div className="bg-slate-50 sm:rounded-[2.5rem] shadow-2xl w-full h-full sm:h-[90vh] max-w-3xl flex flex-col overflow-hidden">
        <div className="px-4 py-4 sm:px-8 sm:py-6 border-b bg-white sticky top-0 z-10 flex justify-between items-center">
           <div className="min-w-0 pr-2">
               <h3 className="font-black text-xs sm:text-xl uppercase tracking-tighter truncate text-slate-900 leading-tight">
                   {teamA?.name} <span className="text-slate-300 mx-1">VS</span> {teamB?.name}
               </h3>
               <div className="flex items-center gap-2 text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                 <span className="flex items-center gap-1"><Calendar size={10} className="text-emerald-500"/> {match.date}</span>
                 <span className="flex items-center gap-1"><MapPin size={10} className="text-emerald-500"/> {match.venue}</span>
               </div>
           </div>
           <button onClick={onClose} className="p-2.5 sm:p-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 transition-colors shrink-0"><X size={18}/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-8">
            {match.status === MatchStatus.SCHEDULED ? (
                <div className="space-y-3 sm:space-y-5 animate-fade-in-up">
                    {/* Upcoming Match Info Banner */}
                    <div className="bg-white rounded-2xl border border-slate-100 px-3.5 py-2.5 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[9px] sm:text-[10px] font-black uppercase tracking-widest">
                                Upcoming • Team Squads
                            </span>
                            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">
                                {match.groupStage} • {match.totalOvers} Overs
                            </span>
                        </div>
                        {match.time && (
                            <span className="flex items-center gap-1 text-[10px] sm:text-xs font-bold text-slate-600">
                                <Clock size={12} className="text-emerald-500" /> {match.time}
                            </span>
                        )}
                    </div>

                    {/* Side-by-Side Squads for Both Teams */}
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-5 items-start">
                        {renderSquadColumn(teamA, 'bg-emerald-50/60', 'bg-emerald-100 text-emerald-700')}
                        {renderSquadColumn(teamB, 'bg-blue-50/60', 'bg-blue-100 text-blue-700')}
                    </div>
                </div>
            ) : (
                <>
                  {resultInfo && (
                    <div
                      className={`mb-4 rounded-2xl p-3.5 sm:p-4 border flex flex-col gap-2 ${
                        resultInfo.isTie
                          ? 'bg-blue-50 border-blue-200 text-blue-800'
                          : resultInfo.isAbandoned
                          ? 'bg-slate-100 border-slate-200 text-slate-700'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-tight">
                          <Trophy size={16} className="shrink-0" />
                          <span>{resultInfo.fullText}</span>
                        </div>
                        {resultInfo.isManual && (
                          <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 border border-current/20">
                            Committee Decision
                          </span>
                        )}
                      </div>
                      {resultInfo.note && (
                        <div className="bg-white/80 rounded-xl px-3 py-2 border border-current/10 text-[11px] sm:text-xs text-slate-700 flex items-start gap-2">
                          <MessageSquareText size={14} className="shrink-0 mt-0.5 text-amber-600" />
                          <div>
                            <span className="font-bold text-slate-900 mr-1">Committee Note:</span>
                            <span className="whitespace-pre-wrap">{resultInfo.note}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex gap-1.5 p-1 bg-slate-200/50 rounded-xl sm:rounded-2xl mb-6">
                      <button onClick={()=>setActiveInnings('A')} className={`flex-1 py-3 rounded-lg sm:rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest transition-all truncate px-1 ${activeInnings==='A' ? 'bg-white shadow-md text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}>
                          {teamA.name} <span className="ml-1 opacity-50">{match.scoreA.runs}/{match.scoreA.wickets}</span>
                      </button>
                      <button onClick={()=>setActiveInnings('B')} className={`flex-1 py-3 rounded-lg sm:rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest transition-all truncate px-1 ${activeInnings==='B' ? 'bg-white shadow-md text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}>
                          {teamB.name} <span className="ml-1 opacity-50">{match.scoreB.runs}/{match.scoreB.wickets}</span>
                      </button>
                  </div>
                  {renderInnings(activeInnings)}
                </>
            )}
        </div>
        <div className="px-6 py-3 bg-white border-t border-slate-100 text-center">
             <p className="text-[7px] font-black text-slate-300 uppercase tracking-[0.5em]">
               {match.status === MatchStatus.SCHEDULED ? 'Upcoming Match Squads' : 'Live Match Analytics'}
             </p>
        </div>
      </div>
    </div>
  );
};