'use client';

import React, { useState, useEffect } from 'react';
import { Search, ChevronRight } from 'lucide-react';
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
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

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
        const loadedFaqs: FaqItem[] = json.data.faqs || [];
        setFaqs(loadedFaqs);
        if (json.data.categories && categories.length === 0) {
          setCategories(json.data.categories);
        }
        if (loadedFaqs.length > 0) {
          setOpenIds((prev) => {
            if (prev.size > 0) return prev;
            return new Set([loadedFaqs[0].id]);
          });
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

  const allExpanded = faqs.length > 0 && faqs.every((f) => openIds.has(f.id));

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(faqs.map((f) => f.id)));
    }
  };

  const handleItemToggle = (id: string, isNowOpen: boolean) => {
    setOpenIds((prev) => {
      const hasId = prev.has(id);
      if (hasId === isNowOpen) return prev;
      const next = new Set(prev);
      if (isNowOpen) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  return (
    <div className="w-full space-y-5">
      <div className="bg-card rounded-xl border border-border p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h2 id="faq-heading" className="font-display text-xl font-bold text-foreground">
            Answered doubts
          </h2>
          <p className="text-sm text-muted-foreground">
            Questions from students like you, answered by community outreach mentors.
          </p>
        </div>

        <search className="space-y-3.5">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="faqSearchInput" className="visually-hidden">
                Search answered questions
              </label>
              <input
                id="faqSearchInput"
                name="q"
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val === '') {
                    fetchFaqs(selectedCategory, '');
                  }
                }}
                placeholder="Search keywords, subjects, or Hinglish topics..."
                className="w-full min-h-touch pl-10 pr-3.5 py-2.5 rounded-lg border border-border-strong bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/70"
              />
              <Search
                className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5"
                aria-hidden="true"
              />
            </div>

            <button
              type="submit"
              className="min-h-touch px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 active:scale-[0.98] transition-colors shrink-0"
            >
              Search
            </button>
          </form>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 sm:pb-0 -mx-1 px-1 sm:mx-0 sm:px-0">
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-foreground text-background border-foreground'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-border-strong'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-foreground text-background border-foreground'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-border-strong'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </search>
      </div>

      {/* Result Summary & Expand/Collapse All */}
      {!isLoading && faqs.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {faqs.length} answered {faqs.length === 1 ? 'doubt' : 'doubts'}
          </span>
          <button
            type="button"
            aria-expanded={allExpanded}
            onClick={handleToggleAll}
            className="min-h-[36px] px-2.5 py-1 rounded-md text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
          >
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
      )}

      {/* Native <details> Accordion Feed */}
      <section aria-labelledby="faq-heading" className="faq-accordion space-y-2.5">
        {isLoading ? (
          <div className="p-8 text-center bg-card rounded-xl border border-border">
            <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mb-2" />
            <p className="text-xs text-muted-foreground">Loading answered doubts...</p>
          </div>
        ) : faqs.length === 0 ? (
          <div className="p-8 text-center bg-card rounded-xl border border-border space-y-1.5">
            <p className="text-sm font-semibold text-foreground">No answered doubts found.</p>
            <p className="text-xs text-muted-foreground">
              Try searching a different keyword or switching topic filters.
            </p>
          </div>
        ) : (
          faqs.map((faq, index) => {
            const isOpen = openIds.has(faq.id);
            const deferClass = index >= 6 ? 'deferred-feed-item' : '';

            return (
              <details
                key={faq.id}
                open={isOpen}
                onToggle={(e) => handleItemToggle(faq.id, e.currentTarget.open)}
                className={`${deferClass} bg-card rounded-xl border border-border transition-colors open:border-border-strong`}
              >
                <summary className="p-4 sm:p-5 cursor-pointer flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl">
                  <ChevronRight
                    className="accordion-chevron w-4 h-4 text-muted-foreground shrink-0 mt-1"
                    aria-hidden="true"
                  />

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                      <span className="px-2 py-0.5 rounded bg-muted text-foreground font-medium">
                        {faq.category_name}
                      </span>
                      <span className="font-mono">{faq.reference_code}</span>
                      <span>Asked by {faq.handle}</span>
                    </div>

                    <span className="block text-sm sm:text-base font-semibold text-foreground leading-snug break-words">
                      {faq.question}
                    </span>
                  </div>
                </summary>

                <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3 border-t border-border">
                  <div className="border-l-[3px] border-primary pl-3.5 sm:pl-4 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {faq.response.mentor_name}
                      </span>
                      <span>{new Date(faq.response.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm sm:text-[15px] text-foreground/90 leading-relaxed max-w-[65ch] text-pretty-body break-words whitespace-pre-wrap">
                      {faq.response.content}
                    </p>
                  </div>
                </div>
              </details>
            );
          })
        )}
      </section>
    </div>
  );
};
