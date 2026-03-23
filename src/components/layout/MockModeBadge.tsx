'use client';

import { FlaskConical } from 'lucide-react';
import { isMockModeEnabled } from '@/lib/apollo-client';

export default function MockModeBadge() {
  if (!isMockModeEnabled) {
    return null;
  }

  return (
    <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <FlaskConical className="h-4 w-4 shrink-0" />
      <span>
        Mock demo mode is enabled. This Amplify deployment runs without the backend or database, and CRUD actions are non-persistent.
      </span>
    </div>
  );
}
