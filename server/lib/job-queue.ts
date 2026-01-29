import crypto from 'crypto';
import { logger } from './logger.js';

export interface Job<T = unknown> {
  id: string;
  type: string;
  data: T;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

type JobHandler<T = unknown> = (job: Job<T>) => Promise<void>;

class JobQueue {
  private queue: Job[] = [];
  private handlers = new Map<string, JobHandler>();
  private processing = 0;
  private maxConcurrency = 3;

  registerHandler<T>(type: string, handler: JobHandler<T>): void {
    this.handlers.set(type, handler as JobHandler);
  }

  async enqueue<T>(type: string, data: T): Promise<string> {
    const id = crypto.randomUUID();
    const job: Job<T> = {
      id,
      type,
      data,
      status: 'pending',
      createdAt: new Date(),
    };
    this.queue.push(job as Job);
    logger.info('Job enqueued', { jobId: id, type });
    this.processNext();
    return id;
  }

  private async processNext(): Promise<void> {
    if (this.processing >= this.maxConcurrency) return;

    const job = this.queue.find((j) => j.status === 'pending');
    if (!job) return;

    const handler = this.handlers.get(job.type);
    if (!handler) {
      logger.error('No handler for job type', { type: job.type });
      job.status = 'failed';
      job.error = `No handler registered for type: ${job.type}`;
      return;
    }

    this.processing++;
    job.status = 'processing';
    job.startedAt = new Date();

    try {
      await handler(job);
      job.status = 'completed';
      job.completedAt = new Date();
      logger.info('Job completed', { jobId: job.id, type: job.type });
    } catch (error) {
      job.status = 'failed';
      job.completedAt = new Date();
      job.error = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Job failed', { jobId: job.id, type: job.type, error: job.error });
    } finally {
      this.processing--;
      this.processNext();
    }
  }

  getJob(id: string): Job | undefined {
    return this.queue.find((j) => j.id === id);
  }

  getStats(): { pending: number; processing: number; completed: number; failed: number } {
    return {
      pending: this.queue.filter((j) => j.status === 'pending').length,
      processing: this.queue.filter((j) => j.status === 'processing').length,
      completed: this.queue.filter((j) => j.status === 'completed').length,
      failed: this.queue.filter((j) => j.status === 'failed').length,
    };
  }
}

export const jobQueue = new JobQueue();
