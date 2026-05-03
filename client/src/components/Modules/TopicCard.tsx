import React from 'react';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { Topic } from '../../types';

interface Props {
  topic: Topic;
  progressPercentage?: number;
}

const TopicCard: React.FC<Props> = ({ topic, progressPercentage }) => {
  const Icon = (Icons as any)[topic.icon] || Icons.BookOpen;

  return (
    <Link 
      to={`/learn/${topic.slug}`}
      className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-civic-blue transition-all duration-300 flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-civic-blue flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-6 h-6" />
        </div>
        {progressPercentage !== undefined && (
          <div className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded-full text-slate-600">
            {progressPercentage}%
          </div>
        )}
      </div>
      
      <h3 className="text-xl font-bold text-slate-900 mb-2">{topic.title}</h3>
      <p className="text-sm text-slate-600 mb-6 flex-grow">{topic.description}</p>
      
      {progressPercentage !== undefined ? (
        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-auto">
          <div 
            className="bg-civic-blue h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      ) : (
        <div className="text-sm font-medium text-civic-blue flex items-center mt-auto group-hover:translate-x-1 transition-transform">
          Start Learning <Icons.ArrowRight className="w-4 h-4 ml-1" />
        </div>
      )}
    </Link>
  );
};

export default TopicCard;
