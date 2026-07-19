/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, UtensilsCrossed } from 'lucide-react';
import { motion } from 'motion/react';

export const NotFound: React.FC = () => {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-8 flex flex-col items-center justify-center min-h-[60vh]">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 15 }}
        className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center text-rose-500 shadow-sm"
      >
        <UtensilsCrossed className="w-10 h-10" />
      </motion.div>

      <div className="space-y-2">
        <span className="text-rose-500 font-mono text-xs font-bold uppercase tracking-widest">
          Error 404
        </span>
        <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
          Page Not Found
        </h1>
        <p className="text-slate-500 text-sm max-w-sm mx-auto font-light leading-relaxed">
          The table you are looking for does not exist, or this page has been moved. Let's guide you back to active listings.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <Link
          to="/"
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          Home
        </Link>
        <Link
          to="/restaurants"
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer transition-all"
        >
          <Compass className="w-3.5 h-3.5 text-rose-500" />
          Browse Directory
        </Link>
      </div>
    </div>
  );
};
