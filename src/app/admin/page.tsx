'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Search,
  RefreshCw,
} from 'lucide-react';
import { AdminTriageCard } from '@/components/AdminTriageCard';
import { ResponseModal } from '@/components/ResponseModal';

export default function AdminTriagePage() {
  const router = useRouter();
  const [session, setSession] = useState<{ displayName: string; role: string } | null>(null);
  const [doubts, setDoubts] = useState<any[]>([]);
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    answered: 0,
    clarification_needed: 0,
    flagged: 0,
  });
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeDoubtForResponse, setActiveDoubtForResponse] = useState<any | null>(null);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) {
        router.push('/admin/login');
        return;
      }
      const json = await res.json();
      setSession(json.data);
    } catch {
      router.push('/admin/login');
    }
  };

  const fetchTriage = async (status: string, query: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== 'all') params.set('status', status);
      if (query.trim().length > 0) params.set('q', query.trim());

      const res = await fetch(`/api/admin/triage?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.status === 401 || res.status === 403) {
        router.push('/admin/login');
        return;
      }

      const json = await res.json();
      if (json.success && json.data) {
        setDoubts(json.data.doubts || []);
        if (json.data.counts) {
          setCounts(json.data.counts);
        }
      }
    } catch (err) {
      console.error('Failed to load triage queue:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    fetchTriage(statusFilter, searchQuery);
  }, [statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTriage(statusFilter, searchQuery);
  };

  const handleToggleFlag = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'flagged' ? 'pending' : 'flagged';
    try {
      await fetch(`/api/admin/doubts/${id}/flag`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      fetchTriage(statusFilter, searchQuery);
    } catch {}
  };

  const handleResponseSuccess = () => {
    setActiveDoubtForResponse(null);
    fetchTriage(statusFilter, searchQuery);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            Doubt Moderation &amp; Triage
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Signed in as <strong className="text-foreground">{session?.displayName || 'Mentor'}</strong>{' '}
            ({session?.role || 'mentor'})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/analytics"
            className="min-h-touch px-3.5 py-2 rounded-lg border border-border bg-card text-foreground hover:bg-muted font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-colors"
          >
            <BarChart3 className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Analytics</span>
          </Link>

          <button
            type="button"
            onClick={() => fetchTriage(statusFilter, searchQuery)}
            className="min-h-touch min-w-touch p-2.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors"
            aria-label="Refresh triage queue"
            title="Refresh Queue"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          aria-pressed={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap flex items-center gap-1.5 transition-colors ${
            statusFilter === 'all'
              ? 'bg-foreground text-background border-foreground'
              : 'bg-card border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          <span>All Doubts</span>
          <span className="font-mono tabular-nums opacity-80">{counts.total}</span>
        </button>

        <button
          type="button"
          aria-pressed={statusFilter === 'pending'}
          onClick={() => setStatusFilter('pending')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap flex items-center gap-1.5 transition-colors ${
            statusFilter === 'pending'
              ? 'bg-amber-700 text-white border-amber-700 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
              : 'bg-card border-border text-amber-800 dark:text-amber-300 hover:bg-muted'
          }`}
        >
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pending</span>
          <span className="font-mono tabular-nums">{counts.pending}</span>
        </button>

        <button
          type="button"
          aria-pressed={statusFilter === 'answered'}
          onClick={() => setStatusFilter('answered')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap flex items-center gap-1.5 transition-colors ${
            statusFilter === 'answered'
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-card border-border text-primary hover:bg-muted'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Answered</span>
          <span className="font-mono tabular-nums">{counts.answered}</span>
        </button>

        <button
          type="button"
          aria-pressed={statusFilter === 'clarification_needed'}
          onClick={() => setStatusFilter('clarification_needed')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap flex items-center gap-1.5 transition-colors ${
            statusFilter === 'clarification_needed'
              ? 'bg-accent text-accent-foreground border-accent'
              : 'bg-card border-border text-accent hover:bg-muted'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Clarification</span>
          <span className="font-mono tabular-nums">{counts.clarification_needed}</span>
        </button>

        <button
          type="button"
          aria-pressed={statusFilter === 'flagged'}
          onClick={() => setStatusFilter('flagged')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap flex items-center gap-1.5 transition-colors ${
            statusFilter === 'flagged'
              ? 'bg-destructive text-destructive-foreground border-destructive'
              : 'bg-card border-border text-destructive hover:bg-muted'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Flagged</span>
          <span className="font-mono tabular-nums">{counts.flagged}</span>
        </button>
      </div>

      {/* Search Input */}
      <search>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="triageSearchInput" className="visually-hidden">
              Search doubts by text, reference code, or nickname
            </label>
            <input
              id="triageSearchInput"
              name="q"
              type="search"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val === '') {
                  fetchTriage(statusFilter, '');
                }
              }}
              placeholder="Search by question text, code (EMP-7821), or nickname..."
              className="w-full min-h-touch pl-10 pr-3.5 py-2.5 rounded-lg border border-border-strong bg-card text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/70"
            />
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5"
              aria-hidden="true"
            />
          </div>
          <button
            type="submit"
            className="min-h-touch px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0"
          >
            Search
          </button>
        </form>
      </search>

      {/* Queue Cards */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="p-12 text-center bg-card rounded-xl border border-border">
            <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mb-2" />
            <p className="text-xs text-muted-foreground">Loading doubts queue...</p>
          </div>
        ) : doubts.length === 0 ? (
          <div className="p-12 text-center bg-card rounded-xl border border-border space-y-1">
            <p className="text-sm font-semibold text-foreground">No doubts in this queue.</p>
            <p className="text-xs text-muted-foreground">
              All doubts matching this filter have been addressed.
            </p>
          </div>
        ) : (
          doubts.map((doubt, index) => (
            <AdminTriageCard
              key={doubt.id}
              doubt={doubt}
              deferred={index >= 6}
              onRespond={(d) => setActiveDoubtForResponse(d)}
              onToggleFlag={handleToggleFlag}
            />
          ))
        )}
      </div>

      {activeDoubtForResponse && (
        <ResponseModal
          doubt={activeDoubtForResponse}
          onClose={() => setActiveDoubtForResponse(null)}
          onSuccess={handleResponseSuccess}
        />
      )}
    </div>
  );
}
