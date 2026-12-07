export type QuestionType = 'truth' | 'dare';

export type AgeRating = 'teen' | 'adult' | 'all';

export type Intensity = 'mild' | 'spicy' | 'wild' | 'extreme';

export type CategoryId = 
  | 'teen_fun' 
  | 'party_classic' 
  | 'deep_secrets' 
  | 'spicy_adult' 
  | 'extreme_dares' 
  | 'custom';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  tagline: string;
  description: string;
  targetAudience: 'teen' | 'adult' | 'all';
  isAdultOnly?: boolean;
  accentColor: string;
  iconName: string;
}

export interface QuestionItem {
  id: string;
  type: QuestionType;
  category: CategoryId;
  ageRating: AgeRating;
  intensity: Intensity;
  text: string;
  points: number; // default: truth = 1, dare = 2 (wild/extreme = 3)
  timerSeconds?: number; // suggested time for dares, e.g. 30, 45, 60
  author?: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  score: number;
  truthsCompleted: number;
  daresCompleted: number;
  chickenedOut: number;
  streak: number;
  maxStreak: number;
  rerollsLeft: number;
}

export type GameView = 'game' | 'spin_bottle' | 'custom_deck' | 'leaderboard' | 'rules';

export interface GameSettings {
  allowDoubleDare: boolean;
  punishmentOnForfeit: boolean;
  dareTimerEnabled: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  activeCategories: CategoryId[];
  adultModeEnabled: boolean;
  selectedIntensity: Intensity[];
}
