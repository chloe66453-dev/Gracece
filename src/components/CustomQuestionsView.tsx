import React, { useState, useRef } from 'react';
import { QuestionItem, CategoryId, Intensity, AgeRating } from '../types/game';
import { CATEGORIES } from '../data/questions';
import { sounds } from '../utils/soundEffects';
import { 
  addCustomQuestion, 
  deleteCustomQuestion, 
  exportCustomQuestionsJSON, 
  importCustomQuestionsJSON 
} from '../utils/customQuestions';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Search, 
  Sparkles, 
  Flame, 
  Check, 
  Clock, 
  FileText 
} from 'lucide-react';

interface CustomQuestionsViewProps {
  customQuestions: QuestionItem[];
  onRefreshCustomQuestions: () => void;
}

export const CustomQuestionsView: React.FC<CustomQuestionsViewProps> = ({
  customQuestions,
  onRefreshCustomQuestions,
}) => {
  // Form states
  const [promptText, setPromptText] = useState('');
  const [type, setType] = useState<'truth' | 'dare'>('truth');
  const [category, setCategory] = useState<CategoryId>('custom');
  const [intensity, setIntensity] = useState<Intensity>('mild');
  const [ageRating, setAgeRating] = useState<AgeRating>('all');
  const [author, setAuthor] = useState('');
  const [timerSeconds, setTimerSeconds] = useState<number>(45);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'truth' | 'dare'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim()) return;

    sounds.playSuccess();
    addCustomQuestion({
      type,
      category,
      intensity,
      ageRating,
      text: promptText.trim(),
      author: author.trim() || 'Party Guest',
      points: type === 'dare' ? 2 : 1,
      timerSeconds: type === 'dare' ? timerSeconds : undefined,
    });

    setPromptText('');
    onRefreshCustomQuestions();
    showToast('Custom card added to party deck!');
  };

  const handleDelete = (id: string) => {
    sounds.playClick();
    deleteCustomQuestion(id);
    onRefreshCustomQuestions();
    showToast('Question deleted');
  };

  const handleExport = () => {
    sounds.playClick();
    exportCustomQuestionsJSON();
    showToast('Custom deck exported');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importCustomQuestionsJSON(content);
      if (res.success) {
        sounds.playSuccess();
        onRefreshCustomQuestions();
        showToast(`Successfully imported ${res.count} cards!`);
      } else {
        sounds.playBuzzer();
        alert(`Import failed: ${res.error}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredList = customQuestions.filter(q => {
    const matchesSearch = q.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.author && q.author.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || q.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 text-white font-medium text-xs shadow-2xl animate-in slide-in-from-bottom duration-200">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">
            Custom Party Cards
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Write your own customized Truths and Dares with inside jokes for tonight's party
          </p>
        </div>

        {/* Export / Import Deck buttons */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Import JSON</span>
          </button>
          
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700 hover:text-white rounded-lg border border-slate-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-pink-400" />
            <span>Export Deck</span>
          </button>
        </div>
      </div>

      {/* Submission Form and Live Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* The Submission Form (7 cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800/90 shadow-xl space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-pink-400">
            Submit New Question
          </span>

          {/* Type Toggle: Truth or Dare */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => { sounds.playClick(); setType('truth'); }}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                type === 'truth'
                  ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-md'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>TRUTH (+1 Pt)</span>
            </button>

            <button
              type="button"
              onClick={() => { sounds.playClick(); setType('dare'); }}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                type === 'dare'
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-md'
                  : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>DARE (+2 Pts)</span>
            </button>
          </div>

          {/* Question Textarea */}
          <div className="space-y-1">
            <label className="text-xs text-slate-300 font-medium">Question or Dare Prompt</label>
            <textarea
              required
              rows={3}
              placeholder={type === 'truth' ? "e.g., What is something you're secretly guilty of doing this week?" : "e.g., Do your best impression of the person sitting across from you."}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-950/90 border border-slate-700/80 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 resize-none"
            />
          </div>

          {/* Category & Intensity Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-medium">Deck Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full px-3 py-2 text-xs bg-slate-950/90 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-pink-500 cursor-pointer"
              >
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-medium">Intensity</label>
              <select
                value={intensity}
                onChange={(e) => setIntensity(e.target.value as Intensity)}
                className="w-full px-3 py-2 text-xs bg-slate-950/90 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-pink-500 cursor-pointer"
              >
                <option value="mild">Mild (Friendly)</option>
                <option value="spicy">Spicy (Cheeky)</option>
                <option value="wild">Wild (Bold)</option>
                <option value="extreme">Extreme (Wildest)</option>
              </select>
            </div>
          </div>

          {/* Age Rating & Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-medium">Audience</label>
              <select
                value={ageRating}
                onChange={(e) => setAgeRating(e.target.value as AgeRating)}
                className="w-full px-3 py-2 text-xs bg-slate-950/90 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-pink-500 cursor-pointer"
              >
                <option value="all">All Ages / Party</option>
                <option value="teen">Teenager Friendly</option>
                <option value="adult">Adults Only (18+)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-medium">Author (Your Nickname)</label>
              <input
                type="text"
                placeholder="e.g. Jordan (or Anonymous)"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={24}
                className="w-full px-3 py-2 text-xs bg-slate-950/90 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          {/* Suggested timer if dare */}
          {type === 'dare' && (
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Suggested Timer</span>
                <span className="font-mono-numbers text-pink-400 font-bold">{timerSeconds} Seconds</span>
              </div>
              <input
                type="range"
                min={15}
                max={90}
                step={15}
                value={timerSeconds}
                onChange={(e) => setTimerSeconds(Number(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer"
              />
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={!promptText.trim()}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 disabled:pointer-events-none text-white font-display font-bold text-sm shadow-lg shadow-pink-950 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Card to Active Deck</span>
          </button>
        </form>

        {/* Live Preview Card (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Live Card Preview
          </span>

          <div className={`p-6 rounded-2xl border-2 transition-all shadow-xl min-h-[260px] flex flex-col justify-between ${
            type === 'truth'
              ? 'bg-gradient-to-b from-cyan-950/50 to-slate-900 border-cyan-500/60 shadow-cyan-950/30'
              : 'bg-gradient-to-b from-rose-950/50 to-slate-900 border-rose-500/60 shadow-rose-950/30'
          }`}>
            <div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  type === 'truth' ? 'bg-cyan-950 text-cyan-400' : 'bg-rose-950 text-rose-400'
                }`}>
                  {type.toUpperCase()}
                </span>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="capitalize">{intensity}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-numbers font-semibold text-amber-300">
                    {type === 'dare' ? 2 : 1} Pts
                  </span>
                </div>
              </div>

              <p className="font-display text-base font-semibold text-white leading-relaxed">
                {promptText.trim() ? `"${promptText.trim()}"` : '"Your prompt text will appear here with live preview..."'}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>By {author.trim() || 'You'}</span>
              {type === 'dare' && (
                <div className="flex items-center gap-1 font-mono-numbers text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-pink-400" />
                  <span>{timerSeconds}s</span>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Existing Custom Questions List */}
      <div className="space-y-4 pt-4 border-t border-slate-800/80">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Submitted Cards in Deck ({customQuestions.length})
            </h3>
            <p className="text-xs text-slate-400">
              These cards are automatically shuffled into game rounds
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search cards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500 w-36 sm:w-48"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
              {(['all', 'truth', 'dare'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { sounds.playClick(); setFilterType(t); }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors capitalize cursor-pointer ${
                    filterType === t
                      ? 'bg-pink-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Questions Grid */}
        {filteredList.length === 0 ? (
          <div className="p-10 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-300 font-medium">No custom cards found</p>
            <p className="text-xs text-slate-500">Submit a card above or import a deck JSON</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700/80 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                      item.type === 'truth' ? 'bg-cyan-950 text-cyan-400' : 'bg-rose-950 text-rose-400'
                    }`}>
                      {item.type}
                    </span>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono-numbers">
                      <span className="capitalize">{item.intensity}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.points} pts</span>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-slate-100 leading-snug">
                    "{item.text}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs text-slate-400">
                  <span>Author: {item.author || 'Anonymous'}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Delete card"
                    className="p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
};
