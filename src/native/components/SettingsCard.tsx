import type { ReactNode } from 'react';

import { Card } from './Card';

/** One group of settings: a `Card` that always has an icon and a title. */
export function SettingsCard({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return <Card title={title} icon={icon}>{children}</Card>;
}
