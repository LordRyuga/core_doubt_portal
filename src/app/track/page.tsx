'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TrackDoubtSection } from '@/components/TrackDoubtSection';

export default function TrackPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <Link
        href="/"
        className="min-h-touch inline-flex items-center gap-1.5 px-2 -ml-2 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Portal</span>
      </Link>
      <TrackDoubtSection />
    </div>
  );
}
