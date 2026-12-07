import React, { useState } from 'react';
import { Player } from '../types/game';
import { sounds } from '../utils/soundEffects';
import { UserPlus, Trash2, Shuffle, Users, X, Check } from 'lucide-react';

interface PlayerSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  onUpdatePlayers: (players: Player[]) => void;
}

const AVATAR_OPTIONS = ['😎', '🦊', '⚡', '🔥', '👑', '🦄', '🎭', '🚀', '⭐', '🎸', '🍕', '🎲', '💎', '🎉', '🦁', '🎯'];
const COLOR_OPTIONS = [
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#3B82F6', // Blue
  '#14B8A6', // Teal
];

const RANDOM_NAMES = [
  'Alex', 'Jordan', 'Sam', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery',
  'Leo', 'Maya', 'Chloe', 'Noah', 'Zoe', 'Lucas', 'Felix', 'Kai'
];

export const PlayerSetupModal: React.FC<PlayerSetupModalProps> = ({
  isOpen,
  onClose,
  players,
  onUpdatePlayers,
}) => {
  const [newName, setNewName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);

  if (!isOpen) return null;

  const handleAddPlayer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    sounds.playClick();
    const newPlayer: Player = {
      id: `player_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
      avatar: selectedAvatar,
      color: selectedColor,
      score: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      chickenedOut: 0,
      streak: 0,
      maxStreak: 0,
      rerollsLeft: 1,
    };

    onUpdatePlayers([...players, newPlayer]);
    setNewName('');

    // Rotate avatar and color for convenience
    const nextAvatarIdx = (AVATAR_OPTIONS.indexOf(selectedAvatar) + 1) % AVATAR_OPTIONS.length;
    const nextColorIdx = (COLOR_OPTIONS.indexOf(selectedColor) + 1) % COLOR_OPTIONS.length;
    setSelectedAvatar(AVATAR_OPTIONS[nextAvatarIdx]);
    setSelectedColor(COLOR_OPTIONS[nextColorIdx]);
  };

  const handleRemovePlayer = (id: string) => {
    if (players.length <= 2) {
      alert("A party game needs at least 2 players!");
      return;
    }
    sounds.playClick();
    onUpdatePlayers(players.filter(p => p.id !== id));
  };

  const handleShuffleOrder = () => {
    sounds.playCardFlip();
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    onUpdatePlayers(shuffled);
  };

  const handleAddQuickDemo = () => {
    sounds.playClick();
    const available = RANDOM_NAMES.filter(n => !players.some(p => p.name === n));
    const randomName = available[Math.floor(Math.random() * available.length)] || `Player ${players.length + 1}`;
    const newPlayer: Player = {
      id: `player_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: randomName,
      avatar: AVATAR_OPTIONS[players.length % AVATAR_OPTIONS.length],
      color: COLOR_OPTIONS[players.length % COLOR_OPTIONS.length],
      score: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      chickenedOut: 0,
      streak: 0,
      maxStreak: 0,
      rerollsLeft: 1,
    };
    onUpdatePlayers([...players, newPlayer]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-pink-950/60 border border-pink-800/60 text-pink-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Party Squad</h2>
              <p className="text-xs text-slate-400">Set up friend names and avatars ({players.length} players)</p>
            </div>
          </div>
          <button
            onClick={() => { sounds.playClick(); onClose(); }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* Add Player Form */}
          <form onSubmit={handleAddPlayer} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Add New Player
            </span>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter player nickname..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={20}
                className="flex-1 px-3.5 py-2 text-sm bg-slate-900 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500"
              />
              <button
                type="submit"
                disabled={!newName.trim()}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-500 disabled:opacity-50 disabled:pointer-events-none rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            {/* Avatar & Color Picker */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
                {AVATAR_OPTIONS.slice(0, 8).map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => { sounds.playClick(); setSelectedAvatar(av); }}
                    className={`w-7 h-7 text-base rounded-md flex items-center justify-center transition-all cursor-pointer ${
                      selectedAvatar === av ? 'bg-slate-700 ring-2 ring-pink-500 scale-110' : 'bg-slate-900 hover:bg-slate-800'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {COLOR_OPTIONS.slice(0, 5).map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => { sounds.playClick(); setSelectedColor(col); }}
                    style={{ backgroundColor: col }}
                    className={`w-5 h-5 rounded-full transition-all cursor-pointer ${
                      selectedColor === col ? 'ring-2 ring-white scale-125' : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </form>

          {/* Player List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Turn Order
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddQuickDemo}
                  className="text-xs text-pink-400 hover:text-pink-300 cursor-pointer underline underline-offset-4"
                >
                  + Quick Auto Player
                </button>
                <button
                  type="button"
                  onClick={handleShuffleOrder}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded-md cursor-pointer transition-colors"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {players.map((player, index) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-numbers text-xs text-slate-500 w-4 text-center">
                      {index + 1}
                    </span>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm"
                      style={{ backgroundColor: `${player.color}25`, border: `1.5px solid ${player.color}` }}
                    >
                      {player.avatar}
                    </div>
                    <div>
                      <div className="font-medium text-sm text-slate-100 flex items-center gap-2">
                        <span>{player.name}</span>
                        {player.streak >= 3 && (
                          <span className="text-[10px] text-amber-400 bg-amber-950/60 border border-amber-800/60 px-1 rounded">
                            🔥 {player.streak} Streak
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-numbers">
                        {player.score} pts · {player.truthsCompleted} truths · {player.daresCompleted} dares
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(player.id)}
                    title="Remove player"
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-700/60 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/90">
          <span className="text-xs text-slate-400">
            Min 2 players required to spin and score
          </span>
          <button
            type="button"
            onClick={() => { sounds.playSuccess(); onClose(); }}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-500 rounded-lg transition-colors cursor-pointer shadow-md shadow-pink-950"
          >
            <Check className="w-4 h-4" />
            <span>Ready to Play</span>
          </button>
        </div>

      </div>
    </div>
  );
};
