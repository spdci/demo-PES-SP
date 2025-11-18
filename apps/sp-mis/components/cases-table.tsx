'use client';

import { ReferralModal } from '@/components/referral-modal';
import { VerificationModal } from '@/components/verification-modal';
import { createLog } from '@/lib/logger';
import type { Case } from '@workspace/types';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table';
import { CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export function CasesTable() {
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const router = useRouter();

  const prevCases = useRef<Case[]>([]);

  const fetchCases = async () => {
    try {
      const res = await fetch('/api/cases', { cache: 'no-store' });
      const data = await res.json();
      const newCases: Case[] = data.cases || [];

      // --- Detect new feedback appearances ---------------------------------
      if (prevCases.current.length > 0 && newCases.length > 0) {
        const prevMap = new Map(prevCases.current.map((c) => [c.id, c]));
        const feedbackAdded = newCases.filter((nc) => {
          const prev = prevMap.get(nc.id);
          return !prev?.feedback && nc.feedback;
        });

        feedbackAdded.forEach((c) => {
          createLog({
            source: 'SP-MIS',
            action: 'New Feedback Received',
            details: `Feedback received for ${c.fullName} (ID: ${c.id}).`,
            context: 'Process Flow 1',
          });
          toast.success(`Feedback received for ${c.fullName} ✔`);
        });
      }

      prevCases.current = newCases;
      setCases(newCases);
    } catch {
      toast.error('Unable to fetch cases.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
    const interval = setInterval(fetchCases, 3000);
    return () => clearInterval(interval);
  }, []);

  const openVerification = (c: Case) => {
    setSelectedCase(c);
    setModalOpen(true);
  };

  const openReferralModal = (record: Case) => {
    setSelectedCase(record);
    setRefModalOpen(true);
  };

  const openDetailsModal = (record: Case) => {
    fetchCases();
    setSelectedCase(record);
    setDetailsOpen(true);
  };

  const handleCompleted = () => fetchCases();

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-lg font-semibold'>Eligibility Verification</h1>
        <p className='text-sm text-muted-foreground'>
          Review and verify beneficiary eligibility for the Widow Support
          Program
        </p>
      </div>

      <div className='w-full overflow-x-auto rounded-md border'>
        <Table className='w-full min-w-[700px] border-separate border-spacing-0 [&_td]:border-border [&_th]:border-border [&_th]:border-b [&_tr:not(:last-child)_td]:border-b'>
          <TableHeader className='sticky top-0 z-10 bg-background/90 backdrop-blur-xs'>
            <TableRow className='hover:bg-transparent'>
              <TableHead>Beneficiary</TableHead>
              <TableHead className='hidden sm:table-cell'>
                National ID
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='hidden md:table-cell'>Consent</TableHead>
              <TableHead className='hidden lg:table-cell'>Referral</TableHead>
              <TableHead className='hidden md:table-cell'>Feedback</TableHead>
              <TableHead className='text-right'>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='text-center py-6 text-muted-foreground'
                >
                  <Loader2 className='inline-block mr-2 h-4 w-4 animate-spin' />
                  Loading...
                </TableCell>
              </TableRow>
            )}

            {!isLoading && cases.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='text-center py-6 text-muted-foreground'
                >
                  No cases yet. Register a new beneficiary first.
                  <Link
                    href='/registration'
                    className='ml-1 text-primary underline'
                  >
                    Go to Registration
                  </Link>
                </TableCell>
              </TableRow>
            )}

            {cases.map((c) => (
              <TableRow
                key={c.id}
                className='hover:bg-muted/10 text-sm cursor-pointer'
                onClick={() => openDetailsModal(c)}
              >
                <TableCell className='font-medium truncate max-w-[200px]'>
                  {c.fullName}
                </TableCell>

                <TableCell className='hidden sm:table-cell'>
                  {c.nationalId}
                </TableCell>

                <TableCell>
                  {c.eligible ? (
                    <span className='flex items-center gap-1 text-green-600 font-medium'>
                      <CheckCircle size={16} />
                      Eligible
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>Pending</span>
                  )}
                </TableCell>

                <TableCell className='hidden md:table-cell'>
                  {c.consentRecorded ? (
                    <span className='flex items-center gap-1 text-green-600 font-medium'>
                      <CheckCircle size={16} />
                      Recorded
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>—</span>
                  )}
                </TableCell>

                <TableCell className='hidden lg:table-cell'>
                  {c.referred ? (
                    <span className='flex items-center gap-1 text-green-600 font-medium'>
                      <CheckCircle size={16} />
                      Sent
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>Not Sent</span>
                  )}
                </TableCell>

                <TableCell className='hidden md:table-cell'>
                  {c.feedback ? (
                    <span className='flex items-center gap-1 text-green-600 font-medium'>
                      <CheckCircle size={16} />
                      {c.feedback.status}
                    </span>
                  ) : (
                    <span className='text-muted-foreground'>—</span>
                  )}
                </TableCell>

                <TableCell
                  onClick={(e) => e.stopPropagation()}
                  className='text-right space-x-1'
                >
                  {!c.eligible && (
                    <Button size='sm' onClick={() => openVerification(c)}>
                      Verify
                    </Button>
                  )}
                  {c.eligible && !c.referred && (
                    <Button
                      size='sm'
                      variant={c.referred ? 'outline' : 'default'}
                      onClick={() => router.push('/beneficiaries-list')}
                      disabled={c.referred}
                    >
                      Go To Beneficiaries List
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>

          {cases.length > 0 && (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={7}>
                  <span className='text-xs text-muted-foreground'>
                    {cases.length} Case
                    {cases.length > 1 ? 's' : ''} Registered.
                  </span>
                </TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      {/* Details Modal */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Case Details</DialogTitle>
            <DialogDescription>
              Detailed view of beneficiary case information.
            </DialogDescription>
          </DialogHeader>

          {selectedCase && (
            <div className='space-y-6 text-sm pt-2'>
              {/* --- Personal Information --- */}
              <div>
                <h3 className='font-semibold border-b pb-1 mb-2 text-base'>
                  Personal Information
                </h3>
                <div className='space-y-2'>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Beneficiary:</span>
                    <span>{selectedCase.fullName}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='font-medium'>National ID:</span>
                    <span>{selectedCase.nationalId}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Address:</span>
                    <span>{selectedCase.address}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Phone:</span>
                    <span>{selectedCase.phone}</span>
                  </div>
                  {selectedCase.email && (
                    <div className='flex justify-between'>
                      <span className='font-medium'>Email:</span>
                      <span>{selectedCase.email || '—'}</span>
                    </div>
                  )}
                  {selectedCase.dob && (
                    <div className='flex justify-between'>
                      <span className='font-medium'>Date of Birth:</span>
                      <span>{selectedCase.dob || '—'}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* --- Household Information --- */}
              <div>
                <h3 className='font-semibold border-b pb-1 mb-2 text-base'>
                  Household Information
                </h3>
                <div className='space-y-2'>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Dependents:</span>
                    <span>{selectedCase.dependents || '—'}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Household ID:</span>
                    <span>{selectedCase.householdId || '—'}</span>
                  </div>
                </div>
              </div>

              {/* --- Spouse Information --- */}
              <div>
                <h3 className='font-semibold border-b pb-1 mb-2 text-base'>
                  Spouse Information
                </h3>
                <div className='space-y-2'>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Spouse Name:</span>
                    <span>{selectedCase.spouseName || '—'}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Spouse ID:</span>
                    <span>{selectedCase.spouseId || '—'}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='font-medium'>Spouse Date of Death:</span>
                    <span>{selectedCase.spouseDateOfDeath || '—'}</span>
                  </div>
                </div>
              </div>

              {/* --- Employment / Eligibility Information --- */}
              <div>
                <h3 className='font-semibold border-b pb-1 mb-2 text-base'>
                  Program & Eligibility
                </h3>
                <div className='space-y-2'>
                  <div className='flex justify-between items-center'>
                    <span className='font-medium'>Currently Working:</span>
                    <span
                      className={`${
                        selectedCase.isCurrentlyWorking
                          ? 'text-green-600'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {selectedCase.isCurrentlyWorking ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='font-medium'>Eligible:</span>
                    <span
                      className={`flex items-center gap-1 ${
                        selectedCase.eligible
                          ? 'text-green-600'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {selectedCase.eligible && <CheckCircle size={16} />}
                      {selectedCase.eligible ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='font-medium'>Consent:</span>
                    <span
                      className={`flex items-center gap-1 ${
                        selectedCase.consentRecorded
                          ? 'text-green-600'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {selectedCase.consentRecorded && (
                        <CheckCircle size={16} />
                      )}
                      {selectedCase.consentRecorded ? 'Recorded' : 'Awaiting'}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='font-medium'>Referral Sent:</span>
                    <span
                      className={`flex items-center gap-1 ${
                        selectedCase.referred
                          ? 'text-green-600'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {selectedCase.referred && <CheckCircle size={16} />}
                      {selectedCase.referred ? 'Yes' : 'No'}
                    </span>
                  </div>

                  {selectedCase.feedback && (
                    <>
                      <div className='flex justify-between'>
                        <span className='font-medium'>Status:</span>
                        <span className='text-green-600'>
                          <CheckCircle className='inline-block mr-1 h-4 w-4 ' />
                          {selectedCase.feedback.status}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modals */}
      <VerificationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        caseData={selectedCase}
        onCompleted={handleCompleted}
      />

      <ReferralModal
        open={refModalOpen}
        onClose={() => setRefModalOpen(false)}
        caseData={selectedCase}
        onCompleted={fetchCases}
      />
    </div>
  );
}
