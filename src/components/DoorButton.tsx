import Link from 'next/link';
import type { ReactNode } from 'react';

interface Props {
  href: string;
  variant: 'primary' | 'outline';
  children: ReactNode;
}

const BASE =
  'flex min-h-12 w-full items-center justify-center rounded-full px-6 text-[15px] font-semibold tracking-wide';
const VARIANT = {
  primary: 'bg-ink text-white',
  outline: 'border border-ink/30 text-ink',
} as const;

export default function DoorButton({ href, variant, children }: Props) {
  return (
    <Link href={href} className={`${BASE} ${VARIANT[variant]}`}>
      {children}
    </Link>
  );
}
