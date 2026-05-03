import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { Topic } from '../types';
import TopicCard from '../components/Modules/TopicCard';
import ModuleViewer from '../components/Modules/ModuleViewer';
import { useProgress } from '../hooks/useProgress';
import { Search, ChevronRight, Home } from 'lucide-react';
import { motion } from 'framer-motion';

const Learn = () => {
  const { slug } = useParams<{ slug: string }>();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [currentTopic, setCurrentTopic] = useState<Topic | null>(null);
  const [activeModuleId, setActiveModuleId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const { loadProgress, markComplete, items, getTopicCompletion } = useProgress();

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // Fetch all topics for list view
  useEffect(() => {
    if (!slug) {
      client.get('/topics').then(res => setTopics(res.data));
      setCurrentTopic(null);
      setActiveModuleId(null);
    }
  }, [slug]);

  // Fetch single topic with modules when slug is present
  useEffect(() => {
    if (slug) {
      client.get(`/topics/${slug}`).then(res => {
        setCurrentTopic(res.data);
        if (res.data.modules && res.data.modules.length > 0 && !activeModuleId) {
          setActiveModuleId(res.data.modules[0].id);
        }
      });
    }
  }, [slug]);

  // Handle module navigation
  const handleModuleChange = (id: number) => {
    setActiveModuleId(id);
    // Fetch full module details
    client.get(`/modules/${id}`).then(res => {
      setCurrentTopic(prev => {
        if (!prev) return prev;
        const updatedMods = prev.modules?.map(m => m.id === id ? res.data : m);
        return { ...prev, modules: updatedMods };
      });
    });
  };

  // List view (No slug)
  if (!slug) {
    const filtered = topics.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
    return (
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Learning Center</h1>
            <p className="text-slate-600 mt-1">Select a topic to start learning</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-civic-blue outline-none"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(t => (
            <TopicCard key={t.id} topic={t} progressPercentage={getTopicCompletion(t.id, 3)} />
          ))}
        </div>
      </div>
    );
  }

  // Topic View (Slug present)
  if (!currentTopic) return <div className="text-center py-20 text-slate-500">Loading topic...</div>;

  const activeModule = currentTopic.modules?.find(m => m.id === activeModuleId);
  const activeIndex = currentTopic.modules?.findIndex(m => m.id === activeModuleId) ?? -1;
  const hasNext = activeIndex < (currentTopic.modules?.length ?? 0) - 1;
  const hasPrev = activeIndex > 0;

  const isCompleted = (modId: number) => items.some(i => i.module_id === modId && i.completed);

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar Navigation */}
      <div className="lg:w-1/4 flex-shrink-0">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 sticky top-24">
          <div className="flex items-center text-sm text-slate-500 mb-6 px-2">
            <Link to="/learn" className="hover:text-civic-blue flex items-center">
              <Home className="w-4 h-4 mr-1" /> All Topics
            </Link>
            <ChevronRight className="w-4 h-4 mx-1" />
            <span className="truncate">{currentTopic.title}</span>
          </div>
          
          <h2 className="text-lg font-bold text-slate-900 mb-4 px-2">{currentTopic.title}</h2>
          <div className="space-y-2">
            {currentTopic.modules?.map((mod, i) => {
              const active = mod.id === activeModuleId;
              const completed = isCompleted(mod.id);
              return (
                <button
                  key={mod.id}
                  onClick={() => handleModuleChange(mod.id)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-xl transition-colors ${
                    active ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    completed ? 'bg-green-500 border-green-500 text-white' : 
                    active ? 'border-civic-blue' : 'border-slate-300'
                  }`}>
                    {completed && <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${active ? 'text-civic-blue' : 'text-slate-700'}`}>
                      {i + 1}. {mod.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 capitalize">{mod.type}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:w-3/4">
        <motion.div
          key={activeModuleId}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeModule && (
            <ModuleViewer 
              module={activeModule}
              isCompleted={isCompleted(activeModule.id)}
              onComplete={() => markComplete(activeModule.id)}
              hasNext={hasNext}
              hasPrev={hasPrev}
              onNext={() => {
                if (hasNext && currentTopic.modules) {
                  handleModuleChange(currentTopic.modules[activeIndex + 1].id);
                }
              }}
              onPrev={() => {
                if (hasPrev && currentTopic.modules) {
                  handleModuleChange(currentTopic.modules[activeIndex - 1].id);
                }
              }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Learn;
