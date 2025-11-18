'use client';

import type { Jobseeker } from '@workspace/types';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import * as React from 'react';
import { createLog } from '@/lib/logger';

type JobseekerDetailsModalProps = {
  open: boolean;
  onClose: () => void;
  jobseeker: Jobseeker | null;
  onUpdated: () => void;
};

export function JobseekerDetailsModal({
  open,
  onClose,
  jobseeker,
  onUpdated,
}: JobseekerDetailsModalProps) {
  if (!jobseeker) return null;

  const handleRecordConsent = async () => {
    toast.success(`Verbal Consent Recorded For ${jobseeker.fullName}.`);
    await fetch('/api/jobseekers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: jobseeker.id,
        updates: { consentRecorded: true },
      }),
    });
    createLog({
      source: 'ESS',
      action: 'Record Verbal Consent',
      details: `Verbal consent recorded for jobseeker ID ${jobseeker.id}`,
      context: 'Process Flow 2',
    });
    onUpdated();
  };

  const sendReferral = async () => {
    if (!jobseeker) return;

    try {
      const res = await fetch(
        'http://localhost:3000/api/beneficiary-referrals',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(jobseeker),
        }
      );

      if (!res.ok) throw new Error('Network error sending referral.');
      const ack = await res.json();

      // After success, update this jobseeker as referred
      await fetch('/api/jobseekers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: jobseeker.id,
          updates: { referred: true },
        }),
      });

      toast.success(
        `Referral acknowledged by SP-MIS. Reference ID: ${ack.referralId}`
      );

      onUpdated?.();
      return ack;
    } catch (error) {
      console.error('[ESS] Referral transmission failed:', error);
      throw new Error('Referral could not be delivered to SP-MIS.');
    }
  };

  const handleSendReferral = () => {
    toast.promise(sendReferral, {
      loading: `Sending Referral for ${jobseeker.fullName}...`,
      success: () => {
        onUpdated();
        createLog({
          source: 'ESS',
          action: 'Send Referral',
          details: `Referral sent for jobseeker ID ${jobseeker.id}. Acknowledged by SP-MIS.`,
          context: 'Process Flow 2',
        });
        return `Referral Sent for ${jobseeker.fullName}.`;
      },
      error: (err) => {
        createLog({
          source: 'ESS',
          action: 'Send Referral',
          details: `Failed to send referral for jobseeker ID ${jobseeker.id}. Error: ${err.message}`,
          context: 'Process Flow 2',
        });
        return `Failed to Send Referral for ${jobseeker.fullName}.`;
      },
    });
  };

  const handleMarkAsEmployed = async () => {
    if (!jobseeker) return;

    try {
      // 1. Update local jobseeker in ESS
      await fetch('/api/jobseekers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: jobseeker.id,
          updates: { employmentStatus: 'employed' },
        }),
      });

      // 2. Send employment status update to SP‑MIS
      await fetch('/api/status-updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobseeker }),
      });

      createLog({
        source: 'ESS',
        action: 'Update Employment Status',
        details: `Updated employment status for jobseeker ID ${jobseeker.id} to employed.`,
        context: 'Process Flow 2',
      });

      toast.success(`${jobseeker.fullName} marked as employed.`);

      onUpdated?.();
      onClose();
    } catch (error) {
      console.error('[ESS] Employment status update failed:', error);
      toast.error('Failed to update employment status for this jobseeker.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Jobseeker Details</DialogTitle>
          <DialogDescription>
            Full profile of the registered jobseeker.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-3 text-sm pt-2'>
          <div className='flex justify-between'>
            <span className='font-medium'>Name:</span>
            <span>{jobseeker.fullName}</span>
          </div>
          <div className='flex justify-between'>
            <span className='font-medium'>National ID:</span>
            <span>{jobseeker.nationalId}</span>
          </div>
          <div className='flex justify-between items-center'>
            <span className='font-medium'>Employment Status:</span>
            <span
              className={`flex items-center gap-1 ${
                jobseeker.employmentStatus === 'unemployed'
                  ? 'text-yellow-600'
                  : 'text-green-600'
              }`}
            >
              {jobseeker.employmentStatus === 'unemployed' ? (
                <XCircle size={16} />
              ) : (
                <CheckCircle size={16} />
              )}
              {jobseeker.employmentStatus === 'unemployed'
                ? 'Unemployed'
                : 'Employed'}
            </span>
          </div>
          <div className='flex justify-between'>
            <span className='font-medium'>Months Unemployed:</span>
            <span>{jobseeker.monthsUnemployed}</span>
          </div>
          <div className='flex justify-between'>
            <span className='font-medium'>Applications / Interviews:</span>
            <span>
              {jobseeker.applicationsSent} / {jobseeker.interviewsAttended}
            </span>
          </div>
          <div className='flex justify-between items-center'>
            <span className='font-medium'>Consent:</span>
            <span
              className={`flex items-center gap-1 ${
                jobseeker.consentRecorded
                  ? 'text-green-600'
                  : 'text-muted-foreground'
              }`}
            >
              {jobseeker.consentRecorded ? (
                <>
                  <CheckCircle size={16} /> Recorded
                </>
              ) : (
                'Not Yet'
              )}
            </span>
          </div>
          <div className='flex justify-between items-center'>
            <span className='font-medium'>Referral Sent:</span>
            <span
              className={`flex items-center gap-1 ${
                jobseeker.referred ? 'text-green-600' : 'text-muted-foreground'
              }`}
            >
              {jobseeker.referred ? (
                <>
                  <CheckCircle size={16} /> Sent
                </>
              ) : (
                'Not Sent'
              )}
            </span>
          </div>
        </div>

        <DialogFooter className='pt-4'>
          <Button variant='outline' onClick={onClose}>
            Close
          </Button>
          {jobseeker.consentRecorded &&
            jobseeker.employmentStatus === 'unemployed' &&
            jobseeker.referred && (
              <Button onClick={handleMarkAsEmployed}>Mark as Employed</Button>
            )}
          {!jobseeker.consentRecorded &&
            jobseeker.employmentStatus === 'unemployed' && (
              <Button onClick={handleRecordConsent}>
                Record Verbal Consent
              </Button>
            )}
          {jobseeker.consentRecorded && !jobseeker.referred && (
            <Button onClick={handleSendReferral}>Send Referral</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
