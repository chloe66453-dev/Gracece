import React from 'react';
import { Volume2, VolumeX, Plus, Trophy } from 'lucide-react';
import { GameView } from '../types/game';
import { sounds } from '../utils/soundEffects';

interface HeaderProps {
  currentView: GameView;
  onNavigate: (view: GameView) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenQuickAdd: () => void;
  onOpenLeaderboard: () => void;
  playersCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  soundEnabled,
  onToggleSound,
  onOpenQuickAdd,
  onOpenLeaderboard,
  playersCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              sounds.playClick();
              onNavigate('game');
            }}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="font-display text-xl font-bold tracking-tight text-white group-hover:text-pink-400 transition-colors">
              TRUTH <span className="text-pink-500">OR</span> DARE
            </span>
          </button>
        </div>

        {/* Zone 2: 4-6 clean text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={() => {
              sounds.playClick();
              onNavigate('game');
            }}
            className={`transition-colors hover:text-white cursor-pointer ${
              currentView === 'game' ? 'text-pink-400 font-semibold border-b-2 border-pink-500 pb-0.5' : ''
            }`}
          >
            Play Game
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onNavigate('spin_bottle');
            }}
            className={`transition-colors hover:text-white cursor-pointer ${
              currentView === 'spin_bottle' ? 'text-pink-400 font-semibold border-b-2 border-pink-500 pb-0.5' : ''
            }`}
          >
            Spin the Bottle
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onNavigate('custom_deck');
            }}
            className={`transition-colors hover:text-white cursor-pointer ${
              currentView === 'custom_deck' ? 'text-pink-400 font-semibold border-b-2 border-pink-500 pb-0.5' : ''
            }`}
          >
            Custom Cards
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onNavigate('leaderboard');
            }}
            className={`transition-colors hover:text-white cursor-pointer ${
              currentView === 'leaderboard' ? 'text-pink-400 font-semibold border-b-2 border-pink-500 pb-0.5' : ''
            }`}
          >
            Leaderboard
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onNavigate('rules');
            }}
            className={`transition-colors hover:text-white cursor-pointer ${
              currentView === 'rules' ? 'text-pink-400 font-semibold border-b-2 border-pink-500 pb-0.5' : ''
            }`}
          >
            Rules & Safety
          </button>
        </nav>

        {/* Zone 3: 1-2 primary actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Submit Prompt Button */}
          <button
            onClick={() => {
              sounds.playClick();
              onOpenQuickAdd();
            }}
            title="Submit a custom question"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-pink-300 bg-pink-950/50 border border-pink-800/60 rounded-lg hover:bg-pink-900/60 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Question</span>
          </button>

          {/* Quick Leaderboard Button (Mobile or Fast Access) */}
          <button
            onClick={() => {
              sounds.playClick();
              onOpenLeaderboard();
            }}
            title="View Scoreboard"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-300 bg-amber-950/40 border border-amber-800/50 rounded-lg hover:bg-amber-900/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span className="font-mono-numbers">{playersCount} P</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              onToggleSound();
            }}
            title={soundEnabled ? 'Mute Sound FX' : 'Enable Sound FX'}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer"
            aria-label={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-pink-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
        </div>

      </div>

      {/* Mobile Secondary Navigation Row */}
      <div className="flex md:hidden items-center justify-around border-t border-slate-800/60 px-2 py-2 text-xs bg-slate-950">
        <button
          onClick={() => { sounds.playClick(); onNavigate('game'); }}
          className={`px-2 py-1 cursor-pointer transition-colors ${currentView === 'game' ? 'text-pink-400 font-semibold' : 'text-slate-400'}`}
        >
          Play
        </button>
        <button
          onClick={() => { sounds.playClick(); onNavigate('spin_bottle'); }}
          className={`px-2 py-1 cursor-pointer transition-colors ${currentView === 'spin_bottle' ? 'text-pink-400 font-semibold' : 'text-slate-400'}`}
        >
          Spin Bottle
        </button>
        <button
          onClick={() => { sounds.playClick(); onNavigate('custom_deck'); }}
          className={`px-2 py-1 cursor-pointer transition-colors ${currentView === 'custom_deck' ? 'text-pink-400 font-semibold' : 'text-slate-400'}`}
        >
          Custom
        </button>
        <button
          onClick={() => { sounds.playClick(); onNavigate('leaderboard'); }}
          className={`px-2 py-1 cursor-pointer transition-colors ${currentView === 'leaderboard' ? 'text-pink-400 font-semibold' : 'text-slate-400'}`}
        >
          Scores
        </button>
        <button
          onClick={() => { sounds.playClick(); onNavigate('rules'); }}
          className={`px-2 py-1 cursor-pointer transition-colors ${currentView === 'rules' ? 'text-pink-400 font-semibold' : 'text-slate-400'}`}
        >
          Rules
        </button>
      </div>
    </header>
  );
};
