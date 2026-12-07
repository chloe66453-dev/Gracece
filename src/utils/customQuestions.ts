import { QuestionItem } from '../types/game';

const STORAGE_KEY = 'truth_or_dare_custom_questions_v1';

export const INITIAL_CUSTOM_QUESTIONS: QuestionItem[] = [
  {
    id: 'c_custom_1',
    type: 'truth',
    category: 'custom',
    ageRating: 'all',
    intensity: 'mild',
    points: 1,
    text: "Who in this circle would you trust with your deepest secret, and who would definitely spill it first?",
    author: 'Party Host',
    isCustom: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c_custom_2',
    type: 'dare',
    category: 'custom',
    ageRating: 'all',
    intensity: 'wild',
    points: 2,
    timerSeconds: 45,
    text: "Let the person to your left change your wallpaper to any photo they take right now for the rest of tonight.",
    author: 'Leo',
    isCustom: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c_custom_3',
    type: 'truth',
    category: 'custom',
    ageRating: 'adult',
    intensity: 'spicy',
    points: 2,
    text: "What is the biggest relationship lie or white lie you have maintained without getting caught?",
    author: 'Sam',
    isCustom: true,
    createdAt: new Date().toISOString(),
  }
];

export function getCustomQuestions(): QuestionItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CUSTOM_QUESTIONS));
      return INITIAL_CUSTOM_QUESTIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_CUSTOM_QUESTIONS;
  } catch (err) {
    console.error('Error reading custom questions', err);
    return INITIAL_CUSTOM_QUESTIONS;
  }
}

export function saveCustomQuestions(questions: QuestionItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  } catch (err) {
    console.error('Error saving custom questions', err);
  }
}

export function addCustomQuestion(item: Omit<QuestionItem, 'id' | 'isCustom' | 'createdAt'>): QuestionItem {
  const all = getCustomQuestions();
  const newItem: QuestionItem = {
    ...item,
    id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };
  const updated = [newItem, ...all];
  saveCustomQuestions(updated);
  return newItem;
}

export function deleteCustomQuestion(id: string): QuestionItem[] {
  const all = getCustomQuestions();
  const filtered = all.filter(q => q.id !== id);
  saveCustomQuestions(filtered);
  return filtered;
}

export function exportCustomQuestionsJSON(): void {
  const list = getCustomQuestions();
  const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `truth-or-dare-custom-deck-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importCustomQuestionsJSON(fileContent: string): { success: boolean; count: number; error?: string } {
  try {
    const parsed = JSON.parse(fileContent);
    if (!Array.isArray(parsed)) {
      return { success: false, count: 0, error: 'File content must be an array of questions' };
    }

    const validItems: QuestionItem[] = [];
    for (const item of parsed) {
      if (item && item.text && (item.type === 'truth' || item.type === 'dare')) {
        validItems.push({
          id: item.id || `imported_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          type: item.type,
          category: item.category || 'custom',
          ageRating: item.ageRating || 'all',
          intensity: item.intensity || 'mild',
          points: Number(item.points) || (item.type === 'dare' ? 2 : 1),
          timerSeconds: item.timerSeconds ? Number(item.timerSeconds) : undefined,
          text: String(item.text),
          author: item.author || 'Imported Deck',
          isCustom: true,
          createdAt: item.createdAt || new Date().toISOString(),
        });
      }
    }

    if (validItems.length === 0) {
      return { success: false, count: 0, error: 'No valid questions found in file' };
    }

    const existing = getCustomQuestions();
    const existingIds = new Set(existing.map(e => e.id));
    const toAdd = validItems.filter(v => !existingIds.has(v.id));
    const merged = [...toAdd, ...existing];
    saveCustomQuestions(merged);

    return { success: true, count: toAdd.length };
  } catch (err: unknown) {
    return { success: false, count: 0, error: err instanceof Error ? err.message : 'Invalid JSON file' };
  }
}
