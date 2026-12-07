import React, { useState, useRef } from 'react';
import { Player } from '../types/game';
import { sounds } from '../utils/soundEffects';
import { Play, Sparkles, Shuffle, ArrowRight } from 'lucide-react';

interface BottleSpinnerProps {
  players: Player[];
  onSelectPlayerForTurn: (playerIndex: number) => void;
}

export const BottleSpinner: React.FC<BottleSpinnerProps> = ({
  players,
  onSelectPlayerForTurn,
}) => {
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [selectedPlayerIndex, setSelectedPlayerIndex] = useState<number | null>(null);
  const spinAudioRef = useRef<NodeJS.Timeout | null>(null);

  const numPlayers = players.length;
  const sliceAngle = 360 / Math.max(numPlayers, 1);

  const handleSpin = () => {
    if (isSpinning || numPlayers === 0) return;
    setIsSpinning(true);
    setSelectedPlayerIndex(null);

    // Pick random target player
    const targetIndex = Math.floor(Math.random() * numPlayers);

    // Calculate angle: slice angle * index + offset to center in slice
    // Add 5 to 8 full revolutions (1800 to 2880 degrees)
    const extraRotations = (5 + Math.floor(Math.random() * 4)) * 360;
    const targetAngle = targetIndex * sliceAngle + sliceAngle / 2;
    // Current base normalized
    const currentBase = rotation - (rotation % 360);
    const finalAngle = currentBase + extraRotations + (360 - targetAngle);

    setRotation(finalAngle);

    // Play periodic ticking sounds during spin
    let tickCount = 0;
    const maxTicks = 25;
    const intervalTime = 120;
    spinAudioRef.current = setInterval(() => {
      sounds.playSpinTick();
      tickCount++;
      if (tickCount >= maxTicks) {
        if (spinAudioRef.current) clearInterval(spinAudioRef.current);
      }
    }, intervalTime);

    // Spin animation duration is 3.5s
    setTimeout(() => {
      setIsSpinning(false);
      setSelectedPlayerIndex(targetIndex);
      sounds.playSuccess();
    }, 3500);
  };

  const handleStartChosenTurn = () => {
    if (selectedPlayerIndex !== null) {
      sounds.playCardFlip();
      onSelectPlayerForTurn(selectedPlayerIndex);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 text-center">
      
      {/* Title & Directions */}
      <div>
        <h2 className="font-display text-2xl font-bold text-white tracking-tight">
          Spin the Party Bottle
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Let the bottle pick who faces the next Truth or Dare challenge!
        </p>
      </div>

      {/* The Turntable Circle */}
      <div className="relative w-80 h-80 sm:w-96 sm:h-96 mx-auto flex items-center justify-center">
        
        {/* Outer Circular Ring with subtle neon glow */}
        <div className="absolute inset-0 rounded-full border-2 border-slate-800 bg-gradient-to-b from-slate-900/90 to-slate-950 shadow-2xl shadow-pink-950/20" />

        {/* Circular Player Nodes arranged around perimeter */}
        {players.map((player, idx) => {
          const angle = (idx * sliceAngle) - 90; // Top is 0 deg
          const rad = (angle * Math.PI) / 180;
          // Radius offset
          const r = 135; // distance from center in px
          const x = Math.cos(rad) * r;
          const y = Math.sin(rad) * r;

          const isSelected = selectedPlayerIndex === idx;

          return (
            <div
              key={player.id}
              className="absolute z-20 transition-all duration-300 pointer-events-none"
              style={{
                transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
                left: '50%',
                top: '50%',
              }}
            >
              <div
                className={`flex flex-col items-center gap-1 transition-all ${
                  isSelected
                    ? 'scale-125 z-30 drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]'
                    : 'opacity-85'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-lg transition-transform ${
                    isSelected
                      ? 'ring-4 ring-pink-500 bg-pink-950 scale-110 shadow-lg'
                      : 'border-2 border-slate-700 bg-slate-900'
                  }`}
                  style={{
                    borderColor: isSelected ? '#EC4899' : player.color,
                  }}
                >
                  {player.avatar}
                </div>
                <span className={`text-[11px] font-semibold whitespace-nowrap px-1.5 py-0.5 rounded ${
                  isSelected ? 'bg-pink-600 text-white shadow-md' : 'text-slate-300 bg-slate-900/80'
                }`}>
                  {player.name}
                </span>
              </div>
            </div>
          );
        })}

        {/* Center Turntable Pivot */}
        <div className="absolute w-28 h-28 rounded-full bg-slate-900/80 border border-slate-700/80 flex items-center justify-center z-10 shadow-inner">
          <div className="w-10 h-10 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-pink-500 shadow-lg shadow-pink-500/80" />
          </div>
        </div>

        {/* The Bottle Needle / Bottle Image */}
        <div
          className="absolute z-15 w-44 h-44 flex items-center justify-center cursor-pointer select-none"
          onClick={handleSpin}
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 3.5s cubic-bezier(0.12, 0.8, 0.2, 1)' : 'none',
          }}
        >
          {/* Top-down neon bottle indicator */}
          <div className="relative flex flex-col items-center">
            {/* Bottle Top Neck (The pointer) */}
            <div className="w-3.5 h-16 bg-gradient-to-t from-pink-500 to-rose-400 rounded-t-full shadow-[0_0_15px_rgba(244,63,94,0.9)] relative">
              {/* Pointer arrowhead glow */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-x-6 border-x-transparent border-b-8 border-b-rose-400" />
            </div>

            {/* Bottle Center Body */}
            <div className="w-12 h-20 bg-gradient-to-b from-pink-600 via-purple-700 to-slate-950 rounded-b-2xl border border-pink-400/40 shadow-xl flex items-center justify-center">
              <span className="text-[10px] font-display font-black text-white rotate-90 tracking-widest opacity-80">
                VERITAS
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Spinner Controls & Result Spotlight */}
      <div className="space-y-4 pt-2">
        {selectedPlayerIndex !== null ? (
          <div className="p-4 rounded-2xl bg-pink-950/40 border border-pink-500/50 shadow-xl max-w-md mx-auto space-y-3 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-center gap-2 text-pink-400">
              <Sparkles className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">The Bottle Has Decided!</span>
            </div>

            <div className="text-xl font-display font-bold text-white flex items-center justify-center gap-2">
              <span className="text-2xl">{players[selectedPlayerIndex].avatar}</span>
              <span>{players[selectedPlayerIndex].name}</span>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleSpin}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Spin Again</span>
              </button>

              <button
                type="button"
                onClick={handleStartChosenTurn}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-500 rounded-xl transition-colors cursor-pointer shadow-lg shadow-pink-950"
              >
                <span>Play Turn</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              disabled={isSpinning}
              onClick={handleSpin}
              className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-display font-bold text-base shadow-xl shadow-pink-950/60 hover:shadow-pink-900/80 transition-all cursor-pointer active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{isSpinning ? 'Spinning...' : 'SPIN BOTTLE'}</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
