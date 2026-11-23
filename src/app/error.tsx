"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page-background flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <AlertTriangle className="mb-6 size-12 text-[#78E4BD]" />
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong.</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">This page failed to load. You can retry the request.</p>
      <Button onClick={reset} className="mt-7"><RotateCw className="size-4" /> Try again</Button>
    </main>
  );
}
