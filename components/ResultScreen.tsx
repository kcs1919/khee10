import React from 'react';
import { RotateCcw, Share2, Award, Check, X } from 'lucide-react';
import { QuizHistory, Question } from '../types';
import { QUESTIONS } from '../constants';

interface ResultScreenProps {
  history: QuizHistory[];
  onRestart: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ history, onRestart }) => {
  const correctCount = history.filter(h => h.isCorrect).length;
  const total = history.length;
  const percentage = Math.round((correctCount / total) * 100);

  const handleShare = async () => {
    const shareData = {
      title: '태국어 성격 단어 퀴즈 결과',
      text: `🇹🇭 태국어 '키(ขี้)' 단어 퀴즈 도전!\n\n제 점수는 ${correctCount}/${total}점 입니다.\n당신의 태국어 실력은?`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share canceled');
      }
    } else {
      // Fallback for desktop or unsupported browsers
      try {
        await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
        alert('결과가 클립보드에 복사되었습니다! 카카오톡에 붙여넣기 하세요.');
      } catch (err) {
        alert('공유하기를 지원하지 않는 브라우저입니다.');
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto pb-12 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-6">
        <div className="bg-indigo-600 p-8 text-center text-white">
          <Award className="w-16 h-16 mx-auto mb-4 text-yellow-300" />
          <h2 className="text-3xl font-bold mb-2">퀴즈 완료!</h2>
          <p className="text-indigo-200">수고하셨습니다</p>
          
          <div className="mt-6 flex justify-center items-end space-x-2">
            <span className="text-6xl font-extrabold">{correctCount}</span>
            <span className="text-2xl font-medium opacity-80 mb-2">/ {total}</span>
          </div>
          <div className="mt-2 inline-block px-4 py-1 bg-indigo-800 rounded-full text-sm font-semibold text-indigo-200">
            정답률 {percentage}%
          </div>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4">
          <button
            onClick={onRestart}
            className="flex items-center justify-center py-3 px-4 rounded-xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            다시하기
          </button>
          <button
            onClick={handleShare}
            className="flex items-center justify-center py-3 px-4 rounded-xl bg-yellow-400 text-yellow-900 font-bold hover:bg-yellow-300 transition-colors shadow-sm"
          >
            <Share2 className="w-5 h-5 mr-2" />
            공유하기
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-700 px-2">오답 노트 & 복습</h3>
        {history.map((record, index) => {
          const question = QUESTIONS.find(q => q.id === record.questionId)!;
          return (
            <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-start space-x-4">
              <div className={`mt-1 min-w-[24px] h-6 rounded-full flex items-center justify-center ${record.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                {record.isCorrect ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-lg font-bold text-slate-800">{question.thai}</h4>
                  <span className="text-xs text-slate-400 font-mono">#{index + 1}</span>
                </div>
                <p className="text-sm text-slate-600 mb-2">
                  정답: <span className="font-bold text-primary">{question.options[question.correctIndex]}</span>
                </p>
                {!record.isCorrect && (
                  <p className="text-xs text-red-400">
                    내 선택: {question.options[record.selectedOptionIndex]}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ResultScreen;