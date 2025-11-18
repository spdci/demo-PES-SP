'use client';

import { JobseekerDetailsModal } from '@/components/jobseeker-details-modal';
import type { Jobseeker } from '@workspace/types';
import { Button } from '@workspace/ui/components/button';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export function JobseekersTable() {
  const [jobseekers, setJobseekers] = useState<Jobseeker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJobseeker, setSelectedJobseeker] = useState<Jobseeker | null>(
    null
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchJobseekers = async () => {
    try {
      const res = await fetch('/api/jobseekers', { cache: 'no-store' });
      const data = await res.json();
      setJobseekers(data.jobseekers || []);
    } catch {
      toast.error('Unable to fetch jobseekers.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobseekers();
  }, []);

  const handleRowClick = (js: Jobseeker) => {
    setSelectedJobseeker(js);
    setDetailsOpen(true);
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-lg font-semibold'>Registered Jobseekers</h1>
        <p className='text-sm text-muted-foreground'>
          Manage jobseekers and send referrals to the Social Protection system.
        </p>
      </div>

      <div className='w-full overflow-x-auto rounded-md border'>
        <Table className='w-full min-w-[900px] border-separate border-spacing-0 [&_td]:border-border [&_th]:border-border [&_th]:border-b [&_tr:not(:last-child)_td]:border-b'>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className='hidden sm:table-cell'>
                National ID
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='hidden md:table-cell'>Consent</TableHead>
              <TableHead className='hidden lg:table-cell'>Income</TableHead>
              <TableHead className='hidden lg:table-cell'>Referral</TableHead>
              <TableHead className='hidden xl:table-cell'>
                Months Unemployed
              </TableHead>
              <TableHead className='hidden xl:table-cell'>
                Applications / Interviews
              </TableHead>
              <TableHead className='text-right'>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className='text-center py-6 text-muted-foreground'
                >
                  <Loader2 className='inline-block mr-2 h-4 w-4 animate-spin' />
                  Loading jobseekers...
                </TableCell>
              </TableRow>
            )}

            {!isLoading && jobseekers.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className='text-center py-6 text-muted-foreground'
                >
                  No jobseekers found.
                </TableCell>
              </TableRow>
            )}

            {jobseekers.map((js) => (
              <TableRow
                key={js.id}
                className='hover:bg-muted/10 text-sm cursor-pointer'
                onClick={() => handleRowClick(js)}
              >
                <TableCell className='font-medium truncate max-w-[200px]'>
                  {js.fullName}
                </TableCell>
                <TableCell className='hidden sm:table-cell'>
                  {js.nationalId}
                </TableCell>
                <TableCell>
                  {js.employmentStatus === 'unemployed' ? (
                    <span className='text-yellow-600 font-medium flex items-center'>
                      <XCircle size={16} className='mr-1' />
                      Unemployed
                    </span>
                  ) : (
                    <span className='text-green-600 font-medium flex items-center'>
                      <CheckCircle size={16} className='mr-1' />
                      Employed
                    </span>
                  )}
                </TableCell>
                <TableCell className='hidden md:table-cell'>
                  {js.consentRecorded ? (
                    <span className='flex items-center gap-1 text-green-600 font-medium'>
                      <CheckCircle size={16} /> Recorded
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>Not Yet</span>
                  )}
                </TableCell>
                <TableCell className='hidden lg:table-cell capitalize'>
                  {js.householdIncome || '—'}
                </TableCell>
                <TableCell className='hidden lg:table-cell'>
                  {js.referred ? (
                    <span className='flex items-center gap-1 text-green-600 font-medium'>
                      <CheckCircle size={16} /> Sent
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>Not Sent</span>
                  )}
                </TableCell>
                <TableCell className='hidden xl:table-cell'>
                  {js.monthsUnemployed}
                </TableCell>
                <TableCell className='hidden xl:table-cell'>
                  {js.applicationsSent} / {js.interviewsAttended}
                </TableCell>
                <TableCell
                  onClick={(e) => e.stopPropagation()}
                  className='text-right space-x-1'
                >
                  <Button
                    size='sm'
                    onClick={() => {
                      setSelectedJobseeker(js);
                      setDetailsOpen(true);
                    }}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>

          {jobseekers.length > 0 && (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={9}>
                  <span className='text-xs text-muted-foreground'>
                    {jobseekers.length} Jobseeker
                    {jobseekers.length > 1 ? 's' : ''} Registered.
                  </span>
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      <JobseekerDetailsModal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        jobseeker={selectedJobseeker}
        onUpdated={() => {
          fetchJobseekers();
          setDetailsOpen(false);
        }}
      />
    </div>
  );
}
