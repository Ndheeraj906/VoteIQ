import React from 'react';
import { QuizSubmitResult } from '../../types';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';

interface Props {
  result: QuizSubmitResult;
  onRetry: () => void;
  onContinue?: () => void;
}

const QuizResult: React.FC<Props> = ({ result, onRetry, onContinue }) => {
  const isPass = result.score >= 80;
  
  let emoji = '📚';
  let message = 'Keep learning!';
  if (result.score >= 80) { emoji = '🎉'; message = 'Excellent work!'; }
  else if (result.score >= 60) { emoji = '👍'; message = 'Good effort!'; }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
      <div className="text-center mb-10">
        <div className="text-6xl mb-4">{emoji}</div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">{result.score}% Score</h2>
        <p className="text-lg text-slate-600">{message} You got {result.correctCount} out of {result.total} correct.</p>
      </div>

      <div className="space-y-6 mb-10">
        {result.results.map((r, i) => (
          <div key={r.questionId} className={`p-4 rounded-xl border ${r.correct ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-start gap-3">
              {r.correct ? (
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-slate-900 mb-1">Question {i + 1}</p>
                <p className="text-sm text-slate-700">{r.explanation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onRetry}
          className="flex items-center justify-center px-6 py-3 border-2 border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          Retry Quiz
        </button>
        {onContinue && (
          <button
            onClick={onContinue}
            className="flex items-center justify-center px-6 py-3 bg-civic-blue text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
          >
            Continue Learning
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizResult;
