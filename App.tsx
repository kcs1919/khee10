import React, { useState } from 'react';
import StartScreen from './components/StartScreen';
import QuizCard from './components/QuizCard';
import ResultScreen from './components/ResultScreen';
import { GameState, QuizHistory } from './types';
import { QUESTIONS } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [history, setHistory] = useState<QuizHistory[]>([]);

  const handleStart = () => {
    setGameState(GameState.PLAYING);
    setCurrentQuestionIndex(0);
    setHistory([]);
  };

  const handleAnswer = (isCorrect: boolean, selectedOptionIndex: number) => {
    // Record history
    const newHistoryItem: QuizHistory = {
      questionId: QUESTIONS[currentQuestionIndex].id,
      isCorrect,
      selectedOptionIndex,
    };
    
    setHistory(prev => [...prev, newHistoryItem]);

    // Move to next or finish
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setGameState(GameState.RESULT);
    }
  };

  const handleRestart = () => {
    setGameState(GameState.START);
    setHistory([]);
    setCurrentQuestionIndex(0);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <span className="text-xl font-bold text-primary tracking-tight">ThaiQuiz</span>
          {gameState === GameState.PLAYING && (
            <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
               {currentQuestionIndex + 1} / {QUESTIONS.length}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
        {gameState === GameState.START && (
          <StartScreen onStart={handleStart} />
        )}

        {gameState === GameState.PLAYING && (
          <QuizCard
            key={currentQuestionIndex} // Remount card to reset local state per question
            question={QUESTIONS[currentQuestionIndex]}
            currentNumber={currentQuestionIndex + 1}
            totalQuestions={QUESTIONS.length}
            onAnswer={handleAnswer}
          />
        )}

        {gameState === GameState.RESULT && (
          <ResultScreen 
            history={history} 
            onRestart={handleRestart} 
          />
        )}
      </main>

      <footer className="py-6 text-center text-slate-400 text-sm">
        <p>© 2025 Thai Language Quiz</p>
      </footer>
    </div>
  );
};

export default App;