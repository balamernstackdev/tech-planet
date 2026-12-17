import type { ReactNode } from 'react';
import { AnalyticsFilterBar } from './AnalyticsFilterBar';

interface AnalyticsLayoutProps {
  title: string;
  children: ReactNode;
}

export const AnalyticsLayout = ({ title, children }: AnalyticsLayoutProps) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
      </div>
      
      <AnalyticsFilterBar />
      
      {children}
    </div>
  );
};
