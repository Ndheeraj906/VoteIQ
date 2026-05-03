import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { runMigrations } from './services/migrate';
import { errorHandler } from './middleware/errorHandler';

// Routes
import authRoutes from './routes/auth';
import topicsRoutes from './routes/topics';
import modulesRoutes from './routes/modules';
import quizRoutes from './routes/quiz';
import progressRoutes from './routes/progress';
import chatRoutes from './routes/chat';
import timelineRoutes from './routes/timeline';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'VoteIQ',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/modules', modulesRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/timeline', timelineRoutes);

// Error Handler
app.use(errorHandler);

// Start Server
const startServer = async () => {
  try {
    console.log('Starting VoteIQ Server...');
    await runMigrations();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
