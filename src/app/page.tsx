'use client';

import React, { useState } from 'react';
import { PenLine, Search, BookOpen } from 'lucide-react';
import { DoubtSubmissionForm } from '@/components/DoubtSubmissionForm';
import { TrackDoubtSection } from '@/components/TrackDoubtSection';
import { FaqFeed } from '@/components/FaqFeed';
import { BottomNav } from '@/components/BottomNav';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'submit' | 'track' | 'faqs'>('submit');
  const [trackCode, setTrackCode] = useState<string>('');

  const handleSwitchToTrack = (code: string) => {
    setTrackCode(code);
    setActiveTab('track');
  };

  return (
    <div className="w-full">
      <section className="border-b border-border bg-card/50 py-5 sm:py-9 px-4">
        <div className="max-w-3xl mx-auto space-y-2.5">
          <p className="font-mono text-xs text-muted-foreground">
            CSC-399 Community Outreach · Classes 6–10
          </p>

          <h1 className="font-display font-bold text-balance-heading text-[clamp(1.65rem,1.25rem+1.75vw,2.35rem)] leading-[1.15] tracking-tight text-foreground max-w-[26ch]">
            Ask any school or career doubt anonymously.
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-[58ch] text-pretty-body leading-relaxed">
            Write in English or Hinglish. University mentors answer your questions without collecting your name, phone number, or email.
          </p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <div
          role="tablist"
          aria-label="Portal sections"
          className="hidden sm:flex items-center gap-6 border-b border-border"
        >
          <button
            type="button"
            role="tab"
            id="tab-submit"
            aria-selected={activeTab === 'submit'}
            aria-controls="panel-submit"
            onClick={() => setActiveTab('submit')}
            className={`min-h-touch pb-3 pt-2 text-sm font-semibold flex items-center gap-2 border-b-2 -mb-px transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t ${
              activeTab === 'submit'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <PenLine className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Ask a Doubt</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-track"
            aria-selected={activeTab === 'track'}
            aria-controls="panel-track"
            onClick={() => setActiveTab('track')}
            className={`min-h-touch pb-3 pt-2 text-sm font-semibold flex items-center gap-2 border-b-2 -mb-px transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t ${
              activeTab === 'track'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Search className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Track by Code</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-faqs"
            aria-selected={activeTab === 'faqs'}
            aria-controls="panel-faqs"
            onClick={() => setActiveTab('faqs')}
            className={`min-h-touch pb-3 pt-2 text-sm font-semibold flex items-center gap-2 border-b-2 -mb-px transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t ${
              activeTab === 'faqs'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <BookOpen className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Answered Doubts</span>
          </button>
        </div>

        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'submit' && (
            <DoubtSubmissionForm onSwitchToTrack={handleSwitchToTrack} />
          )}

          {activeTab === 'track' && (
            <TrackDoubtSection initialCode={trackCode} />
          )}

          {activeTab === 'faqs' && <FaqFeed />}
        </div>
      </div>

      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
