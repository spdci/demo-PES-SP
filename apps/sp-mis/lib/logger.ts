import { LogEntry } from '@workspace/types';

/**
 * createLog - sends a POST to /api/logger to record an event
 */
export async function createLog(payload: Omit<LogEntry, 'id' | 'timestamp'>) {
  try {
    await fetch('/api/logger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('[createLog] Failed to send log:', error);
  }
}
