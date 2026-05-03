import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import client from '../../api/client';
import { TimelineEvent } from '../../types';
import TimelineCard from './TimelineCard';

const ElectionTimeline: React.FC<{ countryCode: string }> = ({ countryCode }) => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimeline = async () => {
      setLoading(true);
      try {
        const res = await client.get(`/timeline/${countryCode}`);
        setEvents(res.data);
      } catch (err) {
        console.error('Failed to fetch timeline', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTimeline();
  }, [countryCode]);

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading timeline...</div>;
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  return (
    <div className="relative max-w-3xl mx-auto py-8">
      {/* Vertical line */}
      <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-1 bg-slate-200 transform md:-translate-x-1/2" />

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
        {events.map((event, index) => (
          <TimelineCard key={event.id} event={event} isLeft={index % 2 === 0} />
        ))}
      </motion.div>
    </div>
  );
};

export default ElectionTimeline;
