import React from 'react';
import { sounds } from '../utils/soundEffects';
import { ShieldCheck, Trophy, Sparkles, Flame, Check, X } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-pink-950/60 border border-pink-800/60 text-pink-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Party Rules & Guidelines</h2>
              <p className="text-xs text-slate-400">How to play, score, and keep everyone having a blast</p>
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
        <div className="p-6 space-y-6 overflow-y-auto text-sm text-slate-300">
          
          {/* Section 1: Gameplay Flow */}
          <div className="space-y-2">
            <h3 className="font-display font-bold text-white flex items-center gap-2 text-base">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>How Turns Work</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside leading-relaxed">
              <li>Players take turns either sequentially in squad order or by spinning the party bottle.</li>
              <li>When it's your turn, choose between taking a <strong>TRUTH</strong> or a <strong>DARE</strong>.</li>
              <li>A card will be revealed with your prompt. You can choose to activate <strong>Double Dare</strong> for 2x points!</li>
              <li>If you're stuck, you can use a <strong>Card Swap</strong> to draw a fresh prompt.</li>
            </ul>
          </div>

          {/* Section 2: Scoring System */}
          <div className="space-y-2">
            <h3 className="font-display font-bold text-white flex items-center gap-2 text-base">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Scoring & Bravery Points</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span>Complete a Truth</span>
                <span className="font-mono-numbers font-bold text-cyan-400">+1 Point</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span>Complete a Standard Dare</span>
                <span className="font-mono-numbers font-bold text-rose-400">+2 Points</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span>Complete a Double Dare</span>
                <span className="font-mono-numbers font-bold text-amber-400">+4 Points</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span>Chicken Out / Forfeit</span>
                <span className="font-mono-numbers font-bold text-rose-500">-1 Pt + Penalty</span>
              </div>
            </div>
          </div>

          {/* Section 3: Safety & House Golden Rules */}
          <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-900/60 space-y-2">
            <h4 className="font-display font-bold text-rose-300 flex items-center gap-2 text-sm">
              <Flame className="w-4 h-4 text-rose-400" />
              <span>House Golden Rules & Consent</span>
            </h4>
            <div className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
              <p><strong>1. Zero Guilt Opt-Out:</strong> Any player can pass on any prompt without pressure or judgment.</p>
              <p><strong>2. Mutual Consent:</strong> Dares involving physical contact, dancing, or phone messages require the enthusiastic consent of everyone involved.</p>
              <p><strong>3. Keep It Fun:</strong> Never perform any stunt that could cause physical injury or property damage.</p>
              <p><strong>4. Age Appropriateness:</strong> Use the <strong>Teen Vibes</strong> category when playing with minors, and reserve <strong>Spicy (18+)</strong> strictly for consenting adult gatherings.</p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-800 bg-slate-900/90">
          <button
            type="button"
            onClick={() => { sounds.playSuccess(); onClose(); }}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-500 rounded-lg transition-colors cursor-pointer shadow-md shadow-pink-950"
          >
            <Check className="w-4 h-4" />
            <span>Got It, Let's Play!</span>
          </button>
        </div>

      </div>
    </div>
  );
};
