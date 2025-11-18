import type { Referral } from '@workspace/types';
import { NextResponse } from 'next/server';

// ============================================================
// Referral type definition
// ============================================================

let referrals: Referral[] = [];

// ============================================================
// POST  /api/receive-referral
// Receives referral from SP‑MIS and acknowledges receipt
// ============================================================
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const newReferral: Referral = {
      referralId: `EMP-REF-${Date.now()}`,
      sourceId: body.id || 'UNKNOWN-SP-ID',
      fullName: body.fullName || 'Unknown Beneficiary',
      nationalId: body.nationalId || 'Undefined',
      program: 'Widow Support Program',
      receivedAt: new Date().toISOString(),
      status: 'received',
    };

    referrals.push(newReferral);

    console.log(
      `✅ ESS received ${newReferral.referralId} from SP‑MIS for ${newReferral.fullName}`
    );

    return NextResponse.json({
      message: 'Referral acknowledged by Employment System ✔',
      referralId: newReferral.referralId,
      timestamp: newReferral.receivedAt,
    });
  } catch (err) {
    console.error('❌ ESS referral receive error:', err);
    return NextResponse.json(
      { error: 'Failed to process referral.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { referralId, caseManager } = await req.json();

    if (!referralId || !caseManager) {
      return NextResponse.json(
        { error: 'Missing referralId or caseManager' },
        { status: 400 }
      );
    }

    const index = referrals.findIndex((r) => r.referralId === referralId);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Referral not found' },
        { status: 404 }
      );
    }

    referrals[index] = {
      ...referrals[index],
      caseManager,
      status: 'activated',
      feedbackShared: true,
    } as Referral;

    console.log(
      `✅ Referral ${referralId} assigned to ${caseManager}, activated and feedback sent.`
    );

    return NextResponse.json({
      message: `Referral ${referralId} updated ✔ Case activated 
                and feedback shared with SP‑MIS.`,
      updated: referrals[index],
    });
  } catch (err) {
    console.error('❌ Failed to update referral:', err);
    return NextResponse.json(
      { error: 'Failed to update referral' },
      { status: 500 }
    );
  }
}

// ============================================================
// GET  /api/receive-referral
// Used by the ESS dashboard to view all received referrals
// ============================================================
export async function GET() {
  return NextResponse.json({ referrals });
}

// ============================================================
// DELETE  /api/receive-referral  (optional demo reset)
// ============================================================
export async function DELETE() {
  referrals = [];
  console.log('🗑️ All ESS referrals cleared.');
  return NextResponse.json({ message: 'All referrals cleared.' });
}
