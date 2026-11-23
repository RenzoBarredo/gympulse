# GymPulse smooth-motion optimization (reference Reel)

The reference video shows a tightly directed dashboard demo. This revision aims for a similar *feel*, but actual browser smoothness depends on the device, browser, extension load, data access, and production vs development execution.

## What changed

- The page shell now coordinates exit and entry with `AnimatePresence` rather than only revealing the new page.
- Section entrances animate `opacity` and small `translateY` values, **not a large animated blur**.
- Stagger time and distances are reduced to avoid the feeling that pages load in slow motion.
- Carousel card transitions animate translation, scale, and opacity simultaneously rather than serially rotating and blurring each card.
- Goal progress bars animate `scaleX` rather than recalculating animated layout widths.
- Tab switches crossfade their real charts while retaining the same fixed chart container size.
- Static frosted-glass panels use a smaller backdrop blur to reduce compositing cost.
- Reduced-motion preferences continue to be respected.

The underlying Supabase SQL migrations, database client, auth proxy, routes, and security files are **unchanged**. No database reset is required.

## How to evaluate smoothness reliably

1. Move `.env.local` from the previous GymPulse folder to this project's `gympulse` root.
2. Run `npm install`, then `npm run test:unit`, `npm run typecheck`, `npm run lint`, and `npm run build`.
3. **Stop** `npm run dev` if it is running. To assess production animations, use `npm run start` after a successful build.
4. Open `http://localhost:3000/dashboard` in a browser with problematic extensions disabled.
5. Navigate between Overview, Insights, Progress and Goals. Try chart tab switching and swipe the training card.
6. If animation seems instant, check Windows Accessibility > Visual effects > Animation effects and the browser/OS reduced-motion preference. GymPulse intentionally respects reduced-motion settings.
7. Test network features separately: sign in, add/edit a workout, verify totals, and view reports. This UI update does not change database code.

If animations still skip, inspect Chrome/Brave DevTools > Performance while navigating; look for long tasks and dropped frames. Avoid judging animation FPS from the development server, which can compile routes on navigation.

## Performance validation status

Source/import checks and unit tests can be executed without a live Supabase account. The full Next.js build and frame-rate testing require a configured environment with npm packages installed and a browser. A successful source check is not a substitute for those tests.
