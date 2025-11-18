export default function Page() {
  return (
    <div className='flex flex-col gap-2 items-center justify-center p-8'>
      <h1 className='text-lg font-bold'>
        Social Program Management Information System
      </h1>
      <p className='text-sm'>
        Welcome to the Social Program Management Information System application.
      </p>

      <div className='mt-4 p-4 border rounded-md w-full max-w-md'>
        <h2> Process Flow 1 </h2>
        <ol>
          <li className='text-sm'>
            1. Use <span className='font-semibold'>Widow Support Program</span>{' '}
            to register a new applicant for widow support.
          </li>
          <li className='text-sm'>
            2. Use{' '}
            <span className='font-semibold'>Eligibility Verification</span> to
            review and verify beneficiary eligibility for the Widow Support
            Program.
          </li>
        </ol>
      </div>

      <div className='mt-4 p-4 border rounded-md w-full max-w-md'>
        <h2> Process Flow 2 </h2>
        <ol>
          <li className='text-sm'>
            1. Use <span className='font-semibold'>Beneficiary Referrals</span>{' '}
            to review and manage referrals received from Employment Services
            System. You can check the eligibility of referred beneficiaries here
            and enroll them into social program.
          </li>
        </ol>
      </div>
    </div>
  );
}
