# IT 314 / Network Technology Acceptance Checklist

Mark completed only after obtaining evidence. **The checklist is not a guarantee of 100 points.**

- [ ] All `npm install`, `npm run typecheck`, `npm run lint`, and `npm run build` commands succeed
- [ ] `npm run test:unit` passes
- [ ] `npm run test:smoke` passes after launching Next.js
- [ ] `npm run test:network` passes after launching Next.js and Express on separate terminals
- [ ] `/network` reads actual service status, public exercise count, and signed-in workout count
- [ ] Anonymous `/api/nt/account` returns HTTP 401 and `/api/network-identity` returns HTTP 401
- [ ] Stopping Express shows a failed connection; restarting it restores normal checks
- [ ] Browser DevTools shows real requests, timings, HTTP status codes and `X-Request-ID`
- [ ] Supabase student account A cannot access student B's private workout/goals/reports
- [ ] Create a workout, edit it, delete it, refresh the page, and verify database totals
- [ ] Goals and progress charts reflect actual saved workouts and relevant edits
- [ ] CSV export contains only current signed-in student records
- [ ] Login, email verification, logout and password recovery tested with real email delivery
- [ ] Layout checked at 375px, 768px and desktop widths; keyboard navigation works
- [ ] Reduced motion settings respected; animation is smooth under production build
- [ ] Deployment uses HTTPS for both Next.js and Express; redirect URLs configured
- [ ] All group members have a speaking role and demonstrate a real operation
