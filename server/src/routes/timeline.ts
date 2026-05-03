import { Router } from 'express';
import { query } from '../services/db';

const router = Router();

router.get('/:countryCode', async (req, res, next) => {
  try {
    const cc = req.params.countryCode.toUpperCase();
    const events = await query(
      'SELECT * FROM timeline_events WHERE country_code = $1 ORDER BY typical_days_before_election DESC',
      [cc]
    );
    res.json(events.rows);
  } catch (error) {
    next(error);
  }
});

export default router;
