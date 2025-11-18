'use client';

import { createLog } from '@/lib/logger';
import { BeneficiaryReferral } from '@workspace/types';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { Progress } from '@workspace/ui/components/progress';
import * as React from 'react';
import { toast } from 'sonner';

type BenefitReviewModalProps = {
  open: boolean;
  onClose: () => void;
  referral: BeneficiaryReferral | null;
  onCompleted: () => void;
};

export function BenefitReviewModal({
  open,
  onClose,
  referral,
  onCompleted,
}: BenefitReviewModalProps) {
  const [running, setRunning] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [stepIndex, setStepIndex] = React.useState(-1);
  const [log, setLog] = React.useState<string[]>([]);
  const [finalized, setFinalized] = React.useState(false);

  const logContainerRef = React.useRef<HTMLDivElement | null>(null);

  // scroll log automatically
  React.useEffect(() => {
    const container = logContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [log]);

  const steps = [
    {
      label: 'Checking Social Registry',
      messages: [
        'Connecting to Social Registry...',
        'Retrieving household income data...',
        'Verified income level as Very Low (Score 15/100).',
      ],
    },
    {
      label: 'Checking Integrated Beneficiary Registry (IBR)',
      messages: [
        'Cross-checking applicant in IBR...',
        'No existing active benefit found for this person.',
      ],
    },
    {
      label: 'Eligibility Determination',
      messages: [
        'Completing eligibility evaluation...',
        'All checks successful.',
        'Applicant qualifies for Basic Income Support.',
      ],
    },
  ];

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const totalSteps = steps.length;

  const runChecks = async () => {
    if (!referral) return;
    setRunning(true);
    setProgress(0);
    setStepIndex(0);
    setLog([]);
    setFinalized(false);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i] || { label: '', messages: [] };
      setStepIndex(i);
      for (const msg of step.messages) {
        setLog((p) => [...p, msg]);
        await sleep(1200);
      }
      setProgress(((i + 1) / totalSteps) * 100);
      await sleep(400);
    }

    setLog((p) => [
      ...p,
      'All verification steps completed successfully.',
      'Applicant is eligible for Basic Income Support.',
    ]);

    createLog({
      source: 'SP-MIS',
      action: 'Benefit Review Completed',
      details: `Completed benefit review for referral ID ${referral.referralId}. Applicant eligible for benefits.`,
      context: 'Process Flow 2',
    });

    setRunning(false);
    setFinalized(true);
  };

  const handleApproveEnrollment = async () => {
    if (!referral) return;

    const beneficiaryId = `SP-${Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0')}`;

    setLog((p) => [
      ...p,
      `Enrollment approved by officer.`,
      `Assigning Beneficiary ID: ${beneficiaryId}`,
      `Benefit program activated.`,
    ]);

    await fetch('/api/beneficiary-referrals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobseekerId: referral.id,
        updates: { status: 'Enrolled', beneficiaryId: beneficiaryId },
      }),
    });

    await sleep(800);

    createLog({
      source: 'SP-MIS',
      action: 'Approve Enrollment',
      details: `Enrollment approved for referral ID ${referral.referralId}. Assigned Beneficiary ID: ${beneficiaryId}`,
      context: 'Process Flow 2',
    });

    toast.success(
      `Enrollment approved for ${referral.fullName}. Beneficiary ID: ${beneficiaryId}`
    );

    await fetch('/api/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: referral.fullName,
        nationalId: referral.nationalId,
        consentRecorded: true,
        eligible: true,
        referred: true,
      }),
    });

    onCompleted();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Eligibility Verification</DialogTitle>
          <DialogDescription>
            {referral
              ? `Processing referral ${referral.referralId} for ${referral.fullName}`
              : 'No referral selected'}
          </DialogDescription>
        </DialogHeader>

        {/* Before starting checks */}
        {!running && !finalized && (
          <div className='py-6 text-center'>
            <p className='text-sm text-muted-foreground mb-4'>
              Click "Check Eligibility" to begin verifying the applicant's
              eligibility for social protection benefits.
            </p>
            <Button onClick={runChecks} disabled={!referral}>
              Check Eligibility
            </Button>
          </div>
        )}

        {/* Running check sequence */}
        {running && (
          <div className='py-4 space-y-4'>
            <div className='text-sm font-medium text-center mb-1'>
              Step {stepIndex + 1} of {totalSteps}:{' '}
              <span className='text-primary'>
                {stepIndex >= 0 ? steps[stepIndex]?.label : ''}
              </span>
            </div>
            <Progress value={progress} />
            <div
              ref={logContainerRef}
              className='mt-4 border rounded-md bg-muted/30 p-3 h-52 overflow-y-auto text-sm font-mono'
            >
              {log.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        )}

        {/* After checks complete */}
        {finalized && !running && (
          <div className='space-y-3 py-4 text-sm'>
            <div className='border rounded-md bg-background p-3'>
              <h4 className='font-semibold mb-2'>Eligibility Summary</h4>
              <p>
                Household income verified as very low through Social Registry.
              </p>
              <p>
                No duplicate benefit record found in Integrated Beneficiary
                Registry.
              </p>
              <p>Applicant is eligible for Basic Income Support.</p>
            </div>
            <div className='text-center pt-4'>
              <Button onClick={handleApproveEnrollment}>
                Approve Enrollment
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
