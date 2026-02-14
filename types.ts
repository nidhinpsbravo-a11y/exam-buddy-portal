// types.ts
export type Subject = 'Physics' | 'Chemistry' | 'Biology' | 'Math';

export interface Question {
  qid: string;
  displayNumber: number;
  subject: Subject;
  questionImageUrl: string;
  optionA: string;
  optionAType: 'text' | 'image';
  optionB: string;
  optionBType: 'text' | 'image';
  optionC: string;
  optionCType: 'text' | 'image';
  optionD: string;
  optionDType: 'text' | 'image';
}

export interface ExamMetadata {
  examId: string;
  examName: string;
  examType: string;
  duration: number;
  totalQuestions: number;
  physicsCount: number;
  chemistryCount: number;
  biologyCount: number;
  mathCount: number;
  markingScheme: string;
  shuffleOptions: boolean;
}

export interface APIResponse {
  success: boolean;
  examMetadata: ExamMetadata;
  questions: Question[];
  error?: string;
}

export interface QuestionResponse {
  selected: 'A' | 'B' | 'C' | 'D' | null;
  status: 'not_visited' | 'visited' | 'answered' | 'marked_review';
  firstVisitedAt?: string;
  lastInteractedAt?: string;
  timeSpent: number;
}

export type Responses = Record<string, QuestionResponse>;
export type MarkedForReview = Record<string, boolean>;

export enum QuestionStatus {
  NotVisited = 'not_visited',
  Visited = 'visited',
  Answered = 'answered',
  MarkedForReview = 'marked_review'
}
