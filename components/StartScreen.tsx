import React from 'react';
import { Play, BookOpen } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-fade-in p-6">
      <div className="bg-white p-6 rounded-full shadow-lg mb-4 ring-4 ring-indigo-50">
        <BookOpen size={64} className="text-primary" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
          태국어 <span className="text-primary">성격 단어</span> 퀴즈
        </h1>
        <p className="text-slate-500 text-lg">
          'ขี้' (키-)로 시작하는 17가지 성격 표현 마스터하기
        </p>
      </div>

      <div className="bg-indigo-50 p-6 rounded-xl max-w-sm w-full border border-indigo-100">
        <h3 className="font-semibold text-indigo-900 mb-2">학습 포인트</h3>
        <ul className="text-left text-sm text-indigo-700 space-y-2">
          <li className="flex items-center">
            <span className="mr-2">✨</span> 원어민 수준의 AI 발음 듣기
          </li>
          <li className="flex items-center">
            <span className="mr-2">✨</span> 실생활에 자주 쓰이는 단어
          </li>
          <li className="flex items-center">
            <span className="mr-2">✨</span> 카카오톡 공유로 친구와 대결
          </li>
        </ul>
      </div>

      <button
        onClick={onStart}
        className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-primary rounded-full hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 shadow-lg hover:shadow-xl w-full max-w-xs"
      >
        <Play className="mr-2 group-hover:scale-110 transition-transform" fill="currentColor" />
        퀴즈 시작하기
      </button>
    </div>
  );
};

export default StartScreen;