'use client';

import React, { useState } from 'react';
import { X, Send, Sparkles, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ResponseModalProps {
  doubt: {
    id: string;
    reference_code: string;
    handle: string;
    content: string;
    category_name: string;
    status: string;
    response?: {
      content: string;
    } | null;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export const ResponseModal: React.FC<ResponseModalProps> = ({ doubt, onClose, onSuccess }) => {
  const [content, setContent] = useState<string>(doubt.response?.content || '');
  const [status, setStatus] = useState<'answered' | 'clarification_needed'>(
    doubt.status === 'clarification_needed' ? 'clarification_needed' : 'answered'
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      setErrorMsg('Please write at least 5 characters for the response.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/doubts/${doubt.id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          status,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message || 'Failed to submit response.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      onSuccess();
    } catch (err) {
      setErrorMsg('Network error. Failed to save response.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
              {doubt.reference_code}
            </span>
            <span className="text-xs text-muted-foreground">
              {doubt.category_name}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Student's Question */}
        <div className="p-3.5 rounded-xl bg-muted/50 border border-border/80 space-y-1">
          <div className="text-xs font-bold text-muted-foreground">
            Question from {doubt.handle}:
          </div>
          <p className="text-sm font-medium text-foreground leading-relaxed">
            {doubt.content}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Status Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Response Resolution Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus('answered')}
                className={`min-h-touch px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                  status === 'answered'
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark as Answered</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('clarification_needed')}
                className={`min-h-touch px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                  status === 'clarification_needed'
                    ? 'bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-300'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                <AlertCircle className="w-4 h-4" />
                <span>Ask for Clarification</span>
              </button>
            </div>
          </div>

          {/* Response Textarea */}
          <div className="space-y-1.5">
            <label htmlFor="responseContent" className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Mentor Response
            </label>
            <textarea
              id="responseContent"
              rows={5}
              placeholder="Write a clear, encouraging answer suitable for school students (classes 6–10). Use everyday analogies and simple explanations."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-border bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary leading-relaxed resize-y"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-touch px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || content.trim().length === 0}
              className="min-h-touch px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Response</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
