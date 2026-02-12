import React from 'react';
import { Trophy, Medal } from 'lucide-react';

const Leaderboard = ({ leaderboard, onPlayerClick }) => {
  const getMedalColor = (index) => {
    if (index === 0) return 'text-yellow-500';
    if (index === 1) return 'text-gray-400';
    if (index === 2) return 'text-amber-700';
    return 'text-gray-300';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="text-green-600" size={28} />
        <h2 className="text-2xl font-bold text-gray-800">Leaderboard</h2>
      </div>

      {leaderboard.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center text-gray-500">
          <Trophy size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No players yet. Add some players to get started!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((player, index) => (
            <div
              key={player.id}
              onClick={() => onPlayerClick(player.id)}
              className="bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="flex flex-col items-center min-w-[40px]">
                  {index < 3 ? (
                    <Medal className={getMedalColor(index)} size={32} />
                  ) : (
                    <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                  )}
                </div>

                {/* Avatar */}
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xl font-bold overflow-hidden flex-shrink-0">
                  {player.avatar_url ? (
                    <img src={player.avatar_url} alt={player.name} className="w-full h-full object-cover" />
                  ) : (
                    player.name.charAt(0).toUpperCase()
                  )}
                </div>

                {/* Player Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{player.name}</h3>
                  <div className="flex gap-4 text-sm text-gray-600 mt-1">
                    <span>{player.games_played} games</span>
                    <span>{player.games_won} wins</span>
                  </div>
                </div>

                {/* Points */}
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">{player.total_points}</div>
                  <div className="text-xs text-gray-500">points</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
