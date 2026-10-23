---
name: frontend-mobile-development-component-scaffold
description: Ensures responsive, mobile-first layouts, accessible touch targets (>=44px), and lightweight bundle delivery in React and Next.js applications. Use when scaffolding UI components, designing responsive layouts, fixing mobile viewport or touch target accessibility issues, or optimizing client bundle sizes.
---

# Frontend Mobile Development & Component Scaffold

This skill guides the scaffolding and implementation of production-grade, accessible, mobile-first React components with strict performance and bundle delivery budgets.

## When to Use This Skill
- Scaffolding a new frontend component or page view.
- Designing or auditing mobile-first responsive layouts across breakpoints (`xs`, `sm`, `md`, `lg`, `xl`).
- Ensuring touch targets meet or exceed WCAG 2.1 AA/AAA accessibility standards (minimum 44×44px hit-box).
- Handling mobile-specific viewport dynamics (`dvh`, safe-area insets, virtual keyboard avoidance, iOS zoom prevention).
- Optimizing frontend performance (code-splitting, dynamic imports, icon tree-shaking, preventing layout shifts).

---

## 1. Core Architectural Standards

### Component Directory Blueprint
Every reusable or domain-specific component follows this folder hierarchy:

```text
src/components/<domain>/<ComponentName>/
├── index.ts                     # Public barrel export
├── <ComponentName>.tsx          # Presentation & layout markup
├── <ComponentName>.types.ts     # TypeScript interfaces, props, and enums
├── use<ComponentName>.ts        # Isolated state, hooks, & event handlers (optional)
└── <ComponentName>.test.tsx     # Unit & accessibility tests
```

### Presentation vs. Container Separation
- **Presentation Component**: Focuses purely on styling, ARIA attributes, touch interactions, and layout. Receives data and callbacks via props.
- **Hook/Container**: Encapsulates data fetching (TanStack Query, SWR), optimistic state mutations, and validation. Never mixes heavy network logic directly within repetitive presentation loops.

---

## 2. Mobile-First Layout Rules

1. **Default Mobile (Zero-Breakpoint Default)**:
   - Always write baseline CSS/Tailwind classes for small screens (320px–375px) without breakpoint prefixes.
   - Use `sm:` (640px+), `md:` (768px+), `lg:` (1024px+), and `xl:` (1280px+) **only** for progressive enhancement on larger viewports.
   - *Anti-pattern*: Writing desktop layouts first and overriding with `max-md:` or `max-sm:` hacks.

2. **Dynamic Viewport Heights (`dvh` / `svh`)**:
   - Mobile browsers (Safari iOS, Chrome Android) retract and expand navigation chrome during scrolling.
   - **Never** use `h-screen` or `100vh` for full-height views (modals, drawers, app shells). It causes viewport overflow and bottom content clipping.
   - **Always** use `min-h-dvh` or `h-dvh` (`100dvh` -- dynamic viewport height) or `svh` (small viewport height) for guaranteed fit:
     ```tsx
     <div className="min-h-dvh flex flex-col bg-background">
     ```

3. **Safe Area Insets (Notch & Home Indicator)**:
   - Floating action buttons (FABs), fixed bottom navigation, and drawers must respect device notches and home swipe bars:
     ```tsx
     <nav className="fixed bottom-0 inset-x-0 bg-card border-t pb-[env(safe-area-inset-bottom)] pt-2 px-4">
     ```

4. **Mobile Navigation Patterns**:
   - Use a bottom navigation bar or bottom sheet drawer on mobile (`< md`), transitioning to a responsive top bar or sidebar on desktop (`>= md`).

---

## 3. Accessible Touch Targets (WCAG 2.1 AA/AAA)

1. **Minimum 44×44px Interactive Area**:
   - Every clickable button, link, icon toggle, tab, and form control must have a physical touch target of at least **44×44 CSS pixels** (WCAG 2.1 Success Criterion 2.5.5 / 2.5.8).

