'use client';

import dynamic from 'next/dynamic';

const BakeScene = dynamic(() => import('./BakeScene'), { ssr: false });

export default function RenderManik() {
  return <BakeScene />;
}
