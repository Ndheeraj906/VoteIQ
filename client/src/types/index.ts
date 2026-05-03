export interface User {
  id: string;
  email: string;
  name: string;
  country: string;
  created_at: string;
}

export interface Topic {
  id: number;
  slug: string;
  title: string;
  description: string;
  icon: string;
  order_index: number;
  modules?: Module[];
}

export interface Module {
  id: number;
  topic_id: number;
  title: string;
  content: string;
  type: 'lesson' | 'quiz';
  order_index: number;
  estimated_minutes: number;
  questions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
}

export interface QuizSubmitResult {
  score: number;
  total: number;
  correctCount: number;
  results: {
    questionId: number;
    correct: boolean;
    correctIndex: number;
    explanation: string;
  }[];
}

export interface Progress {
  module_id: number;
  completed: boolean;
  score: number | null;
  completed_at: string;
  topic_id: number;
}

export interface TimelineEvent {
  id: number;
  country_code: string;
  title: string;
  description: string;
  phase: string;
  typical_days_before_election: number;
  icon: string;
  color: string;
}

export interface Badge {
  id: number;
  badge_key: string;
  awarded_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatSession {
  id: number;
  created_at: string;
  updated_at: string;
}
