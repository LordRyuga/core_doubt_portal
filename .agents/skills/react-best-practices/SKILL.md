---
name: react-best-practices
description: Enforces modern React patterns, mobile-first responsive layouts, accessible touch targets (>=44px), state separation, performance optimizations, and component scaffolding. Use when writing, reviewing, or refactoring React/Tailwind components and client-side hooks.
---

# React Best Practices & Component Guidelines

This skill enforces React architectural best practices, clean hook abstractions, performance budgets, and mobile-friendly responsive components for the CORE portal.

## When to Use This Skill
- Designing, refactoring, or reviewing React components.
- Organizing state management, custom hooks, and context boundaries.
- Enforcing mobile-first responsive design and touch ergonomics.
- Eliminating unnecessary re-renders and optimizing bundle delivery.

---

## 1. Component Architecture & State Colocation

### State Colocation Principle
- Keep state as close to where it is used as possible. Avoid lifting state to global context or top-level layout unless multiple distinct features require synchronized access.
- For URL-driven state (active filter, category, query search, page), use search params (`useSearchParams`) so views remain shareable and bookmarkable.

### Pure Presentation vs. Custom Hook Logic
Extract state machines, mutation handlers, and form submissions into custom hooks:
```text
TicketDetail/
├── TicketDetail.tsx       # Layout and visual rendering
├── TicketDetail.types.ts  # TicketDetailProps, TicketViewMode
└── useTicketDetail.ts     # Data fetching, status updates, optimistic reply state
```

### Controlled vs. Uncontrolled Form State
- For simple forms (query submission, quick reply), prefer native uncontrolled form handling via `FormData` or lightweight libraries with Zod schema resolvers (`react-hook-form`).
- Prevent re-rendering whole component trees on every keystroke.

---

## 2. Mobile-First Layout & Touch Standards

Always inherit the mobile-first and touch target guidelines:
1. **Base Classes for Mobile**: Write default Tailwind classes for mobile screens (320px+). Use `sm:`, `md:`, `lg:` only for progressive expansion.
2. **Accessible Touch Targets**: Buttons, tabs, and interactive icons must provide at least **44×44px** hit area.
3. **Dynamic Viewport Heights**: Use `min-h-dvh` rather than `100vh` to prevent mobile address bar clipping.
4. **Input Zoom Prevention**: Input font size must be `text-base` (>=16px) on mobile viewports.

*Detailed guide and examples available in [frontend-mobile-development-component-scaffold](../frontend-mobile-development-component-scaffold/SKILL.md).*

---

## 3. Render Optimization & Bundle Delivery

1. **Lazy Loading Heavy Leaf Components**:
   - Code-split rich markdown editors, complex charts, or modal drawers with `React.lazy` or `next/dynamic`.
2. **Selective Icon Imports**:
   - Explicit named imports from `lucide-react`. Never import all icons.
3. **Stable Callbacks & Derived State**:
   - Derive state during render instead of syncing state in `useEffect`.
   - Use `useCallback` when passing callbacks to memoized list children.

---

## 4. Component Review Checklist

- [ ] Does the component render properly at 320px width without horizontal scroll?
- [ ] Are all touch targets at least 44×44px with 8px spacing?
- [ ] Is input font size >= 16px to prevent iOS auto-zoom?
- [ ] Are heavy dependencies lazily loaded?
- [ ] Are ARIA labels present on icon-only buttons?
