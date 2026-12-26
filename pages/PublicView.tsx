import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { getTeams, getTournament, subscribeToMatches, subscribeToTournament, subscribeToRegistrations } from '../services/storageService';
import { calculateTable } from '../utils/statsHelper';
import { Match, Team, Tournament, TableRow, MatchStatus, Player, PlayerRegistration } from '../types';
import { MatchCard } from '../components/MatchCard';
import { LiveDetailedCard } from '../components/LiveDetailedCard';
import { MatchDetailModal } from '../components/MatchDetailModal';
import { PlayerDetailModal } from '../components/PlayerDetailModal';
import { Trophy, Activity, BarChart3, Shield, Loader2, AlertCircle, Layers, Star, User, Calendar, ChevronRight, Award, Coffee, Zap, X, CheckCircle2, XCircle, MinusCircle, UserPlus, Clock, Timer, Users, Building2, ChevronDown, Download, Flame } from 'lucide-react';
import { Layout } from '../components/Layout';
import { PlayerRegistrationModal } from '../components/PlayerRegistrationModal';
import { CommitteeModal } from '../components/CommitteeModal';
import { SponsoredAdTicker } from '../components/SponsoredAdTicker';
import { PublicRegistrationsModal } from '../components/PublicRegistrationsModal';
import { SeasonDropdown } from '../components/SeasonDropdown';
import { RecordsTab } from '../components/RecordsTab';

interface TopBatsman {
  id: string;
  name: string;
  runs: number;
  team: string;
  teamId: string;
  image?: string;
}

interface TopBowler {
  id: string;
  name: string;
  wickets: number;
  team: string;
  teamId: string;
  image?: string;
}

