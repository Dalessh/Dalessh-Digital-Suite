/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ToggleLeft, ToggleRight, Radio, Plus, Trash2, X, Clock, AlertCircle } from 'lucide-react';

export const AdminModule: React.FC = () => {
  const { tenantData, toggleWorkflow, addWorkflow, deleteWorkflow } = useBusinessOS();
  const [showAddRule, setShowAddRule] = useState(false);

  // Form State
  const [ruleName, setRuleName] = useState('');
  const [triggerCondition, setTriggerCondition] = useState('');
  const [actionTarget, setActionTarget] = useState('');

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName || !triggerCondition || !actionTarget) return;

    addWorkflow({
      name: ruleName,
      trigger: triggerCondition,
      action: actionTarget,
      active: true
    });

    setRuleName('');
    setTriggerCondition('');
    setActionTarget('');
    setShowAddRule(false);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh Automation Hub & Security Audit</h2>
          <p className="text-xs text-slate-400">Manage low-code cron-workflows, toggle integration states, and review audit trails isolates</p>
        </div>

        <button
          onClick={() => setShowAddRule(true)}
          className="flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>New Automation Rule</span>
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Workflows Column */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs md:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Radio className="h-5 w-5 text-indigo-500 animate-pulse" />
            <span>Active Automated Workflows</span>
          </h3>

          <div className="divide-y divide-slate-100">
            {tenantData.workflows.length === 0 ? (
              <p className="text-xs text-slate-400 py-12 text-center">No automation workflows defined. Click 'New Automation Rule' to define triggers.</p>
            ) : (
              tenantData.workflows.map((wf) => (
                <div key={wf.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-800">{wf.name}</h4>
                    <div className="text-[10px] text-slate-400 font-medium leading-relaxed max-w-sm space-y-0.5">
                      <div><span className="font-bold text-indigo-600">Trigger:</span> {wf.trigger}</div>
                      <div><span className="font-bold text-indigo-600">Action:</span> {wf.action}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => toggleWorkflow(wf.id)}
                      className="text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                      {wf.active ? (
                        <ToggleRight className="h-8 w-8 text-indigo-600" />
                      ) : (
                        <ToggleLeft className="h-8 w-8 text-slate-300" />
                      )}
                    </button>

                    <button
                      onClick={() => deleteWorkflow(wf.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors"
                      title="Delete Rule"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audit Logs Column */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs md:col-span-5 flex flex-col justify-between min-h-[380px]">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <span>Security Event Trail Log</span>
            </h3>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {[...tenantData.auditLogs].reverse().map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex gap-2.5 items-start">
                  <div className="rounded-lg bg-indigo-50 text-indigo-600 p-1 shrink-0 mt-0.5">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-800">{log.action}</span>
                      <span className="text-[8px] font-mono bg-slate-200 text-slate-500 px-1 py-0.2 rounded-sm select-none uppercase font-black">
                        Logged
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium leading-normal">{log.details}</p>
                    <span className="block text-[8px] text-slate-400 font-mono pt-1">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-50 flex items-center gap-2 text-[10px] text-slate-400 font-semibold mt-4">
            <AlertCircle className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>Audit trail isolated. Strictly encrypted records.</span>
          </div>
        </div>
      </div>

      {/* ==========================================
          ADD WORKFLOW DIALOG MODAL
          ========================================== */}
      <AnimatePresence>
        {showAddRule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowAddRule(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Define Low-Code Rule</h3>

              <form onSubmit={handleCreateRule} className="mt-4 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rule Name / Alias</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Notify Low Stock to Webhook"
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trigger Condition</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lead status changed to Won"
                    value={triggerCondition}
                    onChange={(e) => setTriggerCondition(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Action Target Script</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dispatch slack message to channel #sales"
                    value={actionTarget}
                    onChange={(e) => setActionTarget(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddRule(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all"
                  >
                    Deploy Rule
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
