/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <nav className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
      <Link 
        to="/" 
        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
      </Link>
      
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          {item.to ? (
            <Link 
              to={item.to} 
              className="text-slate-500 hover:text-slate-800 transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-800 font-semibold select-none truncate max-w-[160px] sm:max-w-xs">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
