# Mobile Viewport & Touch Optimization Reference

## 1. Dynamic Viewport Units in CSS & Tailwind
Traditional `100vh` calculates viewport height based on the maximum screen dimension, ignoring whether browser toolbars (URL bar at top, bottom navigation) are expanded or collapsed.

### The Solution:
- `100dvh` (Dynamic Viewport Height): Reacts dynamically as toolbars slide in and out.
- `100svh` (Small Viewport Height): Calculates height assuming toolbars are fully visible (safest for modal sheets).
- `100lvh` (Large Viewport Height): Calculates height assuming toolbars are retracted.

In Tailwind CSS v3.3+:
```tsx
// Full-screen application shell
<main className="min-h-dvh flex flex-col">

// Bottom sheet modal max height
<div className="max-h-[85dvh] overflow-y-auto">
```

## 2. Safe Area Insets (iOS Notches & Android Gestures)
To handle devices with hardware notches, rounded corners, or virtual home bars:

```html
<!-- In index.html / app layout head -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

In Tailwind utility classes:
```tsx
// Floating action button above home indicator
<button className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 min-w-[44px] min-h-[44px]">

// Bottom navigation bar
<nav className="fixed bottom-0 inset-x-0 pb-[env(safe-area-inset-bottom)] bg-card border-t">
```

## 3. WCAG 2.1 AA/AAA Touch Target Rules
- **Minimum Target Size (WCAG 2.5.5 / 2.5.8)**: 44 × 44 CSS pixels.
- **Adjacent Target Spacing**: At least 8px between target bounding boxes.
- **Expansion Strategy**:
  When UI design dictates a 16px or 20px visual icon, use hit-slop expansion:
  ```css
  /* Using pseudo-element */
  .touch-target {
    position: relative;
  }
  .touch-target::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    min-width: 44px;
    min-height: 44px;
    width: 100%;
    height: 100%;
  }
  ```

## 4. Preventing iOS Safari Input Auto-Zoom
iOS Safari forces a viewport zoom whenever an `<input>`, `<textarea>`, or `<select>` has a font-size smaller than `16px`.
- Always set `text-base` (16px) or larger on mobile inputs.
- You can reduce desktop font size if necessary with `md:text-sm`, but mobile must remain `text-base`.
