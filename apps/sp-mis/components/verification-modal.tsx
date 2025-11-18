'use client';

import { createLog } from '@/lib/logger';
import { Button } from '@workspace/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { Progress } from '@workspace/ui/components/progress';
import { CheckCircle } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

type VerificationModalProps = {
  open: boolean;
  onClose: () => void;
  caseData: { id: string; fullName: string; nationalId: string } | null;
  onCompleted: (id: string) => void;
};

export function VerificationModal({
  open,
  onClose,
  caseData,
  onCompleted,
}: VerificationModalProps) {
  const [running, setRunning] = React.useState(false);
  const [awaitingConsent, setAwaitingConsent] = React.useState(false);
  const [isCompleted, setIsCompleted] = React.useState(false);
  const [stepIndex, setStepIndex] = React.useState(-1);
  const [progress, setProgress] = React.useState(0);
  const [log, setLog] = React.useState<string[]>([]);

  const logContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = logContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [log]);

  const steps = [
    {
      label: 'ID Verification',
      messages: [
        'Checking National ID...',
        'National ID 12345678-9 found.',
        'ID Verified (Completed).',
      ],
    },
    {
      label: 'CRVS Verification (Widowhood)',
      messages: [
        'Checking Civil Registry for spouse 87654321-0...',
        'Death certificate found.',
        'Certificate ID: CRVS-DC-2025-000778.',
      ],
    },
    {
      label: 'Social Registry Verification (Income)',
      messages: [
        'Retrieving household record RSH-H-2025-01567...',
        'Verified Income Level: Low (Score 12/100).',
      ],
    },
    {
      label: 'Eligibility Confirmation',
      messages: [
        'ID, Widowhood, and Income checks passed.',
        'Eligibility: Confirmed.',
        'Awaiting officer confirmation of verbal consent...',
      ],
    },
  ];
  const totalSteps = steps.length;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const runVerification = async () => {
    if (!caseData) return;
    setRunning(true);
    setAwaitingConsent(false);
    setIsCompleted(false);
    setLog([]);
    setStepIndex(0);
    setProgress(0);

    for (let i = 0; i < steps.length; i++) {
      const currentStep = steps[i] || { label: '', messages: [] };
      setStepIndex(i);
      for (const msg of currentStep.messages) {
        setLog((p) => [...p, msg]);
        await sleep(1200);
      }
      setProgress(((i + 1) / totalSteps) * 100);
      await sleep(600);
    }

    setAwaitingConsent(true);
    setLog((p) => [...p, 'Awaiting officer action: Click “Consent Granted”.']);

    createLog({
      source: 'SP-MIS',
      action: 'Eligibility Verified - Awaiting Consent',
      details: `Eligibility verified for ${caseData.fullName}. Awaiting officer consent.`,
      context: 'Process Flow 1',
    });
  };

  const handleConsentGranted = async () => {
    if (!caseData) return;

    setAwaitingConsent(false);
    setLog((p) => [...p, 'Officer confirmed verbal consent. Finalizing...']);
    setProgress(100);
    await sleep(1000);

    await fetch('/api/cases', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: caseData.id,
        updates: { eligible: true, consentRecorded: true },
      }),
    });

    createLog({
      source: 'SP-MIS',
      action: 'Consent Granted and Enrollment Completed',
      details: `Consent granted for ${caseData.fullName}. Enrolled in Widow Support Program.`,
      context: 'Process Flow 1',
    });

    toast.success(`Enrollment for ${caseData.fullName} is complete.`);

    setRunning(false);
    setIsCompleted(true);
  };

  const handleFinish = () => {
    if (!caseData) return;
    onCompleted(caseData.id);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Eligibility Verification</DialogTitle>
          <DialogDescription>
            {caseData
              ? `Verifying ${caseData.fullName} (${caseData.nationalId})`
              : 'No applicant selected'}
          </DialogDescription>
        </DialogHeader>

        {/* 1. Initial State */}
        {!running && !awaitingConsent && !isCompleted && (
          <div className='py-6 text-center'>
            <p className='text-sm text-muted-foreground mb-4'>
              This will automatically run ID, CRVS, and Social Registry checks.
            </p>
            <Button onClick={runVerification} disabled={!caseData}>
              Run Verification
            </Button>
          </div>
        )}

        {/* 2. Running State */}
        {running && (
          <div className='space-y-4 py-4'>
            <div className='text-sm font-medium text-center mb-1'>
              Step {stepIndex + 1} of {totalSteps}:{' '}
              <span className='text-primary'>
                {stepIndex >= 0 ? steps[stepIndex]?.label : ''}
              </span>
            </div>
            <Progress value={progress} />
            <div
              ref={logContainerRef}
              className='mt-4 border rounded-md bg-muted/30 p-3 h-52 overflow-y-auto text-sm'
            >
              {log.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Awaiting Consent State */}
        {awaitingConsent && (
          <div className='space-y-4 py-4 text-center'>
            <div>
              <p className='text-sm text-muted-foreground mb-2'>
                “Maria, we can connect you with Employment Services for job
                support. Do you agree for us to share your information?”
                <br />
                <em>“Yes, I agree.”</em>
              </p>
              <Button onClick={handleConsentGranted}>Consent Granted</Button>
            </div>
          </div>
        )}

        {/* 4. Completed State */}
        {isCompleted && (
          <>
            <div className='text-sm font-medium text-center mb-1'>
              Step {stepIndex + 1} of {totalSteps}:{' '}
              <span className='text-primary'>
                {stepIndex >= 0 ? steps[stepIndex]?.label : ''}
              </span>
            </div>
            <Progress value={progress} />
            <div
              ref={logContainerRef}
              className='mt-4 border rounded-md bg-muted/30 p-3 h-52 overflow-y-auto text-sm'
            >
              {log.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <div className='py-6 text-center space-y-3'>
              <CheckCircle
                className='mx-auto h-12 w-12 text-green-600'
                strokeWidth={1.5}
              />
              <h3 className='text-lg font-semibold'>Enrollment Complete</h3>
              <p className='text-sm text-muted-foreground'>
                {caseData?.fullName} has been successfully enrolled and is now
                eligible for referral.
              </p>
              <Button onClick={handleFinish}>Finish</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
