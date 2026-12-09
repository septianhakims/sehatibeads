import type { Metadata } from 'next';
import DesainClient from './DesainClient';

// Halaman yang dibuka admin dari link di chat WhatsApp. Tidak perlu muncul di mesin pencari.
export const metadata: Metadata = { title: 'Desain pesanan', robots: { index: false, follow: false } };

export default function DesainPage() {
  return <DesainClient />;
}
