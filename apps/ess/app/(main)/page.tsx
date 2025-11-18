export default function HomePage() {
  return (
    <div className='flex flex-col gap-2 items-center justify-center p-8'>
      <h1 className='text-lg font-bold'>Employment Services System</h1>
      <p className='text-sm'>
        Welcome to the Employment Services System application.
      </p>

      <div className='mt-4 p-4 border rounded-md w-full max-w-md'>
        <h2> Process Flow 1 </h2>
        <ol>
          <li className='text-sm'>
            1. Use <span className='font-semibold'>Inbox</span> to review and
            manage incoming referrals from SP-MIS system. You need to send a
            referral via SP-MIS to see it here.
          </li>
        </ol>
      </div>

      <div className='mt-4 p-4 border rounded-md w-full max-w-md'>
        <h2> Process Flow 2 </h2>
        <ol>
          <li className='text-sm'>
            1. Use <span className='font-semibold'>Jobseekers</span> to send
            referrals to the SP-MIS system. To be able to send the referral, you
            need to consent the jobseeker for referral first.
          </li>
        </ol>
      </div>
    </div>
  );
}
