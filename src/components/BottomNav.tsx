'use client';

import React from 'react';
import { MessageSquarePlus, Search, BookOpen, ShieldCheck } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'submit' | 'track' | 'faqs';
  onTabChange: (tab: 'submit' | 'track' | 'faqs') => void;
  isAdmin?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, isAdmin }) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-card/95 backdrop-blur-lg border-t border-border shadow-lg pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3 max-w-md mx-auto h-16">
        {/* Tab 1: Ask */}
        <button
          type="button"
          onClick={() => onTabChange('submit')}
          className={`flex flex-col items-center justify-center min-h-touch py-1 transition-colors relative ${
            activeTab === 'submit' ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <MessageSquarePlus className={`w-5 h-5 ${activeTab === 'submit' ? 'scale-110' : ''} transition-transform`} />
          <span className="text-[11px] mt-1">Ask Doubt</span>
          {activeTab === 'submit' && (
            <span className="absolute top-0 w-8 h-1 bg-primary rounded-full" />
          )}
        </button>

        {/* Tab 2: Track */}
        <button
          type="button"
          onClick={() => onTabChange('track')}
          className={`flex flex-col items-center justify-center min-h-touch py-1 transition-colors relative ${
            activeTab === 'track' ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Search className={`w-5 h-5 ${activeTab === 'track' ? 'scale-110' : ''} transition-transform`} />
          <span className="text-[11px] mt-1">Track Doubt</span>
          {activeTab === 'track' && (
            <span className="absolute top-0 w-8 h-1 bg-primary rounded-full" />
          )}
        </button>

        {/* Tab 3: FAQs */}
        <button
          type="button"
          onClick={() => onTabChange('faqs')}
          className={`flex flex-col items-center justify-center min-h-touch py-1 transition-colors relative ${
            activeTab === 'faqs' ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <BookOpen className={`w-5 h-5 ${activeTab === 'faqs' ? 'scale-110' : ''} transition-transform`} />
          <span className="text-[11px] mt-1">Answers FAQ</span>
          {activeTab === 'faqs' && (
            <span className="absolute top-0 w-8 h-1 bg-primary rounded-full" />
          )}
        </button>
      </div>
    </nav>
  );
};
