'use client';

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
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@workspace/ui/components/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import { Separator } from '@workspace/ui/components/separator';
import * as React from 'react';
import { toast } from 'sonner';
import { CheckCircle } from 'lucide-react';
import { createLog } from '@/lib/logger';

type AssignManagerModalProps = {
  open: boolean;
  onClose: () => void;
  referral: any | null;
  onUpdated: () => void;
};

const managers = ['Alicia Torres', 'David Kim', 'Sara Chen', 'Michael Brown'];

export function AssignManagerModal({
  open,
  onClose,
  referral,
  onUpdated,
}: AssignManagerModalProps) {
  const [manager, setManager] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setManager(referral?.caseManager || '');
  }, [referral]);

  const handleSave = async () => {
    if (!referral) return;
    if (!manager) {
      toast.warning('Please select a case manager.');
      return;
    }

    setSaving(true);
    try {
      // Update referral in ESS
      const res = await fetch(`/api/receive-referral`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referralId: referral.referralId,
          caseManager: manager,
        }),
      });
      if (!res.ok) throw new Error('Update failed');

      await fetch('http://localhost:3000/api/referral-acknowledgment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: referral.sourceId,
          referralId: referral.referralId,
          caseManager: manager,
          status: 'Active',
        }),
      });

      createLog({
        source: 'ESS',
        action: 'Case Manager Assigned',
        details: `Referral ${referral.referralId} assigned to ${manager}. Feedback sent to SP-MIS.`,
        context: 'Process Flow 1',
      });

      toast.success(
        `Referral ${referral.referralId} assigned to ${manager}. Feedback sent to SP‑MIS.`
      );

      onUpdated?.();
      onClose();
    } catch (e) {
      console.error(e);
      createLog({
        source: 'ESS',
        action: 'Case Manager Assignment Failed',
        details: `Failed to assign case manager for referral ${referral.referralId}.`,
        context: 'Process Flow 1',
      });
      toast.error('Failed to update or send feedback.');
    } finally {
      setSaving(false);
    }
  };

  if (!referral) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Assign Case Manager</DialogTitle>
          <DialogDescription>
            Review referral details and assign a case manager for{' '}
            {referral.fullName}.
          </DialogDescription>
        </DialogHeader>

        <Separator />

        <div className='space-y-4 text-sm py-2'>
          <div className='flex justify-between'>
            <span className='font-medium'>Referral ID:</span>
            <span>{referral.referralId}</span>
          </div>

          <div className='flex justify-between'>
            <span className='font-medium'>Beneficiary:</span>
            <span>{referral.fullName}</span>
          </div>

          <div className='flex justify-between'>
            <span className='font-medium'>National ID:</span>
            <span>{referral.nationalId}</span>
          </div>

          <div className='flex justify-between'>
            <span className='font-medium'>Work‑capable:</span>
            <span>Yes</span>
          </div>

          <div className='flex justify-between items-center'>
            <span className='font-medium'>Consent:</span>
            <span className='flex items-center gap-1 text-green-600'>
              <CheckCircle size={16} aria-hidden='true' />
              Recorded (verbal)
            </span>
          </div>

          <div className='flex justify-between'>
            <span className='font-medium'>Source Program:</span>
            <span>{referral.program}</span>
          </div>

          <Separator />

          <FieldSet>
            <FieldLegend> Case Manager </FieldLegend>
            <FieldDescription>
              Select the case manager who will be responsible for this referral.
            </FieldDescription>
            <FieldGroup>
              <Field>
                <Select value={manager} onValueChange={setManager}>
                  <SelectTrigger>
                    <SelectValue placeholder='Select manager' />
                  </SelectTrigger>
                  <SelectContent>
                    {managers.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Once you save, the SP‑MIS will be notified of the new case
                  manager assignment.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldSet>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
