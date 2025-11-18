'use client';

import { createLog } from '@/lib/logger'; // Make sure to import your logger
import type { Referral } from '@workspace/types';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table';
import { ArrowRightCircle, CheckCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AssignManagerModal } from './assign-manager-modal';

export function ReferralsTable() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const previousReferrals = useRef<Referral[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(
    null
  );
  const isInitialized = useRef(false);

  const fetchReferrals = async () => {
    try {
      const res = await fetch('/api/receive-referral', { cache: 'no-store' });
      const data = await res.json();
      const newList: Referral[] = data.referrals || [];

      if (isInitialized.current) {
        const prevMap = new Map(
          previousReferrals.current.map((r) => [r.referralId, r])
        );

        const newOnes = newList.filter((r) => !prevMap.has(r.referralId));

        const statusChanged = newList.filter((r) => {
          const prev = prevMap.get(r.referralId);
          return prev && prev.status !== r.status;
        });

        if (newOnes.length > 0) {
          newOnes.forEach((r) => {
            toast.success(
              `New referral received from SP-MIS: ${r.fullName} (${r.referralId})`
            );
            createLog({
              source: 'ESS',
              action: 'New Referral Received',
              details: `Received new referral ID ${r.referralId} for ${r.fullName} from SP-MIS.`,
              context: 'Process Flow 1',
            });
          });
        }
      }

      previousReferrals.current = newList;
      setReferrals(newList);

      if (!isInitialized.current) {
        isInitialized.current = true;
      }
    } catch (err) {
      console.error('Failed to load referrals:', err);
      toast.error('Failed to load referrals from SP-MIS API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferrals();
    const interval = setInterval(fetchReferrals, 2000);
    return () => clearInterval(interval);
  }, []);

  const openModal = (ref: Referral) => {
    setSelectedReferral(ref);
    setModalOpen(true);
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-xl font-semibold'>Referrals Inbox</h1>
          <p className='text-sm text-muted-foreground'>
            Review and manage incoming referrals from SP‑MIS. Click a row to
            assign a manager.
          </p>
        </div>
      </div>

      {loading ? (
        <div className='text-sm text-muted-foreground'>Loading referrals…</div>
      ) : (
        <div className='w-full overflow-x-auto rounded-md border'>
          <Table className='w-full min-w-[700px] border-separate border-spacing-0 [&_td]:border-border [&_th]:border-border [&_th]:border-b [&_tr:not(:last-child)_td]:border-b'>
            <TableHeader>
              <TableRow>
                <TableHead>Referral ID</TableHead>
                <TableHead>Beneficiary</TableHead>
                <TableHead className='hidden sm:table-cell'>
                  National ID
                </TableHead>
                <TableHead className='hidden md:table-cell'>Program</TableHead>
                <TableHead className='hidden lg:table-cell'>
                  Received At
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='hidden xl:table-cell'>
                  Acknowledgment
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {referrals.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-center py-6 text-muted-foreground'
                  >
                    No referrals received yet.
                  </TableCell>
                </TableRow>
              )}

              {referrals.map((r) => (
                <TableRow
                  key={r.referralId}
                  className='hover:bg-muted/10 text-sm cursor-pointer'
                  onClick={() => openModal(r)}
                >
                  <TableCell className='font-medium truncate max-w-[160px]'>
                    {r.referralId}
                  </TableCell>
                  <TableCell className='truncate max-w-[140px]'>
                    {r.fullName}
                  </TableCell>
                  <TableCell className='hidden sm:table-cell'>
                    {r.nationalId}
                  </TableCell>
                  <TableCell className='hidden md:table-cell'>
                    {r.program || '—'}
                  </TableCell>
                  <TableCell className='hidden lg:table-cell'>
                    {new Date(r.receivedAt).toLocaleDateString('en-GB')}
                  </TableCell>
                  <TableCell>
                    {r.status === 'activated' ? (
                      <span className='flex items-center gap-1 text-green-600 font-medium'>
                        <CheckCircle size={16} />
                        Activated
                      </span>
                    ) : r.status === 'assigned' ? (
                      <span className='flex items-center gap-1 text-blue-600 font-medium'>
                        <ArrowRightCircle size={16} />
                        Assigned
                      </span>
                    ) : (
                      <span className='flex items-center gap-1 text-green-600 font-medium'>
                        <CheckCircle size={16} />
                        Received
                      </span>
                    )}
                  </TableCell>
                  <TableCell className='hidden xl:table-cell'>
                    {r.feedbackShared ? (
                      <span className='flex items-center gap-1 text-green-600 font-medium'>
                        <CheckCircle size={16} />
                        Sent to SP‑MIS
                      </span>
                    ) : (
                      <span className='text-muted-foreground'>Pending</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>

            {referrals.length > 0 && (
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={7}>
                    <span className='text-xs text-muted-foreground'>
                      {referrals.length} Referral
                      {referrals.length > 1 ? 's' : ''} Received.
                    </span>
                  </TableCell>
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </div>
      )}

      <AssignManagerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        referral={selectedReferral}
        onUpdated={fetchReferrals}
      />
    </div>
  );
}
