/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Cpu, 
  CreditCard, 
  ShieldCheck, 
  GitBranch, 
  Key, 
  Coins, 
  HelpCircle,
  Smartphone,
  Globe,
  Database
} from 'lucide-react';

export const DocumentationPortal: React.FC = () => {
  const [activeSec, setActiveSec] = useState<'overview' | 'ai' | 'payments' | 'security' | 'tech'>('overview');

  const menuItems = [
    { id: 'overview', label: '1. Platform Overview', icon: BookOpen },
    { id: 'ai', label: '2. AI Cognitive Advisor', icon: Sparkles },
    { id: 'payments', label: '3. Multi-Channel Payments', icon: CreditCard },
    { id: 'security', label: '4. Tenant Isolation & Security', icon: ShieldCheck },
    { id: 'tech', label: '5. Tech Stack & Hosting', icon: Cpu },
  ];

  return (
    <div className="space-y-8">
      {/* Documentation Header */}
      <div className="border-b border-slate-100 pb-5">
        <h2 className="text-xl font-bold text-slate-950">Dalessh BusinessOS Documentation Portal</h2>
        <p className="text-xs text-slate-400">Interactive specification manual detailing architecture, AI cognitive operations, and payment networks.</p>
      </div>

      {/* Main Documentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side Navigation Menu */}
        <div className="lg:col-span-1 space-y-2">
          <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-2">
            Manual Chapters
          </span>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isSelected = activeSec === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSec(item.id as any)}
                  className={`w-full rounded-xl px-4 py-3 flex items-center gap-3 text-left text-xs transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-bold shadow-md'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 bg-white/40 border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick FAQ info callout card */}
          <div className="rounded-2xl border border-slate-200 bg-linear-to-b from-indigo-50/20 to-purple-50/20 p-4 space-y-3 mt-6">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Coins className="h-4 w-4 text-indigo-500" />
              <span>Cost-Zero Run Mode</span>
            </h4>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Every single module in Dalessh BusinessOS—including AI and mobile transactions—is built with custom offline simulator drivers to operate beautifully at zero active cost.
            </p>
          </div>
        </div>

        {/* Right Side Content Window */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-xs">
          
          {/* 1. PLATFORM OVERVIEW */}
          {activeSec === 'overview' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">CHAPTER 1</span>
                <h3 className="text-lg font-bold text-slate-900">What is Dalessh BusinessOS?</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Dalessh BusinessOS is an all-in-one, enterprise-grade business management suite engineered for modern service providers, digital agencies, and scaling B2B organizations. It acts as an isolated operational cockpit that consolidates fragmented commercial tools into a unified workspace.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-1.5">
                  <span className="text-xs font-bold text-slate-900">Multi-Tenant Isolation</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Instantly provision separate isolated workspace nodes (e.g. retail, technology, logistics) in local sandboxes without database leaks or collision.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-1.5">
                  <span className="text-xs font-bold text-slate-900">Integrated CRM Pipelines</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Track sales deal values, lead generation ratios, and client engagement history across intuitive Kanban state funnels.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-1.5">
                  <span className="text-xs font-bold text-slate-900">Asset & Stock Inventory</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Monitor warehouse stock volumes, price metrics, and triggers automatic alert flags on low-stock items.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-1.5">
                  <span className="text-xs font-bold text-slate-900">HR Ledger & Payroll</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Register corporate employees, define salary schedules, track active roles, and execute monthly bank payroll disbursements.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-950 text-slate-300 p-5 space-y-2 border border-slate-800">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono">B2B Core Logic</span>
                <p className="text-xs leading-relaxed">
                  By bundling CRM, scrum projects, HR ledgers, and billing networks, Dalessh BusinessOS eliminates software subscription bloat. No more paying separately for Salesforce, Jira, QuickBooks, and Slack.
                </p>
              </div>
            </div>
          )}

          {/* 2. AI COGNITIVE ADVISOR */}
          {activeSec === 'ai' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">CHAPTER 2</span>
                <h3 className="text-lg font-bold text-slate-900">The Cognitive Advisor & Gemini Core</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  The built-in cognitive assistant is powered directly by Google's industry-leading **Gemini 3.5 Flash** model. Unlike generic chatbots, the assistant is fully grounded in your tenant's active database statistics.
                </p>
              </div>

              {/* Cost and Key Answer Box */}
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 md:p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-indigo-600" />
                  <h4 className="text-xs font-bold text-slate-900">Zero Cost Setup & API Keys</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  If you do not have an active API key or want to avoid costs, the platform features a highly advanced **Simulation Fallback Engine**. 
                  It recognizes when the `GEMINI_API_KEY` is empty, intercepts queries, generates automated diagnostic reports based on your data, and displays them immediately—with **zero API fees and zero crashes**.
                </p>
                <div className="text-[11px] text-indigo-800 font-semibold leading-relaxed">
                  🚀 Ready for real AI? Getting an API Key is completely free on Google AI Studio. Simply grab your key and declare it in the platform secrets list to unlock live natural language analysis!
                </div>
              </div>

              {/* Data Grounding Diagram */}
              <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/40 space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Context Injection Protocol</span>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center text-[10px] font-bold font-mono">
                  <div className="bg-white border p-2.5 rounded-xl w-full">Tenant Data (CRM, Payroll, Inventory)</div>
                  <div className="text-slate-400">➡️</div>
                  <div className="bg-indigo-600 text-white p-2.5 rounded-xl w-full">Express server.ts (Security Shield)</div>
                  <div className="text-slate-400">➡️</div>
                  <div className="bg-slate-900 text-white p-2.5 rounded-xl w-full">Gemini 3.5 (Active Intelligence)</div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed pt-1.5">
                  Your tenant data stays strictly server-side. It is combined with system prompt instructions and sent directly to Gemini as contextual grounding, ensuring highly customized and secure answers.
                </p>
              </div>
            </div>
          )}

          {/* 3. MULTI-CHANNEL PAYMENTS */}
          {activeSec === 'payments' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">CHAPTER 3</span>
                <h3 className="text-lg font-bold text-slate-900">Multi-Channel Payment Gateways</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Invoicing features an integrated checkout portal called **Dalessh Gateway Checkout**, providing multi-channel global and regional financial network simulation.
                </p>
              </div>

              {/* Provider Breakdown */}
              <div className="space-y-3">
                {[
                  {
                    name: 'Stripe Card',
                    type: 'Global Network',
                    desc: 'Fully simulated 3D Secure checkout. Accepts test Visa/MasterCard card sequences. Card numbers starting with "4111" authorize successfully; other numbers fail for comprehensive error testing.',
                    color: 'border-indigo-100 bg-indigo-50/10 text-indigo-600'
                  },
                  {
                    name: 'PayPal API',
                    type: 'Global Wallet',
                    desc: 'Interactive checkout using your PayPal email identifier. Validates syntax requirements and updates invoices immediately to "Paid" upon customer authorization.',
                    color: 'border-blue-100 bg-blue-50/10 text-blue-600'
                  },
                  {
                    name: 'Safaricom M-Pesa',
                    type: 'East African Mobile Money',
                    desc: 'Simulates the modern M-Pesa STK Push API dispatch. Triggers a real-time push notification request on the client device. Mobile numbers ending in "9" simulate user cancel/pin-timeout, others succeed instantly.',
                    color: 'border-emerald-100 bg-emerald-50/10 text-emerald-600'
                  },
                  {
                    name: 'EcoCash Mobile',
                    type: 'Southern African Mobile Money',
                    desc: 'USSD interactive push checkout flow. Simulates direct network authorization commands. Mobile numbers ending in "9" simulate invalid credentials or insufficient wallet funds for complete client-side feedback.',
                    color: 'border-rose-100 bg-rose-50/10 text-rose-600'
                  },
                  {
                    name: 'MyWallet System',
                    type: 'Isolated Digital Cash',
                    desc: 'Our native, built-in digital wallet balance system. Users can transact directly with pre-funded digital cash ($25,000 balance standard, persistent across reloads via local storage). Uses a secure 4-digit PIN verification.',
                    color: 'border-slate-800 bg-slate-950 text-indigo-400'
                  }
                ].map((prov, i) => (
                  <div key={i} className={`border rounded-2xl p-4 flex flex-col md:flex-row justify-between gap-4 ${prov.name === 'MyWallet System' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 text-white-override">{prov.name}</span>
                        <span className={`text-[8px] font-bold uppercase px-1.5 py-0.2 rounded-sm ${prov.color}`}>{prov.type}</span>
                      </div>
                      <p className={`text-[11px] leading-relaxed ${prov.name === 'MyWallet System' ? 'text-slate-400' : 'text-slate-500'}`}>{prov.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* How to wire real payments */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Smartphone className="h-4.5 w-4.5 text-slate-500" />
                  <span>Wiring Up Real Transactions</span>
                </span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Our payment buttons are isolated inside `src/components/dashboard/InvoicingModule.tsx`. To replace our simulator drivers with actual, live financial webhooks, you can easily insert Stripe's Elements SDK or PayPal's Developer SDK within the standard react handlers. No database reconstruction is required!
                </p>
              </div>
            </div>
          )}

          {/* 4. TENANT ISOLATION & SECURITY */}
          {activeSec === 'security' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">CHAPTER 4</span>
                <h3 className="text-lg font-bold text-slate-900">Enterprise Multi-Tenancy Architecture</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Dalessh BusinessOS enforces architectural data isolation between separate customer companies (SaaS Tenants) at every layer. This prevents leaks, unauthorized access, and maintains clean data states.
                </p>
              </div>

              {/* Key Features of Tenancy */}
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Database className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-900">Isolated Local Sandboxes</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      All created customers, payroll ledgers, inventory stock items, and projects are grouped securely under their unique tenant ID, keeping operations isolated.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Globe className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-900">Unique Corporate Subdomains</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Every new SaaS tenant you provision receives an automatically mapped virtual subdomain (e.g. `yourcompany.dalessh.com`) which displays on the corporate portal header.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-900">Role-Based Access (RBAC)</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      The application supports clear team roles (e.g. Owner, Administrator, Accountant, Project Lead) to regulate editing and critical payment execution rights.
                    </p>
                  </div>
                </div>
              </div>

              {/* Security Advisory */}
              <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 space-y-1.5 text-white">
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest">Isolate Active</span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  During demonstration, switching workspaces via the Tenant Selector dropdown instantly re-renders the entire database context in less than 20 milliseconds, demonstrating robust database isolation performance.
                </p>
              </div>
            </div>
          )}

          {/* 5. TECH STACK & HOSTING */}
          {activeSec === 'tech' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">CHAPTER 5</span>
                <h3 className="text-lg font-bold text-slate-900">Modern Tech Stack & Hosting</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  The application is built on top of high-performance development technologies to ensure lightweight loads, perfect responsiveness, and beautiful animations.
                </p>
              </div>

              {/* Technologies */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 p-4 space-y-1 bg-slate-50/40">
                  <span className="text-xs font-bold text-slate-900">Client UI Framework</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">React 18 paired with TypeScript, ensuring strict typing, state modularity, and smooth user flow.</p>
                </div>
                <div className="rounded-2xl border border-slate-100 p-4 space-y-1 bg-slate-50/40">
                  <span className="text-xs font-bold text-slate-900">Responsive Styling</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Tailwind CSS utility classes for lightweight, fluid layouts compatible across small phones and widescreen monitors.</p>
                </div>
                <div className="rounded-2xl border border-slate-100 p-4 space-y-1 bg-slate-50/40">
                  <span className="text-xs font-bold text-slate-900">Server Architecture</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Express.js API routing to execute secure data transactions and handle server-side Gemini integrations.</p>
                </div>
                <div className="rounded-2xl border border-slate-100 p-4 space-y-1 bg-slate-50/40">
                  <span className="text-xs font-bold text-slate-900">Fluid Animations</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Motion/React (formerly Framer Motion) powering interactive micro-interactions and route switching.</p>
                </div>
              </div>

              {/* Hosting Section */}
              <div className="border border-slate-200 rounded-2xl bg-indigo-50/30 p-4 space-y-2">
                <span className="text-xs font-bold text-indigo-600">Hosting and Demonstration Info</span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  The application is securely hosted in **Google Cloud Run** containers. 
                  Every save automatically compiles the latest code, making your live demo link accessible to anyone in the world instantly! 
                  Since the application is server-supported, viewers can interact with it and provision custom workspaces concurrently.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
