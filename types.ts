
export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isError?: boolean;
  relatedTopics?: string[];
  quizData?: QuizData; // Optional structured data for quizzes
}

export type UserLevel = 'Beginner' | 'Advanced';

export interface QuizData {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export enum ConversationFlow {
  GENERAL = 'General Inquiry',
  NLP_INTRO = 'Learn about NLP',
  AI_ETHICS = 'Explore AI Ethics',
  ML_VS_DL = 'ML vs Deep Learning',
  CAREERS = 'AI Careers',
  QUIZ_ME = 'Take a Quiz',
  CODE_DEMO = 'Code Demo'
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  currentFlow: ConversationFlow;
  userLevel: UserLevel;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: number;
  messages: Message[];
}
