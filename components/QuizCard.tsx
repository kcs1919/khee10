import React, { useState } from 'react';
import { Volume2, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Question } from '../types';
import { playThaiPronunciation } from '../services/geminiService';

interface QuizCardProps {
  question: Question;
  currentNumber: number;
  totalQuestions: number;
  onAnswer: (isCorrect: boolean, selectedIndex: number) => void;
}

const QuizCard: React.FC<QuizCardProps> = ({ 
  question, 
  currentNumber, 
  totalQuestions, 
  onAnswer 
}) => {
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handlePlayAudio = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLoadingAudio) return;
    
    setIsLoadingAudio(true);
    await playThaiPronunciation(question.thai);
    setIsLoadingAudio(false);
  };

  const handleOptionClick = (index: number) => {
    if (isAnswered) return;

    setSelectedOption(index);
    setIsAnswered(true);
    
    const isCorrect = index === question.correctIndex;
    
    // Small delay before moving to next question to show feedback
    setTimeout(() => {
      onAnswer(isCorrect, index);
      // Reset local state for next question (although parent usually remounts/changes props)
      setSelectedOption(null);
      setIsAnswered(false);
    }, 1000);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
          <span>문제 {currentNumber}</span>
          <span>{totalQuestions}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
          <div 
            className="bg-primary h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${(currentNumber / totalQuestions) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Question Header */}
        <div className="bg-indigo-50 p-8 text-center relative">
          <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full mb-3">
            QUIZ {currentNumber}
          </span>
          <h2 className="text-5xl font-bold text-slate-800 mb-4 tracking-wide text-thai">
            {question.thai}
          </h2>
          
          <button
            onClick={handlePlayAudio}
            disabled={isLoadingAudio}
            className="inline-flex items-center px-4 py-2 bg-white text-indigo-600 rounded-full text-sm font-medium shadow-sm hover:bg-indigo-50 transition-colors disabled:opacity-50 border border-indigo-100"
          >
            {isLoadingAudio ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Volume2 className="w-4 h-4 mr-2" />
            )}
            {isLoadingAudio ? '로딩 중...' : '발음 듣기'}
          </button>
        </div>

        {/* Options */}
        <div className="p-6 space-y-3">
          {question.options.map((option, index) => {
            let buttonClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 relative ";
            
            if (isAnswered) {
              if (index === question.correctIndex) {
                buttonClass += "bg-green-50 border-green-500 text-green-800 ";
              } else if (index === selectedOption) {
                buttonClass += "bg-red-50 border-red-500 text-red-800 ";
              } else {
                buttonClass += "bg-slate-50 border-slate-100 text-slate-400 opacity-50 ";
              }
            } else {
              buttonClass += "bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 text-slate-700 hover:shadow-md cursor-pointer active:scale-[0.98] ";
            }

            return (
              <button
                key={index}
                onClick={() => handleOptionClick(index)}
                disabled={isAnswered}
                className={buttonClass}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-lg">
                    <span className="mr-3 opacity-60 font-mono text-sm">
                      {index + 1}
                    </span>
                    {option}
                  </span>
                  
                  {isAnswered && index === question.correctIndex && (
                    <CheckCircle2 className="w-6 h-6 text-green-500 animate-bounce-short" />
                  )}
                  {isAnswered && index === selectedOption && index !== question.correctIndex && (
                    <XCircle className="w-6 h-6 text-red-500 animate-pulse" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuizCard;