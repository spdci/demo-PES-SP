'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

const navMain = [
  {
    title: 'SP-MIS',
    url: '/',
    highlight: true,
  },
  {
    title: 'Widow Program',
    url: '/registration',
  },
  {
    title: 'Eligibility Verification',
    url: '/eligibility-verification',
  },
  {
    title: 'Beneficiaries List',
    url: '/beneficiaries-list',
  },
  {
    title: 'Beneficiary Referrals',
    url: '/beneficiary-referrals',
  },
  {
    title: 'Logs',
    url: '/logger',
  },
];

export function AppNavbar() {
  const pathname = usePathname();
  const isActive = (url: string) => pathname === url;

  return (
    <>
      <div className='flex flex-row gap-1 overflow-y-auto'>
        {navMain.map((route) => (
          <Button
            key={route.title}
            asChild
            variant='ghost'
            className={cn('justify-start', {
              'text-primary bg-primary/10': route.highlight,
            })}
          >
            <Link
              href={route.url}
              className={isActive(route.url) ? 'font-bold underline' : ''}
            >
              <span>{route.title}</span>
            </Link>
          </Button>
        ))}
      </div>
    </>
  );
}
