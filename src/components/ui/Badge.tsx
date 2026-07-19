/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'cuisine' | 'price' | 'default';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const baseClasses = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors';
  
  let variantClasses = 'bg-slate-100 text-slate-800 border border-slate-200';
  if (variant === 'cuisine') {
    variantClasses = 'bg-rose-50 text-rose-600 border border-rose-100';
  } else if (variant === 'price') {
    variantClasses = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
  }

  return (
    <span className={`${baseClasses} ${variantClasses} ${className}`}>
      {children}
    </span>
  );
};
