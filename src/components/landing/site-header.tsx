"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Features", href: "/#features" },
  { label: "Architecture", href: "/#architecture" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "Open app", href: "/login" },
] as const;

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="relative z-30 border-b border-white/[0.10] bg-[#0d1b14]/75 backdrop-blur-2xl">
      <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="GymPulse home" className="group inline-flex items-center gap-3" onClick={() => setIsOpen(false)}>
          <span className="flex size-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_rgba(185,246,107,0.12)] transition-transform group-hover:scale-105">
            <svg viewBox="0 0 36 36" className="size-6" aria-hidden="true" fill="none">
              <path d="M2 19h8l4-10 7 19 4-9h9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-xl font-bold tracking-[-0.06em] text-white">Gym<span className="text-primary">Pulse</span></span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {navItems.map(({ label, href }) => (
            <Link key={href} href={href} className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-white">{label}</Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Sign in <ArrowUpRight className="size-3.5" /></Link>
          </Button>
        </div>

        <Button aria-label={isOpen ? "Close menu" : "Open menu"} aria-expanded={isOpen} aria-controls="mobile-nav" variant="ghost" size="icon" className="md:hidden" onClick={() => setIsOpen((current) => !current)}>
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {isOpen && (
        <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-white/10 bg-[#101f17] px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navItems.map(({ label, href }) => (
              <Link key={href} href={href} className="rounded-lg px-3 py-3 text-sm text-muted-foreground hover:bg-white/5 hover:text-white" onClick={() => setIsOpen(false)}>{label}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
