import React from 'react';

const questions = [
  "How do I register to vote?",
  "What is the Electoral College?",
  "How are votes counted?",
  "Primary vs general election?",
  "What ID do I need to vote?",
  "How does ranked choice voting work?",
  "What happens on Election Day?",
  "How long does certification take?"
];

const SuggestedQuestions: React.FC<{ onSelect: (q: string) => void }> = ({ onSelect }) => {
  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider text-center">Suggested Questions</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {questions.map((q, i) => (
          <button
            key={i}
            onClick={() => onSelect(q)}
            className="text-left px-4 py-3 bg-white border border-slate-200 rounded-lg text-sm text-civic-blue hover:bg-blue-50 hover:border-blue-200 transition-colors shadow-sm"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
