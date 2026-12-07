/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Player, GameView, CategoryId, Intensity, QuestionItem } from './types/game';
import { DEFAULT_QUESTIONS } from './data/questions';
import { getCustomQuestions } from './utils/customQuestions';
import { sounds } from './utils/soundEffects';
import { Header } from './components/Header';
import { GameBoard } from './components/GameBoard';
import { CategorySelector } from './components/CategorySelector';
import { BottleSpinner } from './components/BottleSpinner';
import { LeaderboardView } from './components/LeaderboardView';
import { CustomQuestionsView } from './components/CustomQuestionsView';
import { PlayerSetupModal } from './components/PlayerSetupModal';
import { QuickAddModal } from './components/QuickAddModal';
import { RulesModal } from './components/RulesModal';
import { SlidersHorizontal, Users, Sparkles, Shuffle, Flame } from 'lucide-react';

const INITIAL_PLAYERS: Player[] = [
  {
    id: 'p1',
    name: 'Alex',
    avatar: '😎',
    color: '#EC4899',
    score: 0,
    truthsCompleted: 0,
    daresCompleted: 0,
    chickenedOut: 0,
    streak: 0,
    maxStreak: 0,
    rerollsLeft: 1,
  },
  {
    id: 'p2',
    name: 'Sam',
    avatar: '🔥',
    color: '#8B5CF6',
    score: 0,
    truthsCompleted: 0,
    daresCompleted: 0,
    chickenedOut: 0,
    streak: 0,
    maxStreak: 0,
    rerollsLeft: 1,
  },
  {
    id: 'p3',
    name: 'Jordan',
    avatar: '⚡',
    color: '#06B6D4',
    score: 0,
    truthsCompleted: 0,
    daresCompleted: 0,
    chickenedOut: 0,
    streak: 0,
    maxStreak: 0,
    rerollsLeft: 1,
  },
  {
    id: 'p4',
    name: 'Maya',
    avatar: '🦄',
    color: '#10B981',
    score: 0,
    truthsCompleted: 0,
    daresCompleted: 0,
    chickenedOut: 0,
    streak: 0,
    maxStreak: 0,
    rerollsLeft: 1,
  },
];

