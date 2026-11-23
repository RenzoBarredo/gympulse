'use client';

import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

const easing: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Animate compositor-friendly properties only; filter/width animation causes expensive paints.

/** Motion respects operating-system reduced-motion preferences. */
export function GymMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: .3, ease: easing }}>{children}</MotionConfig>;
}

/** Small entrance used on navigation and meaningful page sections, not every text node. */
export function Reveal({
  children, className = '', delay = 0, distance = 10,
}: { children: ReactNode; className?: string; delay?: number; distance?: number }) {
  const prefersReducedMotion = useReducedMotion();
  return <motion.div
    className={className}
    initial={prefersReducedMotion ? false : { opacity: 0, y: distance }}
    animate={{ opacity: 1, y: 0 }}
    transition={prefersReducedMotion ? { duration: 0 } : { duration: .32, delay: Math.min(delay, .15), ease: easing }}
  >{children}</motion.div>;
}

/** Refined lift on interactive data surfaces; leaves all form and link interactions intact. */
export function MotionSurface({
  children, className = '', delay = 0,
}: { children: ReactNode; className?: string; delay?: number }) {
  const prefersReducedMotion = useReducedMotion();
  return <motion.div
    className={className}
    initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: .992 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    whileHover={prefersReducedMotion ? undefined : { y: -2, transition: { duration: .18, ease: easing } }}
    transition={prefersReducedMotion ? { duration: 0 } : { duration: .34, delay: Math.min(delay, .15), ease: easing }}
  >{children}</motion.div>;
}

/** A progress bar that animates when the user changes a goal, never from fake values. */
export function MotionProgress({ value, className = '' }: { value: number; className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  const safeValue = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return <motion.div
    aria-hidden="true"
    className={`h-full rounded-full bg-gradient-to-r from-[#2dae78] via-[#6ef1ad] to-[#b6f7ce] ${className}`}
    style={{ transformOrigin: "left center", width: "100%" }}
    initial={prefersReducedMotion ? false : { scaleX: 0 }}
    animate={{ scaleX: safeValue / 100 }}
    transition={prefersReducedMotion ? { duration: 0 } : { duration: .65, ease: easing }}
  />;
}
