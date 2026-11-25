'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  History,
  X,
  Copy,
  Check,
} from 'lucide-react';
import { normalizeReferenceCode } from '@/lib/refcode';

interface TrackDoubtSectionProps {
  initialCode?: string;
}

export const TrackDoubtSection: React.FC<TrackDoubtSectionProps> = ({ initialCode }) => {
  const [code, setCode] = useState<string>(initialCode || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doubtData, setDoubtData] = useState<any | null>(null);
  const [recentDoubts, setRecentDoubts] = useState<{ code: string; title: string; date: string }[]>(
    []
  );
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('empower_recent_doubts');
      if (stored) {
        setRecentDoubts(JSON.parse(stored));
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (initialCode && initialCode.trim().length > 0) {
      setCode(initialCode);
      lookupDoubt(initialCode);
    }
  }, [initialCode]);

  const lookupDoubt = async (searchCode: string) => {
    const clean = normalizeReferenceCode(searchCode);
    if (!clean) {
      setErrorMsg('Please enter a reference code in format EMP-XXXX.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setDoubtData(null);

    try {
      const res = await fetch(`/api/doubts/track/${encodeURIComponent(clean)}`, {
        cache: 'no-store',
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message || `No question found for code ${clean}.`);
        setIsLoading(false);
        return;
      }

      setDoubtData(json.data);
      setIsLoading(false);

      try {
        const stored = localStorage.getItem('empower_recent_doubts');
        const list: { code: string; title: string; date: string }[] = stored
          ? JSON.parse(stored)
          : [];
        const updated = [
          {
            code: json.data.reference_code,
            title: json.data.content.substring(0, 50) + (json.data.content.length > 50 ? '...' : ''),
            date: new Date(json.data.created_at).toLocaleDateString(),
          },
          ...list.filter((item) => item.code !== json.data.reference_code),
        ].slice(0, 8);
        localStorage.setItem('empower_recent_doubts', JSON.stringify(updated));
        setRecentDoubts(updated);
      } catch {}
    } catch {
      setErrorMsg('Network error. Please check your internet connection.');
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupDoubt(code);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const removeRecent = (itemCode: string) => {
    const updated = recentDoubts.filter((item) => item.code !== itemCode);
    setRecentDoubts(updated);
    try {
      localStorage.setItem('empower_recent_doubts', JSON.stringify(updated));
    } catch {}
  };

  return (
    <div className="w-full space-y-5">
      <section
        aria-labelledby="track-doubt-heading"
        className="bg-card rounded-xl border border-border p-5 sm:p-7 space-y-4"
      >
        <div className="space-y-1">
          <h2 id="track-doubt-heading" className="font-display text-xl font-bold text-foreground">
            Track your doubt
          </h2>
          <p className="text-sm text-muted-foreground">
            Enter the reference code (e.g. <span className="font-mono">EMP-7821</span>) you saved when submitting your question.
          </p>
        </div>

        <search>
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <label htmlFor="trackCodeInput" className="visually-hidden">
                Tracking reference code
              </label>
              <input
                id="trackCodeInput"
                name="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                enterKeyHint="search"
                placeholder="EMP-7821"
                className="w-full min-h-touch pl-3.5 pr-11 py-2.5 rounded-lg border border-border-strong bg-background text-foreground text-base font-mono uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/70"
              />
              {code && (
                <button
                  type="button"
                  onClick={() => setCode('')}
                  aria-label="Clear reference code"
                  className="absolute inset-y-0 right-1 flex items-center justify-center min-w-touch text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || code.trim().length === 0}
              className="min-h-touch py-2.5 px-6 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-[0.98] transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Track Now</span>
                </>
              )}
            </button>
          </form>
        </search>

        {recentDoubts.length > 0 && (
          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-2.5">
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recent codes on this device</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentDoubts.map((item) => {
                const isSelected = code.toUpperCase() === item.code;
                return (
                  <div
                    key={item.code}
                    className={`inline-flex items-center rounded-lg border text-xs font-mono transition-colors ${
                      isSelected
                        ? 'bg-primary/10 border-primary text-primary font-semibold'
                        : 'bg-background border-border text-foreground hover:border-border-strong'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCode(item.code);
                        lookupDoubt(item.code);
                      }}
                      className="min-h-[36px] pl-3 pr-1.5 py-1.5 font-medium"
                    >
                      {item.code}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRecent(item.code)}
                      aria-label={`Remove ${item.code} from recent history`}
                      title="Remove from history"
                      className="min-h-[36px] min-w-[32px] pr-2 pl-1 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {doubtData && (
        <article className="bg-card rounded-xl border border-border p-5 sm:p-7 space-y-5">
          {/* Header Status Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-mono font-bold text-foreground tracking-wide">
                  {doubtData.reference_code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(doubtData.reference_code)}
                  aria-label="Copy reference code"
                  title="Copy code"
                  className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors"
                >
                  {copiedCode ? (
                    <Check className="w-4 h-4 text-primary" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Asked by <span className="font-semibold text-foreground">{doubtData.handle}</span> in{' '}
                <span className="font-semibold text-foreground">{doubtData.category_name}</span>
              </div>
            </div>

            <div className="flex items-center">
              {doubtData.status === 'pending' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Under Review</span>
                </div>
              )}
              {doubtData.status === 'answered' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-primary/10 text-primary border border-primary/30">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Answered</span>
                </div>
              )}
              {doubtData.status === 'clarification_needed' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-accent/10 text-accent border border-accent/30">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Needs Clarification</span>
                </div>
              )}
              {doubtData.status === 'flagged' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-muted text-muted-foreground border border-border">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Closed by Moderator</span>
                </div>
              )}
            </div>
          </div>

          {/* Student's Question */}
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs font-semibold text-muted-foreground">Your question</div>
            <p className="text-sm sm:text-base text-foreground bg-background p-4 rounded-lg border border-border leading-relaxed max-w-[65ch] text-pretty-body break-words">
              {doubtData.content}
            </p>
          </div>

          {/* Mentor's Response */}
          {doubtData.response ? (
            <div className="border-l-[3px] border-primary bg-card pl-4 py-1 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">
                    {doubtData.response.mentor_name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono text-[11px]">
                    Mentor
                  </span>
                </div>
                <span className="text-muted-foreground">
                  {new Date(doubtData.response.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm sm:text-[15px] text-foreground leading-relaxed max-w-[65ch] text-pretty-body break-words whitespace-pre-wrap">
                {doubtData.response.content}
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-background border border-border text-sm text-muted-foreground space-y-1">
              <p className="font-semibold text-foreground">Mentors are reviewing your question</p>
              <p className="text-xs leading-relaxed">
                Questions are usually answered within 24 hours. Save your code{' '}
                <span className="font-mono font-semibold text-foreground">
                  {doubtData.reference_code}
                </span>{' '}
                and check back here anytime.
              </p>
            </div>
          )}
        </article>
      )}
    </div>
  );
};
