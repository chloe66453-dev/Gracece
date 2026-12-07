import React, { useState } from 'react';
import { CATEGORIES } from '../data/questions';
import { CategoryId, Intensity, QuestionItem } from '../types/game';
import { sounds } from '../utils/soundEffects';
import { Sparkles, PartyPopper, Moon, Flame, Zap, PenLine, ShieldAlert, Check } from 'lucide-react';

interface CategorySelectorProps {
  activeCategories: CategoryId[];
  onToggleCategory: (catId: CategoryId) => void;
  adultModeEnabled: boolean;
  onSetAdultMode: (enabled: boolean) => void;
  selectedIntensities: Intensity[];
  onToggleIntensity: (intensity: Intensity) => void;
  allQuestions: QuestionItem[];
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  activeCategories,
  onToggleCategory,
  adultModeEnabled,
  onSetAdultMode,
  selectedIntensities,
  onToggleIntensity,
  allQuestions,
}) => {
  const [showAgeGateModal, setShowAgeGateModal] = useState(false);

  const getCategoryIcon = (id: CategoryId) => {
    switch (id) {
      case 'teen_fun': return <Sparkles className="w-5 h-5 text-cyan-400" />;
      case 'party_classic': return <PartyPopper className="w-5 h-5 text-amber-400" />;
      case 'deep_secrets': return <Moon className="w-5 h-5 text-indigo-400" />;
      case 'spicy_adult': return <Flame className="w-5 h-5 text-rose-500" />;
      case 'extreme_dares': return <Zap className="w-5 h-5 text-emerald-400" />;
      case 'custom': return <PenLine className="w-5 h-5 text-fuchsia-400" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const getQuestionCounts = (catId: CategoryId) => {
    const truths = allQuestions.filter(q => q.category === catId && q.type === 'truth').length;
    const dares = allQuestions.filter(q => q.category === catId && q.type === 'dare').length;
    return { truths, dares, total: truths + dares };
  };

  const handleCategoryClick = (cat: typeof CATEGORIES[0]) => {
    sounds.playClick();
    if (cat.isAdultOnly && !adultModeEnabled && !activeCategories.includes(cat.id)) {
      setShowAgeGateModal(true);
      return;
    }
    onToggleCategory(cat.id);
  };

  const confirmAdultMode = () => {
    sounds.playSuccess();
    onSetAdultMode(true);
    if (!activeCategories.includes('spicy_adult')) {
      onToggleCategory('spicy_adult');
    }
    setShowAgeGateModal(false);
  };

  const intensities: { key: Intensity; label: string; desc: string }[] = [
    { key: 'mild', label: 'Mild', desc: 'Chill & friendly' },
    { key: 'spicy', label: 'Spicy', desc: 'Juicy & cheeky' },
    { key: 'wild', label: 'Wild', desc: 'Bold & energetic' },
    { key: 'extreme', label: 'Extreme', desc: 'No holding back' },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Category Selection Cards */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h2 className="font-display text-lg font-bold text-white tracking-tight">Party Categories</h2>
            <p className="text-xs text-slate-400">Choose which card decks to include in your party session</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{activeCategories.length} selected</span>
            <span aria-hidden="true">·</span>
            <span>
              {allQuestions.filter(q => activeCategories.includes(q.category)).length} active cards
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategories.includes(cat.id);
            const counts = getQuestionCounts(cat.id);

            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                type="button"
                className={`relative flex flex-col justify-between p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900/90 border-pink-500/60 shadow-lg shadow-pink-950/20 ring-1 ring-pink-500/40'
                    : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70 hover:border-slate-700/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50">
                      {getCategoryIcon(cat.id)}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {cat.isAdultOnly && (
                        <span className="text-[11px] font-semibold text-rose-400 bg-rose-950/60 border border-rose-800/60 px-1.5 py-0.5 rounded">
                          18+ Adult
                        </span>
                      )}
                      {cat.targetAudience === 'teen' && (
                        <span className="text-[11px] font-medium text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-1.5 py-0.5 rounded">
                          Teen Friendly
                        </span>
                      )}
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-pink-600 border-pink-500 text-white'
                            : 'border-slate-700 bg-slate-800/50'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  </div>

                  <h3 className="font-display font-semibold text-slate-100 text-base">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                {/* Metadata: clean unboxed text with separators */}
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-400 font-mono-numbers">
                  <span>{counts.truths} Truths</span>
                  <span aria-hidden="true">·</span>
                  <span>{counts.dares} Dares</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Intensity Level Segmented Tabs */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Intensity Filters
            </span>
            <p className="text-xs text-slate-400">Include prompt spice levels</p>
          </div>
          <span className="text-xs text-slate-400">
            {selectedIntensities.length === 4 ? 'All intensities active' : `${selectedIntensities.length} active`}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {intensities.map(({ key, label, desc }) => {
            const active = selectedIntensities.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onToggleIntensity(key);
                }}
                className={`flex flex-col items-start p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-pink-950/40 border-pink-500/50 text-pink-200'
                    : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-semibold">{label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-pink-400" />}
                </div>
                <span className="text-[11px] text-slate-400 mt-0.5">{desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 18+ Adult Disclaimer & Confirmation Modal */}
      {showAgeGateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-md w-full p-6 rounded-2xl bg-slate-900 border border-rose-500/50 shadow-2xl shadow-rose-950/40 space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-800/80">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">Age Confirmation Required</h3>
                <p className="text-xs text-rose-300">Spicy & Romantic Category (18+)</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              This category contains flirtatious confessions, mature relationship questions, and romantic party dares intended exclusively for adult players (18+).
            </p>

            <p className="text-xs text-slate-400">
              Ensure all players present at your party are comfortable with adult themes and give enthusiastic consent before proceeding.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setShowAgeGateModal(false);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAdultMode}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors cursor-pointer shadow-md shadow-rose-950"
              >
                Everyone is 18+ · Enable Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
