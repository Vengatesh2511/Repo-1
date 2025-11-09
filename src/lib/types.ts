export interface PerformanceMetrics {
  speakingRate: number;
  fillerWordCount: number;
  sentimentScore: number;
}

export interface InterviewQuestion {
  question: string;
  answer?: string;
  feedback?: string;
  metrics?: PerformanceMetrics;
}

export interface InterviewSession {
  role: string;
  industry: string;
  questions: InterviewQuestion[];
  currentQuestionIndex: number;
  status: 'not_started' | 'in_progress' | 'finished';
}
