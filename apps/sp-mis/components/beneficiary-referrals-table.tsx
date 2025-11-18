'use client';

import { BenefitReviewModal } from '@/components/benefit-review-modal';
import { createLog } from '@/lib/logger';
import type { BeneficiaryReferral } from '@workspace/types';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table';
import { cn } from '@workspace/ui/lib/utils';
import { Check, Loader2, Timer, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export function BeneficiaryReferralsTable() {
  const [referrals, setReferrals] = useState<BeneficiaryReferral[]>([]);
  const [loading, setLoading] = useState(true);
  const prevReferrals = useRef<BeneficiaryReferral[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedReferral, setSelectedReferral] =
    useState<BeneficiaryReferral | null>(null);
  const isInitialized = useRef(false);

  const openModal = (ref: BeneficiaryReferral) => {
    setSelectedReferral(ref);
    setModalOpen(true);
  };

  const fetchReferrals = async () => {
    try {
      const res = await fetch('/api/beneficiary-referrals', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Failed to fetch referrals');

      const data = await res.json();
      const newList: BeneficiaryReferral[] = data.referrals || [];

      if (isInitialized.current) {
        // Use a Set for efficient ID lookups (faster than .some() in a loop)
        const prevIds = new Set(prevReferrals.current.map((r) => r.referralId));

        const newReferrals = newList.filter(
          (nr) => !prevIds.has(nr.referralId)
        );

        // This is the only place new referral logs/toasts are created.
        if (newReferrals.length > 0) {
          newReferrals.forEach((ref) => {
            toast.success(
              `New Referral Received: ${ref.fullName} (ID: ${ref.referralId})`
            );
            createLog({
              source: 'SP-MIS',
              action: 'New Referral Received',
              details: `Received new referral ID ${ref.referralId} for ${ref.fullName}.`,
              context: 'Process Flow 2',
            });
          });
        }

        const statusChanged = newList.filter((nr) => {
          const pr = prevReferrals.current.find(
            (pr) => pr.referralId === nr.referralId
          );
          return pr && pr.status !== nr.status;
        });

        statusChanged.forEach((ref) => {
          toast.info(
            `Referral Status Updated: ${ref.fullName} (ID: ${ref.referralId}) is now ${ref.status}`
          );
          createLog({
            source: 'SP-MIS',
            action: 'Referral Status Updated',
            details: `Referral ID ${ref.referralId} status changed to ${ref.status}.`,
            context: 'Process Flow 2',
          });
        });
      }

      prevReferrals.current = newList;
      setReferrals(newList);

      if (!isInitialized.current) {
        isInitialized.current = true;
      }
    } catch (error) {
      console.error('[SP-MIS] Unable to load referrals:', error);
      toast.error('Unable to fetch referrals from ESS.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferrals();
    const interval = setInterval(fetchReferrals, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-lg font-semibold'>Referrals Inbox</h1>
        <p className='text-sm text-muted-foreground'>
          Referrals received from the Employment Services System. Click a row to
          review details.
        </p>
      </div>

      <div className='w-full overflow-x-auto rounded-md border'>
        <Table className='w-full min-w-[840px] border-separate border-spacing-0 [&_td]:border-border [&_th]:border-border [&_th]:border-b [&_tr:not(:last-child)_td]:border-b'>
          <TableHeader>
            <TableRow>
              <TableHead>Referral ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className='hidden sm:table-cell'>
                National ID
              </TableHead>
              <TableHead className='hidden lg:table-cell'>Income</TableHead>
              <TableHead className='hidden xl:table-cell'>
                Received At
              </TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='text-center py-6 text-muted-foreground'
                >
                  <Loader2 className='inline-block mr-2 h-4 w-4 animate-spin' />
                  Loading referrals...
                </TableCell>
              </TableRow>
            )}

            {!loading && referrals.length === 0 && (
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
                className={cn('hover:bg-muted/10 text-sm', {
                  'cursor-pointer': r.status === 'Pending Eligibility',
                })}
                onClick={
                  r.status === 'Pending Eligibility'
                    ? () => openModal(r)
                    : undefined
                }
              >
                <TableCell className='font-medium'>{r.referralId}</TableCell>
                <TableCell className='truncate max-w-[180px]'>
                  {r.fullName}
                </TableCell>
                <TableCell className='hidden sm:table-cell'>
                  {r.nationalId}
                </TableCell>
                <TableCell className='hidden lg:table-cell capitalize'>
                  {r.householdIncome}
                </TableCell>
                <TableCell className='hidden xl:table-cell'>
                  {new Date(r.receivedAt).toLocaleString('en-GB')}
                </TableCell>
                <TableCell>
                  {r.status === 'Pending Eligibility' && (
                    <span className='text-blue-600 flex items-center gap-1'>
                      <Timer size={16} />
                      Pending Eligibility{' '}
                    </span>
                  )}
                  {r.status === 'Enrolled' && (
                    <span className='text-green-600 flex items-center gap-1'>
                      <Check size={16} />
                      Enrolled
                    </span>
                  )}
                  {r.status === 'Exited - Employed' && (
                    <span className='text-red-600 flex items-center gap-1'>
                      <X size={16} />
                      Exited - Employed
                    </span>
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
                    {referrals.length > 1 ? 's' : ''} received.
                  </span>
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      <BenefitReviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        referral={selectedReferral}
        onCompleted={fetchReferrals}
      />
    </div>
  );
}
