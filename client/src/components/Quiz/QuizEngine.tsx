import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { QuizQuestion as IQuizQuestion, QuizSubmitResult } from '../../types';
import QuizQuestion from './QuizQuestion';
import QuizResult from './QuizResult';
import { Loader2 } from 'lucide-react';
import { useProgress } from '../../hooks/useProgress';

const QuizEngine: React.FC<{ moduleId: number; onComplete?: () => void }> = ({ moduleId, onComplete }) => {
  const [questions, setQuestions] = useState<IQuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { loadProgress } = useProgress();

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const res = await client.get(`/quiz/${moduleId}`);
        setQuestions(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [moduleId]);

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    try {
      const res = await client.post('/quiz/submit', { moduleId, answers });
      setResult(res.data);
      await loadProgress();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setAnswers([]);
    setCurrentIndex(0);
    setResult(null);
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-civic-blue h-8 w-8" /></div>;
  if (questions.length === 0) return <div>No questions found.</div>;

  if (result) {
    return <QuizResult result={result} onRetry={handleRetry} onContinue={onComplete} />;
  }

  const currentQ = questions[currentIndex];
  const progress = ((currentIndex) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-slate-500 mb-2">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
          <div className="bg-civic-blue h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <QuizQuestion
        question={currentQ}
        selectedAnswer={answers[currentIndex]}
        onAnswer={handleAnswer}
      />

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleNext}
          disabled={answers[currentIndex] === undefined || submitting}
          className="bg-civic-blue hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {submitting ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : null}
          {currentIndex === questions.length - 1 ? 'Submit Quiz' : 'Next Question'}
        </button>
      </div>
    </div>
  );
};

export default QuizEngine;
