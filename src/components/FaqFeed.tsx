'use client';

import React, { useState, useEffect } from 'react';
import { Search, Sparkles, BookOpen, MessageSquare, ChevronDown, ChevronUp, User } from 'lucide-react';
import { Category } from '@/lib/types';

interface FaqItem {
  id: string;
  reference_code: string;
  handle: string;
  question: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  created_at: string;
  response: {
    content: string;
    mentor_name: string;
    created_at: string;
  };
}

export const FaqFeed: React.FC = () => {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchFaqs = async (cat: string, query: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (cat && cat !== 'all') params.set('category', cat);
      if (query.trim().length > 0) params.set('q', query.trim());

      const res = await fetch(`/api/faqs?${params.toString()}`, {
        cache: 'no-store',
      });
      const json = await res.json();

      if (json.success && json.data) {
        setFaqs(json.data.faqs || []);
        if (json.data.categories && categories.length === 0) {
          setCategories(json.data.categories);
        }
        // Expand first question by default on first load
        if (json.data.faqs?.length > 0 && !expandedId) {
          setExpandedId(json.data.faqs[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load FAQs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs(selectedCategory, searchQuery);
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFaqs(selectedCategory, searchQuery);
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full space-y-5">
      {/* Search & Category Filter Section */}
      <div className="bg-card rounded-2xl border border-border p-5 sm:p-7 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight">
              Community Knowledge Base
            </h2>
            <p className="text-xs text-muted-foreground">
              Answered student questions reviewed by outreach mentors
            </p>
          </div>
        </div>

        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search answered questions or keywords..."
            className="w-full min-h-touch pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/60"
          />
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
        </form>

        {/* Category Horizontal Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            All Subjects
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Feed List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="p-8 text-center bg-card rounded-2xl border border-border">
            <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mb-2" />
            <p className="text-xs text-muted-foreground">Loading answered questions...</p>
          </div>
        ) : faqs.length === 0 ? (
          <div className="p-8 text-center bg-card rounded-2xl border border-border space-y-2">
            <p className="text-sm font-semibold text-foreground">No answered questions found.</p>
            <p className="text-xs text-muted-foreground">
              Try searching for different keywords or select a different category filter.
            </p>
          </div>
        ) : (
          faqs.map((faq) => {
            const isExpanded = expandedId === faq.id;
            return (
              <article
                key={faq.id}
                className="bg-card rounded-2xl border border-border transition-all duration-200 hover:border-primary/40 shadow-sm overflow-hidden"
              >
                {/* Clickable Card Header */}
                <button
                  type="button"
                  onClick={() => toggleExpand(faq.id)}
                  className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary">
                        {faq.category_name}
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {faq.reference_code}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        Asked by {faq.handle}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-foreground leading-snug">
                      {faq.question}
                    </h3>
                  </div>

                  <div className="text-muted-foreground pt-1">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {/* Expandable Mentor Answer */}
                {isExpanded && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 border-t border-border/50 bg-muted/20 animate-in fade-in-50 duration-150">
                    <div className="p-3.5 sm:p-4 rounded-xl bg-card border border-primary/20 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                            <Sparkles className="w-3 h-3" />
                          </div>
                          <span>Answer by {faq.response.mentor_name}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(faq.response.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                        {faq.response.content}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
