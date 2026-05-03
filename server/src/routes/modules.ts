import { Router } from 'express';
import { query } from '../services/db';

const router = Router();

router.get('/:id', async (req, res, next) => {
  try {
    const modRes = await query('SELECT * FROM modules WHERE id = $1', [req.params.id]);
    if (modRes.rows.length === 0) {
      return res.status(404).json({ error: 'Module not found' });
    }
    
    const module = modRes.rows[0];

    if (module.type === 'quiz') {
      const qRes = await query('SELECT id, question, options FROM quiz_questions WHERE module_id = $1', [module.id]);
      module.questions = qRes.rows;
    }

    res.json(module);
  } catch (error) {
    next(error);
  }
});

export default router;
