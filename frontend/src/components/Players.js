import React, { useState } from 'react';
import { Users, Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { playerAPI } from '../services/api';

const Players = ({ players, onRefresh }) => {
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);

  const handleAddPlayer = async (playerData) => {
    try {
      await playerAPI.create(playerData);
      setShowAddPlayer(false);
      onRefresh();
    } catch (error) {
      alert('Error creating player: ' + error.message);
    }
  };

  const handleUpdatePlayer = async (playerId, playerData) => {
    try {
      await playerAPI.update(playerId, playerData);
      setEditingPlayer(null);
      onRefresh();
    } catch (error) {
      alert('Error updating player: ' + error.message);
    }
  };

  const handleDeletePlayer = async (playerId) => {
    if (window.confirm('Are you sure you want to delete this player?')) {
      try {
        await playerAPI.delete(playerId);
        onRefresh();
      } catch (error) {
        alert('Error deleting player: ' + error.message);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Users className="text-green-600" size={28} />
          <h2 className="text-2xl font-bold text-gray-800">Players</h2>
        </div>
        <button
          onClick={() => setShowAddPlayer(true)}
          className="bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={24} />
        </button>
      </div>

      {showAddPlayer && (
        <AddPlayerModal onSubmit={handleAddPlayer} onClose={() => setShowAddPlayer(false)} />
      )}

      {players.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center text-gray-500">
          <Users size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No players yet. Add your first player!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {players.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              isEditing={editingPlayer === player.id}
              onEdit={() => setEditingPlayer(player.id)}
              onCancelEdit={() => setEditingPlayer(null)}
              onUpdate={handleUpdatePlayer}
              onDelete={handleDeletePlayer}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const PlayerCard = ({ player, isEditing, onEdit, onCancelEdit, onUpdate, onDelete }) => {
  const [name, setName] = useState(player.name);
  const [email, setEmail] = useState(player.email || '');
  const [avatarUrl, setAvatarUrl] = useState(player.avatar_url || '');

  const handleSave = () => {
    onUpdate(player.id, { name, email, avatar_url: avatarUrl });
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg p-4 shadow-md">
        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="w-full px-3 py-2 border rounded-lg"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="w-full px-3 py-2 border rounded-lg"
          />
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="Avatar URL (optional)"
            className="w-full px-3 py-2 border rounded-lg"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
            >
              <Check size={18} />
              Save
            </button>
            <button
              onClick={onCancelEdit}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4 shadow-md">
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-xl font-bold overflow-hidden flex-shrink-0">
          {player.avatar_url ? (
            <img src={player.avatar_url} alt={player.name} className="w-full h-full object-cover" />
          ) : (
            player.name.charAt(0).toUpperCase()
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-800 truncate">{player.name}</h3>
          {player.email && <p className="text-sm text-gray-600 truncate">{player.email}</p>}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button onClick={onEdit} className="text-blue-600 hover:text-blue-700">
            <Edit2 size={18} />
          </button>
          <button onClick={() => onDelete(player.id)} className="text-red-600 hover:text-red-700">
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const AddPlayerModal = ({ onSubmit, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Name is required');
      return;
    }
    onSubmit({ name, email, avatar_url: avatarUrl });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-xl font-bold mb-4">Add New Player</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Player name"
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="player@example.com"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Add Player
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

export default Players;
