'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message || 'Invalid login credentials.');
        setIsLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setErrorMsg('Network error. Failed to reach server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Shield className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>CSC-399 Outreach Team</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          Mentor &amp; Admin Sign In
        </h1>
        <p className="text-sm text-muted-foreground text-pretty-body">
          Access the student doubt triage queue and reply dashboard.
        </p>
      </div>

      <div className="bg-card rounded-xl border border-border p-5 sm:p-6 space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="usernameInput" className="block text-sm font-semibold text-foreground">
              Username
            </label>
            <div className="relative">
              <input
                id="usernameInput"
                name="username"
                type="text"
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or mentor"
                className="w-full min-h-touch pl-10 pr-3.5 py-2.5 rounded-lg border border-border-strong bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <User
                className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="passwordInput" className="block text-sm font-semibold text-foreground">
              Password
            </label>
            <div className="relative">
              <input
                id="passwordInput"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full min-h-touch pl-10 pr-12 py-2.5 rounded-lg border border-border-strong bg-background text-foreground text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <Lock
                className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5"
                aria-hidden="true"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-1 flex items-center justify-center min-w-touch text-muted-foreground hover:text-foreground rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-touch py-3 px-4 rounded-lg bg-primary text-primary-foreground font-semibold text-base flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-[0.98] transition-colors disabled:opacity-60"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="p-3.5 rounded-lg bg-background border border-border text-xs text-muted-foreground space-y-1.5">
          <div className="font-semibold text-foreground">Outreach Demo Credentials</div>
          <div className="flex flex-wrap justify-between gap-2 font-mono">
            <span>
              Username: <strong className="text-foreground">admin</strong>
            </span>
            <span>
              Password: <strong className="text-foreground">empower2026!</strong>
            </span>
          </div>
        </div>
      </div>

      <div>
        <Link
          href="/"
          className="min-h-touch inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          ← Back to Student Public Portal
        </Link>
      </div>
    </div>
  );
}
