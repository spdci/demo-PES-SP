import { NextResponse } from 'next/server';
import type { BeneficiaryReferral } from '@workspace/types';

// In-memory mock data store
const beneficiaryReferrals: BeneficiaryReferral[] = [];

// --- POST: Receive full Jobseeker payload from ESS ------------------------
export async function POST(req: Request) {
  try {
    const jobseeker = await req.json();

    const referralId = `SP-REF-${Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0')}`;
    const receivedAt = new Date().toISOString();

    const newReferral = {
      referralId,
      receivedAt,
      status: 'Pending Eligibility',
      ...jobseeker,
    };

    beneficiaryReferrals.push(newReferral);

    console.log(
      `[SP-MIS] Referral received from ESS for ${jobseeker.fullName} (${referralId})`
    );

    return NextResponse.json({
      message:
        'Referral successfully received by the Social Protection System.',
      referralId,
      receivedAt,
    });
  } catch (error) {
    console.error('[SP-MIS] Failed to process referral:', error);
    return NextResponse.json(
      {
        message:
          'An error occurred while processing the referral on the Social Protection side.',
      },
      { status: 500 }
    );
  }
}

// --- GET: Retrieve all beneficiary referrals ---------------------------------
export async function GET() {
  return NextResponse.json({ referrals: beneficiaryReferrals });
}

// --- PATCH: Update an existing referral (e.g., enrollment approval) ----------
export async function PATCH(req: Request) {
  try {
    const { jobseekerId, updates } = await req.json();

    const index = beneficiaryReferrals.findIndex((r) => r.id === jobseekerId);

    if (index === -1) {
      return NextResponse.json(
        { message: `Jobseeker with ID ${jobseekerId} not found.` },
        { status: 404 }
      );
    }

    beneficiaryReferrals[index] = {
      ...beneficiaryReferrals[index],
      ...updates,
    };

    console.log(
      `[SP-MIS] Referral ${beneficiaryReferrals[index]?.referralId} updated successfully:`,
      updates
    );

    return NextResponse.json({
      message: `Referral ${beneficiaryReferrals[index]?.referralId} updated successfully.`,
      updatedReferral: beneficiaryReferrals[index],
    });
  } catch (error) {
    console.error('[SP-MIS] Failed to update referral:', error);
    return NextResponse.json(
      { message: 'Error updating beneficiary referral.' },
      { status: 500 }
    );
  }
}