2. **Hit-Slop Expansion for Small Icons**:
   - When visual design calls for a compact icon (e.g., 20×20px or 24×24px), expand its hit area transparently using padding + negative margins or an absolute pseudo-element:
     ```tsx
     {/* Method A: Padding + negative margin */}
     <button
       type="button"
       aria-label="Close query modal"
       className="-m-2.5 p-2.5 rounded-full text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
     >
       <X className="w-5 h-5" />
     </button>

     {/* Method B: Pseudo-element expansion */}
     <button
       type="button"
       aria-label="More options"
       className="relative inline-flex items-center justify-center p-1 after:absolute after:-inset-2.5 after:content-['']"
     >
       <MoreVertical className="w-5 h-5" />
     </button>
     ```

3. **Touch Spacing**:
   - Maintain a minimum of **8px spacing** between adjacent touch targets to prevent accidental mis-taps on mobile devices.

4. **Mobile Hover & Active Feedback**:
   - Touch devices do not have persistent hovering; `:hover` styles often get stuck after tapping.
   - Wrap hover states in `@media (hover: hover)` or Tailwind `hover:` guarded by fine pointers.
   - Provide explicit, instantaneous active feedback for touch:
     ```tsx
     className="active:scale-[0.98] active:opacity-90 transition-transform"
     ```

5. **Mobile Form Ergonomics**:
   - **Font Size >= 16px**: Ensure text input font sizes are at least `16px` (`text-base` in Tailwind). Font sizes below 16px cause iOS Safari to auto-zoom the page, breaking layout orientation.
   - **Inputmode Specification**:
     - Numbers / OTP / IDs: `inputmode="numeric" pattern="[0-9]*"`
     - Email: `inputmode="email" type="email"`
     - Phone: `inputmode="tel" type="tel"`
     - Search: `inputmode="search" type="search"`

---

## 4. Lightweight Bundle Delivery & Performance

1. **Selective Dynamic Imports (`next/dynamic` or `React.lazy`)**:
   - Heavy components that are not visible during initial page render must be code-split and loaded on demand:
     - Rich text / Markdown editors (TipTap, Quill, EasyMDE)
     - Data visualization charts (Recharts, Chart.js)
     - Modals, complex filter bottom sheets, and confirmation dialogs
     ```tsx
     import dynamic from 'next/dynamic';

     const MarkdownEditor = dynamic(
       () => import('@/components/queries/MarkdownEditor'),
       {
         ssr: false,
         loading: () => <div className="h-32 rounded-lg bg-muted animate-pulse" />
       }
     );
     ```

2. **Strict Icon Tree-Shaking**:
   - Never import entire icon sets: `import * as Icons from 'lucide-react'` (bundles hundreds of unused SVG assets).
   - Always use named, specific imports:
     ```tsx
     import { MessageCircle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
     ```

3. **Image Optimization & Layout Shift (CLS) Prevention**:
   - Always supply explicit `width`, `height`, or aspect-ratio classes (`aspect-video`, `aspect-square`) to prevent Cumulative Layout Shift while images load.
   - Use modern formats (`webp`, `avif`) and responsive `sizes` attribute.

4. **Virtualized Lists for Long Feeds**:
   - If rendering lists of queries, student tickets, or audit logs exceeding 50 items, implement windowing with `@tanstack/react-virtual` to keep DOM node count low and scrolling at 60fps on mobile.

---

## 5. Scaffold Workflow & Checklist

When creating a new component:

- [ ] **Step 1: Define Props Interface** in `<ComponentName>.types.ts` with strict typing, ARIA requirements, and optional responsive variant props.
- [ ] **Step 2: Scaffold Markup** in `<ComponentName>.tsx` using mobile-first Tailwind utility classes.
- [ ] **Step 3: Verify Touch Hit-Box**: Ensure every clickable area measures at least 44×44px.
- [ ] **Step 4: Check Mobile Inputs**: Ensure form fields use `text-base` (>=16px) and correct `inputmode`.
- [ ] **Step 5: Dynamic Loading Check**: Confirm heavy third-party widgets are lazy-loaded.
- [ ] **Step 6: Accessibility (a11y)**: Test keyboard navigation (`Tab`, `Escape`, `Enter`, `Space`) and screen reader labels (`aria-label`, `aria-expanded`).

---

## References & Examples
- Example scaffold: [QueryCard Component Example](./examples/QueryCard.example.tsx)
- Viewport & safe area guide: [Mobile Viewport Guidelines](./references/mobile-viewports.md)
