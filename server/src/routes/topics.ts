import { Router } from 'express';
import { query } from '../services/db';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const topicsRes = await query('SELECT * FROM topics ORDER BY order_index ASC');
    res.json(topicsRes.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const topicRes = await query('SELECT * FROM topics WHERE slug = $1', [req.params.slug]);
    if (topicRes.rows.length === 0) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    const topic = topicRes.rows[0];

    const modsRes = await query('SELECT id, title, type, estimated_minutes, order_index FROM modules WHERE topic_id = $1 ORDER BY order_index ASC', [topic.id]);
    topic.modules = modsRes.rows;

    res.json(topic);
  } catch (error) {
    next(error);
  }
});

export default router;
