import React, { useState, useEffect } from 'react';
import { playerAPI, gameAPI, leaderboardAPI, socket } from './services/api';
import Leaderboard from './components/Leaderboard';
import Games from './components/Games';
import PlayerProfile from './components/PlayerProfile';
import Players from './components/Players';
import { Users, Trophy, Calendar } from 'lucide-react';

function App() {
  const [view, setView] = useState('leaderboard');
  const [players, setPlayers] = useState([]);
  const [games, setGames] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  // Socket.io real-time updates
  useEffect(() => {
    socket.on('player_created', (player) => {
      setPlayers((prev) => [...prev, player]);
      loadLeaderboard();
    });

    socket.on('player_updated', (player) => {
      setPlayers((prev) => prev.map((p) => (p.id === player.id ? player : p)));
      loadLeaderboard();
    });

    socket.on('player_deleted', ({ id }) => {
      setPlayers((prev) => prev.filter((p) => p.id !== id));
      loadLeaderboard();
    });

    socket.on('game_created', (game) => {
      setGames((prev) => [game, ...prev]);
    });

    socket.on('game_updated', (game) => {
      setGames((prev) => prev.map((g) => (g.id === game.id ? game : g)));
      loadLeaderboard();
    });

    socket.on('game_deleted', ({ id }) => {
      setGames((prev) => prev.filter((g) => g.id !== id));
      loadLeaderboard();
    });

    return () => {
      socket.off('player_created');
      socket.off('player_updated');
      socket.off('player_deleted');
      socket.off('game_created');
      socket.off('game_updated');
      socket.off('game_deleted');
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [playersData, gamesData, leaderboardData] = await Promise.all([
        playerAPI.getAll(),
        gameAPI.getAll(),
        leaderboardAPI.get(),
      ]);
      setPlayers(playersData);
      setGames(gamesData);
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const data = await leaderboardAPI.get();
      setLeaderboard(data);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    }
  };

  const handlePlayerClick = (playerId) => {
    setSelectedPlayer(playerId);
    setView('profile');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          🎾 Padel Tracker
        </h1>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4">
        {view === 'leaderboard' && (
          <Leaderboard leaderboard={leaderboard} onPlayerClick={handlePlayerClick} />
        )}
        {view === 'games' && (
          <Games games={games} players={players} onRefresh={loadData} />
        )}
        {view === 'players' && (
          <Players players={players} onRefresh={loadData} />
        )}
        {view === 'profile' && selectedPlayer && (
          <PlayerProfile playerId={selectedPlayer} onBack={() => setView('leaderboard')} />
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-around">
          <button
            onClick={() => setView('leaderboard')}
            className={`flex-1 flex flex-col items-center py-3 ${
              view === 'leaderboard' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Trophy size={24} />
            <span className="text-xs mt-1">Leaderboard</span>
          </button>
          <button
            onClick={() => setView('games')}
            className={`flex-1 flex flex-col items-center py-3 ${
              view === 'games' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Calendar size={24} />
            <span className="text-xs mt-1">Games</span>
          </button>
          <button
            onClick={() => setView('players')}
            className={`flex-1 flex flex-col items-center py-3 ${
              view === 'players' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Users size={24} />
            <span className="text-xs mt-1">Players</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
