'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Shield, LogOut } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<{ displayName: string; role: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && json.data) {
          setSession(json.data);
        } else {
          setSession(null);
        }
      })
      .catch(() => setSession(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setSession(null);
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-t-[3px] border-t-primary border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 min-w-0 min-h-touch rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="w-8 h-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
              <path d="M8 7h6" />
              <path d="M8 11h4" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-foreground leading-tight flex items-center gap-2 min-w-0">
              <span className="truncate">Project EMPOWER</span>
              <span className="hidden sm:inline-block shrink-0 font-mono text-[11px] font-medium px-1.5 py-0.5 rounded border border-border text-muted-foreground">
                CSC-399
              </span>
            </span>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Anonymous Student Doubt Portal
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeToggle />

          {session ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/admin"
                className={`min-h-touch px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  pathname.startsWith('/admin')
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-foreground border-border hover:bg-muted'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Mentor Desk</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="min-h-touch min-w-touch px-2.5 py-2 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              href="/admin/login"
              className="min-h-touch px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-border bg-card text-foreground hover:bg-muted flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Shield className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>
                <span className="hidden sm:inline">Mentor </span>Login
              </span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
