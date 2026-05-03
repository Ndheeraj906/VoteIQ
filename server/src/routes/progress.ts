import { Router } from 'express';
import { query } from '../services/db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const progRes = await query(`
      SELECT p.module_id, p.completed, p.score, p.completed_at, m.topic_id
      FROM user_progress p
      JOIN modules m ON p.module_id = m.id
      WHERE p.user_id = $1
    `, [req.user!.id]);

    res.json(progRes.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/complete', async (req: AuthRequest, res, next) => {
  try {
    const { moduleId } = req.body;
    
    await query(`
      INSERT INTO user_progress (user_id, module_id, completed, completed_at)
      VALUES ($1, $2, true, NOW())
      ON CONFLICT (user_id, module_id)
      DO UPDATE SET completed = true, completed_at = NOW()
    `, [req.user!.id, moduleId]);

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
