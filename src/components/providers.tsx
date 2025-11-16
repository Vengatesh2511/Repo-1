'use client';

import { InterviewProvider } from '@/context/interview-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return <InterviewProvider>{children}</InterviewProvider>;
}
