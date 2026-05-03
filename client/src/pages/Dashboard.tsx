import { useEffect, useState } from 'react';
import { useAuthStore } from '../store';
import { useProgress } from '../hooks/useProgress';
import { motion } from 'framer-motion';
import client from '../api/client';
import { Topic } from '../types';
import TopicCard from '../components/Modules/TopicCard';
import BadgeCard from '../components/Progress/BadgeCard';
import { Book, Award, Target, Zap } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { loadProgress, getTopicCompletion, items } = useProgress();
  const [topics, setTopics] = useState<Topic[]>([]);

  useEffect(() => {
    loadProgress();
    client.get('/topics').then(res => setTopics(res.data));
  }, [loadProgress]);

  const totalModules = topics.reduce((acc, t) => acc + (t.modules?.length || 0), 0);
  const completedModules = items.filter(i => i.completed).length;
  const overallProgress = totalModules === 0 ? 0 : Math.round((completedModules / totalModules) * 100);

  // Badge logic (mocked logic based on progress)
  const badges = [
    { key: 'first_step', title: 'First Step', description: 'Complete 1 module', earned: completedModules >= 1, icon: <Target className="w-6 h-6"/> },
    { key: 'quiz_master', title: 'Quiz Master', description: 'Score 100% on a quiz', earned: items.some(i => i.score === 100), icon: <Zap className="w-6 h-6"/> },
    { key: 'civics_scholar', title: 'Civics Scholar', description: 'Complete 3 topics', earned: topics.filter(t => getTopicCompletion(t.id, t.modules?.length || 3) === 100).length >= 3, icon: <Book className="w-6 h-6"/> },
    { key: 'election_expert', title: 'Election Expert', description: 'Complete all modules', earned: overallProgress === 100, icon: <Award className="w-6 h-6"/> },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="text-slate-600">Continue your journey to becoming an informed voter.</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 min-w-[250px]">
          <div className="flex-grow">
            <div className="text-sm font-semibold text-slate-500 mb-1">Overall Progress</div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div className="bg-green-500 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${overallProgress}%` }}></div>
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{overallProgress}%</div>
        </div>
      </header>

      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
          <Award className="w-5 h-5 mr-2 text-civic-blue"/> Your Badges
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map(({ key, ...b }) => (
            <BadgeCard key={key} {...b} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
          <Book className="w-5 h-5 mr-2 text-civic-blue"/> Your Topics
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map((topic, i) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <TopicCard 
                topic={topic} 
                progressPercentage={getTopicCompletion(topic.id, topic.modules?.length || 3)} 
              />
            </motion.div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Dashboard;
