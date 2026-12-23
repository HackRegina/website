import type { Metadata } from 'next';
import { requireAdminOrRedirect } from '@/lib/adminAuth';
import { PresentationScene } from '@/scenes/PresentationScene/PresentationScene';

export const metadata: Metadata = {
  title: 'Presentation - HackRegina',
  robots: { index: false, follow: false },
};

export default async function PresentPage() {
  await requireAdminOrRedirect();
  return (
    <PresentationScene
      wifiNetwork={process.env.EVENT_WIFI_NETWORK}
      wifiPassword={process.env.EVENT_WIFI_PASSWORD}
    />
  );
}
