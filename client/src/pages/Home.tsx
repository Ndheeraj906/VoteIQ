import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Vote, Bot, Clock, BarChart, ArrowRight } from 'lucide-react';
import client from '../api/client';
import { Topic } from '../types';
import TopicCard from '../components/Modules/TopicCard';

const Home = () => {
  const [topics, setTopics] = useState<Topic[]>([]);

  useEffect(() => {
    client.get('/topics').then(res => setTopics(res.data)).catch(console.error);
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative bg-civic-blue rounded-3xl overflow-hidden text-white py-20 px-8 md:px-16 shadow-xl mb-16"
      >
        <div className="absolute top-0 right-0 -mt-20 -mr-20 opacity-10">
          <Vote className="w-96 h-96" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            Understand Your Vote.<br/>
            <span className="text-ballot-gold">Empower Your Democracy.</span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-xl leading-relaxed">
            A comprehensive, non-partisan platform designed to educate first-time voters and active citizens on how elections truly work.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/learn" className="bg-ballot-gold hover:bg-yellow-500 text-slate-900 px-8 py-3 rounded-full font-bold text-lg text-center transition-transform hover:scale-105 shadow-md flex items-center justify-center">
              Start Learning
            </Link>
            <Link to="/chat" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-8 py-3 rounded-full font-semibold text-lg text-center transition-all flex items-center justify-center">
              Ask CivicGuide <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Stats Row */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20 max-w-4xl mx-auto">
        {[
          { label: 'Educational Topics', val: '6' },
          { label: 'Interactive Modules', val: '18' },
          { label: 'Quiz Questions', val: '30' },
          { label: 'Powered By', val: 'AI' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center">
            <div className="text-3xl font-black text-civic-blue mb-1">{s.val}</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8 mb-24">
        {[
          { icon: <Bot className="w-8 h-8 text-civic-blue"/>, title: 'AI Assistant', desc: 'Ask our non-partisan AI guide any questions about the voting process.' },
          { icon: <Clock className="w-8 h-8 text-civic-blue"/>, title: 'Visual Timelines', desc: 'Track election cycles from registration to certification clearly.' },
          { icon: <BarChart className="w-8 h-8 text-civic-blue"/>, title: 'Progress Tracking', desc: 'Take quizzes, earn badges, and monitor your civic knowledge.' }
        ].map((f, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="bg-slate-50 p-8 rounded-2xl border border-slate-200"
          >
            <div className="bg-white w-14 h-14 rounded-xl shadow-sm flex items-center justify-center mb-6">
              {f.icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
            <p className="text-slate-600 leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Topics Grid */}
      <section className="mb-24">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Explore Topics</h2>
            <p className="text-slate-600">Master the electoral process step by step.</p>
          </div>
          <Link to="/learn" className="text-civic-blue font-medium hover:underline hidden sm:block">View all topics</Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.slice(0, 6).map((topic, i) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <TopicCard topic={topic} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-slate-900 to-civic-blue rounded-3xl p-12 text-center text-white mb-12">
        <h2 className="text-3xl font-bold mb-4">Ready to become an informed voter?</h2>
        <p className="text-blue-100 mb-8 max-w-2xl mx-auto">Create a free account to track your progress, save your chat history, and earn civics badges.</p>
        <Link to="/auth" className="bg-white text-civic-blue px-8 py-3 rounded-full font-bold text-lg inline-block hover:bg-slate-100 transition-colors shadow-lg">
          Sign Up Now
        </Link>
      </section>
    </div>
  );
};

export default Home;
