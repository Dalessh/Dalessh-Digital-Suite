/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion } from 'motion/react';
import { TrendingUp, Users, DollarSign, Package, AlertTriangle, Briefcase, Activity, Sparkles, ArrowRight } from 'lucide-react';

export const OverviewDashboard: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { currentTenant, tenantData } = useBusinessOS();

  // Metrics calculations
  const totalRevenue = tenantData.invoices
    .filter(i => i.status === 'Paid')
    .reduce((sum, i) => sum + i.total, 0);

  const pendingRevenue = tenantData.invoices
    .filter(i => i.status === 'Pending')
    .reduce((sum, i) => sum + i.total, 0);

  const overdueRevenue = tenantData.invoices
    .filter(i => i.status === 'Overdue')
    .reduce((sum, i) => sum + i.total, 0);

  const totalLeadsValue = tenantData.leads
    .filter(l => l.stage !== 'Won' && l.stage !== 'Lost')
    .reduce((sum, l) => sum + l.value, 0);

  const lowStockItems = tenantData.inventory.filter(item => item.quantity <= item.minStock);
  const activeProjects = tenantData.projects.filter(p => p.status !== 'Completed');
  const monthlyPayroll = tenantData.employees.reduce((sum, e) => sum + e.salary, 0);

  // Custom Animated Area Chart Data Points (Normalized to Fit in SVG viewport 0-100 x 0-100)
  // Let's draw a beautiful curve of revenue progress over the last 6 months
  const chartPoints = [
    { month: 'Jan', val: totalRevenue * 0.4 },
    { month: 'Feb', val: totalRevenue * 0.55 },
    { month: 'Mar', val: totalRevenue * 0.48 },
    { month: 'Apr', val: totalRevenue * 0.75 },
    { month: 'May', val: totalRevenue * 0.9 },
    { month: 'Jun', val: totalRevenue }
  ];

  const maxVal = Math.max(...chartPoints.map(p => p.val), 1000);
  const svgPoints = chartPoints.map((p, idx) => {
    const x = (idx / (chartPoints.length - 1)) * 340 + 30; // Scale to fit width 400
    const y = 160 - (p.val / maxVal) * 110; // Scale to fit height 200
    return { x, y, label: p.month, val: p.val };
  });

  const pathD = `M ${svgPoints[0].x} 160 ` + svgPoints.map(p => `L ${p.x} ${p.y}`).join(' ') + ` L ${svgPoints[svgPoints.length - 1].x} 160 Z`;
  const strokeD = svgPoints.map((p, idx) => (idx === 0 ? `M` : `L`) + ` ${p.x} ${p.y}`).join(' ');

  // Lead Funnel Chart data
  const stages = ['Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won'];
  const stageCounts = stages.map(st => ({
    stage: st,
    count: tenantData.leads.filter(l => l.stage === st).length
  }));
  const maxStageCount = Math.max(...stageCounts.map(s => s.count), 1);

  return (
    <div className="space-y-8">
      {/* Premium Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-radial from-slate-900 via-slate-950 to-black p-8 text-white shadow-2xl border border-slate-800/80">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 -mb-10 h-60 w-60 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20 backdrop-blur-md">
              <Sparkles className="h-3 w-3 animate-pulse" />
              <span>Dalessh Business Intelligence Active</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent sm:text-4xl">
              Welcome to {currentTenant?.name}
            </h1>
            <p className="text-sm text-slate-400 max-w-xl">
              Your comprehensive SaaS platform has centralized real-time operational flows. Swap workspaces, query the AI advisor, or adjust automation rules in seconds.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('ai')}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Query AI Advisor</span>
            </button>
            <button
              onClick={() => setActiveTab('subscription')}
              className="flex items-center gap-2 rounded-xl bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-slate-200 border border-slate-700/60 hover:bg-slate-700 transition-all active:scale-[0.98]"
            >
              <span>Manage Subscription</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-100 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sales (Paid)</span>
            <div className="rounded-xl bg-indigo-50 px-2.5 py-2.5 text-indigo-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">${totalRevenue.toLocaleString()}</span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">+14.2%</span>
              <span className="text-[11px] text-slate-400 font-medium">vs last month</span>
            </div>
          </div>
        </motion.div>

        {/* KPI 2 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-100 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pipeline Lead Value</span>
            <div className="rounded-xl bg-amber-50 px-2.5 py-2.5 text-amber-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">${totalLeadsValue.toLocaleString()}</span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md">
                {tenantData.leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length} Active Leads
              </span>
              <span className="text-[11px] text-slate-400 font-medium">in funnel</span>
            </div>
          </div>
        </motion.div>

        {/* KPI 3 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-100 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Inventory Health</span>
            <div className={`rounded-xl px-2.5 py-2.5 ${lowStockItems.length > 0 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-emerald-50 text-emerald-600'}`}>
              <Package className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">{tenantData.inventory.length} SKUs</span>
            <div className="mt-1 flex items-center gap-1.5">
              {lowStockItems.length > 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-md">
                  <AlertTriangle className="h-3 w-3" />
                  {lowStockItems.length} low stock
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">Stock Optimal</span>
              )}
            </div>
          </div>
        </motion.div>

        {/* KPI 4 */}
        <motion.div
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-100 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Monthly Payroll</span>
            <div className="rounded-xl bg-purple-50 px-2.5 py-2.5 text-purple-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">${monthlyPayroll.toLocaleString()}</span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-md">
                {tenantData.employees.length} Staff Members
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Bento Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Animated Custom Area Chart for Revenue Trend */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Revenue Velocity Projection</h3>
              <p className="text-xs text-slate-400">Total volume progress leading to active period</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 p-1">
              <span className="rounded-md bg-white px-2 py-1 text-xs font-medium text-slate-600 shadow-xs">H1 2026</span>
              <span className="px-2 py-1 text-xs font-medium text-slate-400">Monthly</span>
            </div>
          </div>

          <div className="mt-6 relative h-56 w-full">
            {/* SVG custom graph with Framer Motion entry animations */}
            <svg viewBox="0 0 400 200" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid lines */}
              <line x1="30" y1="50" x2="370" y2="50" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="105" x2="370" y2="105" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="160" x2="370" y2="160" stroke="#e2e8f0" strokeWidth="1.5" />

              {/* Area path with motion */}
              <motion.path
                initial={{ opacity: 0, d: `M 30 160 L 100 160 L 170 160 L 240 160 L 310 160 L 370 160 Z` }}
                animate={{ opacity: 1, d: pathD }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                fill="url(#chartGrad)"
              />

              {/* Stroke line with motion */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
                d={strokeD}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Data circles & tooltips */}
              {svgPoints.map((pt, idx) => (
                <g key={idx} className="group">
                  <motion.circle
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: idx * 0.15 + 0.5, type: 'spring' }}
                    cx={pt.x}
                    cy={pt.y}
                    r="5.5"
                    fill="#ffffff"
                    stroke="#4f46e5"
                    strokeWidth="3"
                    className="cursor-pointer hover:r-[7.5] transition-all"
                  />
                  
                  {/* Tooltip on hover */}
                  <rect
                    x={pt.x - 30}
                    y={pt.y - 32}
                    width="60"
                    height="20"
                    rx="6"
                    fill="#0f172a"
                    className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 18}
                    fill="#ffffff"
                    fontSize="9.5"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-sans"
                  >
                    ${Math.round(pt.val / 1000)}k
                  </text>

                  {/* X Axis Label */}
                  <text
                    x={pt.x}
                    y="180"
                    fill="#94a3b8"
                    fontSize="10.5"
                    fontWeight="500"
                    textAnchor="middle"
                    className="font-sans"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Lead Funnel Bar Chart */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs lg:col-span-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Sales Lead Conversion Funnel</h3>
            <p className="text-xs text-slate-400">Total pipeline leads broken down by system status</p>
          </div>

          <div className="mt-8 space-y-4">
            {stageCounts.map((s, idx) => {
              const percent = (s.count / maxStageCount) * 100;
              const colors = [
                'bg-indigo-500',
                'bg-blue-500',
                'bg-purple-500',
                'bg-amber-500',
                'bg-emerald-500'
              ];
              const textColors = [
                'text-indigo-600 bg-indigo-50',
                'text-blue-600 bg-blue-50',
                'text-purple-600 bg-purple-50',
                'text-amber-600 bg-amber-50',
                'text-emerald-600 bg-emerald-50'
              ];

              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">{s.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-medium">{s.count} lead{s.count !== 1 ? 's' : ''}</span>
                      <span className={`px-1.5 py-0.2 rounded-md ${textColors[idx]}`}>
                        {Math.round(percent)}%
                      </span>
                    </div>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="h-2.5 w-full rounded-full bg-slate-50 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 1, delay: idx * 0.1, ease: 'easeOut' }}
                      className={`h-full rounded-full ${colors[idx]}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: Operations Summary & Notifications */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Urgent Warnings & Notifications */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Activity className="h-5 w-5 text-indigo-500" />
              <span>Real-time Operational Signals</span>
            </h3>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600">Active</span>
          </div>

          <div className="mt-4 space-y-3 max-h-56 overflow-y-auto pr-1">
            {pendingRevenue > 0 && (
              <div className="flex gap-3 rounded-xl bg-amber-50/50 p-3.5 border border-amber-100/50">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-800">Pending Invoices Alert</h4>
                  <p className="text-[11px] text-amber-700/80 mt-0.5">
                    There are {tenantData.invoices.filter(i => i.status === 'Pending').length} invoices awaiting customer payment with total value of <strong>${pendingRevenue.toLocaleString()}</strong>.
                  </p>
                </div>
              </div>
            )}

            {lowStockItems.length > 0 ? (
              <div className="flex gap-3 rounded-xl bg-rose-50/50 p-3.5 border border-rose-100/50">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-rose-800">Low Stock Disruption Warning</h4>
                  <p className="text-[11px] text-rose-700/80 mt-0.5">
                    {lowStockItems.length} core stock item{lowStockItems.length !== 1 ? 's' : ''} fell below threshold. Reorder list compiled for: <strong>{lowStockItems.map(i => i.name).join(', ')}</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 rounded-xl bg-emerald-50/50 p-3.5 border border-emerald-100/50">
                <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-800">Inventory Status Green</h4>
                  <p className="text-[11px] text-emerald-700/80 mt-0.5">
                    All inventory stock counts are safely above threshold levels. No supplier reorder tasks needed.
                  </p>
                </div>
              </div>
            )}

            {activeProjects.map((p, idx) => {
              const doneTasks = p.tasks.filter(t => t.status === 'Done').length;
              const totalTasks = p.tasks.length;
              const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
              return (
                <div key={idx} className="flex gap-3 rounded-xl bg-indigo-50/30 p-3.5 border border-indigo-100/30">
                  <Briefcase className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="w-full">
                    <h4 className="text-xs font-bold text-indigo-800">Project: {p.name}</h4>
                    <p className="text-[11px] text-indigo-700/80 mt-0.5">
                      Deadline: {p.deadline} | Status: <strong>{p.status}</strong>
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 w-full rounded-full bg-indigo-100 overflow-hidden">
                        <div className="h-full bg-indigo-600" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 whitespace-nowrap">{pct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workspace Audit Logs */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Workspace Audit Trail</h3>
              <p className="text-[11px] text-slate-400">Isolating compliance and telemetry logs</p>
            </div>
            <div className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 uppercase tracking-wide">
              <span>Secure Logs</span>
            </div>
          </div>

          <div className="mt-4 space-y-4 max-h-56 overflow-y-auto pr-1">
            {tenantData.auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No compliance logs recorded in this session.</p>
            ) : (
              tenantData.auditLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-3 border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                  <div className="mt-1 h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">{log.action}</span>
                      <span className="text-[9px] font-semibold text-slate-400 bg-slate-100 px-1 py-0.2 rounded-sm">{log.user}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{log.details}</p>
                    <span className="text-[9px] font-medium text-slate-400 block">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
