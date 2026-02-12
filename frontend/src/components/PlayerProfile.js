import React, { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Target, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { playerAPI } from '../services/api';
import { formatDate } from '../utils/dateUtils';

const PlayerProfile = ({ playerId, onBack }) => {
  const [playerStats, setPlayerStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlayerStats();
  }, [playerId]);

  const loadPlayerStats = async () => {
    try {
      setLoading(true);
      const data = await playerAPI.getStats(playerId);
      setPlayerStats(data);
    } catch (error) {
      console.error('Error loading player stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-600"></div>
      </div>
    );
  }

  if (!playerStats) {
    return (
      <div className="bg-white rounded-lg p-8 text-center text-gray-500">
        <p>Player not found</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  // Prepare chart data - cumulative points over time
  const chartData = [];
  let cumulativePoints = 0;
  playerStats.history?.forEach((game, index) => {
    cumulativePoints += game.points_earned;
    chartData.push({
      date: formatDate(game.scheduled_date),
      points: cumulativePoints,
      gameNumber: index + 1,
    });
  });

  const winRate =
    playerStats.games_played > 0
      ? ((playerStats.games_won / playerStats.games_played) * 100).toFixed(0)
      : 0;

  return (
    <div className="space-y-4">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
      >
        <ArrowLeft size={20} />
        Back to Leaderboard
      </button>

      {/* Player Header */}
      <div className="bg-white rounded-lg p-6 shadow-md">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
            {playerStats.avatar_url ? (
              <img
                src={playerStats.avatar_url}
                alt={playerStats.name}
                className="w-full h-full object-cover"
              />
            ) : (
              playerStats.name.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{playerStats.name}</h2>
            <p className="text-gray-600">Player Profile</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            icon={<Trophy className="text-yellow-500" size={24} />}
            label="Total Points"
            value={playerStats.total_points}
          />
          <StatCard
            icon={<Target className="text-blue-500" size={24} />}
            label="Games Played"
            value={playerStats.games_played}
          />
          <StatCard
            icon={<TrendingUp className="text-green-500" size={24} />}
            label="Games Won"
            value={playerStats.games_won}
          />
          <StatCard
            icon={<Trophy className="text-purple-500" size={24} />}
            label="Win Rate"
            value={`${winRate}%`}
          />
        </div>
      </div>

      {/* Progress Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-lg p-6 shadow-md">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Progress Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="gameNumber" label={{ value: 'Game #', position: 'insideBottom', offset: -5 }} />
              <YAxis label={{ value: 'Points', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-semibold">{payload[0].payload.date}</p>
                        <p className="text-green-600">
                          Points: {payload[0].value}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="points"
                stroke="#16a34a"
                strokeWidth={3}
                dot={{ fill: '#16a34a', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Game History */}
      <div className="bg-white rounded-lg p-6 shadow-md">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Game History</h3>
        {playerStats.history?.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No games played yet</p>
        ) : (
          <div className="space-y-3">
            {playerStats.history?.map((game) => (
              <div
                key={game.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-800">
                    Team {game.team} - {game.won ? 'Won' : 'Lost'}
                  </div>
                  <div className="text-sm text-gray-600">{formatDate(game.scheduled_date)}</div>
                  {game.location && (
                    <div className="text-xs text-gray-500">{game.location}</div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-800">
                    {game.team === 'A' ? game.team_a_score : game.team_b_score} -{' '}
                    {game.team === 'A' ? game.team_b_score : game.team_a_score}
                  </div>
                  <div
                    className={`text-sm font-semibold ${
                      game.points_earned > 1 ? 'text-green-600' : 'text-gray-600'
                    }`}
                  >
                    +{game.points_earned} pts
                    {game.points_earned > 1 && ' 🔥'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-gray-50 rounded-lg p-4">
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-sm text-gray-600">{label}</span>
    </div>
    <div className="text-2xl font-bold text-gray-800">{value}</div>
  </div>
);

export default PlayerProfile;
