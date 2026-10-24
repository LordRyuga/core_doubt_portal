'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Shield,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Search,
  Filter,
  RefreshCw,
  Sparkles,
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
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Doubt Moderation & Triage
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20">
              Live Queue
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Logged in as <strong className="text-foreground">{session?.displayName || 'Mentor'}</strong> ({session?.role || 'mentor'})
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin/analytics"
            className="min-h-touch px-3.5 py-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors"
          >
            <BarChart3 className="w-4 h-4 text-primary" />
            <span>Analytics Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={() => fetchTriage(statusFilter, searchQuery)}
            className="min-h-touch min-w-touch p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors"
            title="Refresh Queue"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Status Filter Tab Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            statusFilter === 'all'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <span>All Doubts</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {counts.total}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('pending')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            statusFilter === 'pending'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pending Review</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/20 font-mono">
            {counts.pending}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('answered')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            statusFilter === 'answered'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Answered</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/20 font-mono">
            {counts.answered}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('clarification_needed')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            statusFilter === 'clarification_needed'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Clarification</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/20 font-mono">
            {counts.clarification_needed}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('flagged')}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
            statusFilter === 'flagged'
              ? 'bg-destructive text-destructive-foreground shadow-sm'
              : 'bg-destructive/10 text-destructive hover:bg-destructive/20'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Flagged</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/20 font-mono">
            {counts.flagged}
          </span>
        </button>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearch} className="relative">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search questions by text, reference code (e.g. EMP-7821), or student handle..."
          className="w-full min-h-touch pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/60"
        />
        <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
      </form>

      {/* Queue Cards */}
      <div className="space-y-3.5">
        {isLoading ? (
          <div className="p-12 text-center bg-card rounded-2xl border border-border">
            <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin inline-block mb-2" />
            <p className="text-xs text-muted-foreground">Loading doubts queue...</p>
          </div>
        ) : doubts.length === 0 ? (
          <div className="p-12 text-center bg-card rounded-2xl border border-border space-y-1">
            <p className="text-sm font-bold text-foreground">No doubts in this queue.</p>
            <p className="text-xs text-muted-foreground">
              Great job! All doubts matching this filter have been addressed.
            </p>
          </div>
        ) : (
          doubts.map((doubt) => (
            <AdminTriageCard
              key={doubt.id}
              doubt={doubt}
              onRespond={(d) => setActiveDoubtForResponse(d)}
              onToggleFlag={handleToggleFlag}
            />
          ))
        )}
      </div>

      {/* Response Dialog Modal */}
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
