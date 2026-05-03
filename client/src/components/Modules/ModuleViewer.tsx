import React, { useEffect } from 'react';
import { Module } from '../../types';
import { Clock, CheckCircle } from 'lucide-react';
import QuizEngine from '../Quiz/QuizEngine';

interface Props {
  module: Module;
  onComplete: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  hasNext: boolean;
  hasPrev: boolean;
  isCompleted: boolean;
}

const ModuleViewer: React.FC<Props> = ({ module, onComplete, onNext, onPrev, hasNext, hasPrev, isCompleted }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [module.id]);

  if (module.type === 'quiz') {
    return <QuizEngine moduleId={module.id} onComplete={onNext} />;
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
        <h1 className="text-3xl font-bold text-slate-900">{module.title}</h1>
        <div className="flex items-center text-slate-500 text-sm font-medium bg-slate-50 px-3 py-1.5 rounded-full">
          <Clock className="w-4 h-4 mr-1.5" />
          {module.estimated_minutes} min read
        </div>
      </div>

      <div 
        className="prose prose-slate prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: module.content }}
      />

      <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex gap-4 w-full sm:w-auto">
          <button
            onClick={onPrev}
            disabled={!hasPrev}
            className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            Previous
          </button>
          <button
            onClick={onNext}
            disabled={!hasNext}
            className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            Next
          </button>
        </div>
        
        <button
          onClick={onComplete}
          className={`flex items-center justify-center px-8 py-3 rounded-xl font-medium w-full sm:w-auto transition-colors ${
            isCompleted 
              ? 'bg-green-100 text-green-700 hover:bg-green-200' 
              : 'bg-civic-blue text-white hover:bg-blue-700'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle className="w-5 h-5 mr-2" />
              Completed
            </>
          ) : (
            'Mark as Complete'
          )}
        </button>
      </div>
    </div>
  );
};

export default ModuleViewer;
