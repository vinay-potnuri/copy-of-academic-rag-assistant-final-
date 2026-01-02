
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT',
  GUEST = 'GUEST'
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName?: string;
  studentId?: string;
  department?: string;
  role: UserRole;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'quiz'; // Added 'quiz' role
  content: string;
  sources?: Source[];
  timestamp: number;
  quizData?: QuizQuestion[]; // Optional data for quiz rendering
  videoUrl?: string; // Optional generated video URL
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option
}

export interface Source {
  document: string;
  page: number;
  snippet: string;
  score: number;
}

export interface UploadStatus {
  filename: string;
  status: 'uploading' | 'processing' | 'done' | 'error';
  message?: string;
}
