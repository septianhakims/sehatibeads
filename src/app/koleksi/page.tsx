import { Suspense } from 'react';
import KoleksiClient from './KoleksiClient';

export default function KoleksiPage() {
  return (
    <Suspense>
      <KoleksiClient />
    </Suspense>
  );
}
