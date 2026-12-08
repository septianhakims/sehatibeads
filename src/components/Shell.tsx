import type { ReactNode } from 'react';

export default function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[480px] p-4">{children}</div>;
}
