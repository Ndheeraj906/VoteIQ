import React from 'react';
import { QuizQuestion as IQuizQuestion } from '../../types';

interface Props {
  question: IQuizQuestion;
  selectedAnswer?: number;
  onAnswer: (index: number) => void;
}

const QuizQuestion: React.FC<Props> = ({ question, selectedAnswer, onAnswer }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold text-slate-900 mb-6">{question.question}</h3>
      <div className="space-y-3">
        {question.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => onAnswer(i)}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
              selectedAnswer === i
                ? 'border-civic-blue bg-blue-50 text-civic-blue font-medium'
                : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center">
              <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center flex-shrink-0 ${
                selectedAnswer === i ? 'border-civic-blue' : 'border-slate-300'
              }`}>
                {selectedAnswer === i && <div className="w-3 h-3 bg-civic-blue rounded-full" />}
              </div>
              {opt}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuizQuestion;
