import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/index.js';
import { logger } from './lib/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import organizationsRoutes from './routes/organizations.routes.js';
import usersRoutes from './routes/users.routes.js';
import invitationsRoutes from './routes/invitations.routes.js';
import projectsRoutes from './routes/projects.routes.js';
import sourcesRoutes from './routes/sources.routes.js';
import configurationsRoutes from './routes/configurations.routes.js';
import processingJobsRoutes from './routes/processingJobs.routes.js';
import datasetsRoutes from './routes/datasets.routes.js';
import customSchemasRoutes from './routes/customSchemas.routes.js';
import healthRoutes from './routes/health.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.appUrl,
  credentials: true,
}));
app.use(generalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/invitations', invitationsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api', sourcesRoutes);
app.use('/api', configurationsRoutes);
app.use('/api/processing-jobs', processingJobsRoutes);
app.use('/api/datasets', datasetsRoutes);
app.use('/api', customSchemasRoutes);
app.use('/api/health', healthRoutes);

// Serve static files in production
if (config.nodeEnv === 'production') {
  const clientDist = path.join(__dirname, '../dist/client');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Error handler (must be last)
app.use(errorHandler);

// Start server
const host = config.nodeEnv === 'production' ? '0.0.0.0' : '127.0.0.1';
const port = config.nodeEnv === 'production' ? 5000 : config.port;

app.listen(port, host, () => {
  logger.info(`Server listening on ${host}:${port}`); // @allow-console
  logger.info(`Environment: ${config.nodeEnv}`);
});

export default app;
