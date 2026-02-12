import React, { useState } from 'react';
import { Calendar, MapPin, Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { gameAPI } from '../services/api';
import { formatDateTime, getDateTimeLocal } from '../utils/dateUtils';

const Games = ({ games, players, onRefresh }) => {
  const [showAddGame, setShowAddGame] = useState(false);
  const [editingResult, setEditingResult] = useState(null);
  const [editingGame, setEditingGame] = useState(null);

  const handleAddGame = async (gameData) => {
    try {
      await gameAPI.create(gameData);
      setShowAddGame(false);
      onRefresh();
    } catch (error) {
      alert('Error creating game: ' + error.message);
    }
  };

  const handleUpdateResult = async (gameId, scores) => {
    try {
      await gameAPI.updateResult(gameId, scores);
      setEditingResult(null);
      onRefresh();
    } catch (error) {
      alert('Error updating result: ' + error.message);
    }
  };

  const handleUpdateGame = async (gameId, data) => {
    try {
      await gameAPI.update(gameId, data);
      setEditingGame(null);
      onRefresh();
    } catch (error) {
      alert('Error updating game: ' + error.message);
    }
  };

  const handleDeleteGame = async (gameId) => {
    if (window.confirm('Are you sure you want to delete this game?')) {
      try {
        await gameAPI.delete(gameId);
        onRefresh();
      } catch (error) {
        alert('Error deleting game: ' + error.message);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="text-green-600" size={28} />
          <h2 className="text-2xl font-bold text-gray-800">Games</h2>
        </div>
        <button
          onClick={() => setShowAddGame(true)}
          className="bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Add Game Modal */}
      {showAddGame && (
        <AddGameModal
          players={players}
          onSubmit={handleAddGame}
          onClose={() => setShowAddGame(false)}
        />
      )}

      {/* Games List */}
      {games.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center text-gray-500">
          <Calendar size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No games scheduled yet. Create your first game!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              editingResult={editingResult}
              editingGame={editingGame}
              onEditResult={setEditingResult}
              onEditGame={setEditingGame}
              onUpdateResult={handleUpdateResult}
              onUpdateGame={handleUpdateGame}
              onDelete={handleDeleteGame}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const GameCard = ({
  game,
  editingResult,
  editingGame,
  onEditResult,
  onEditGame,
  onUpdateResult,
  onUpdateGame,
  onDelete,
}) => {
  const [scoreA, setScoreA] = useState(game.team_a_score || 0);
  const [scoreB, setScoreB] = useState(game.team_b_score || 0);
  const [editDate, setEditDate] = useState(getDateTimeLocal(game.scheduled_date));
  const [editLocation, setEditLocation] = useState(game.location || '');

  const teamA = game.players?.filter((p) => p.team === 'A') || [];
  const teamB = game.players?.filter((p) => p.team === 'B') || [];

  const isCompleted = game.status === 'completed';
  const isEditing = editingGame === game.id;

  return (
    <div className="bg-white rounded-lg p-4 shadow-md">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          {isEditing ? (
            <div className="space-y-2">
              <input
                type="datetime-local"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="Location"
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          ) : (
            <>
              <div className="text-sm text-gray-600 flex items-center gap-1">
                <Calendar size={14} />
                {formatDateTime(game.scheduled_date)}
              </div>
              {game.location && (
                <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <MapPin size={14} />
                  {game.location}
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                onClick={() => {
                  onUpdateGame(game.id, {
                    scheduled_date: editDate,
                    location: editLocation,
                  });
                }}
                className="text-green-600 hover:text-green-700"
              >
                <Check size={20} />
              </button>
              <button
                onClick={() => onEditGame(null)}
                className="text-gray-600 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onEditGame(game.id)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => onDelete(game.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Teams */}
      <div className="space-y-3">
        {/* Team A */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center font-bold text-blue-600">
            A
          </div>
          <div className="flex-1">
            {teamA.map((p) => (
              <div key={p.player_id} className="text-sm text-gray-700">
                {p.name}
              </div>
            ))}
          </div>
          {isCompleted && (
            <div className="text-2xl font-bold text-gray-800">{game.team_a_score}</div>
          )}
        </div>

        {/* VS or Score Input */}
        {editingResult === game.id ? (
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-3 justify-center">
              <input
                type="number"
                min="0"
                value={scoreA}
                onChange={(e) => setScoreA(parseInt(e.target.value) || 0)}
                className="w-16 px-2 py-1 border rounded text-center"
              />
              <span className="text-gray-600">-</span>
              <input
                type="number"
                min="0"
                value={scoreB}
                onChange={(e) => setScoreB(parseInt(e.target.value) || 0)}
                className="w-16 px-2 py-1 border rounded text-center"
              />
            </div>
            <div className="flex gap-2 mt-3 justify-center">
              <button
                onClick={() =>
                  onUpdateResult(game.id, {
                    team_a_score: scoreA,
                    team_b_score: scoreB,
                  })
                }
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Save Result
              </button>
              <button
                onClick={() => onEditResult(null)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            {isCompleted ? (
              <div className="text-gray-600 font-semibold">
                {game.team_a_score > game.team_b_score
                  ? 'Team A Wins!'
                  : game.team_b_score > game.team_a_score
                  ? 'Team B Wins!'
                  : 'Draw'}
              </div>
            ) : (
              <button
                onClick={() => onEditResult(game.id)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
              >
                Enter Result
              </button>
            )}
          </div>
        )}

        {/* Team B */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center font-bold text-red-600">
            B
          </div>
          <div className="flex-1">
            {teamB.map((p) => (
              <div key={p.player_id} className="text-sm text-gray-700">
                {p.name}
              </div>
            ))}
          </div>
          {isCompleted && (
            <div className="text-2xl font-bold text-gray-800">{game.team_b_score}</div>
          )}
        </div>
      </div>
    </div>
  );
};

const AddGameModal = ({ players, onSubmit, onClose }) => {
  const [date, setDate] = useState(getDateTimeLocal());
  const [location, setLocation] = useState('');
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [teams, setTeams] = useState({});

  const togglePlayer = (playerId) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(selectedPlayers.filter((id) => id !== playerId));
      const newTeams = { ...teams };
      delete newTeams[playerId];
      setTeams(newTeams);
    } else {
      setSelectedPlayers([...selectedPlayers, playerId]);
    }
  };

  const setTeam = (playerId, team) => {
    setTeams({ ...teams, [playerId]: team });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const teamA = selectedPlayers.filter((id) => teams[id] === 'A');
    const teamB = selectedPlayers.filter((id) => teams[id] === 'B');

    if (teamA.length === 0 || teamB.length === 0) {
      alert('Both teams must have at least one player');
      return;
    }

    onSubmit({
      scheduled_date: date,
      location,
      players: [
        ...teamA.map((id) => ({ player_id: id, team: 'A' })),
        ...teamB.map((id) => ({ player_id: id, team: 'B' })),
      ],
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-4">Schedule New Game</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Court location"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Players</label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {players.map((player) => (
                <div key={player.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedPlayers.includes(player.id)}
                    onChange={() => togglePlayer(player.id)}
                    className="rounded"
                  />
                  <span className="flex-1">{player.name}</span>
                  {selectedPlayers.includes(player.id) && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setTeam(player.id, 'A')}
                        className={`px-2 py-1 rounded text-sm ${
                          teams[player.id] === 'A'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => setTeam(player.id, 'B')}
                        className={`px-2 py-1 rounded text-sm ${
                          teams[player.id] === 'B'
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        B
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Create Game
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Games;
