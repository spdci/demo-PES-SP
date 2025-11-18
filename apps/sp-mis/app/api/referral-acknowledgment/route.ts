import { NextResponse } from 'next/server';

import type { Case } from '@workspace/types';
import { cases } from '../cases/route';

// POST /api/referral-acknowledgment
// Receives feedback from ESS that a referral has been activated and assigned
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id: caseId, referralId, status } = body;

    console.log('📨 Feedback received from ESS:');
    console.log(`→ Referral ${referralId} for Case ${caseId} (${status})`);

    // Optionally update your case in memory
    if (cases && cases.length) {
      const index = cases.findIndex((c) => c.id === caseId);
      if (index !== -1) {
        cases[index] = {
          ...cases[index],
          referred: true,
          feedback: {
            referralId,
            status,
            acknowledgedAt: new Date().toISOString(),
          },
        } as Case;
      }
    }

    // Return acknowledgment back to ESS
    return NextResponse.json({
      message: `Feedback for referral ${referralId} recorded by SP‑MIS ✔`,
      caseId,
    });
  } catch (err) {
    console.error('❌ Failed to record ESS feedback:', err);
    return NextResponse.json(
      { error: 'Failed to record feedback' },
      { status: 500 }
    );
  }
}
