export interface VocabularyWord {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: 'Noun' | 'Verb' | 'Adjective' | 'Adverb' | 'Phrase' | 'Phrasal Verb';
  meaning: string;
  exampleEn: string;
  exampleVi: string;
  collocationOrFamily: string;
  unitId: number;
}

export interface UnitInfo {
  id: number;
  title: string;
  titleVi: string;
  description: string;
  icon: string;
  vocabulary: VocabularyWord[];
  grammarFocus: string;
}

export interface ChatMessage {
  id: string;
  sender: 'teacher' | 'student';
  text: string;
  timestamp: Date;
  unitId?: number;
  vocabCardData?: VocabularyWord[];
  exercise?: {
    question: string;
    targetWord?: string;
  };
  feedbackData?: {
    score: number;
    praise: string;
    corrections?: string[];
    takeaway: string;
  };
}

export interface DailyLearningLog {
  [dateStr: string]: string[]; // dateStr e.g. "2026-08-08" -> list of wordIds
}

export interface UserStats {
  streakDays: number;
  totalWordsLearned: number;
  completedExercises: number;
  totalScore: number;
  lastActiveDate: string;
  badges: string[];
}
