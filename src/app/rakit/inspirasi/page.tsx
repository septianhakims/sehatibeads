import { Suspense } from 'react';
import InspirasiClient from './InspirasiClient';

export default function InspirasiPage() {
  return (
    <Suspense>
      <InspirasiClient />
    </Suspense>
  );
}
