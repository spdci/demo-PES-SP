import { NextResponse } from 'next/server';
import { Jobseeker } from '@workspace/types';

let mockJobseekers: Jobseeker[] = [
  {
    id: 'JS-2025-0412',
    fullName: 'Joseph Kimani',
    nationalId: '99887766-5',
    age: 45,
    employmentStatus: 'unemployed',
    monthsUnemployed: 8,
    householdIncome: 'low',
    applicationsSent: 5,
    interviewsAttended: 2,
    consentRecorded: false,
    referred: false,
    createdAt: '2025-11-01T10:15:00Z',
  },
];

export async function GET() {
  return NextResponse.json({ jobseekers: mockJobseekers });
}

export async function PATCH(req: Request) {
  const { id, updates } = await req.json();
  const index = mockJobseekers.findIndex((j) => j.id === id);

  if (index === -1) {
    return NextResponse.json(
      { message: 'Jobseeker not found' },
      { status: 404 }
    );
  }

  mockJobseekers[index] = { ...mockJobseekers[index], ...updates } as Jobseeker;

  return NextResponse.json({
    message: 'Jobseeker updated successfully',
    jobseeker: mockJobseekers[index],
  });
}
