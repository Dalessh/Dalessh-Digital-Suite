/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Package,
  Landmark,
  Briefcase,
  Calendar,
  Sparkles,
  Building,
  Radio,
  Menu,
  ChevronDown,
  Globe,
  CircleDot,
  User,
  LogOut,
  BookOpen
} from 'lucide-react';

// Import All Completed Business Modules
import { OverviewDashboard } from './OverviewDashboard';
import { CRMModule } from './CRMModule';
import { InvoicingModule } from './InvoicingModule';
import { InventoryModule } from './InventoryModule';
import { HRModule } from './HRModule';
import { ProjectsModule } from './ProjectsModule';
import { CalendarModule } from './CalendarModule';
import { AIAdvisorModule } from './AIAdvisorModule';
import { SaaSHubModule } from './SaaSHubModule';
import { AdminModule } from './AdminModule';
import { DocumentationPortal } from './DocumentationPortal';

export const WorkspaceLayout: React.FC = () => {
  const { user, tenants, currentTenant, selectTenant, isLoading, tenantData, logout } = useBusinessOS();
  const [activeTab, setActiveTab] = useState('overview');
  const [showTenantDropdown, setShowTenantDropdown] = useState(false);

  const activeUser = user || {
    name: 'Sarah Connor',
    role: 'Chief Operations Officer',
    email: 'sarah@dalessh.com'
  };

  const userInitials = activeUser.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2) || 'SC';


  const tabs = [
    { id: 'overview', name: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'crm', name: 'CRM Pipelines', icon: Users },
    { id: 'invoicing', name: 'Invoices & Stripe', icon: CreditCard },
    { id: 'inventory', name: 'Asset Inventory', icon: Package },
    { id: 'hr', name: 'HR & Payroll Ledger', icon: Landmark },
    { id: 'projects', name: 'Scrum Projects', icon: Briefcase },
    { id: 'calendar', name: 'Time Scheduler', icon: Calendar },
    { id: 'ai', name: 'Cognitive Advisor', icon: Sparkles, highlight: true },
    { id: 'subscription', name: 'SaaS Hub License', icon: Building },
    { id: 'automation', name: 'Automation Hub', icon: Radio },
    { id: 'documentation', name: 'Platform Manual', icon: BookOpen }
  ];

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewDashboard setActiveTab={setActiveTab} />;
      case 'crm':
        return <CRMModule />;
      case 'invoicing':
        return <InvoicingModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'hr':
        return <HRModule />;
      case 'projects':
        return <ProjectsModule />;
      case 'calendar':
        return <CalendarModule />;
      case 'ai':
        return <AIAdvisorModule />;
      case 'subscription':
        return <SaaSHubModule />;
      case 'automation':
        return <AdminModule />;
      case 'documentation':
        return <DocumentationPortal />;
      default:
        return <OverviewDashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col lg:flex-row text-slate-800">
      {/* ==========================================
          LEFT DRAWER SIDEBAR NAVIGATION
          ========================================== */}
      <aside className="w-full lg:w-64 bg-slate-900 text-slate-300 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800 shrink-0">
        
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-indigo-600 flex items-center justify-center border border-indigo-400/20 shadow-md">
              <span className="font-sans font-black text-white text-sm">B</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight leading-none">BusinessOS</h1>
              <span className="text-[10px] text-slate-400 font-semibold">Dalessh Digital Suite</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[9px] font-bold text-indigo-400 border border-indigo-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span>v1.2</span>
          </div>
        </div>

        {/* Dynamic Tenant Workspace Selector */}
        <div className="p-4 border-b border-slate-800/60 relative">
          <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-1">
            Isolated Workspace Node
          </span>
          
          <button
            onClick={() => setShowTenantDropdown(!showTenantDropdown)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 flex items-center justify-between text-left hover:border-indigo-500/40 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`h-6 w-6 rounded-md bg-gradient-to-tr ${currentTenant?.logoColor || 'from-indigo-500 to-purple-600'} shrink-0`} />
              <div className="truncate">
                <span className="block text-xs font-bold text-white truncate leading-tight">
                  {currentTenant?.name}
                </span>
                <span className="block text-[9px] font-mono text-indigo-400 font-medium truncate">
                  {currentTenant?.domain}
                </span>
              </div>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
          </button>

          {/* Selector Dropdown List */}
          <AnimatePresence>
            {showTenantDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowTenantDropdown(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute left-4 right-4 mt-1.5 z-20 bg-slate-950 border border-slate-800 rounded-2xl shadow-xl overflow-hidden p-1.5 space-y-1"
                >
                  {tenants.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        selectTenant(t.id);
                        setShowTenantDropdown(false);
                      }}
                      className={`w-full rounded-xl p-2 flex items-center justify-between text-left transition-colors ${
                        currentTenant?.id === t.id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-900 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`h-5 w-5 rounded-md bg-gradient-to-tr ${t.logoColor} shrink-0`} />
                        <div className="truncate">
                          <span className="block text-xs font-bold leading-tight truncate">{t.name}</span>
                          <span className={`block text-[9px] font-mono truncate ${currentTenant?.id === t.id ? 'text-indigo-200' : 'text-slate-500'}`}>
                            {t.domain}
                          </span>
                        </div>
                      </div>
                      
                      <span className={`text-[8px] font-black rounded-sm px-1.5 py-0.2 uppercase shrink-0 ${
                        currentTenant?.id === t.id
                          ? 'bg-indigo-700 text-indigo-200'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {t.plan}
                      </span>
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto max-h-[380px] lg:max-h-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full rounded-xl px-3.5 py-2.5 flex items-center justify-between text-left transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`h-4.5 w-4.5 shrink-0 ${isSelected ? 'text-white' : tab.highlight ? 'text-indigo-400 animate-pulse' : 'text-slate-400'}`} />
                  <span className="text-xs truncate">{tab.name}</span>
                </div>

                {tab.highlight && !isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer info showing client parameters */}
        <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 font-sans space-y-1.5 select-none bg-slate-950/20">
          <div className="flex justify-between items-center">
            <span>SaaS License:</span>
            <span className="text-indigo-400 font-bold uppercase">{currentTenant?.plan}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Node Status:</span>
            <span className="text-emerald-500 font-bold flex items-center gap-1">
              <CircleDot className="h-2.5 w-2.5" />
              <span>ISOLATE ACTIVE</span>
            </span>
          </div>
        </div>
      </aside>

      {/* ==========================================
          RIGHT CONTENT WINDOW FRAME
          ========================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 shadow-3xs z-10">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-500">Corporate Portal:</span>
            <span className="text-xs font-mono font-bold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg px-2 py-0.5">
              {currentTenant?.domain}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <span className="block text-xs font-bold text-slate-800">{activeUser.name}</span>
              <span className="block text-[10px] text-slate-400 font-semibold">{activeUser.role}</span>
            </div>
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 border border-indigo-200 shadow-sm flex items-center justify-center font-black text-white text-xs select-none">
              {userInitials}
            </div>
            
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-rose-600 transition-all cursor-pointer active:scale-95"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        {/* Primary Page Content Area */}
        <main className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
              <p className="text-xs text-slate-400 font-medium">Restructuring database tenants isolates safely...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + (currentTenant?.id || '')}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {renderActiveModule()}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
};
