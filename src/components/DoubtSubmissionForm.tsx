'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Lock, AlertCircle } from 'lucide-react';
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
  const [isCategoriesLoading, setIsCategoriesLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [handle, setHandle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [submittedData, setSubmittedData] = useState<{
    referenceCode: string;
    categoryName: string;
    handle: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/faqs')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        if (json?.data?.categories) {
          setCategories(json.data.categories);
          if (json.data.categories.length > 0) {
            setSelectedCategory(json.data.categories[0].id);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsCategoriesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedCategory) {
      setErrorMsg('Please select a topic for your doubt.');
      return;
    }

    if (content.trim().length < 10) {
      setErrorMsg('Please write at least 10 characters so mentors can understand your doubt clearly.');
      textareaRef.current?.focus();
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

      try {
        const stored = localStorage.getItem('empower_recent_doubts');
        const list: { code: string; title: string; date: string }[] = stored
          ? JSON.parse(stored)
          : [];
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

      setContent('');
      setIsSubmitting(false);

      if (onDoubtCreated) {
        onDoubtCreated(referenceCode);
      }
    } catch {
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
      <section
        aria-labelledby="ask-doubt-heading"
        className="w-full bg-card rounded-xl border border-border p-5 sm:p-7"
      >
        <div className="pb-4 mb-5 border-b border-border space-y-1">
          <h2 id="ask-doubt-heading" className="font-display text-xl font-bold text-foreground">
            Write your question
          </h2>
          <p className="text-sm text-muted-foreground text-pretty-body">
            Pick a topic and write what you&apos;re stuck on, even if it&apos;s rough.
          </p>
        </div>

        {errorMsg && (
          <div
            id="doubt-form-error"
            role="alert"
            className="mb-5 p-3.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Topic Radio Grid */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-foreground">
              Choose a topic <span className="text-accent" aria-hidden="true">*</span>
            </legend>

            {isCategoriesLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" aria-label="Loading topics">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="min-h-touch rounded-lg border border-border bg-muted/60 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map((cat) => {
                  const isChecked = selectedCategory === cat.id;
                  return (
                    <div key={cat.id} className="relative">
                      <input
                        type="radio"
                        id={`cat-${cat.id}`}
                        name="categoryId"
                        value={cat.id}
                        checked={isChecked}
                        onChange={() => {
                          setSelectedCategory(cat.id);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="visually-hidden topic-radio"
                      />
                      <label
                        htmlFor={`cat-${cat.id}`}
                        className={`topic-radio-label min-h-touch px-2.5 sm:px-3 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-colors ${
                          isChecked
                            ? 'border-primary bg-primary/10 text-foreground font-semibold'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground hover:border-border-strong'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            isChecked ? 'border-primary' : 'border-border-strong'
                          }`}
                        >
                          {isChecked && <span className="w-2 h-2 rounded-full bg-primary" />}
                        </span>
                        <span className="leading-snug">{cat.name}</span>
                      </label>
                    </div>
                  );
                })}
              </div>
            )}
          </fieldset>

          {/* Question Body */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="doubtContent" className="block text-sm font-semibold text-foreground">
                Your question <span className="text-accent" aria-hidden="true">*</span>
              </label>
              <span className="text-xs text-muted-foreground font-mono tabular-nums">
                {content.length}/1500
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="doubtContent"
              name="content"
              rows={4}
              required
              minLength={10}
              maxLength={1500}
              value={content}
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? 'doubt-form-error doubt-help' : 'doubt-help'}
              onChange={(e) => {
                const next = e.target.value;
                setContent(next);
                if (errorMsg && next.trim().length >= 10) {
                  setErrorMsg(null);
                }
              }}
              placeholder='Apna sawal simple words mein likho. Jaise: "10th ke baad Polytechnic karu ya 11th?" ya "Fractions add kaise karte hain?"'
              className="auto-grow-textarea w-full p-3.5 rounded-lg border border-border-strong bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/70 resize-y leading-relaxed"
            />
            <p id="doubt-help" className="text-xs text-muted-foreground">
              Minimum 10 characters. Do not include your real full name or phone number.
            </p>
          </div>

          {/* Optional Nickname */}
          <div className="space-y-1.5">
            <label htmlFor="handleInput" className="block text-sm font-semibold text-foreground">
              Nickname <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              id="handleInput"
              name="handle"
              type="text"
              value={handle}
              maxLength={30}
              autoComplete="off"
              onChange={(e) => setHandle(e.target.value)}
              placeholder="e.g. shadow07, pikachu, or leave blank"
              className="w-full min-h-touch px-3.5 py-2.5 rounded-lg border border-border-strong bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary placeholder:text-muted-foreground/70"
            />
          </div>

          {/* Footer Submit Row */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>No email, phone, or IP address is recorded.</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-touch py-3 px-6 rounded-lg bg-primary text-primary-foreground font-semibold text-base flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-[0.98] transition-colors disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Submit My Doubt</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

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
