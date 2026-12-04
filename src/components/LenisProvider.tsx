'use client';

import { MotionConfig } from 'framer-motion';
import { useLenis } from '@/lib/lenis';
import { ReactNode } from 'react';

export default function LenisProvider({ children }: { children: ReactNode }) {
  useLenis();
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
