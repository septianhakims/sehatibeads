import type { ReactNode } from 'react';
import TopBar from './TopBar';

// nav={false} untuk beranda dan layar penuh (animasi kemas) yang tidak butuh tombol kembali.
export default function Shell({ children, nav = true }: { children: ReactNode; nav?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[480px] p-4">
      {nav && <TopBar />}
      <main>{children}</main>
    </div>
  );
}
