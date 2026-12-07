import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Player, QuestionItem, CategoryId, Intensity } from '../types/game';
import { sounds } from '../utils/soundEffects';
import { FORFEIT_PENALTIES } from '../data/questions';
import { 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Flame, 
  Sparkles, 
  RefreshCw, 
  Plus, 
  Zap, 
  Users, 
  Pause,
  AlertTriangle,
  Clock,
  Shuffle
} from 'lucide-react';

interface GameBoardProps {
  players: Player[];
  activePlayerIndex: number;
  onAdvanceTurn: (completed: boolean, points: number, type: 'truth' | 'dare') => void;
  questions: QuestionItem[];
  activeCategories: CategoryId[];
  selectedIntensities: Intensity[];
  onOpenPlayerSetup: () => void;
  onOpenQuickAdd: () => void;
  onOpenSpinBottle: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  players,
  activePlayerIndex,
  onAdvanceTurn,
  questions,
  activeCategories,
  selectedIntensities,
  onOpenPlayerSetup,
  onOpenQuickAdd,
  onOpenSpinBottle,
}) => {
  const currentPlayer = players[activePlayerIndex] || players[0];

  // Game card states
  const [selectedType, setSelectedType] = useState<'truth' | 'dare' | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionItem | null>(null);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isDoubleDare, setIsDoubleDare] = useState<boolean>(false);

  // Timer states
  const [timerSeconds, setTimerSeconds] = useState<number>(30);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [initialTimer, setInitialTimer] = useState<number>(30);

  // Forfeit penalty popup
  const [penaltyText, setPenaltyText] = useState<string | null>(null);

  // Filter valid pool of questions
  const getFilteredQuestions = (type: 'truth' | 'dare') => {
    return questions.filter(q => 
      q.type === type &&
      activeCategories.includes(q.category) &&
      selectedIntensities.includes(q.intensity)
    );
  };

  // Pick question
  const handleSelectType = (type: 'truth' | 'dare') => {
    sounds.playCardFlip();
    const pool = getFilteredQuestions(type);
    if (pool.length === 0) {
      alert("No questions found matching your active categories and intensity filters. Please adjust categories in settings.");
      return;
    }
    const randomQ = pool[Math.floor(Math.random() * pool.length)];
    setSelectedType(type);
    setCurrentQuestion(randomQ);
    setIsFlipped(true);
    setIsDoubleDare(false);

    // Setup timer if dare
    const duration = randomQ.timerSeconds || 45;
    setTimerSeconds(duration);
    setInitialTimer(duration);
    setIsTimerRunning(false);
  };

  // Timer countdown hook
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            sounds.playBuzzer();
            setIsTimerRunning(false);
            return 0;
          }
          if (prev <= 6) {
            sounds.playTick();
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  // Toggle Double Dare
  const handleToggleDoubleDare = () => {
    sounds.playDoubleDare();
    setIsDoubleDare(prev => !prev);
  };

  // Reroll question (Swap)
  const handleRerollQuestion = () => {
    if (!selectedType) return;
    sounds.playCardFlip();
    const pool = getFilteredQuestions(selectedType).filter(q => q.id !== currentQuestion?.id);
    if (pool.length === 0) {
      alert("No other questions available in this category pool.");
      return;
    }
    const newQ = pool[Math.floor(Math.random() * pool.length)];
    setCurrentQuestion(newQ);
    const duration = newQ.timerSeconds || 45;
    setTimerSeconds(duration);
    setInitialTimer(duration);
    setIsTimerRunning(false);
  };

  // Complete action
  const handleComplete = () => {
    sounds.playSuccess();
    const basePoints = currentQuestion?.points || (selectedType === 'dare' ? 2 : 1);
    const finalPoints = isDoubleDare ? basePoints * 2 : basePoints;

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#EC4899', '#8B5CF6', '#06B6D4', '#F59E0B'],
      });
    } catch {
      // ignore
    }

    onAdvanceTurn(true, finalPoints, selectedType!);
    resetTurnState();
  };

  // Chicken out action
  const handleChickenOut = () => {
    sounds.playBuzzer();
    const penaltyPenalty = FORFEIT_PENALTIES[Math.floor(Math.random() * FORFEIT_PENALTIES.length)];
    setPenaltyText(penaltyPenalty);
  };

  const confirmForfeitAndAdvance = () => {
    const penaltyPoints = isDoubleDare ? -2 : -1;
    onAdvanceTurn(false, penaltyPoints, selectedType!);
    setPenaltyText(null);
    resetTurnState();
  };

  const resetTurnState = () => {
    setSelectedType(null);
    setCurrentQuestion(null);
    setIsFlipped(false);
    setIsDoubleDare(false);
    setIsTimerRunning(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Turn Banner & Active Player HUD */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800/90 shadow-xl backdrop-blur-sm gap-4">
        
        {/* Player Profile & Turn Spotlight */}
        <div className="flex items-center gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg relative"
            style={{
              backgroundColor: `${currentPlayer.color}25`,
              border: `2px solid ${currentPlayer.color}`,
              boxShadow: `0 0 20px ${currentPlayer.color}30`,
            }}
          >
            {currentPlayer.avatar}
            {currentPlayer.streak >= 2 && (
              <span className="absolute -top-2 -right-2 text-xs bg-amber-500 text-slate-950 font-bold px-1.5 py-0.5 rounded-full shadow-sm">
                🔥{currentPlayer.streak}
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-pink-400">
                Current Turn
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">
                Player {activePlayerIndex + 1} of {players.length}
              </span>
            </div>
            
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">
              {currentPlayer.name}
            </h1>

            {/* Clean unboxed score metadata */}
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-numbers mt-0.5">
              <span className="text-pink-300 font-semibold">{currentPlayer.score} Pts</span>
              <span aria-hidden="true">·</span>
              <span>{currentPlayer.truthsCompleted} Truths</span>
              <span aria-hidden="true">·</span>
              <span>{currentPlayer.daresCompleted} Dares</span>
              {currentPlayer.chickenedOut > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-400">{currentPlayer.chickenedOut} Chickened</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quick actions: Squad manager & Spin bottle shortcut */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { sounds.playClick(); onOpenSpinBottle(); }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-800 hover:text-white rounded-xl border border-slate-700/60 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Spin Bottle</span>
          </button>

          <button
            type="button"
            onClick={() => { sounds.playClick(); onOpenPlayerSetup(); }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-800 hover:text-white rounded-xl border border-slate-700/60 transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-pink-400" />
            <span>Squad ({players.length})</span>
          </button>
        </div>
      </div>

      {/* Main Playing Arena */}
      {!selectedType ? (
        /* PHASE 1: The Dilemma (Truth or Dare Choice) */
        <div className="space-y-4">
          <div className="text-center py-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentPlayer.name}, Choose Your Fate
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Select Truth to confess, or Dare to take on the challenge
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            
            {/* TRUTH CARD */}
            <button
              type="button"
              onClick={() => handleSelectType('truth')}
              className="group relative flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-cyan-950/60 via-slate-900/90 to-blue-950/60 border-2 border-cyan-500/40 hover:border-cyan-400 hover:shadow-2xl hover:shadow-cyan-500/20 hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer min-h-[220px]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-cyan-900/50 border border-cyan-700/60 text-cyan-300">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <span className="font-mono-numbers text-xs font-bold text-cyan-400 bg-cyan-950/80 border border-cyan-800/60 px-2.5 py-1 rounded-full">
                    +1 Point
                  </span>
                </div>
                
                <h3 className="font-display text-3xl font-extrabold text-white tracking-tight group-hover:text-cyan-300 transition-colors pt-4">
                  TRUTH
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Answer an unfiltered, revealing question with complete and total honesty in front of your friends.
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-cyan-900/50 text-xs text-cyan-400/90">
                <span>Safe to spicy confessions</span>
                <span className="group-hover:translate-x-1 transition-transform font-bold">Pick Truth →</span>
              </div>
            </button>

            {/* DARE CARD */}
            <button
              type="button"
              onClick={() => handleSelectType('dare')}
              className="group relative flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-rose-950/60 via-slate-900/90 to-pink-950/60 border-2 border-rose-500/40 hover:border-rose-400 hover:shadow-2xl hover:shadow-rose-500/20 hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer min-h-[220px]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-rose-900/50 border border-rose-700/60 text-rose-300">
                    <Flame className="w-6 h-6" />
                  </div>
                  <span className="font-mono-numbers text-xs font-bold text-rose-400 bg-rose-950/80 border border-rose-800/60 px-2.5 py-1 rounded-full">
                    +2 to +3 Points
                  </span>
                </div>
                
                <h3 className="font-display text-3xl font-extrabold text-white tracking-tight group-hover:text-rose-300 transition-colors pt-4">
                  DARE
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Perform a bold, hilarious, or ridiculous stunt. You can't back out without facing a penalty!
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-rose-900/50 text-xs text-rose-400/90">
                <span>Adrenaline, stunts & roasts</span>
                <span className="group-hover:translate-x-1 transition-transform font-bold">Pick Dare →</span>
              </div>
            </button>

          </div>

          {/* Random Choice Button */}
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => {
                const choice = Math.random() > 0.5 ? 'truth' : 'dare';
                handleSelectType(choice);
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 hover:text-white rounded-xl border border-slate-700 transition-all cursor-pointer shadow-sm"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              <span>Random Fate (Surprise Me)</span>
            </button>
          </div>
        </div>
      ) : (
        /* PHASE 2: The Active Question Card Revealed */
        <div className="space-y-6 animate-in zoom-in-95 duration-200">
          
          <div className={`relative p-6 sm:p-10 rounded-3xl border-2 shadow-2xl transition-all ${
            selectedType === 'truth'
              ? 'bg-gradient-to-b from-cyan-950/40 via-slate-900 to-slate-950 border-cyan-500/50 shadow-cyan-950/40'
              : 'bg-gradient-to-b from-rose-950/40 via-slate-900 to-slate-950 border-rose-500/50 shadow-rose-950/40'
          }`}>
            
            {/* Top Card Bar: Type, points, author, reroll */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
              
              <div className="flex items-center gap-2">
                <span className={`text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                  selectedType === 'truth'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-800/60'
                    : 'bg-rose-950 text-rose-400 border border-rose-800/60'
                }`}>
                  {isDoubleDare ? '🔥 DOUBLE DARE' : selectedType.toUpperCase()}
                </span>

                {/* Clean unboxed metadata */}
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="capitalize">{currentQuestion?.intensity} intensity</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-numbers font-semibold text-amber-300">
                    {isDoubleDare ? ((currentQuestion?.points || 2) * 2) : currentQuestion?.points} Pts
                  </span>
                </div>
              </div>

              {/* Reroll card button */}
              <button
                type="button"
                onClick={handleRerollQuestion}
                title="Swap this question for another"
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-lg border border-slate-700/60 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span className="hidden sm:inline">Swap Card</span>
              </button>
            </div>

            {/* Prompt Text (Dominant anchor, text-wrap: balance) */}
            <div className="py-4 sm:py-6 text-center">
              <p className="font-display text-xl sm:text-3xl font-bold text-white leading-snug sm:leading-tight max-w-2xl mx-auto" style={{ textWrap: 'balance' }}>
                "{currentQuestion?.text}"
              </p>

              {currentQuestion?.author && (
                <p className="text-xs text-slate-500 mt-4">
                  Submitted by <span className="text-pink-400 font-medium">{currentQuestion.author}</span>
                </p>
              )}
            </div>

            {/* Optional Countdown Timer for Dares */}
            {selectedType === 'dare' && (
              <div className="mt-4 p-4 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Clock className={`w-5 h-5 ${timerSeconds <= 5 && timerSeconds > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
                  <div>
                    <span className="text-xs text-slate-400">Dare Timer</span>
                    <div className="font-mono-numbers text-xl font-bold text-white">
                      00:{timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                    </div>
                  </div>
                </div>

                {/* Timer Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsTimerRunning(prev => !prev);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      isTimerRunning
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isTimerRunning ? 'Pause' : 'Start Timer'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsTimerRunning(false);
                      setTimerSeconds(initialTimer);
                    }}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Reset Timer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Power Up: Double Dare (if Dare selected) */}
            {selectedType === 'dare' && (
              <div className="mt-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="flex items-center gap-2 text-xs">
                  <Zap className={`w-4 h-4 ${isDoubleDare ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className={isDoubleDare ? 'text-amber-300 font-semibold' : 'text-slate-300'}>
                    Double Dare Multiplier (+4 Pts / -2 on Forfeit)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleDoubleDare}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    isDoubleDare
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950 font-bold'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {isDoubleDare ? 'Active (2x)' : 'Double It!'}
                </button>
              </div>
            )}

          </div>

          {/* Action Resolution Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            
            {/* COMPLETE BUTTON */}
            <button
              type="button"
              onClick={handleComplete}
              className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-base shadow-lg shadow-emerald-950/50 hover:shadow-emerald-900/60 transition-all cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                Completed (+{isDoubleDare ? (currentQuestion?.points || 2) * 2 : (currentQuestion?.points || (selectedType === 'dare' ? 2 : 1))} Pts)
              </span>
            </button>

            {/* CHICKEN OUT BUTTON */}
            <button
              type="button"
              onClick={handleChickenOut}
              className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-slate-800 hover:bg-rose-950/80 hover:border-rose-700/80 border border-slate-700 text-rose-300 font-display font-semibold text-base transition-all cursor-pointer active:scale-95"
            >
              <XCircle className="w-5 h-5 text-rose-400" />
              <span>Chicken Out / Forfeit ({isDoubleDare ? '-2' : '-1'} Pt)</span>
            </button>

          </div>

        </div>
      )}

      {/* Forfeit Penalty Modal (when a player chickens out) */}
      {penaltyText && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-md w-full p-6 rounded-2xl bg-slate-900 border border-rose-500/60 shadow-2xl shadow-rose-950/50 space-y-4 text-center">
            
            <div className="w-16 h-16 rounded-full bg-rose-950/80 border border-rose-800/80 text-rose-400 flex items-center justify-center text-3xl mx-auto shadow-inner">
              🐔
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Chicken Out Penalty
              </span>
              <h3 className="font-display text-xl font-bold text-white mt-1">
                {currentPlayer.name} Must Pay the Price!
              </h3>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <p className="text-sm font-medium text-amber-200 leading-relaxed">
                "{penaltyText}"
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  sounds.playCardFlip();
                  const newPenalty = FORFEIT_PENALTIES[Math.floor(Math.random() * FORFEIT_PENALTIES.length)];
                  setPenaltyText(newPenalty);
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Reroll Penalty</span>
              </button>

              <button
                type="button"
                onClick={confirmForfeitAndAdvance}
                className="px-5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors cursor-pointer shadow-md shadow-rose-950"
              >
                Penalty Done · Next Player
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Quick Submission Bar */}
      <div className="pt-4 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/60">
        <div className="flex items-center gap-2">
          <span>Active Deck: {activeCategories.length} Categories</span>
          <span aria-hidden="true">·</span>
          <span>{questions.length} Total Cards</span>
        </div>
        <button
          type="button"
          onClick={() => { sounds.playClick(); onOpenQuickAdd(); }}
          className="text-pink-400 hover:text-pink-300 font-medium flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Suggest a Question Live</span>
        </button>
      </div>

    </div>
  );
};
