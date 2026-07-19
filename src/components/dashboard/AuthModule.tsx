/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Lock, Mail, Building, Users, Check, Sparkles, ArrowRight, Server, Key, Landmark } from 'lucide-react';
import { SubscriptionPlan } from '../../types';

export const AuthModule: React.FC = () => {
  const { login, register } = useBusinessOS();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Chief Operations Officer');
  const [tenantName, setTenantName] = useState('');
  const [industry, setIndustry] = useState('E-commerce & Retail');
  const [plan, setPlan] = useState<SubscriptionPlan>('Pro');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (!res.success) {
          setError(res.error || 'Invalid credentials');
        }
      } else {
        const res = await register(
          email,
          password,
          name,
          role,
          tenantName || undefined,
          industry,
          plan
        );
        if (!res.success) {
          setError(res.error || 'Registration failed');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setIsLogin(true);
    setEmail('admin@dalessh.com');
    setPassword('password123');
    setError(null);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Visual Feature Sidebar Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-slate-950 p-12 text-white flex-col justify-between relative overflow-hidden">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"></div>

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-black text-white text-base tracking-tighter select-none shadow-lg shadow-indigo-500/20">
              D
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              Dalessh BusinessOS
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-400">Enterprise Tenant & Operations Suite</p>
        </div>

        <div className="relative z-10 space-y-6 my-12">
          <h2 className="text-2xl font-black tracking-tight leading-snug">
            Real-time multi-tenant database & operational hubs
          </h2>
          
          <div className="space-y-4">
            <div className="flex gap-3.5 items-start">
              <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-2 text-indigo-400 shrink-0 mt-0.5">
                <Server className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-100">Isolated Tenant Node Architecture</h4>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Every company is provisioned with sandboxed operational tables, isolating workflows, CRM logs, and audit trails.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-2 text-indigo-400 shrink-0 mt-0.5">
                <Landmark className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-100">Integrated Financial Ledger</h4>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Generate secure PDF-ready invoices, adjust physical items in real-time, and trigger state-safe payroll.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <div className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 p-2 text-indigo-400 shrink-0 mt-0.5">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-100">Cognitive AI Executive Advisory</h4>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Gemini-powered business analyst ready to review payrolls, write letters, and draft pipeline predictions.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-slate-900 flex items-center justify-between text-[10px] text-slate-500 font-semibold font-mono">
          <span>SECURE PROTOCOL V1.2</span>
          <span>© 2026 DALESSH INC.</span>
        </div>
      </div>

      {/* Main Form Area */}
      <div className="flex items-center justify-center p-6 sm:p-12 lg:col-span-7">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2 text-center lg:text-left">
            <div className="flex lg:hidden items-center justify-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-black text-white text-sm">
                D
              </div>
              <span className="font-extrabold text-base tracking-tight text-slate-950">Dalessh BusinessOS</span>
            </div>
            
            <h1 className="text-xl font-black text-slate-950 tracking-tight">
              {isLogin ? 'Welcome back to BusinessOS' : 'Provision secure company node'}
            </h1>
            <p className="text-xs text-slate-400 font-semibold">
              {isLogin 
                ? 'Enter your credentials to enter your isolated operations hub.' 
                : 'Define your business parameters and system architect details.'}
            </p>
          </div>

          {/* Quick seeded login notice */}
          {isLogin && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-indigo-950">
                <Key className="h-4 w-4 text-indigo-600" />
                <span>Quick Seeded Developer Login</span>
              </div>
              <p className="text-[10px] text-indigo-900 leading-relaxed font-semibold">
                Use the pre-seeded admin credentials to load demo retail pipelines, projects, custom low-code triggers, and team rosters instantly.
              </p>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="text-[10px] text-indigo-600 font-black hover:underline flex items-center gap-1 cursor-pointer"
              >
                Autofill seed credentials <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-xs font-semibold text-rose-600 flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="popLayout">
              {/* Registration Specific Fields */}
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Sarah Connor"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Role</label>
                      <input
                        type="text"
                        required
                        placeholder="Chief Operations Officer"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Building className="h-3 w-3" />
                      <span>New Tenant Workspace Name (Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Cyberdyne Systems (leaves empty to join Seed Workspace)"
                      value={tenantName}
                      onChange={(e) => setTenantName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  {tenantName && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Industry Verticals</label>
                        <select
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                        >
                          <option value="E-commerce & Retail">E-commerce & Retail</option>
                          <option value="SaaS & Enterprise Technology">SaaS & Enterprise Technology</option>
                          <option value="Logistics & Warehousing">Logistics & Warehousing</option>
                          <option value="Healthcare & Life Sciences">Healthcare & Life Sciences</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Initial Tier</label>
                        <select
                          value={plan}
                          onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                        >
                          <option value="Free">Free ($0)</option>
                          <option value="Pro">Pro ($79)</option>
                          <option value="Enterprise">Enterprise ($249)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Mail className="h-3 w-3" />
                <span>Work Email</span>
              </label>
              <input
                type="email"
                required
                placeholder="sarah@dalessh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Lock className="h-3 w-3" />
                <span>System Password</span>
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/10 hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 mt-6 active:scale-[0.99] disabled:opacity-75 cursor-pointer"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>{isLogin ? 'Enter Workspace' : 'Build & Deploy Node'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
            >
              {isLogin ? "Don't have a workspace? Deploy one now" : 'Already have credentials? Sign in here'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
