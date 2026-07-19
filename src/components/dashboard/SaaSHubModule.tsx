/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, Check, Sparkles, Building, Landmark, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { SubscriptionPlan } from '../../types';

export const SaaSHubModule: React.FC = () => {
  const { currentTenant, updateTenantPlan, registerTenant } = useBusinessOS();
  const [showReg, setShowReg] = useState(false);
  const [showCheckout, setShowCheckout] = useState<SubscriptionPlan | null>(null);

  // New Workspace form states
  const [tenantName, setTenantName] = useState('');
  const [tenantInd, setTenantInd] = useState('E-commerce & Retail');
  const [tenantPlan, setTenantPlan] = useState<SubscriptionPlan>('Pro');

  // Checkout form states
  const [cardNo, setCardNo] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState<'idle' | 'processing' | 'success'>('idle');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName) return;

    registerTenant(tenantName, tenantInd, tenantPlan);
    setTenantName('');
    setShowReg(false);
  };

  const handleUpgrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCheckout) return;

    setCheckoutStatus('processing');
    setTimeout(() => {
      setCheckoutStatus('success');
      setTimeout(() => {
        if (currentTenant) {
          updateTenantPlan(currentTenant.id, showCheckout);
        }
        setCheckoutStatus('idle');
        setShowCheckout(null);
        setCardNo('');
      }, 1500);
    }, 2000);
  };

  const tiers = [
    {
      name: 'Free' as SubscriptionPlan,
      price: '$0',
      period: 'Forever',
      desc: 'Ideal for small startups, independent contractors, or transient project managers.',
      features: [
        'Single Isolated Workspace',
        'Max 5 CRM Customers',
        'Basic Invoice Drafting',
        'Local SQLite Fallback',
        'Standard Community Support'
      ],
      colors: 'border-slate-100 bg-white shadow-2xs'
    },
    {
      name: 'Pro' as SubscriptionPlan,
      price: '$79',
      period: 'Tenant / Month',
      desc: 'The complete Operating System for scaling organizations and active sales pipelines.',
      features: [
        'Advanced CRM pipelines & conversions',
        'Unlimited Invoicing with Stripe Secure',
        'Real-time low-stock inventory telemetry',
        'Onboard up to 50 employees & full Payroll',
        'Gemini 3.5 AI Executive Assistant',
        'Custom subdomains (.dalessh.com)'
      ],
      colors: 'border-indigo-200 bg-indigo-50/10 shadow-indigo-100/10 ring-2 ring-indigo-600 ring-offset-2'
    },
    {
      name: 'Enterprise' as SubscriptionPlan,
      price: '$249',
      period: 'Tenant / Month',
      desc: 'High-volume commercial licenses matching Salesforce and HubSpot capabilities.',
      features: [
        'Everything in Professional package',
        'Unlimited employees & complex R&D sprints',
        'Custom API versioning access',
        'Full compliance security audit telemetry',
        '99.9% uptime Service SLAs',
        'Dedicated Solutions Architect support'
      ],
      colors: 'border-slate-800 bg-slate-900 text-white shadow-xl relative'
    }
  ];

  return (
    <div className="space-y-8">
      {/* SaaS Hub Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh BusinessOS SaaS Management</h2>
          <p className="text-xs text-slate-400">Scale subscription tiers, register secure isolated company nodes, and simulate b2b checks</p>
        </div>

        <button
          onClick={() => setShowReg(true)}
          className="flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
        >
          <Building className="h-4 w-4" />
          <span>Provision New SaaS Node</span>
        </button>
      </div>

      {/* Subscription Pricing Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {tiers.map((t) => {
          const isActive = currentTenant?.plan === t.name;

          return (
            <div key={t.name} className={`rounded-3xl border p-6 flex flex-col justify-between ${t.colors}`}>
              {t.name === 'Pro' && (
                <div className="absolute top-0 right-6 -translate-y-1/2 bg-indigo-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                  <span>Popular SaaS Choice</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold">{t.name} Plan</h3>
                  <p className={`text-xs ${t.name === 'Enterprise' ? 'text-slate-400' : 'text-slate-500'}`}>{t.desc}</p>
                </div>

                <div className="pt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-black">{t.price}</span>
                  <span className={`text-xs font-semibold ${t.name === 'Enterprise' ? 'text-slate-400' : 'text-slate-500'}`}>/ {t.period}</span>
                </div>

                {/* Features Checklist */}
                <div className="space-y-2.5 pt-4 border-t border-slate-100/50">
                  {t.features.map((f, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-xs font-medium">
                      <div className={`rounded-full p-0.5 shrink-0 ${t.name === 'Enterprise' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                        <Check className="h-3.5 w-3.5" />
                      </div>
                      <span className={t.name === 'Enterprise' ? 'text-slate-300' : 'text-slate-700'}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6">
                {isActive ? (
                  <div className="w-full rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 py-2.5 text-center text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Active License</span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      if (t.name === 'Free') {
                        updateTenantPlan(currentTenant?.id || '', 'Free');
                      } else {
                        setShowCheckout(t.name);
                        setCheckoutStatus('idle');
                      }
                    }}
                    className={`w-full rounded-xl py-2.5 text-xs font-bold transition-all ${
                      t.name === 'Enterprise'
                        ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                        : 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {t.name === 'Free' ? 'Downgrade License' : `License for ${t.price}/mo`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ==========================================
          NEW TENANT REGISTRATION MODAL
          ========================================== */}
      {showReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowReg(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Provision New SaaS Node</h3>

            <form onSubmit={handleRegister} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Business / Node Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Biotech"
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Industry</label>
                  <select
                    value={tenantInd}
                    onChange={(e) => setTenantInd(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="E-commerce & Retail">E-commerce & Retail</option>
                    <option value="SaaS & Enterprise Technology">SaaS & Enterprise Technology</option>
                    <option value="Biotech & Healthcare">Biotech & Healthcare</option>
                    <option value="Logistics & Warehousing">Logistics & Warehousing</option>
                    <option value="Finance & Venture Assets">Finance & Venture Assets</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subscription Tier</label>
                  <select
                    value={tenantPlan}
                    onChange={(e) => setTenantPlan(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="Free">Free</option>
                    <option value="Pro">Pro (Popular)</option>
                    <option value="Enterprise">Enterprise</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 text-[11px] leading-relaxed text-emerald-800">
                Registering this node provisions complete data isolates in `localStorage`. 
                You will instantly enter the new business dashboard.
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowReg(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Provision Node
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          UPGRADE LICENSING STRIPE CHECKOUT MODAL
          ========================================== */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-slate-950 text-white p-6 shadow-2xl border border-slate-800 relative"
            >
              <button
                onClick={() => setShowCheckout(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
                <div className="rounded-xl bg-indigo-500/10 px-2.5 py-2 text-indigo-400 border border-indigo-500/20">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Stripe License Purchase</h3>
                  <p className="text-[10px] text-slate-400">Secure B2B Payment Authorization</p>
                </div>
              </div>

              {checkoutStatus === 'idle' && (
                <form onSubmit={handleUpgrade} className="mt-4 space-y-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">License Upgrading</span>
                      <h4 className="text-sm font-bold text-slate-200 mt-0.5">{showCheckout} Plan Subscription</h4>
                    </div>
                    <span className="text-2xl font-black text-indigo-400">
                      {showCheckout === 'Pro' ? '$79' : '$249'}<span className="text-xs text-slate-400">/mo</span>
                    </span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Test Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4111 2222 3333 4444 (Test)"
                      value={cardNo}
                      onChange={(e) => setCardNo(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono tracking-widest text-center"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={cardNo.length < 16}
                      className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 disabled:opacity-40 transition-all flex items-center justify-center gap-1"
                    >
                      <span>Purchase License Upgrade</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}

              {checkoutStatus === 'processing' && (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-indigo-500" />
                  <div className="text-center space-y-1">
                    <h4 className="text-xs font-bold text-slate-200">Processing Checkout Authorization...</h4>
                    <p className="text-[10px] text-slate-400">Communicating with tokenized merchant endpoints</p>
                  </div>
                </div>
              )}

              {checkoutStatus === 'success' && (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40 animate-pulse">
                    <Check className="h-6 w-6" />
                  </div>
                  <div className="text-center space-y-1">
                    <h4 className="text-xs font-bold text-emerald-400">License Upgraded Successfully!</h4>
                    <p className="text-[10px] text-slate-400">SaaS node has been authorized for complete {showCheckout} package.</p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
