'use client';

import React, { useState, useEffect } from 'react';
import { Send, Sparkles, Shield, User, HelpCircle, CheckCircle } from 'lucide-react';
import { Category } from '@/lib/types';
import { SubmissionSuccessModal } from './SubmissionSuccessModal';

interface DoubtSubmissionFormProps {
  onDoubtCreated?: (code: string) => void;
  onSwitchToTrack?: (code: string) => void;
}

export const DoubtSubmissionForm: React.FC<DoubtSubmissionFormProps> = ({
  onDoubtCreated,
  onSwitchToTrack,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [handle, setHandle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Success modal state
  const [submittedData, setSubmittedData] = useState<{
    referenceCode: string;
    categoryName: string;
    handle: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/faqs')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data?.categories) {
          setCategories(json.data.categories);
          if (json.data.categories.length > 0) {
            setSelectedCategory(json.data.categories[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedCategory) {
      setErrorMsg('Please select a category for your doubt.');
      return;
    }

    if (content.trim().length < 10) {
      setErrorMsg('Please write at least 10 characters so mentors understand your doubt clearly.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/doubts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selectedCategory,
          handle: handle.trim() || 'Curious Student',
          content: content.trim(),
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message || 'Failed to submit doubt. Please try again.');
        setIsSubmitting(false);
        return;
      }

      const { referenceCode, categoryName, handle: savedHandle } = json.data;

      // Save to client-side localStorage history
      try {
        const stored = localStorage.getItem('empower_recent_doubts');
        const list: { code: string; title: string; date: string }[] = stored ? JSON.parse(stored) : [];
        const updated = [
          {
            code: referenceCode,
            title: content.trim().substring(0, 50) + (content.length > 50 ? '...' : ''),
            date: new Date().toLocaleDateString(),
          },
          ...list.filter((item) => item.code !== referenceCode),
        ].slice(0, 10);
        localStorage.setItem('empower_recent_doubts', JSON.stringify(updated));
      } catch (err) {
        console.error('Local storage cache error:', err);
      }

      setSubmittedData({
        referenceCode,
        categoryName,
        handle: savedHandle,
      });

      // Clear input
      setContent('');
      setIsSubmitting(false);

      if (onDoubtCreated) {
        onDoubtCreated(referenceCode);
      }
    } catch (err) {
      setErrorMsg('Network error. Please check your internet connection and try again.');
      setIsSubmitting(false);
    }
  };

  const handleTrackNow = (code: string) => {
    setSubmittedData(null);
    if (onSwitchToTrack) {
      onSwitchToTrack(code);
    }
  };

  return (
    <>
      <div className="w-full bg-card rounded-2xl border border-border p-5 sm:p-7 shadow-sm">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight">
              Ask Any Doubt Anonymously
            </h2>
            <p className="text-xs text-muted-foreground">
              Classes 6–10 Community Outreach • No registration or login required
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-in fade-in">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="categorySelect" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Select Category <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <select
                id="categorySelect"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full min-h-touch px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary appearance-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-muted-foreground">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Nickname / Display Handle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="handleInput" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Display Nickname <span className="font-normal lowercase text-[11px]">(optional)</span>
              </label>
              <span className="text-[11px] text-muted-foreground">Shown to mentors</span>
            </div>
            <div className="relative">
              <input
                id="handleInput"
                type="text"
                placeholder="e.g. StarCoder or Curious Student"
                value={handle}
                maxLength={30}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full min-h-touch px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/60"
              />
            </div>
          </div>

          {/* Doubt / Question Body */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="doubtContent" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Your Question / Doubt <span className="text-primary">*</span>
              </label>
              <span className="text-[11px] text-muted-foreground">
                {content.length}/1500
              </span>
            </div>
            <textarea
              id="doubtContent"
              rows={4}
              placeholder="Type your question here in simple words. For example: How does the internet reach my house? Or: What subjects should I study in 11th for computer engineering?"
              value={content}
              maxLength={1500}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-border bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/60 resize-y leading-relaxed"
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isSubmitting || content.trim().length === 0}
            className="w-full min-h-touch py-3.5 px-5 rounded-xl bg-primary text-primary-foreground font-bold text-base flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting Anonymously...
              </span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit My Doubt</span>
              </>
            )}
          </button>

          {/* Privacy Reassurance */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground/90 pt-1">
            <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Zero-PII guarantee: We never store your email, phone, or IP.</span>
          </div>
        </form>
      </div>

      {/* Confirmation Modal */}
      {submittedData && (
        <SubmissionSuccessModal
          referenceCode={submittedData.referenceCode}
          categoryName={submittedData.categoryName}
          handle={submittedData.handle}
          onTrackNow={handleTrackNow}
          onAskAnother={() => setSubmittedData(null)}
        />
      )}
    </>
  );
};
