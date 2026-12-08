import { Suspense } from 'react';
import TaliClient from './TaliClient';

export default function TaliPage() {
  return (
    <Suspense>
      <TaliClient />
    </Suspense>
  );
}
