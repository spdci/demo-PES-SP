import { AppNavbar } from '@/components/app-navbar';
import { ModeToggle } from '@/components/mode-toggle';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <header className='flex h-16 flex-row items-center gap-4 border-b px-4'>
        <AppNavbar />
        <ModeToggle />
      </header>
      <div className='flex flex-1 flex-col gap-4 p-4'>{children}</div>
    </div>
  );
}