// Sub-component for Team Match History Modal
const TeamMatchesModal = ({ team, matches, teams, stats, onClose }: { team: Team, matches: Match[], teams: Team[], stats?: TableRow, onClose: () => void }) => {
    const teamMatches = matches.filter(m => (m.teamAId === team.id || m.teamBId === team.id) && m.status === MatchStatus.COMPLETED);

    return (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-fade-in">
            <div className="bg-white rounded-[2rem] sm:rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up border border-white/20">
                <div className="p-6 sm:p-8 border-b bg-slate-50">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Team Dashboard</p>
                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tighter">{team.name}</h3>
                        </div>
                        <button onClick={onClose} className="p-3 bg-white hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors shadow-sm"><X size={20}/></button>
                    </div>

                    {/* Team Summary Header Stats */}
                    {stats && (
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-white p-3 rounded-2xl border border-slate-200/60 shadow-inner">
                            <div className="text-center py-2 px-1 border-r border-slate-100 last:border-0">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">P</p>
                                <p className="text-sm font-black text-slate-900">{stats.played}</p>
                            </div>
                            <div className="text-center py-2 px-1 border-r border-slate-100 last:border-0">
                                <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">W</p>
                                <p className="text-sm font-black text-emerald-600">{stats.won}</p>
                            </div>
                            <div className="text-center py-2 px-1 border-r border-slate-100 last:border-0">
                                <p className="text-[8px] font-black text-red-400 uppercase tracking-widest mb-1">L</p>
                                <p className="text-sm font-black text-red-500">{stats.lost}</p>
                            </div>
                            <div className="text-center py-2 px-1 border-r border-slate-100 last:border-0">
                                <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mb-1">T</p>
                                <p className="text-sm font-black text-blue-500">{stats.tied}</p>
                            </div>
                            <div className="text-center py-2 px-1 border-r border-slate-100 last:border-0">
                                <p className="text-[8px] font-black text-orange-400 uppercase tracking-widest mb-1">Pts</p>
                                <p className="text-sm font-black text-slate-900">{stats.points}</p>
                            </div>
                            <div className="text-center py-2 px-1">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">NRR</p>
                                <p className="text-[10px] font-mono font-bold text-slate-700">{stats.nrr.toFixed(3)}</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 sm:p-6 max-h-[50vh] overflow-y-auto custom-scrollbar">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2 px-1">
                        <Activity size={10} className="text-emerald-500" /> Match History
                    </p>
                    {teamMatches.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 italic">No matches completed yet.</div>
                    ) : (
                        <div className="space-y-4">
                            {teamMatches.map(m => {
                                const isWinner = m.winnerId === team.id;
                                const isTied = m.winnerId === 'TIED' || (m.scoreA.runs === m.scoreB.runs && m.scoreA.runs > 0);
                                
                                const teamA = teams.find(t => t.id === m.teamAId);
                                const teamB = teams.find(t => t.id === m.teamBId);
                                
                                return (
                                    <div key={m.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 relative overflow-hidden group">
                                        <div className={`absolute top-0 left-0 w-1.5 h-full ${isWinner ? 'bg-emerald-500' : isTied ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                                        
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-2">
                                                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${isWinner ? 'bg-emerald-100 text-emerald-700' : isTied ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                                                    {isWinner ? 'WON' : isTied ? 'TIED' : 'LOST'}
                                                </span>
                                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{m.date}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-400">
                                                {isWinner ? <CheckCircle2 size={14}/> : isTied ? <MinusCircle size={14}/> : <XCircle size={14}/>}
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex justify-between items-center">
                                                <span className={`text-xs font-bold truncate pr-2 ${m.teamAId === team.id ? 'text-slate-900' : 'text-slate-500'}`}>
                                                    {teamA?.name || 'Team A'}
                                                </span>
                                                <span className="text-xs font-mono font-black text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-100">
                                                    {m.scoreA.runs}/{m.scoreA.wickets}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className={`text-xs font-bold truncate pr-2 ${m.teamBId === team.id ? 'text-slate-900' : 'text-slate-500'}`}>
                                                    {teamB?.name || 'Team B'}
                                                </span>
                                                <span className="text-xs font-mono font-black text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-100">
                                                    {m.scoreB.runs}/{m.scoreB.wickets}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                <div className="p-6 bg-slate-50 border-t text-center text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">
                    Tournament Stats
                </div>
            </div>
        </div>
    );
};

export const PublicView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const cachedTourneyName = id ? (localStorage.getItem(`tourney_name_${id}`) || '') : '';
  const cachedTourneyLogo = id ? (localStorage.getItem(`tourney_logo_${id}`) || '') : '';

  const [tournament, setTournament] = useState<Tournament | undefined>();
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [groupedTables, setGroupedTables] = useState<Record<string, TableRow[]>>({});
  const [activeTab, setActiveTab] = useState<'matches' | 'table' | 'squads' | 'stats' | 'records' | 'awards'>('matches');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedPlayerInfo, setSelectedPlayerInfo] = useState<{ player: Player, team: Team } | null>(null);
  const [selectedTeamForDetails, setSelectedTeamForDetails] = useState<Team | null>(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showCommitteeModal, setShowCommitteeModal] = useState(false);

  // Registrations state for public directory
  const [registrations, setRegistrations] = useState<PlayerRegistration[]>([]);
  const [showPublicRegModal, setShowPublicRegModal] = useState(false);
  const [publicRegInitialFilter, setPublicRegInitialFilter] = useState<'all' | 'pending' | 'approved'>('all');

  // Real-time registrations listener
  useEffect(() => {
    if (!id) return;
    const unsubscribe = subscribeToRegistrations(id, (regs) => {
      setRegistrations(regs || []);
    });
    return () => unsubscribe();
  }, [id]);

  // Real-time Tournament subscription (sponsored ads, committee, registration status, timer etc.)
  useEffect(() => {
    if (!id) return;
    const unsubscribe = subscribeToTournament(id, (t) => {
      if (!t) {
        setError("Tournament not found.");
        setLoading(false);
        return;
      }
      setTournament(t);
      if (t.name) localStorage.setItem(`tourney_name_${id}`, t.name);
      if (t.logo) localStorage.setItem(`tourney_logo_${id}`, t.logo);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [id]);

  useEffect(() => {
    const loadTeamsData = async () => {
        if (!id) return;
        try {
            const tm = await getTeams(id);
            setTeams(tm || []);
        } catch (e) {
            console.error(e);
        }
    };
    loadTeamsData();
  }, [id]);

  useEffect(() => {
      if (!id) return;
      const unsubscribe = subscribeToMatches(id, (updatedMatches) => {
          const validMatches = updatedMatches || [];
          setMatches(validMatches);
          const tableData = calculateTable(teams, validMatches);
          setGroupedTables(tableData);
          if (selectedMatch) {
              const current = validMatches.find(m => m.id === selectedMatch.id);
              if (current) setSelectedMatch(current);
          }
      });
      return () => unsubscribe();
  }, [id, teams, selectedMatch?.id]); 

  const handlePlayerClick = (playerId: string, teamId: string) => {
      const team = teams.find(t => t.id === teamId);
      const player = team?.players?.find(p => p.id === playerId);
      if (player && team) {
          setSelectedPlayerInfo({ player, team });
      }
  };

  const handleTeamClickInTable = (teamId: string) => {
      const team = teams.find(t => t.id === teamId);
      if (team) {
          setSelectedTeamForDetails(team);
      }
  };

  const selectedTeamStats = useMemo(() => {
      if (!selectedTeamForDetails) return undefined;
      for (const groupRows of Object.values(groupedTables) as TableRow[][]) {
          const row = groupRows.find(r => r.teamId === selectedTeamForDetails.id);
          if (row) return row;
      }
      return undefined;
  }, [selectedTeamForDetails, groupedTables]);

  const topStats = useMemo(() => {
    const battingStats: Record<string, TopBatsman> = {};
    const bowlingStats: Record<string, TopBowler> = {};

    matches.forEach(m => {
        if (!m.scorecard) return;
        const teamAMap = teams.find(t => t.id === m.teamAId);
        const teamBMap = teams.find(t => t.id === m.teamBId);

        if (m.scorecard.A && teamAMap) {
            (m.scorecard.A.batting || []).forEach(p => {
                const player = teamAMap.players?.find(pl => pl.id === p.playerId);
                if (!player) return; 
                if (!battingStats[p.playerId]) battingStats[p.playerId] = { id: p.playerId, name: player.name, runs: 0, team: teamAMap.name, teamId: teamAMap.id, image: player.image };
                battingStats[p.playerId].runs += (p.runs || 0);
            });
            (m.scorecard.A.bowling || []).forEach(p => {
                const player = teamAMap.players?.find(pl => pl.id === p.playerId);
                if (!player) return;
                if (!bowlingStats[p.playerId]) bowlingStats[p.playerId] = { id: p.playerId, name: player.name, wickets: 0, team: teamAMap.name, teamId: teamAMap.id, image: player.image };
                bowlingStats[p.playerId].wickets += (p.wickets || 0);
            });
        }
        if (m.scorecard.B && teamBMap) {
            (m.scorecard.B.batting || []).forEach(p => {
                const player = teamBMap.players?.find(pl => pl.id === p.playerId);
                if (!player) return;
                if (!battingStats[p.playerId]) battingStats[p.playerId] = { id: p.playerId, name: player.name, runs: 0, team: teamBMap.name, teamId: teamBMap.id, image: player.image };
                battingStats[p.playerId].runs += (p.runs || 0);
            });
            (m.scorecard.B.bowling || []).forEach(p => {
                const player = teamBMap.players?.find(pl => pl.id === p.playerId);
                if (!player) return;
                if (!bowlingStats[p.playerId]) bowlingStats[p.playerId] = { id: p.playerId, name: player.name, wickets: 0, team: teamBMap.name, teamId: teamBMap.id, image: player.image };
                bowlingStats[p.playerId].wickets += (p.wickets || 0);
            });
        }
    });

    return {
        topBatsmen: (Object.values(battingStats) as TopBatsman[]).sort((a,b) => b.runs - a.runs).slice(0, 10),
        topBowlers: (Object.values(bowlingStats) as TopBowler[]).sort((a,b) => b.wickets - a.wickets).slice(0, 10)
    };
  }, [matches, teams]);

  const sortedMatches = useMemo<{ upcoming: Match[], live: Match[], results: Match[] }>(() => {
      const upcoming = matches.filter(m => m.status === MatchStatus.SCHEDULED).sort((a, b) => {
          const dtA = new Date(`${a.date} ${a.time}`).getTime();
          const dtB = new Date(`${b.date} ${b.time}`).getTime();
          return dtA - dtB;
      });
      const live = matches.filter(m => m.status === MatchStatus.LIVE);
      const results = matches.filter(m => m.status === MatchStatus.COMPLETED || m.status === MatchStatus.ABANDONED).sort((a, b) => {
          const dtA = new Date(`${a.date} ${a.time}`).getTime();
          const dtB = new Date(`${b.date} ${b.time}`).getTime();
          return dtB - dtA;
      });
      return { upcoming, live, results };
  }, [matches]);

  const awardPlayers = useMemo(() => {
    if (!tournament?.seriesAwards) return null;
    const findP = (id: string) => {
      for(let t of teams) {
        const p = t.players?.find(pl => pl.id === id);
        if(p) return { player: p, team: t };
      }
      return null;
    };
    return {
      champion: teams.find(t => t.id === tournament.seriesAwards?.championTeamId),
      runnersUp: teams.find(t => t.id === tournament.seriesAwards?.runnersUpTeamId),
      mos: findP(tournament.seriesAwards?.playerOfSeries || ''),
      bestBat: findP(tournament.seriesAwards?.bestBatsman || ''),
      bestBowl: findP(tournament.seriesAwards?.bestBowler || '')
    };
  }, [tournament, teams]);

  const AwardCard = ({ title, playerInfo, teamInfo, icon: Icon, colorClass }: any) => {
    if (!playerInfo && !teamInfo) return null;
    return (
      <div className={`relative group overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br ${colorClass} p-6 sm:p-8 text-white shadow-2xl transition-all hover:scale-[1.03] animate-fade-in-up`}>
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Icon size={120} />
          </div>
          <div className="relative z-10">
              <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-2">{title}</p>
              <div className="flex items-center gap-4 sm:gap-6">
                  <div className="w-20 h-20 sm:w-32 sm:h-32 rounded-2xl sm:rounded-3xl bg-white/20 border-4 border-white/30 overflow-hidden shadow-2xl shrink-0">
                      {playerInfo?.player?.image || teamInfo?.logo ? (
                          <img src={playerInfo?.player?.image || teamInfo?.logo} className="w-full h-full object-cover" alt="Awardee" />
                      ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl sm:text-4xl font-black text-white/40">
                              {(playerInfo?.player?.name || teamInfo?.name || "?")[0]}
                          </div>
                      )}
                  </div>
                  <div className="min-w-0">
                      <h4 className="text-xl sm:text-4xl font-black uppercase tracking-tighter leading-tight mb-1 truncate">
                          {playerInfo?.player?.name || teamInfo?.name}
                      </h4>
                      <p className="text-xs font-bold opacity-80 uppercase tracking-widest truncate">
                          {playerInfo?.team?.name || teamInfo?.group || "Tournament Star"}
                      </p>
                      {playerInfo?.player?.role && (
                        <span className="inline-block mt-2 px-2.5 py-1 bg-white/10 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-widest border border-white/10">
                            {playerInfo.player.role}
                        </span>
                      )}
                  </div>
              </div>
          </div>
      </div>
    );
  };

  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Timer calculation
  const regTimer = useMemo(() => {
    if (!tournament?.registrationEndDate && !tournament?.registrationStartDate) return null;

    const startMs = tournament.registrationStartDate ? new Date(tournament.registrationStartDate).getTime() : 0;
    const endMs = tournament.registrationEndDate ? new Date(tournament.registrationEndDate).getTime() : 0;

    if (startMs && currentTime < startMs) {
      const diff = Math.max(0, startMs - currentTime);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      return { status: 'upcoming', label: 'রেজিস্ট্রেশন শুরু হতে বাকি', days, hours, minutes, seconds };
    }

    if (endMs) {
      if (currentTime > endMs) {
        return { status: 'ended', label: 'রেজিস্ট্রেশনের সময় শেষ হয়েছে', days: 0, hours: 0, minutes: 0, seconds: 0 };
      }
      const diff = Math.max(0, endMs - currentTime);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      return { status: 'active', label: 'রেজিস্ট্রেশন শেষ হতে বাকি', days, hours, minutes, seconds };
    }

    return null;
  }, [tournament, currentTime]);

  if (error) return (
    <Layout>
      <div className="flex flex-col items-center justify-center pt-20 text-slate-500">
        <AlertCircle size={48} className="text-red-400 mb-4"/>
        <h2>Oops! {error}</h2>
      </div>
    </Layout>
  );

  if (loading || !tournament) {
    const displayTitle = cachedTourneyName || 'Tournament';
    return (
      <Layout logo={cachedTourneyLogo} title={displayTitle}>
        <div className="flex flex-col items-center justify-center mt-20 sm:mt-24 gap-4 text-center px-4 animate-fade-in">
          {cachedTourneyLogo ? (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-emerald-500 p-0.5 shadow-md flex items-center justify-center bg-white">
              <img src={cachedTourneyLogo} alt="Logo" className="w-full h-full object-cover rounded-full" />
            </div>
          ) : (
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100">
              <Trophy size={30} className="text-yellow-500" />
            </div>
          )}
          <Loader2 className="animate-spin text-emerald-600" size={36}/>
          <div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-800 tracking-tight">
              {displayTitle}
            </h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
              লোড হচ্ছে, অপেক্ষা করুন...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  const isRegOpen = tournament.isRegistrationOpen !== false && regTimer?.status !== 'ended' && regTimer?.status !== 'upcoming';

  return (
    <Layout 
      logo={tournament.logo}
      title={tournament.name}
      rightAction={
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Season Dropdown (Placed before About Committee) */}
          {tournament.seasons && tournament.seasons.enabled !== false && tournament.seasons.items && tournament.seasons.items.length > 0 && (
            <SeasonDropdown config={tournament.seasons} currentTournamentId={tournament.id} />
          )}

          {tournament.isCommitteeVisible && (
            <button
              onClick={() => setShowCommitteeModal(true)}
              className="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 hover:text-white font-extrabold px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 shadow transition-all active:scale-95 border border-emerald-600 shrink-0"
              title="About Committee"
            >
              <Users size={15} className="shrink-0 text-emerald-300" />
              <span className="hidden xs:inline">About Committee</span>
              <span className="xs:hidden">Committee</span>
            </button>
          )}

          {tournament.isRegistrationOpen !== false && regTimer?.status !== 'ended' ? (
            <button
              onClick={() => {
                if (regTimer?.status === 'upcoming') {
                  alert('রেজিস্ট্রেশন এখনো শুরু হয়নি!');
                  return;
                }
                setShowRegistrationModal(true);
              }}
              className={`${
                regTimer?.status === 'upcoming' 
                  ? 'bg-slate-200 text-slate-600 hover:bg-slate-300 border-slate-300' 
                  : 'bg-yellow-400 hover:bg-yellow-300 text-slate-900 border-yellow-300'
              } font-extrabold px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 shadow transition-all active:scale-95 border shrink-0`}
              title="Register as a Player"
            >
              <UserPlus size={15} className="shrink-0" />
              <span>{regTimer?.status === 'upcoming' ? 'Upcoming' : 'Register'}</span>
            </button>
          ) : undefined}
        </div>
      }
    >
      {/* Registration Countdown Banner */}
      {regTimer && tournament.isRegistrationOpen !== false && (
        <div className={`mb-6 p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 ${
          regTimer.status === 'active' 
            ? 'bg-gradient-to-r from-emerald-900 to-slate-900 border-emerald-700 text-white' 
            : regTimer.status === 'upcoming'
            ? 'bg-gradient-to-r from-blue-900 to-slate-900 border-blue-700 text-white'
            : 'bg-slate-100 border-slate-200 text-slate-600'
        }`}>
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className={`p-2.5 rounded-xl shrink-0 ${
              regTimer.status === 'active' ? 'bg-emerald-500/20 text-emerald-300' : regTimer.status === 'upcoming' ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-200 text-slate-500'
            }`}>
              <Timer size={22} className={regTimer.status === 'active' ? 'animate-pulse' : ''} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Player Registration Timer</p>
              <h4 className="font-extrabold text-sm sm:text-base">{regTimer.label}</h4>
            </div>
          </div>

          {regTimer.status !== 'ended' ? (
            <div className="flex items-center gap-2">
              <div className="flex flex-col items-center bg-black/30 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-xl min-w-[50px]">
                <span className="text-lg font-black font-mono text-yellow-300">{String(regTimer.days).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold">Days</span>
              </div>
              <span className="font-bold text-yellow-400">:</span>
              <div className="flex flex-col items-center bg-black/30 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-xl min-w-[50px]">
                <span className="text-lg font-black font-mono text-yellow-300">{String(regTimer.hours).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold">Hours</span>
              </div>
              <span className="font-bold text-yellow-400">:</span>
              <div className="flex flex-col items-center bg-black/30 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-xl min-w-[50px]">
                <span className="text-lg font-black font-mono text-yellow-300">{String(regTimer.minutes).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold">Mins</span>
              </div>
              <span className="font-bold text-yellow-400">:</span>
              <div className="flex flex-col items-center bg-black/30 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-xl min-w-[50px]">
                <span className="text-lg font-black font-mono text-emerald-400">{String(regTimer.seconds).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold">Secs</span>
              </div>
            </div>
          ) : (
            <div className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-600 font-bold text-xs rounded-xl">
              Registration Closed
            </div>
          )}
        </div>
      )}

      {/* Registration Stats Summary Card (All, Pending, Approved) */}
      {tournament.isRegistrationOpen !== false && (
        <div className="mb-6 bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg">
                <Users size={16} />
              </div>
              <div>
                <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 uppercase tracking-wider">
                  Player Registration Summary
                </h4>
                <p className="text-[11px] text-slate-400">
                  নিচের বাটনে ক্লিক করে খেলোয়াড়দের তালিকা ও ফরম ডাউনলোড করুন
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPublicRegInitialFilter('all');
                setShowPublicRegModal(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition border border-emerald-200/60 self-start sm:self-auto"
            >
              <span>View All Directory</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {/* 3 Metric Buttons: All, Pending, Approved */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3.5 pt-3">
            {/* All Registered */}
            <button
              type="button"
              onClick={() => {
                setPublicRegInitialFilter('all');
                setShowPublicRegModal(true);
              }}
              className="bg-gradient-to-br from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl shadow-xs transition-all active:scale-95 text-left flex flex-col justify-between group cursor-pointer border border-slate-700"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-slate-300">
                  All Register
                </span>
                <Users size={13} className="text-yellow-400 group-hover:scale-110 transition shrink-0" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg sm:text-2xl font-black font-mono text-white">
                  {registrations.length}
                </span>
                <span className="text-[9px] sm:text-[11px] font-bold text-yellow-300/90 underline group-hover:text-yellow-200 hidden xs:inline">
                  View List
                </span>
              </div>
            </button>

            {/* Approved Registered */}
            <button
              type="button"
              onClick={() => {
                setPublicRegInitialFilter('approved');
                setShowPublicRegModal(true);
              }}
              className="bg-gradient-to-br from-emerald-700 to-emerald-900 hover:from-emerald-600 hover:to-emerald-800 text-white p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl shadow-xs transition-all active:scale-95 text-left flex flex-col justify-between group cursor-pointer border border-emerald-600/40"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Approved
                </span>
                <CheckCircle2 size={13} className="text-emerald-300 group-hover:scale-110 transition shrink-0" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg sm:text-2xl font-black font-mono text-white">
                  {registrations.filter(r => r.status === 'approved').length}
                </span>
                <span className="text-[9px] sm:text-[11px] font-bold text-emerald-200 underline group-hover:text-white hidden xs:inline">
                  Verified
                </span>
              </div>
            </button>

            {/* Pending Registered */}
            <button
              type="button"
              onClick={() => {
                setPublicRegInitialFilter('pending');
                setShowPublicRegModal(true);
              }}
              className="bg-gradient-to-br from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl shadow-xs transition-all active:scale-95 text-left flex flex-col justify-between group cursor-pointer border border-amber-500/40"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-amber-100">
                  Pending
                </span>
                <Clock size={13} className="text-amber-200 group-hover:scale-110 transition shrink-0" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg sm:text-2xl font-black font-mono text-white">
                  {registrations.filter(r => r.status === 'pending').length}
                </span>
                <span className="text-[9px] sm:text-[11px] font-bold text-amber-200 underline group-hover:text-white hidden xs:inline">
                  Review
                </span>
              </div>
            </button>
          </div>
        </div>
      )}
      {/* Pill Style Navigation */}
      <div className="flex overflow-x-auto gap-2 p-1 mb-6 sticky top-16 bg-slate-50/90 backdrop-blur-md z-40 no-scrollbar items-center justify-between">
          <div className="flex items-center gap-2">
            {[
                { id: 'matches', label: 'Matches', icon: Activity },
                { id: 'table', label: 'Standings', icon: Layers },
                { id: 'squads', label: 'Squads', icon: Trophy },
                { id: 'stats', label: 'Leaderboard', icon: BarChart3 },
                { id: 'records', label: 'Records', icon: Flame },
                { id: 'awards', label: 'Awards', icon: Award }
            ].map(tab => (
              <button 
                  key={tab.id} 
                  onClick={() => setActiveTab(tab.id as any)} 
                  className={`px-5 py-2.5 rounded-full font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 border shadow-sm ${
                      activeTab === tab.id 
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-200 shadow-lg' 
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
              >
                  <tab.icon size={14} /> {tab.label}
              </button>
            ))}
          </div>
      </div>

      <div className="max-w-full overflow-x-hidden">
          {activeTab === 'matches' && (
              <div className="space-y-8 sm:space-y-12 animate-fade-in-up px-1">
                  {/* Sponsored Ad Marquee Ticker */}
                  <SponsoredAdTicker config={tournament.sponsoredAds} />

                  {sortedMatches.live.length > 0 && (
                      <div className="mb-8">
                          <h2 className="flex items-center gap-2 text-[10px] font-black text-red-600 mb-4 tracking-[0.3em] uppercase ml-1">
                              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span> Match Center (Live)
                          </h2>
                          {sortedMatches.live.map(m => {
                              const tA = teams.find(t => t.id === m.teamAId);
                              const tB = teams.find(t => t.id === m.teamBId);
                              if (!tA || !tB) return null;
                              
                              // Detect Innings Break
                              const isInningsBreak = m.scoreA.balls > 0 && 
                                (m.scoreA.wickets === 10 || m.scoreA.balls === m.totalOvers * 6 || m.scoreA.isDeclared) && 
                                m.scoreB.balls === 0 && m.status !== MatchStatus.COMPLETED;

                              if (isInningsBreak) {
                                return (
                                  <div key={m.id} onClick={() => setSelectedMatch(m)} className="cursor-pointer mb-6 group">
                                     <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden border border-white/10 group-hover:scale-[1.01] transition-transform">
                                        <div className="relative z-10 flex flex-col items-center text-center">
                                            <div className="px-4 py-1 bg-yellow-400 text-yellow-900 rounded-full font-black text-[12px] uppercase tracking-[0.2em] mb-4">Innings Break</div>
                                            <h3 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-2">{tA.name} Innings End</h3>
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="text-4xl sm:text-6xl font-black text-white">{m.scoreA.runs}/{m.scoreA.wickets}</div>
                                                <div className="text-emerald-400 font-black text-sm sm:text-xl">({m.scoreA.overs} OVERS)</div>
                                            </div>
                                            <div className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-4 rounded-3xl">
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-1">Target for {tB.name}</p>
                                                <p className="text-3xl font-black text-yellow-400 tracking-tighter">{m.scoreA.runs + 1} RUNS</p>
                                            </div>
                                            <div className="mt-8 flex items-center gap-2 text-white/40 animate-pulse">
                                               <Zap size={14} className="text-emerald-500 fill-emerald-500" />
                                               <p className="text-[9px] font-black uppercase tracking-0.4em]">Waiting for 2nd Innings to Start</p>
                                            </div>
                                        </div>
                                     </div>
                                  </div>
                                );
                              }

                              return (
                                <div key={m.id} onClick={() => setSelectedMatch(m)} className="cursor-pointer transition-transform hover:scale-[1.01] mb-6">
                                  <LiveDetailedCard match={m} teamA={tA} teamB={tB} />
                                </div>
                              );
                          })}
                      </div>
                  )}

                  {sortedMatches.upcoming.length > 0 && (
                      <div className="mb-8">
                          <h3 className="text-[10px] font-black text-slate-400 mb-4 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
                            <Calendar size={14} className="text-emerald-500" /> Upcoming Matches
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                              {sortedMatches.upcoming.map(m => (
                                <MatchCard key={m.id} match={m} teamA={teams.find(t => t.id === m.teamAId)} teamB={teams.find(t => t.id === m.teamBId)} onClick={() => setSelectedMatch(m)} />
                              ))}
                          </div>
                      </div>
                  )}

                  {sortedMatches.results.length > 0 && (
                      <div className="mb-8">
                          <h3 className="text-[10px] font-black text-slate-400 mb-4 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
                            <ChevronRight size={14} /> Recent Results
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                              {sortedMatches.results.map(m => (
                                <MatchCard key={m.id} match={m} teamA={teams.find(t => t.id === m.teamAId)} teamB={teams.find(t => t.id === m.teamBId)} onClick={() => setSelectedMatch(m)} />
                              ))}
                          </div>
                      </div>
                  )}

                  {matches.length === 0 && <div className="text-center py-20 text-slate-400 italic">No matches available yet.</div>}
              </div>
          )}

          {activeTab === 'table' && (
              <div className="space-y-10 animate-fade-in-up px-1">
                  {Object.entries(groupedTables).map(([groupName, rows]) => (
                      <div key={groupName}>
                          <h3 className="text-[10px] font-black text-slate-400 mb-3 flex items-center gap-2 uppercase tracking-widest ml-1">{groupName} Standing</h3>
                          <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden w-full">
                                <table className="w-full text-[9px] sm:text-sm text-left table-fixed">
                                    <thead className="bg-slate-50 text-slate-500 uppercase text-[7px] sm:text-[9px] font-black tracking-widest">
                                        <tr>
                                            <th className="px-2 py-4 sm:px-6 w-[45%]">Team</th>
                                            <th className="px-1 py-4 text-center w-[7%]">P</th>
                                            <th className="px-1 py-4 text-center w-[7%]">W</th>
                                            <th className="px-1 py-4 text-center w-[7%]">L</th>
                                            <th className="px-1 py-4 text-center w-[7%]">T</th>
                                            <th className="px-1 py-4 text-center bg-slate-100/50 w-[10%]">PTS</th>
                                            <th className="px-1 py-4 text-center w-[17%]">NRR</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {(rows as TableRow[]).map((row, idx) => (
                                          <tr key={row.teamId} className="hover:bg-emerald-50/30 transition-colors group/row">
                                              <td className="px-2 py-4 font-black text-slate-900 transition-colors">
                                                  <button onClick={() => handleTeamClickInTable(row.teamId)} className="flex items-center gap-1 sm:gap-2 truncate text-left hover:text-emerald-600 transition-colors group/team w-full">
                                                      <span className="text-slate-300 italic hidden xs:inline">{idx + 1}</span> 
                                                      <span className="truncate border-b border-transparent group-hover/team:border-emerald-500/30 font-bold">{row.teamName}</span>
                                                  </button>
                                              </td>
                                              <td className="px-1 py-4 text-center text-slate-600 font-medium">{row.played}</td>
                                              <td className="px-1 py-4 text-center text-emerald-600 font-bold">{row.won}</td>
                                              <td className="px-1 py-4 text-center text-red-500 font-bold">{row.lost}</td>
                                              <td className="px-1 py-4 text-center text-blue-500 font-black">{row.tied}</td>
                                              <td className="px-1 py-4 text-center font-black bg-slate-50/50 text-slate-900">{row.points}</td>
                                              <td className="px-1 py-4 text-center font-mono text-[8px] sm:text-[10px] text-slate-500">{row.nrr.toFixed(3)}</td>
                                          </tr>
                                        ))}
                                    </tbody>
                                </table>
                          </div>
                      </div>
                  ))}
              </div>
          )}

          {activeTab === 'squads' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 animate-fade-in-up px-1">
                  {teams.map(team => (
                      <div key={team.id} className="bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 p-6 sm:p-8">
                          <div className="flex justify-between items-center mb-6 border-b pb-4">
                              <h3 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-tighter truncate max-w-[200px]">{team.name}</h3>
                              <span className="text-[9px] bg-slate-900 text-white px-3 py-1 rounded-full font-black uppercase tracking-widest">{team.group}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                              {team.players?.map(p => (
                                  <button key={p.id} onClick={() => handlePlayerClick(p.id, team.id)} className="flex items-center gap-3 text-sm bg-slate-50/50 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all text-left group">
                                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                                          {p.image ? <img src={p.image} className="w-full h-full object-cover" alt={p.name} /> : <User size={16} className="text-slate-400"/>}
                                      </div>
                                      <div className="truncate">
                                          <p className="font-black text-slate-800 truncate uppercase text-[10px] sm:text-[11px] tracking-tight">{p.name}</p>
                                          <p className="text-[8px] sm:text-[9px] text-slate-400 uppercase font-black tracking-widest">{p.role}</p>
                                      </div>
                                  </button>
                              ))}
                          </div>
                      </div>
                  ))}
              </div>
          )}

          {activeTab === 'stats' && (
              <div className="space-y-12 sm:space-y-16 animate-fade-in-up px-1">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-12">
                      <div className="space-y-6 sm:space-y-8">
                          <div className="flex items-center gap-3 px-1">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl shadow-sm"><Star size={20} fill="currentColor"/></div>
                            <div>
                                <h3 className="font-black text-base sm:text-lg text-slate-900 uppercase tracking-tighter leading-none">Orange Cap</h3>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Leading Run Scorers</p>
                            </div>
                          </div>

                          {topStats.topBatsmen.length > 0 ? (
                              <div className="space-y-4 sm:space-y-6">
                                  <div onClick={() => handlePlayerClick(topStats.topBatsmen[0].id, topStats.topBatsmen[0].teamId)} className="cursor-pointer bg-gradient-to-br from-orange-500 to-orange-700 rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden group transition-all hover:scale-[1.01]">
                                      <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-7xl sm:text-9xl pointer-events-none">1</div>
                                      <div className="relative z-10 flex items-center gap-6 sm:gap-8">
                                          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl sm:rounded-[2rem] bg-white/20 border-2 sm:border-4 border-white/30 overflow-hidden shadow-2xl shrink-0">
                                              {topStats.topBatsmen[0].image ? <img src={topStats.topBatsmen[0].image} className="w-full h-full object-cover" alt={topStats.topBatsmen[0].name}/> : <div className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl font-black text-white/30">{topStats.topBatsmen[0].name[0]}</div>}
                                          </div>
                                          <div className="min-w-0">
                                              <p className="text-orange-100 font-black text-[9px] sm:text-xs uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                                  <Trophy size={12}/> Top Performer
                                              </p>
                                              <h4 className="text-xl sm:text-3xl font-black uppercase tracking-tighter leading-tight truncate">{topStats.topBatsmen[0].name}</h4>
                                              <p className="text-orange-200 font-bold text-[10px] sm:text-sm uppercase opacity-80 mt-1 truncate">{topStats.topBatsmen[0].team}</p>
                                              <div className="mt-3 flex items-baseline gap-1.5">
                                                  <span className="text-4xl sm:text-6xl font-black tracking-tighter leading-none">{topStats.topBatsmen[0].runs}</span>
                                                  <span className="text-[9px] font-black opacity-60 uppercase tracking-widest">Runs</span>
                                              </div>
                                          </div>
                                      </div>
                                  </div>
                                  <div className="bg-white rounded-[1.5rem] sm:rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                                      {topStats.topBatsmen.slice(1).map((p, i) => (
                                          <button key={p.id} onClick={() => handlePlayerClick(p.id, p.teamId)} className="w-full px-5 py-4 sm:px-8 sm:py-5 flex justify-between items-center border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-all text-left group">
                                              <div className="flex items-center gap-4 sm:gap-5">
                                                  <span className="font-black text-slate-200 text-sm sm:text-lg w-5">{i + 2}</span>
                                                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform">
                                                    {p.image ? <img src={p.image} className="w-full h-full object-cover" alt={p.name}/> : <div className="w-full h-full flex items-center justify-center text-slate-300 font-black text-base">{p.name[0]}</div>}
                                                  </div>
                                                  <div className="min-w-0">
                                                      <p className="font-black text-slate-800 uppercase text-[11px] sm:text-[13px] tracking-tight truncate">{p.name}</p>
                                                      <p className="text-[8px] sm:text-[9px] text-slate-400 font-black uppercase tracking-widest truncate max-w-[100px] sm:max-w-[150px]">{p.team}</p>
                                                  </div>
                                              </div>
                                              <div className="text-right shrink-0">
                                                  <span className="font-black text-orange-600 text-xl sm:text-2xl tracking-tighter">{p.runs}</span>
                                                  <p className="text-[7px] sm:text-[8px] font-black text-slate-300 uppercase tracking-widest">Runs</p>
                                              </div>
                                          </button>
                                      ))}
                                  </div>
                              </div>
                          ) : <div className="p-12 text-center text-slate-400 bg-white rounded-[2rem] border border-dashed border-slate-200">No batting stats available yet.</div>}
                      </div>

                      <div className="space-y-6 sm:space-y-8">
                          <div className="flex items-center gap-3 px-1">
                            <div className="p-2 bg-purple-100 text-purple-600 rounded-xl shadow-sm"><Shield size={20} fill="currentColor"/></div>
                            <div>
                                <h3 className="font-black text-base sm:text-lg text-slate-900 uppercase tracking-tighter leading-none">Purple Cap</h3>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Leading Wicket Takers</p>
                            </div>
                          </div>

                          {topStats.topBowlers.length > 0 ? (
                              <div className="space-y-4 sm:space-y-6">
                                  <div onClick={() => handlePlayerClick(topStats.topBowlers[0].id, topStats.topBowlers[0].teamId)} className="cursor-pointer bg-gradient-to-br from-purple-600 to-purple-800 rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden group transition-all hover:scale-[1.01]">
                                      <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-7xl sm:text-9xl pointer-events-none">1</div>
                                      <div className="relative z-10 flex items-center gap-6 sm:gap-8">
                                          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl sm:rounded-[2rem] bg-white/20 border-2 sm:border-4 border-white/30 overflow-hidden shadow-2xl shrink-0">
                                              {topStats.topBowlers[0].image ? <img src={topStats.topBowlers[0].image} className="w-full h-full object-cover" alt={topStats.topBowlers[0].name}/> : <div className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl font-black text-white/30">{topStats.topBowlers[0].name[0]}</div>}
                                          </div>
                                          <div className="min-w-0">
                                              <p className="text-purple-100 font-black text-[9px] sm:text-xs uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                                  <Trophy size={12}/> Top Performer
                                              </p>
                                              <h4 className="text-xl sm:text-3xl font-black uppercase tracking-tighter leading-tight truncate">{topStats.topBowlers[0].name}</h4>
                                              <p className="text-purple-200 font-bold text-[10px] sm:text-sm uppercase opacity-80 mt-1 truncate">{topStats.topBowlers[0].team}</p>
                                              <div className="mt-3 flex items-baseline gap-1.5">
                                                  <span className="text-4xl sm:text-6xl font-black tracking-tighter leading-none">{topStats.topBowlers[0].wickets}</span>
                                                  <span className="text-[9px] font-black opacity-60 uppercase tracking-widest">Wkts</span>
                                              </div>
                                          </div>
                                      </div>
                                  </div>
                                  <div className="bg-white rounded-[1.5rem] sm:rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                                      {topStats.topBowlers.slice(1).map((p, i) => (
                                          <button key={p.id} onClick={() => handlePlayerClick(p.id, p.teamId)} className="w-full px-5 py-4 sm:px-8 sm:py-5 flex justify-between items-center border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-all text-left group">
                                              <div className="flex items-center gap-4 sm:gap-5">
                                                  <span className="font-black text-slate-200 text-sm sm:text-lg w-5">{i + 2}</span>
                                                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 group-hover:scale-105 transition-transform">
                                                    {p.image ? <img src={p.image} className="w-full h-full object-cover" alt={p.name}/> : <div className="w-full h-full flex items-center justify-center text-slate-300 font-black text-base">{p.name[0]}</div>}
                                                  </div>
                                                  <div className="min-w-0">
                                                      <p className="font-black text-slate-800 uppercase text-[11px] sm:text-[13px] tracking-tight truncate">{p.name}</p>
                                                      <p className="text-[8px] sm:text-[9px] text-slate-400 font-black uppercase tracking-widest truncate max-w-[100px] sm:max-w-[150px]">{p.team}</p>
                                                  </div>
                                              </div>
                                              <div className="text-right shrink-0">
                                                  <span className="font-black text-purple-600 text-xl sm:text-2xl tracking-tighter">{p.wickets}</span>
                                                  <p className="text-[7px] sm:text-[8px] font-black text-slate-300 uppercase tracking-widest">Wkts</p>
                                              </div>
                                          </button>
                                      ))}
                                  </div>
                              </div>
                          ) : <div className="p-12 text-center text-slate-400 bg-white rounded-[2rem] border border-dashed border-slate-200">No bowling stats available yet.</div>}
                      </div>
                  </div>
              </div>
          )}

          {activeTab === 'records' && (
              <RecordsTab
                teams={teams}
                matches={matches}
                onPlayerClick={handlePlayerClick}
                onMatchClick={setSelectedMatch}
              />
          )}

          {activeTab === 'awards' && (
              <div className="max-w-5xl mx-auto space-y-10 animate-fade-in-up px-1 pb-10">
                  {!awardPlayers || (!awardPlayers.champion && !awardPlayers.runnersUp && !awardPlayers.mos && !awardPlayers.bestBat && !awardPlayers.bestBowl) ? (
                      <div className="text-center py-24 sm:py-32 bg-white rounded-[2.5rem] sm:rounded-[3rem] border-2 border-dashed border-slate-200">
                          <Award className="mx-auto text-slate-200 mb-6 w-12 h-12 sm:w-16 sm:h-16" />
                          <h3 className="text-sm sm:text-xl font-black text-slate-300 uppercase tracking-widest">Awards Ceremony Pending</h3>
                          <p className="text-xs sm:text-slate-400 mt-2">The winners haven't been announced yet.</p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                          <div className="md:col-span-2">
                              <AwardCard title="Tournament Champion" teamInfo={awardPlayers.champion} icon={Trophy} colorClass="from-yellow-500 to-yellow-700" />
                          </div>
                          <div className="md:col-span-2">
                              <AwardCard title="Runners Up" teamInfo={awardPlayers.runnersUp} icon={Shield} colorClass="from-slate-500 to-slate-700" />
                          </div>
                          <AwardCard title="Man of the Series" playerInfo={awardPlayers.mos} icon={Star} colorClass="from-emerald-600 to-emerald-800" />
                          <AwardCard title="Best Batsman" playerInfo={awardPlayers.bestBat} icon={BarChart3} colorClass="from-orange-500 to-orange-700" />
                          <AwardCard title="Best Bowler" playerInfo={awardPlayers.bestBowl} icon={Shield} colorClass="from-purple-600 to-purple-800" />
                          
                          {tournament.seriesAwards?.emergencyNotes && (
                              <div className="md:col-span-2 bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-100 shadow-xl">
                                  <h3 className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-4 flex items-center gap-2">
                                      <AlertCircle size={14} className="text-emerald-500" /> Tournament Notes
                                  </h3>
                                  <p className="text-xs sm:text-sm text-slate-600 font-medium whitespace-pre-wrap leading-relaxed">{tournament.seriesAwards.emergencyNotes}</p>
                              </div>
                          )}
                      </div>
                  )}
              </div>
          )}
      </div>

      {selectedMatch && (
          <MatchDetailModal 
            match={selectedMatch} 
            teamA={teams.find(t => t.id === selectedMatch.teamAId)!} 
            teamB={teams.find(t => t.id === selectedMatch.teamBId)!} 
            onClose={() => setSelectedMatch(null)}
            onPlayerClick={handlePlayerClick}
          />
      )}

      {selectedPlayerInfo && (
          <PlayerDetailModal 
            player={selectedPlayerInfo.player} 
            team={selectedPlayerInfo.team} 
            matches={matches} 
            onClose={() => setSelectedPlayerInfo(null)}
          />
      )}

      {selectedTeamForDetails && (
          <TeamMatchesModal 
            team={selectedTeamForDetails} 
            matches={matches} 
            teams={teams}
            stats={selectedTeamStats}
            onClose={() => setSelectedTeamForDetails(null)} 
          />
      )}

      {tournament && (
          <PlayerRegistrationModal 
            tournament={tournament}
            isOpen={showRegistrationModal}
            onClose={() => setShowRegistrationModal(false)}
          />
      )}

      {tournament && (
          <CommitteeModal 
            tournament={tournament}
            isOpen={showCommitteeModal}
            onClose={() => setShowCommitteeModal(false)}
          />
      )}

      {tournament && (
          <PublicRegistrationsModal 
            isOpen={showPublicRegModal}
            onClose={() => setShowPublicRegModal(false)}
            tournament={tournament}
            registrations={registrations}
            initialFilter={publicRegInitialFilter}
          />
      )}
    </Layout>
  );
};