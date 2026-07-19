/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const RestaurantCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col h-full animate-pulse">
      <div className="h-48 w-full bg-slate-100" />
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="h-4 w-1/4 bg-slate-100 rounded-md" />
          <div className="h-5 w-3/4 bg-slate-100 rounded-md" />
          <div className="h-3 w-5/6 bg-slate-100 rounded-md" />
        </div>
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="h-3.5 w-1/3 bg-slate-100 rounded-md" />
          <div className="h-3.5 w-1/4 bg-slate-100 rounded-md" />
        </div>
      </div>
    </div>
  );
};

export const RestaurantGridSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 4 }).map((_, idx) => (
        <RestaurantCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export const RestaurantDetailSkeleton: React.FC = () => {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Breadcrumb line */}
      <div className="h-4 w-1/3 bg-slate-100 rounded-md" />

      {/* Hero profile section */}
      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 h-[320px]">
        <div className="lg:col-span-5 bg-slate-100 h-full" />
        <div className="p-8 lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="h-5 w-16 bg-slate-100 rounded-full" />
              <div className="h-5 w-20 bg-slate-100 rounded-full" />
            </div>
            <div className="h-8 w-2/3 bg-slate-100 rounded-md" />
            <div className="h-4 w-1/2 bg-slate-100 rounded-md" />
          </div>
          <div className="grid grid-cols-3 gap-3 pt-6 border-t border-slate-100">
            <div className="h-10 bg-slate-50 rounded-xl" />
            <div className="h-10 bg-slate-50 rounded-xl" />
            <div className="h-10 bg-slate-50 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 h-[180px]" />
          <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 h-[200px]" />
        </div>
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 h-[340px]" />
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-6 h-[340px]" />
      </div>
    </div>
  );
};
