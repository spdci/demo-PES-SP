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
import { CheckCircle, Loader2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

type ReferralModalProps = {
  open: boolean;
  onClose: () => void;
  caseData: { id: string; fullName: string; nationalId: string } | null;
  onCompleted: (id: string) => void;
};

export function ReferralModal({
  open,
  onClose,
  caseData,
  onCompleted,
}: ReferralModalProps) {
  const [running, setRunning] = React.useState(false);
  const [isCompleted, setIsCompleted] = React.useState(false);
  const [stepIndex, setStepIndex] = React.useState(-1);
  const [progress, setProgress] = React.useState(0);
  const [log, setLog] = React.useState<string[]>([]);
  const [ack, setAck] = React.useState(false);

  const logContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const container = logContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [log]);

  const steps = [
    {
      label: 'Referral Preparation',
      messages: [
        `Reviewing case ${caseData?.id ?? ''} for referral readiness...`,
        'Consent (verbal) confirmed.',
        'Status: Work-capable.',
        'Criteria met for employment referral.',
      ],
    },
    {
      label: 'Creating Referral Payload',
      messages: [
        'Building standard data packet...',
        `Embedding Beneficiary ID: ${caseData?.id ?? 'SP-XXXX'} into payload.`,
        'Generated Referral ID: EMP-REF-2025-001.',
      ],
    },
    {
      label: 'Transmitting via GIF (SP -> ESS)',
      messages: [
        'Routing payload through Government Interoperability Framework...',
        'Encrypting and sending referral...',
        'Referral sent, awaiting acknowledgment...',
      ],
    },
  ];
  const totalSteps = steps.length;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const runReferral = async () => {
    if (!caseData) return;

    setRunning(true);
    setIsCompleted(false);
    setStepIndex(0);
    setAck(false);
    setLog([]);
    setProgress(0);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i] || { label: '', messages: [] };
      setStepIndex(i);
      for (const msg of step.messages) {
        setLog((p) => [...p, msg]);
        await sleep(1200);
      }
      setProgress(((i + 1) / totalSteps) * 100);
      await sleep(600);
    }

    try {
      const response = await fetch(
        'http://localhost:3001/api/receive-referral',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(caseData),
        }
      );

      if (response.ok) {
        const ackResponse = await response.json();
        setLog((p) => [
          ...p,
          'Acknowledgment received from ESS:',
          ackResponse.message ?? 'Referral acknowledged by Employment System.',
        ]);
        setAck(true);
      } else {
        throw new Error('API error');
      }
    } catch (error) {
      setLog((p) => [...p, 'Failed to transmit referral. ESS not reachable.']);
      setRunning(false);
      console.error('Referral transmission to ESS failed:', error);
      createLog({
        source: 'SP-MIS',
        action: 'Referral Transmission Failed',
        details: `Failed to transmit referral for ${caseData.fullName} - ESS not reachable`,
        context: 'Process Flow 1',
      });
      toast.error('Referral transmission failed: ESS not reachable.');
      return;
    }

    await fetch('/api/cases', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: caseData.id,
        updates: { referred: true },
      }),
    });

    createLog({
      source: 'SP-MIS',
      action: 'Referral Successfully Transmitted',
      details: `Referral for ${caseData.fullName} transmitted and acknowledged by ESS.`,
      context: 'Process Flow 1',
    });

    toast.success(`Referral for ${caseData.fullName} sent successfully.`);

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
          <DialogTitle>Employment Referral (SP → ESS)</DialogTitle>
          <DialogDescription>
            {caseData
              ? `Preparing referral for ${caseData.fullName} (${caseData.nationalId})`
              : 'No beneficiary selected'}
          </DialogDescription>
        </DialogHeader>

        {/* 1. Initial State */}
        {!running && !isCompleted && (
          <div className='py-6 text-center'>
            <p className='text-sm text-muted-foreground mb-4'>
              This will securely send a referral to the Employment Services
              System (ESS) through the Government Interoperability Framework.
            </p>
            <Button onClick={runReferral} disabled={!caseData}>
              Refer to ESS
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
            {ack && (
              <div className='pt-2 text-center'>
                <div className='text-green-600 font-semibold'>
                  Referral Acknowledged
                </div>
                <p className='text-xs text-muted-foreground mt-1'>
                  Referral successfully logged by ESS. Finalizing...
                </p>
                <Loader2 className='w-5 h-5 mx-auto mt-2 animate-spin text-green-600' />
              </div>
            )}
          </div>
        )}

        {/* 3. NEW Completed State */}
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
              <h3 className='text-lg font-semibold'>
                Referral Sent Successfully
              </h3>
              <p className='text-sm text-muted-foreground'>
                The referral for {caseData?.fullName} has been sent and
                acknowledged by the Employment Services System.
              </p>
              <Button onClick={handleFinish}>Finish</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
