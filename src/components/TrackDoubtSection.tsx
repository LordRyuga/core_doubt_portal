'use client';

import React, { useState, useEffect } from 'react';
import { Search, Clock, CheckCircle2, AlertCircle, Sparkles, User, History, X, Copy, Check } from 'lucide-react';
import { DoubtStatus } from '@/lib/types';
import { normalizeReferenceCode } from '@/lib/refcode';

interface TrackDoubtSectionProps {
  initialCode?: string;
}

export const TrackDoubtSection: React.FC<TrackDoubtSectionProps> = ({ initialCode }) => {
  const [code, setCode] = useState<string>(initialCode || '');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doubtData, setDoubtData] = useState<any | null>(null);
  const [recentDoubts, setRecentDoubts] = useState<{ code: string; title: string; date: string }[]>([]);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Load client-side cached codes from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('empower_recent_doubts');
      if (stored) {
        setRecentDoubts(JSON.parse(stored));
      }
    } catch {}
  }, []);

  // Auto-search if initialCode is passed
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

      // Save or update recent list
      try {
        const stored = localStorage.getItem('empower_recent_doubts');
        const list: { code: string; title: string; date: string }[] = stored ? JSON.parse(stored) : [];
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
    } catch (err) {
      setErrorMsg('Network error. Please check your internet connection.');
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupDoubt(code);
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const removeRecent = (itemCode: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentDoubts.filter((item) => item.code !== itemCode);
    setRecentDoubts(updated);
    try {
      localStorage.setItem('empower_recent_doubts', JSON.stringify(updated));
    } catch {}
  };

  return (
    <div className="w-full space-y-5">
      {/* Search Header Box */}
      <div className="bg-card rounded-2xl border border-border p-5 sm:p-7 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight">
              Track My Doubt Status
            </h2>
            <p className="text-xs text-muted-foreground">
              Enter the unique reference code (e.g. EMP-7821) given when you submitted.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter reference code (e.g. EMP-7821)"
              className="w-full min-h-touch px-4 py-3 rounded-xl border border-border bg-background text-foreground text-base font-mono uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/60"
            />
            {code && (
              <button
                type="button"
                onClick={() => setCode('')}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading || code.trim().length === 0}
            className="min-h-touch py-3 px-6 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Track Now</span>
              </>
            )}
          </button>
        </form>

        {/* Client-side Recently Tracked Codes on this Device */}
        {recentDoubts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border/60">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-2">
              <History className="w-3.5 h-3.5" />
              <span>Recent doubts on this phone browser:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentDoubts.map((item) => (
                <div
                  key={item.code}
                  onClick={() => {
                    setCode(item.code);
                    lookupDoubt(item.code);
                  }}
                  className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border cursor-pointer transition-all active:scale-95 ${
                    code.toUpperCase() === item.code
                      ? 'bg-primary/10 border-primary text-primary font-bold'
                      : 'bg-muted/70 hover:bg-muted border-border text-foreground'
                  }`}
                >
                  <span>{item.code}</span>
                  <button
                    type="button"
                    onClick={(e) => removeRecent(item.code, e)}
                    className="text-muted-foreground hover:text-destructive transition-colors p-0.5"
                    title="Remove from history"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium flex items-start gap-2.5 animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Result Card */}
      {doubtData && (
        <div className="bg-card rounded-2xl border border-border p-5 sm:p-7 shadow-md space-y-5 animate-in fade-in-50 duration-200">
          {/* Header Status Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-mono font-black text-foreground tracking-wide">
                  {doubtData.reference_code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(doubtData.reference_code)}
                  className="p-1 rounded text-muted-foreground hover:text-foreground active:scale-90 transition-transform"
                  title="Copy code"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Submitted by <span className="font-semibold text-foreground">{doubtData.handle}</span> in <span className="font-semibold text-foreground">{doubtData.category_name}</span>
              </div>
            </div>

            {/* Live Status Badge */}
            <div className="flex items-center">
              {doubtData.status === 'pending' && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>Under Review by Mentor</span>
                </div>
              )}
              {doubtData.status === 'answered' && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Answered by Mentor</span>
                </div>
              )}
              {doubtData.status === 'clarification_needed' && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Needs More Clarification</span>
                </div>
              )}
              {doubtData.status === 'flagged' && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border border-zinc-500/20">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Closed by Moderator</span>
                </div>
              )}
            </div>
          </div>

          {/* Student's Question */}
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Your Question
            </div>
            <p className="text-base font-medium text-foreground bg-muted/40 p-3.5 rounded-xl border border-border/70 leading-relaxed">
              {doubtData.content}
            </p>
          </div>

          {/* Mentor's Response (if answered or clarification) */}
          {doubtData.response ? (
            <div className="space-y-2 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-bold text-foreground">
                    {doubtData.response.mentor_name}
                  </span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                    Verified Mentor
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {new Date(doubtData.response.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="text-sm sm:text-base text-foreground leading-relaxed pt-1 whitespace-pre-wrap">
                {doubtData.response.content}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-muted/50 text-center space-y-1 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">Our mentors are working on your question!</p>
              <p className="text-xs">
                Questions are usually answered within 24 hours. Keep this tab bookmarked or re-enter code <span className="font-mono font-bold text-foreground">{doubtData.reference_code}</span> anytime.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
