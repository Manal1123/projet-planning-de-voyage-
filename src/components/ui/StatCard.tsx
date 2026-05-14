import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  color?: 'indigo' | 'emerald' | 'amber' | 'blue' | 'violet' | 'cyan';
  trend?: 'up' | 'down';
  trendValue?: string;
}

const COLOR_MAP = {
  indigo: { color: '#C07A2F', bg: 'rgba(192,122,47,0.12)', border: 'rgba(192,122,47,0.22)' },
  cyan:   { color: '#C07A2F', bg: 'rgba(192,122,47,0.12)', border: 'rgba(192,122,47,0.22)' },
  emerald:{ color: '#10B981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
  amber:  { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  blue:   { color: '#3B82F6', bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.2)' },
  violet: { color: '#8B4513', bg: 'rgba(139,69,19,0.12)', border: 'rgba(139,69,19,0.20)' },
};

export const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, color = 'cyan', trend, trendValue }) => {
  const c = COLOR_MAP[color];
  return (
    <motion.div whileHover={{ y: -3 }} className="p-5 rounded-2xl glass-card relative overflow-hidden">
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-20 blur-xl" style={{ background: c.color }} />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium" style={{ color: 'rgba(44,31,14,0.6)' }}>{title}</p>
          {icon && (
            <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
              <span style={{ color: c.color }}>{icon}</span>
            </div>
          )}
        </div>
        <p className="text-2xl font-bold text-stone-800 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
        <div className="flex items-center gap-2">
          {subtitle && <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{subtitle}</p>}
          {trend && trendValue && (
            <div className={`flex items-center gap-0.5 text-xs font-medium ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
              {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trendValue}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
