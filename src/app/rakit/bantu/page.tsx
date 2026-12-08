import { Suspense } from 'react';
import BantuClient from './BantuClient';

export default function BantuPage() {
  return (
    <Suspense>
      <BantuClient />
    </Suspense>
  );
}
