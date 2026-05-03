import { Router, Request, Response } from 'express';
import { streamChat } from '../services/claude';
import { query } from '../services/db';
import jwt from 'jsonwebtoken';

const router = Router();

router.post('/', async (req: Request, res: Response, next: any) => {
  try {
    const { messages, sessionId } = req.body;

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Crucial for Cloud Run SSE

    // Call Anthropic API to stream
    await streamChat(messages, res);

    // Try to save to DB async
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
        
        // Simplified save - in a real app, we'd capture the streamed response and save the full exchange
        if (sessionId) {
          await query(
            'UPDATE chat_sessions SET messages = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3',
            [JSON.stringify(messages), sessionId, decoded.id]
          );
        } else {
          await query(
            'INSERT INTO chat_sessions (user_id, messages) VALUES ($1, $2)',
            [decoded.id, JSON.stringify(messages)]
          );
        }
      } catch (e) {
        console.error('Failed to save chat session:', e);
      }
    }
  } catch (error) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Chat failed' });
    }
  }
});

router.get('/sessions', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;

    const sessions = await query(
      'SELECT id, created_at, updated_at FROM chat_sessions WHERE user_id = $1 ORDER BY updated_at DESC',
      [decoded.id]
    );

    res.json(sessions.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/sessions/:id', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;

    const session = await query(
      'SELECT * FROM chat_sessions WHERE id = $1 AND user_id = $2',
      [req.params.id, decoded.id]
    );

    if (session.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json(session.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
