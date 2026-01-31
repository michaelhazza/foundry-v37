import { testConnection } from '../db/index.js';
import { jobQueue } from '../lib/job-queue.js';

export async function getHealthStatus(): Promise<{
  status: string;
  timestamp: string;
  version: string;
  services: { database: string; jobQueue: string };
}> {
  const dbHealthy = await testConnection();
  const queueStats = jobQueue.getStats();

  return {
    status: dbHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      database: dbHealthy ? 'connected' : 'disconnected',
      jobQueue: `active (${queueStats.processing} processing, ${queueStats.pending} pending)`,
    },
  };
}
