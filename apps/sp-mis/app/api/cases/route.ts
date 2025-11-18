import type { Case } from '@workspace/types';
import { NextResponse } from 'next/server';

export let cases: Case[] = [];

export async function POST(req: Request) {
  const body = await req.json();
  const newCase: Case = {
    id: `SP-${Date.now()}`,
    ...body,
    createdAt: new Date().toISOString(),
    verified: true,
    eligible: body.eligible ?? false,
    consentRecorded: body.consentRecorded ?? false,
    referred: body.referred ?? false,
  };

  cases.push(newCase);

  return NextResponse.json({
    message: `ID Verified. Application ${newCase.id} saved. Ready for Eligibility Check.`,
    beneficiary: newCase,
  });
}

export async function GET() {
  return NextResponse.json({ cases });
}

// PATCH to update eligibility/consent or referral status
export async function PATCH(req: Request) {
  const { id, updates } = await req.json();
  const index = cases.findIndex((c) => c.id === id);
  if (index === -1)
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  cases[index] = { ...cases[index], ...updates };
  return NextResponse.json({ updated: cases[index] });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { error: 'Missing ?id parameter' },
      { status: 400 }
    );
  }

  cases = cases.filter((c) => c.id !== id);
  return NextResponse.json({ message: `Case ${id} deleted.` });
}
