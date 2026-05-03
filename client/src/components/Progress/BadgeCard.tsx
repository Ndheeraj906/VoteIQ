import React from 'react';
import { Award, Lock } from 'lucide-react';

interface Props {
  title: string;
  description: string;
  earned: boolean;
  icon?: React.ReactNode;
}

const BadgeCard: React.FC<Props> = ({ title, description, earned, icon }) => {
  return (
    <div className={`relative p-4 rounded-xl border flex items-start gap-4 transition-all ${
      earned ? 'bg-white border-yellow-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-60 grayscale'
    }`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
        earned ? 'bg-yellow-100 text-yellow-600' : 'bg-slate-200 text-slate-400'
      }`}>
        {icon || <Award className="w-6 h-6" />}
      </div>
      <div>
        <h4 className="font-bold text-slate-900 flex items-center gap-2">
          {title}
          {!earned && <Lock className="w-3 h-3 text-slate-400" />}
        </h4>
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      </div>
    </div>
  );
};

export default BadgeCard;
