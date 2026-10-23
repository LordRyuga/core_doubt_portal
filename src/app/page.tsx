'use client';

import React, { useState } from 'react';
import { MessageSquarePlus, Search, BookOpen, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';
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
      {/* Friendly Hero Banner for School Students */}
      <section className="bg-gradient-to-b from-primary/10 via-primary/5 to-transparent border-b border-border/60 py-6 sm:py-8 px-4">
        <div className="max-w-2xl mx-auto text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>CSC-399 Community Outreach</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight leading-tight">
            Have a Tech or Career Doubt? <br className="hidden xs:inline" />
            <span className="text-primary bg-clip-text">Ask Freely & 100% Anonymously</span>
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Designed for students in classes 6–10. No login, no email, no name required. Get verified answers from university mentors!
          </p>
        </div>
      </section>

      {/* Main Tab Controls & Views */}
      <div className="max-w-2xl mx-auto px-4 py-5 space-y-6">
        {/* Desktop / Tablet Segmented Controls (Hidden on small mobile where BottomNav is used) */}
        <div className="hidden sm:grid grid-cols-3 p-1 rounded-2xl bg-muted/70 border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('submit')}
            className={`min-h-touch py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'submit'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MessageSquarePlus className="w-4 h-4 text-primary" />
            <span>Ask a Doubt</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`min-h-touch py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'track'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Search className="w-4 h-4 text-primary" />
            <span>Track My Doubt</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('faqs')}
            className={`min-h-touch py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'faqs'
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <BookOpen className="w-4 h-4 text-primary" />
            <span>Answers & FAQ</span>
          </button>
        </div>

        {/* Dynamic Active Tab View */}
        <div>
          {activeTab === 'submit' && (
            <DoubtSubmissionForm onSwitchToTrack={handleSwitchToTrack} />
          )}

          {activeTab === 'track' && (
            <TrackDoubtSection initialCode={trackCode} />
          )}

          {activeTab === 'faqs' && (
            <FaqFeed />
          )}
        </div>
      </div>

      {/* Mobile-First Sticky Bottom Navigation */}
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
