import React, { useState } from 'react';
import { CategoryId, Intensity, QuestionItem } from '../types/game';
import { CATEGORIES } from '../data/questions';
import { addCustomQuestion } from '../utils/customQuestions';
import { sounds } from '../utils/soundEffects';
import { Plus, X, Sparkles, Flame, Check } from 'lucide-react';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionAdded: () => void;
  activeCategories: CategoryId[];
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  onQuestionAdded,
  activeCategories,
}) => {
  const [text, setText] = useState('');
  const [type, setType] = useState<'truth' | 'dare'>('truth');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<CategoryId>(activeCategories[0] || 'party_classic');
  const [intensity, setIntensity] = useState<Intensity>('mild');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    sounds.playSuccess();
    addCustomQuestion({
      type,
      category,
      intensity,
      ageRating: 'all',
      text: text.trim(),
      author: author.trim() || 'Party Guest',
      points: type === 'dare' ? 2 : 1,
      timerSeconds: type === 'dare' ? 45 : undefined,
    });

    onQuestionAdded();
    setText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-pink-500/50 shadow-2xl shadow-pink-950/40 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-2 text-pink-400">
            <Plus className="w-5 h-5" />
            <h3 className="font-display text-base font-bold text-white">Quick Question Drop</h3>
          </div>
          <button
            onClick={() => { sounds.playClick(); onClose(); }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => { sounds.playClick(); setType('truth'); }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                type === 'truth'
                  ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>TRUTH (+1)</span>
            </button>

            <button
              type="button"
              onClick={() => { sounds.playClick(); setType('dare'); }}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                type === 'dare'
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>DARE (+2)</span>
            </button>
          </div>

          {/* Prompt */}
          <div className="space-y-1">
            <label className="text-xs text-slate-300 font-medium">Prompt</label>
            <textarea
              required
              rows={3}
              placeholder={type === 'truth' ? "Write a funny or juicy truth..." : "Write a bold party dare..."}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-pink-500"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-medium">Author Tag</label>
              <input
                type="text"
                placeholder="Your name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={20}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => { sounds.playClick(); onClose(); }}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!text.trim()}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer shadow-md shadow-pink-950"
            >
              <Check className="w-4 h-4" />
              <span>Add to Game</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