export default function App() {
  // Navigation & View State
  const [currentView, setCurrentView] = useState<GameView>('game');
  const [showCategorySettings, setShowCategorySettings] = useState(false);

  // Player State
  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const saved = localStorage.getItem('tod_party_players');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_PLAYERS;
  });

  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0);

  // Sound settings
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('tod_sound_enabled') !== 'false';
  });

  // Category & Intensity settings
  const [activeCategories, setActiveCategories] = useState<CategoryId[]>([
    'teen_fun',
    'party_classic',
    'deep_secrets',
    'extreme_dares',
    'custom',
  ]);
  const [adultModeEnabled, setAdultModeEnabled] = useState<boolean>(false);
  const [selectedIntensities, setSelectedIntensities] = useState<Intensity[]>([
    'mild',
    'spicy',
    'wild',
    'extreme',
  ]);

  // Questions State
  const [customQuestions, setCustomQuestions] = useState<QuestionItem[]>([]);

  // Modals
  const [isPlayerSetupOpen, setIsPlayerSetupOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  // Load custom questions
  useEffect(() => {
    setCustomQuestions(getCustomQuestions());
  }, []);

  // Sync sound settings
  useEffect(() => {
    sounds.setEnabled(soundEnabled);
    localStorage.setItem('tod_sound_enabled', String(soundEnabled));
  }, [soundEnabled]);

  // Save players to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tod_party_players', JSON.stringify(players));
    } catch {
      // ignore
    }
  }, [players]);

  // Merge default questions with custom submissions
  const allQuestions = useMemo(() => {
    return [...DEFAULT_QUESTIONS, ...customQuestions];
  }, [customQuestions]);

  const handleToggleSound = () => {
    setSoundEnabled(prev => !prev);
  };

  const handleToggleCategory = (catId: CategoryId) => {
    setActiveCategories(prev => {
      if (prev.includes(catId)) {
        if (prev.length <= 1) {
          alert('At least one category deck must remain active!');
          return prev;
        }
        return prev.filter(c => c !== catId);
      } else {
        return [...prev, catId];
      }
    });
  };

  const handleToggleIntensity = (intensity: Intensity) => {
    setSelectedIntensities(prev => {
      if (prev.includes(intensity)) {
        if (prev.length <= 1) {
          alert('At least one intensity level must remain selected!');
          return prev;
        }
        return prev.filter(i => i !== intensity);
      } else {
        return [...prev, intensity];
      }
    });
  };

  // Turn Progression Handler
  const handleAdvanceTurn = (completed: boolean, points: number, type: 'truth' | 'dare') => {
    setPlayers(prev => {
      return prev.map((p, idx) => {
        if (idx !== activePlayerIndex) return p;

        if (completed) {
          const newStreak = p.streak + 1;
          return {
            ...p,
            score: Math.max(0, p.score + points),
            truthsCompleted: type === 'truth' ? p.truthsCompleted + 1 : p.truthsCompleted,
            daresCompleted: type === 'dare' ? p.daresCompleted + 1 : p.daresCompleted,
            streak: newStreak,
            maxStreak: Math.max(p.maxStreak, newStreak),
          };
        } else {
          return {
            ...p,
            score: Math.max(0, p.score + points), // points will be negative (-1 or -2)
            chickenedOut: p.chickenedOut + 1,
            streak: 0,
          };
        }
      });
    });

    // Advance to next player
    setActivePlayerIndex(prev => (prev + 1) % players.length);
  };

  const handleResetScores = () => {
    setPlayers(prev => prev.map(p => ({
      ...p,
      score: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      chickenedOut: 0,
      streak: 0,
      maxStreak: 0,
    })));
  };

  const handleStartTurnFromBottle = (playerIndex: number) => {
    setActivePlayerIndex(playerIndex);
    setCurrentView('game');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-pink-500 selection:text-white relative">
      
      {/* Subtle atmospheric ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      {/* Header conforming to Top Bar Contract */}
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'rules') {
            setIsRulesOpen(true);
          } else {
            setCurrentView(view);
          }
        }}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenLeaderboard={() => setCurrentView('leaderboard')}
        playersCount={players.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 z-10">
        
        {/* VIEW 1: GAME BOARD */}
        {currentView === 'game' && (
          <div className="space-y-6">
            
            {/* Category / Decks Quick Bar */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="flex items-center gap-2 overflow-x-auto text-xs py-1">
                <span className="font-semibold text-slate-400 whitespace-nowrap pl-1">
                  Active Decks:
                </span>
                {activeCategories.map(catId => {
                  const isAdult = catId === 'spicy_adult';
                  const isTeen = catId === 'teen_fun';
                  return (
                    <span
                      key={catId}
                      className={`px-2.5 py-0.5 rounded-md font-medium whitespace-nowrap capitalize text-[11px] ${
                        isAdult 
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-800/60' 
                          : isTeen
                          ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/60'
                          : 'bg-slate-800 text-slate-300 border border-slate-700/60'
                      }`}
                    >
                      {catId.replace('_', ' ')}
                    </span>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setShowCategorySettings(prev => !prev);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ml-2 ${
                  showCategorySettings
                    ? 'bg-pink-600 text-white border-pink-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showCategorySettings ? 'Hide Filters' : 'Decks & Filters'}</span>
              </button>
            </div>

            {/* Expandable Category & Intensity Settings Drawer */}
            {showCategorySettings && (
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl animate-in slide-in-from-top-4 duration-200">
                <CategorySelector
                  activeCategories={activeCategories}
                  onToggleCategory={handleToggleCategory}
                  adultModeEnabled={adultModeEnabled}
                  onSetAdultMode={setAdultModeEnabled}
                  selectedIntensities={selectedIntensities}
                  onToggleIntensity={handleToggleIntensity}
                  allQuestions={allQuestions}
                />
              </div>
            )}

            {/* The Main Game Arena */}
            <GameBoard
              players={players}
              activePlayerIndex={activePlayerIndex}
              onAdvanceTurn={handleAdvanceTurn}
              questions={allQuestions}
              activeCategories={activeCategories}
              selectedIntensities={selectedIntensities}
              onOpenPlayerSetup={() => setIsPlayerSetupOpen(true)}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
              onOpenSpinBottle={() => setCurrentView('spin_bottle')}
            />
          </div>
        )}

        {/* VIEW 2: SPIN THE BOTTLE */}
        {currentView === 'spin_bottle' && (
          <div className="space-y-6">
            <BottleSpinner
              players={players}
              onSelectPlayerForTurn={handleStartTurnFromBottle}
            />
          </div>
        )}

        {/* VIEW 3: CUSTOM CARDS DECK & SUBMISSIONS */}
        {currentView === 'custom_deck' && (
          <CustomQuestionsView
            customQuestions={customQuestions}
            onRefreshCustomQuestions={() => setCustomQuestions(getCustomQuestions())}
          />
        )}

        {/* VIEW 4: LEADERBOARD & STATS */}
        {currentView === 'leaderboard' && (
          <LeaderboardView
            players={players}
            onUpdatePlayers={setPlayers}
            onResetScores={handleResetScores}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/80 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-slate-400">Truth or Dare</span>
            <span aria-hidden="true">·</span>
            <span>Party Edition</span>
            <span aria-hidden="true">·</span>
            <span>{players.length} Players</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => { sounds.playClick(); setIsRulesOpen(true); }}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Rules & Consent
            </button>
            <button
              onClick={() => { sounds.playClick(); setIsPlayerSetupOpen(true); }}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Squad Manager
            </button>
            <button
              onClick={() => { sounds.playClick(); setCurrentView('custom_deck'); }}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Custom Questions
            </button>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <PlayerSetupModal
        isOpen={isPlayerSetupOpen}
        onClose={() => setIsPlayerSetupOpen(false)}
        players={players}
        onUpdatePlayers={setPlayers}
      />

      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onQuestionAdded={() => setCustomQuestions(getCustomQuestions())}
        activeCategories={activeCategories}
      />

      <RulesModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

    </div>
  );
}
