/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BusinessOSProvider, useBusinessOS } from './context/BusinessOSContext';
import { WorkspaceLayout } from './components/dashboard/WorkspaceLayout';
import { AuthModule } from './components/dashboard/AuthModule';

function MainAppContent() {
  const { user, isLoading } = useBusinessOS();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-500 font-bold tracking-wider uppercase animate-pulse">
            Loading Isolated Workspace...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthModule />;
  }

  return <WorkspaceLayout />;
}

export default function App() {
  return (
    <BusinessOSProvider>
      <div className="flex flex-col min-h-screen bg-slate-50/50 selection:bg-indigo-600 selection:text-white antialiased font-sans">
        <MainAppContent />
      </div>
    </BusinessOSProvider>
  );
}

