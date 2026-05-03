import React from 'react';
import { motion } from 'framer-motion';
import { TimelineEvent } from '../../types';
import * as Icons from 'lucide-react';

const colorMap: Record<string, string> = {
  blue: 'bg-blue-500 text-white',
  purple: 'bg-purple-500 text-white',
  green: 'bg-green-500 text-white',
  red: 'bg-red-500 text-white',
  orange: 'bg-orange-500 text-white',
  yellow: 'bg-yellow-500 text-slate-900',
  indigo: 'bg-indigo-500 text-white',
};

const bgLightMap: Record<string, string> = {
  blue: 'bg-blue-50 border-blue-200',
  purple: 'bg-purple-50 border-purple-200',
  green: 'bg-green-50 border-green-200',
  red: 'bg-red-50 border-red-200',
  orange: 'bg-orange-50 border-orange-200',
  yellow: 'bg-yellow-50 border-yellow-200',
  indigo: 'bg-indigo-50 border-indigo-200',
};

const TimelineCard: React.FC<{ event: TimelineEvent, isLeft: boolean }> = ({ event, isLeft }) => {
  const Icon = (Icons as any)[event.icon] || Icons.Circle;

  const item = {
    hidden: { opacity: 0, x: isLeft ? -50 : 50 },
    show: { opacity: 1, x: 0, transition: { duration: 0.4 } }
  };

  const getDaysLabel = (days: number) => {
    if (days === 0) return 'Election Day';
    if (days > 0) return `${days} Days Before`;
    return `${Math.abs(days)} Days After`;
  };

  return (
    <motion.div variants={item} className={`relative flex items-center md:justify-between w-full ${isLeft ? 'md:flex-row-reverse' : ''}`}>
      {/* Icon Circle */}
      <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shadow bg-white z-10">
        <div className={`w-full h-full rounded-full flex items-center justify-center ${colorMap[event.color]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="w-12 md:w-5/12" /> {/* Spacer */}

      <div className={`w-[calc(100%-3rem)] md:w-5/12 pl-12 md:pl-0 ${isLeft ? 'md:text-right' : 'md:text-left'}`}>
        <div className={`p-4 rounded-xl border shadow-sm hover:shadow-md transition-shadow ${bgLightMap[event.color] || 'bg-white'}`}>
          <div className="flex flex-col mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider mb-1 text-${event.color}-700`}>
              {event.phase.replace('_', ' ')}
            </span>
            <span className="inline-flex items-center w-fit px-2.5 py-0.5 rounded-full text-xs font-medium bg-white text-slate-800 shadow-sm border border-slate-200">
              {getDaysLabel(event.typical_days_before_election)}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">{event.title}</h3>
          <p className="text-sm text-slate-700 leading-relaxed">{event.description}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default TimelineCard;
