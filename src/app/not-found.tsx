import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="page-background flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <SearchX className="mb-6 size-12 text-primary" />
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">404 · Not found</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">That page is not here.</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">It may be part of a future development phase, or the address may be incorrect.</p>
      <Button asChild className="mt-8"><Link href="/"><ArrowLeft className="size-4" /> Back to home</Link></Button>
    </main>
  );
}
