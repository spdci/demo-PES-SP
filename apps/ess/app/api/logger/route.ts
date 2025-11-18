import { LogEntry } from '@workspace/types';
import { NextResponse } from 'next/server';

// In-memory logs (resets on restart)
const logs: LogEntry[] = [];

// --- POST: Create a new log ----------------------------------------------
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const entry: LogEntry = {
      id: `LOG-${Math.floor(Math.random() * 100000)
        .toString()
        .padStart(5, '0')}`,
      timestamp: new Date().toISOString(),
      source: body.source ?? 'System',
      action: body.action ?? 'Unknown Action',
      details: body.details ?? '',
      context: body.context ?? '',
      user: body.user ?? '',
    };

    logs.unshift(entry);

    console.log(
      `[${entry.timestamp}] [${entry.source}] (${entry.context}) ${entry.action} — ${entry.details}`
    );

    return NextResponse.json({
      message: 'Log recorded successfully.',
      entry,
    });
  } catch (error) {
    console.error('[Logger] Error recording log:', error);
    return NextResponse.json(
      { message: 'Failed to record log.' },
      { status: 500 }
    );
  }
}

// --- GET: Retrieve all logs -----------------------------------------------
export async function GET() {
  return NextResponse.json({ logs });
}
