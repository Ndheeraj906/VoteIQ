import { Router } from 'express';
import { query } from '../services/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/:moduleId', async (req, res, next) => {
  try {
    const qRes = await query('SELECT id, question, options FROM quiz_questions WHERE module_id = $1', [req.params.moduleId]);
    res.json(qRes.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/submit', async (req: AuthRequest, res, next) => {
  try {
    const { moduleId, answers } = req.body;
    
    const qRes = await query('SELECT id, correct_index, explanation FROM quiz_questions WHERE module_id = $1 ORDER BY id ASC', [moduleId]);
    const questions = qRes.rows;

    let correctCount = 0;
    const results = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correct_index;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        correct: isCorrect,
        correctIndex: q.correct_index,
        explanation: q.explanation
      };
    });

    const score = Math.round((correctCount / questions.length) * 100);

    // Try to save progress if auth header exists, but don't fail if invalid
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
        
        await query(
          `INSERT INTO user_progress (user_id, module_id, completed, score, completed_at) 
           VALUES ($1, $2, true, $3, NOW()) 
           ON CONFLICT (user_id, module_id) 
           DO UPDATE SET completed = true, score = GREATEST(user_progress.score, $3), completed_at = NOW()`,
          [decoded.id, moduleId, score]
        );
      } catch (e) {
        console.error('Error saving quiz progress for user:', e);
      }
    }

    res.json({
      score,
      total: questions.length,
      correctCount,
      results
    });
  } catch (error) {
    next(error);
  }
});

export default router;
