import { NetworkTechnologyPanel } from '@/components/app/network-technology-panel';
export const dynamic = 'force-dynamic';
export default function NetworkPage() {
  return <div className="space-y-7">
    <div className="max-w-3xl"><p className="eyebrow">IT 314 · Network Technology</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Network diagnostics<span className="text-primary">.</span></h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Demonstrate real client–server requests, the Node.js/Express API, HTTPS access to Supabase, and protected student data. Results come from network calls—not hardcoded status badges.</p></div>
    <NetworkTechnologyPanel/>
  </div>;
}
