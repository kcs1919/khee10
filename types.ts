export interface Question {
  id: number;
  thai: string;
  options: string[];
  correctIndex: number;
}

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  RESULT = 'RESULT',
}

export interface QuizHistory {
  questionId: number;
  isCorrect: boolean;
  selectedOptionIndex: number;
}