'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, Send, AlertCircle, CheckCircle2 } from 'lucide-react';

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

  const dialogRef = useRef<HTMLDialogElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      setErrorMsg('Please write at least 5 characters for the response.');
      textareaRef.current?.focus();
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
    } catch {
      setErrorMsg('Network error. Failed to save response.');
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="closerequest"
      aria-labelledby="response-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="w-full max-w-lg"
    >
      <div className="bg-card text-foreground rounded-xl border border-border p-5 sm:p-6 shadow-xl space-y-4 max-h-[90dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-semibold px-2 py-0.5 rounded bg-background border border-border text-primary">
                {doubt.reference_code}
              </span>
              <span className="text-muted-foreground">{doubt.category_name}</span>
            </div>
            <h1
              id="response-dialog-title"
              className="font-display text-lg font-bold text-foreground"
            >
              Respond to {doubt.handle}
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close response dialog"
            className="min-h-touch min-w-touch p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Student's Question */}
        <div className="p-3.5 rounded-lg bg-background border border-border space-y-1">
          <div className="text-xs font-semibold text-muted-foreground">Student question</div>
          <p className="text-sm text-foreground leading-relaxed text-pretty-body">
            {doubt.content}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Status Radio Fieldset */}
          <fieldset className="space-y-1.5">
            <legend className="text-sm font-semibold text-foreground">
              Resolution status
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <input
                  type="radio"
                  id="status-answered"
                  name="resolutionStatus"
                  value="answered"
                  checked={status === 'answered'}
                  onChange={() => setStatus('answered')}
                  className="visually-hidden topic-radio"
                />
                <label
                  htmlFor="status-answered"
                  className={`topic-radio-label min-h-touch px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    status === 'answered'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Mark as Answered</span>
                </label>
              </div>

              <div className="relative">
                <input
                  type="radio"
                  id="status-clarification"
                  name="resolutionStatus"
                  value="clarification_needed"
                  checked={status === 'clarification_needed'}
                  onChange={() => setStatus('clarification_needed')}
                  className="visually-hidden topic-radio"
                />
                <label
                  htmlFor="status-clarification"
                  className={`topic-radio-label min-h-touch px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                    status === 'clarification_needed'
                      ? 'bg-accent/10 border-accent text-accent'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Ask Clarification</span>
                </label>
              </div>
            </div>
          </fieldset>

          {/* Response Textarea */}
          <div className="space-y-1.5">
            <label htmlFor="responseContent" className="block text-sm font-semibold text-foreground">
              Mentor response
            </label>
            <textarea
              ref={textareaRef}
              id="responseContent"
              name="content"
              rows={5}
              autoFocus
              required
              minLength={5}
              value={content}
              aria-invalid={Boolean(errorMsg)}
              onChange={(e) => {
                setContent(e.target.value);
                if (errorMsg && e.target.value.trim().length >= 5) {
                  setErrorMsg(null);
                }
              }}
              placeholder="Write a clear, encouraging answer in simple English or Hinglish using everyday analogies."
              className="auto-grow-textarea w-full p-3.5 rounded-lg border border-border-strong bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary leading-relaxed resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-touch px-4 py-2 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-touch px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm flex items-center gap-2 hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Submit Response</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};
