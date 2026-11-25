'use client';

import React from 'react';
import { PenLine, Search, BookOpen } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'submit' | 'track' | 'faqs';
  onTabChange: (tab: 'submit' | 'track' | 'faqs') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-card/95 backdrop-blur-sm border-t border-border pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 max-w-md mx-auto h-16">
        <button
          type="button"
          aria-current={activeTab === 'submit' ? 'page' : undefined}
          onClick={() => onTabChange('submit')}
          className={`flex flex-col items-center justify-center min-h-touch py-1 transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
            activeTab === 'submit'
              ? 'text-primary font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {activeTab === 'submit' && (
            <span className="active-tab-rail absolute top-0 inset-x-4 h-0.5 bg-primary" aria-hidden="true" />
          )}
          <PenLine className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-1">Ask Doubt</span>
        </button>

        <button
          type="button"
          aria-current={activeTab === 'track' ? 'page' : undefined}
          onClick={() => onTabChange('track')}
          className={`flex flex-col items-center justify-center min-h-touch py-1 transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
            activeTab === 'track'
              ? 'text-primary font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {activeTab === 'track' && (
            <span className="active-tab-rail absolute top-0 inset-x-4 h-0.5 bg-primary" aria-hidden="true" />
          )}
          <Search className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-1">Track Code</span>
        </button>

        <button
          type="button"
          aria-current={activeTab === 'faqs' ? 'page' : undefined}
          onClick={() => onTabChange('faqs')}
          className={`flex flex-col items-center justify-center min-h-touch py-1 transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
            activeTab === 'faqs'
              ? 'text-primary font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {activeTab === 'faqs' && (
            <span className="active-tab-rail absolute top-0 inset-x-4 h-0.5 bg-primary" aria-hidden="true" />
          )}
          <BookOpen className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] mt-1">Answers</span>
        </button>
      </div>
    </nav>
  );
};
