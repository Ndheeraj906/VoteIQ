import React, { useState } from 'react';
import ElectionTimeline from '../components/Timeline/ElectionTimeline';

const TimelinePage = () => {
  const [country, setCountry] = useState('US');

  const tabs = [
    { code: 'US', label: '🇺🇸 United States' },
    { code: 'IN', label: '🇮🇳 India' },
    { code: 'UK', label: '🇬🇧 United Kingdom' }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Election Timelines</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Explore the chronological phases of elections in different democracies. From registration deadlines to inauguration day.
        </p>
      </div>

      <div className="flex justify-center mb-12">
        <div className="bg-white p-1.5 rounded-xl shadow-sm border border-slate-200 inline-flex">
          {tabs.map(tab => (
            <button
              key={tab.code}
              onClick={() => setCountry(tab.code)}
              className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
                country === tab.code 
                  ? 'bg-civic-blue text-white shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <ElectionTimeline countryCode={country} />
    </div>
  );
};

export default TimelinePage;
