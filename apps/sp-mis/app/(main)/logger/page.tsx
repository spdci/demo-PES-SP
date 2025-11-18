'use client';

import { LogEntry } from '@workspace/types';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export default function LoggerPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const prevLogs = useRef<LogEntry[]>([]);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/logger', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch logs');
      const data = await res.json();
      const list: LogEntry[] = data.logs || [];

      // detect new logs (toast new entries)
      if (prevLogs.current.length > 0 && list.length > 0) {
        const prevIds = new Set(prevLogs.current.map((l) => l.id));
        const newOnes = list.filter((l) => !prevIds.has(l.id));

        if (newOnes.length > 0) {
          newOnes.forEach((l) => {
            toast.info(`New Log – ${l.action} (${l.source})`);
          });
        }
      }

      prevLogs.current = list;
      setLogs(list);
    } catch (error) {
      console.error('[Logger] Unable to load logs:', error);
      toast.error('Unable to load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-lg font-semibold'>Audit Log</h1>
        <p className='text-sm text-muted-foreground'>
          View a real-time audit log of system activities and user actions.
        </p>
      </div>

      <div className='w-full overflow-x-auto rounded-md border'>
        <Table className='w-full min-w-[900px] border-separate border-spacing-0 [&_td]:border-border [&_th]:border-border [&_th]:border-b [&_tr:not(:last-child)_td]:border-b'>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>Context</TableHead>
              <TableHead>Action</TableHead>
              <TableHead className='hidden md:table-cell'>Details</TableHead>
              <TableHead className='hidden lg:table-cell'>User</TableHead>
              <TableHead className='hidden xl:table-cell'>Source</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className='text-center py-6 text-muted-foreground'
                >
                  <Loader2 className='inline-block mr-2 h-4 w-4 animate-spin' />
                  Loading Logs...
                </TableCell>
              </TableRow>
            )}

            {!loading && logs.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className='text-center py-6 text-muted-foreground'
                >
                  No logs yet.
                </TableCell>
              </TableRow>
            )}

            {logs.map((log) => (
              <TableRow key={log.id} className='text-sm hover:bg-muted/10'>
                <TableCell>
                  {new Date(log.timestamp).toLocaleString('en-GB', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </TableCell>
                <TableCell className='font-medium'>{log.context}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell className='hidden md:table-cell text-muted-foreground'>
                  {log.details || '—'}
                </TableCell>
                <TableCell className='hidden lg:table-cell'>
                  {log.user || '—'}
                </TableCell>
                <TableCell className='hidden xl:table-cell text-muted-foreground'>
                  {log.source || '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>

          <TableFooter>
            <TableRow>
              <TableCell colSpan={7}>
                <span className='text-xs text-muted-foreground'>
                  {logs.length} Log
                  {logs.length > 1 ? 's' : ''} Registered.
                </span>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );
}
