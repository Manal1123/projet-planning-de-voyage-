import React from 'react';
import { Zap } from 'lucide-react';

export const LoadingSpinner: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => (
  <div
    className={`border-2 rounded-full animate-spin ${className}`}
    style={{ width: size, height: size, borderColor: 'rgba(160,120,80,0.36)', borderTopColor: '#C07A2F' }}
  />
);

export const PageLoader: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
    <div className="h-14 w-14 rounded-2xl flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #C07A2F, #8B4513)', boxShadow: '0 0 30px rgba(192,122,47,0.32)' }}>
      <Zap className="h-7 w-7 text-stone-800 animate-pulse" />
    </div>
    <div className="flex gap-1.5">
      {[0, 1, 2].map(i => (
        <div key={i} className="h-1.5 w-1.5 rounded-full"
          style={{ background: '#C07A2F', animation: `bounce 1s ease-in-out ${i * 0.15}s infinite` }} />
      ))}
    </div>
    <style>{`@keyframes bounce { 0%,100%{transform:translateY(0);opacity:0.4} 50%{transform:translateY(-6px);opacity:1} }`}</style>
  </div>
);

export const EmptyState: React.FC<{ title: string; description?: string; action?: React.ReactNode }> = ({ title, description, action }) => (
  <div className="p-16 rounded-2xl text-center glass-card" style={{ borderStyle: 'dashed' }}>
    <div className="h-14 w-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
      style={{ background: 'rgba(160,120,80,0.09)', border: '1px solid rgba(160,120,80,0.18)' }}>
      <Zap className="h-7 w-7" style={{ color: 'rgba(160,120,80,0.36)' }} />
    </div>
    <p className="font-semibold text-stone-800/60 mb-2">{title}</p>
    {description && <p className="text-sm mb-5" style={{ color: 'rgba(160,120,80,0.5)' }}>{description}</p>}
    {action}
  </div>
);

export const SkeletonCard: React.FC = () => (
  <div className="p-5 rounded-2xl glass-card space-y-3">
    <div className="skeleton h-4 w-3/4" />
    <div className="skeleton h-3 w-1/2" />
    <div className="skeleton h-24 w-full rounded-xl" />
    <div className="skeleton h-3 w-2/3" />
  </div>
);
