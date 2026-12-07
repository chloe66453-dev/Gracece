import React from 'react';
import confetti from 'canvas-confetti';
import { Player } from '../types/game';
import { sounds } from '../utils/soundEffects';
import { Trophy, Flame, Sparkles, Award, RotateCcw, Plus, Minus } from 'lucide-react';

interface LeaderboardViewProps {
  players: Player[];
  onUpdatePlayers: (players: Player[]) => void;
  onResetScores: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  players,
  onUpdatePlayers,
  onResetScores,
}) => {
  // Sort players descending by score
  const sorted = [...players].sort((a, b) => b.score - a.score);

  // Calculate MVP highlights
  const topScorer = sorted[0];
  const mostDares = [...players].sort((a, b) => b.daresCompleted - a.daresCompleted)[0];
  const mostTruths = [...players].sort((a, b) => b.truthsCompleted - a.truthsCompleted)[0];
  const highestStreak = [...players].sort((a, b) => b.maxStreak - a.maxStreak)[0];

  const handleTriggerFanfare = () => {
    sounds.playSuccess();
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#EC4899', '#3B82F6', '#10B981'],
      });
    } catch {
      // ignore
    }
  };

  const handleAdjustScore = (playerId: string, delta: number) => {
    sounds.playClick();
    onUpdatePlayers(players.map(p => {
      if (p.id === playerId) {
        return { ...p, score: Math.max(0, p.score + delta) };
      }
      return p;
    }));
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Party Scoreboard & Accolades
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time standings, bravery streaks, and awards for tonight's players
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTriggerFanfare}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-300 bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/60 rounded-lg transition-colors cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Celebrate Leader</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirm("Reset all party scores to zero?")) {
                sounds.playClick();
                onResetScores();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Scores</span>
          </button>
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        {sorted.slice(0, 3).map((player, idx) => {
          const podiumColor = idx === 0 ? 'border-amber-400/80 bg-amber-950/30 text-amber-300' :
            idx === 1 ? 'border-slate-400/60 bg-slate-800/40 text-slate-300' :
            'border-amber-700/60 bg-amber-950/20 text-amber-600';

          const medal = idx === 0 ? '🥇 1st Place' : idx === 1 ? '🥈 2nd Place' : '🥉 3rd Place';

          return (
            <div
              key={player.id}
              className={`relative p-5 rounded-2xl border-2 flex flex-col items-center text-center justify-between shadow-xl ${podiumColor}`}
            >
              <span className="text-xs font-bold uppercase tracking-wider mb-2">
                {medal}
              </span>

              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-lg my-2"
                style={{ backgroundColor: `${player.color}25`, border: `2px solid ${player.color}` }}
              >
                {player.avatar}
              </div>

              <div>
                <h3 className="font-display font-bold text-lg text-white">
                  {player.name}
                </h3>
                <div className="font-mono-numbers text-2xl font-black text-amber-300 my-1">
                  {player.score} <span className="text-xs font-normal text-slate-400">Pts</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800/80 w-full justify-center font-mono-numbers">
                <span>{player.truthsCompleted} Truths</span>
                <span aria-hidden="true">·</span>
                <span>{player.daresCompleted} Dares</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Party Accolades / MVP Titles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>Party Leader</span>
          </div>
          <div className="text-sm font-bold text-white truncate">
            {topScorer?.name || 'None'}
          </div>
          <p className="text-[11px] text-slate-400 font-mono-numbers">{topScorer?.score || 0} pts total</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rose-400 font-semibold">
            <Flame className="w-3.5 h-3.5" />
            <span>Daredevil MVP</span>
          </div>
          <div className="text-sm font-bold text-white truncate">
            {mostDares?.daresCompleted ? mostDares.name : 'None'}
          </div>
          <p className="text-[11px] text-slate-400 font-mono-numbers">{mostDares?.daresCompleted || 0} completed</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Truth Oracle</span>
          </div>
          <div className="text-sm font-bold text-white truncate">
            {mostTruths?.truthsCompleted ? mostTruths.name : 'None'}
          </div>
          <p className="text-[11px] text-slate-400 font-mono-numbers">{mostTruths?.truthsCompleted || 0} truths</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <Trophy className="w-3.5 h-3.5" />
            <span>Max Streak</span>
          </div>
          <div className="text-sm font-bold text-white truncate">
            {highestStreak?.maxStreak ? highestStreak.name : 'None'}
          </div>
          <p className="text-[11px] text-slate-400 font-mono-numbers">{highestStreak?.maxStreak || 0} in a row</p>
        </div>

      </div>

      {/* Comprehensive Leaderboard Table */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Full Squad Standings
          </span>
          <span className="text-xs text-slate-400">
            {players.length} Players Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-medium">Rank</th>
                <th className="py-3 px-4 font-medium">Player</th>
                <th className="py-3 px-4 font-medium text-center">Score</th>
                <th className="py-3 px-4 font-medium text-center">Truths</th>
                <th className="py-3 px-4 font-medium text-center">Dares</th>
                <th className="py-3 px-4 font-medium text-center">Chickened</th>
                <th className="py-3 px-4 font-medium text-center">Streak</th>
                <th className="py-3 px-4 font-medium text-right">Bonus Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono-numbers">
              {sorted.map((player, idx) => (
                <tr key={player.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-400">
                    #{idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-sans">
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{player.avatar}</span>
                      <span className="font-semibold text-white">{player.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-pink-400 text-base">
                    {player.score}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-300">
                    {player.truthsCompleted}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-300">
                    {player.daresCompleted}
                  </td>
                  <td className="py-3.5 px-4 text-center text-rose-400">
                    {player.chickenedOut}
                  </td>
                  <td className="py-3.5 px-4 text-center text-amber-300">
                    {player.maxStreak} max
                  </td>
                  <td className="py-3.5 px-4 text-right font-sans">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleAdjustScore(player.id, -1)}
                        title="Deduct 1 bonus point"
                        className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustScore(player.id, 1)}
                        title="Add 1 bonus point"
                        className="p-1 rounded bg-slate-800 text-pink-400 hover:text-white hover:bg-pink-600 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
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
