'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

function applyThemeDom(saved: string | null, systemIsDark: boolean): boolean {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="color-scheme"]');

  if (saved === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    if (meta) meta.setAttribute('content', 'dark');
    return true;
  }

  if (saved === 'light') {
    root.classList.add('light');
    root.classList.remove('dark');
    if (meta) meta.setAttribute('content', 'light');
    return false;
  }

  root.classList.remove('light');
  if (systemIsDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  if (meta) meta.setAttribute('content', 'light dark');
  return systemIsDark;
}

export const ThemeToggle: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  const syncFromEnvironment = useCallback(() => {
    try {
      const saved = localStorage.getItem('empower_theme');
      const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(applyThemeDom(saved, systemIsDark));
    } catch {
      const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(applyThemeDom(null, systemIsDark));
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    syncFromEnvironment();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => syncFromEnvironment();
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'empower_theme' || e.key === null) {
        syncFromEnvironment();
      }
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [syncFromEnvironment]);

  const toggleTheme = () => {
    const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const targetIsDark = !isDark;
    const targetValue = targetIsDark ? 'dark' : 'light';

    try {
      if (targetIsDark === systemIsDark) {
        localStorage.removeItem('empower_theme');
        setIsDark(applyThemeDom(null, systemIsDark));
      } else {
        localStorage.setItem('empower_theme', targetValue);
        setIsDark(applyThemeDom(targetValue, systemIsDark));
      }
    } catch {
      setIsDark(applyThemeDom(targetValue, systemIsDark));
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-touch min-w-touch w-11 h-11 rounded-lg" aria-hidden="true" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="flex items-center justify-center min-h-touch min-w-touch p-2.5 rounded-lg border border-border bg-card text-foreground hover:bg-muted active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {isDark ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
};
