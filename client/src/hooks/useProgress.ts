import { useState, useCallback } from 'react';
import client from '../api/client';
import { useProgressStore, useAuthStore } from '../store';
import { Progress } from '../types';

export const useProgress = () => {
  const [loading, setLoading] = useState(false);
  const { items, setProgress } = useProgressStore();
  const token = useAuthStore((state) => state.token);

  const loadProgress = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await client.get<Progress[]>('/progress');
      setProgress(res.data);
    } catch (error) {
      console.error('Failed to load progress', error);
    } finally {
      setLoading(false);
    }
  }, [token, setProgress]);

  const markComplete = async (moduleId: number) => {
    if (!token) return;
    try {
      await client.post('/progress/complete', { moduleId });
      await loadProgress(); // Reload to get updated status
    } catch (error) {
      console.error('Failed to mark complete', error);
    }
  };

  const getTopicCompletion = (topicId: number, totalModules: number) => {
    if (totalModules === 0) return 0;
    const completedMods = items.filter(i => i.topic_id === topicId && i.completed).length;
    return Math.round((completedMods / totalModules) * 100);
  };

  return { loadProgress, markComplete, getTopicCompletion, loading, items };
};
