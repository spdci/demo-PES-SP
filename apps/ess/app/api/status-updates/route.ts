// apps/ess/app/api/status-updates/route.ts
import { Jobseeker } from '@workspace/types';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { jobseeker }: { jobseeker: Jobseeker } = await req.json();

    // Send update to SP‑MIS
    const res = await fetch('http://localhost:3000/api/beneficiary-referrals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobseekerId: jobseeker.id,
        updates: { status: 'Exited - Employed', employmentStatus: 'employed' },
      }),
    });

    console.log(res);

    if (!res.ok) throw new Error('Failed to reach SP-MIS.');
    const ack = await res.json();
    console.log(
      `[ESS] Employment status updated for ${jobseeker.fullName}: ${ack.message}`
    );

    return NextResponse.json({
      message: `Status update transmitted for ${jobseeker.fullName}.`,
    });
  } catch (error) {
    console.error('[ESS] Failed to send status update:', error);
    return NextResponse.json(
      { message: 'Error sending employment status update to SP‑MIS.' },
      { status: 500 }
    );
  }
}
