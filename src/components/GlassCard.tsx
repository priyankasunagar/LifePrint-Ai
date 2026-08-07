import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export function GlassCard({ children, className = '', onClick, hover = false }: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={`glass rounded-2xl shadow-xl shadow-blue-900/5 ${hover ? 'transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/10 cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
