/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { Users, UserPlus, Phone, Mail, Award, CheckCircle2, ChevronRight, Briefcase, Plus, X, Trash2, ArrowRight } from 'lucide-react';
import { Lead } from '../../types';

export const CRMModule: React.FC = () => {
  const { tenantData, addCustomer, updateCustomerStatus, addLead, updateLeadStage, deleteLead } = useBusinessOS();
  const [activeTab, setActiveTab] = useState<'leads' | 'customers'>('leads');
  
  // States for modals/inputs
  const [showAddLead, setShowAddLead] = useState(false);
  const [showAddCust, setShowAddCust] = useState(false);
  
  // Lead inputs
  const [leadName, setLeadName] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadValue, setLeadValue] = useState('');
  const [leadStage, setLeadStage] = useState<Lead['stage']>('Contacted');

  // Customer inputs
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custCompany, setCustCompany] = useState('');
  const [custValue, setCustValue] = useState('');

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadCompany || !leadEmail || !leadValue) return;
    
    addLead({
      name: leadName,
      company: leadCompany,
      email: leadEmail,
      value: Number(leadValue),
      stage: leadStage
    });

    // Reset
    setLeadName('');
    setLeadCompany('');
    setLeadEmail('');
    setLeadValue('');
    setLeadStage('Contacted');
    setShowAddLead(false);
  };

  const handleCreateCust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custCompany || !custEmail) return;

    addCustomer({
      name: custName,
      email: custEmail,
      phone: custPhone || '',
      company: custCompany,
      status: 'Active',
      value: Number(custValue) || 0
    });

    // Reset
    setCustName('');
    setCustEmail('');
    setCustPhone('');
    setCustCompany('');
    setCustValue('');
    setShowAddCust(false);
  };

  const stages: Lead['stage'][] = ['Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh CRM & Pipeline Management</h2>
          <p className="text-xs text-slate-400">Track and manage pipeline leads, conversion workflows, and customer directory isolates</p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'leads' ? (
            <button
              onClick={() => setShowAddLead(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Register Sales Lead</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAddCust(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Customer Record</span>
            </button>
          )}
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab('leads')}
          className={`px-5 py-3 text-xs font-bold transition-all relative ${activeTab === 'leads' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <span>Sales Pipeline ({tenantData.leads.length})</span>
          {activeTab === 'leads' && (
            <motion.div layoutId="crmActiveBar" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('customers')}
          className={`px-5 py-3 text-xs font-bold transition-all relative ${activeTab === 'customers' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <span>Active Customers Directory ({tenantData.customers.length})</span>
          {activeTab === 'customers' && (
            <motion.div layoutId="crmActiveBar" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
          )}
        </button>
      </div>

      {/* CRM Body */}
      {activeTab === 'leads' ? (
        <div className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50/50 p-4 border border-slate-100/60 flex items-center gap-3">
              <div className="rounded-lg bg-indigo-100 p-2.5 text-indigo-600 shrink-0">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Total Leads In Funnel</span>
                <span className="text-lg font-extrabold text-slate-800">{tenantData.leads.length} Active Deals</span>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50/50 p-4 border border-slate-100/60 flex items-center gap-3">
              <div className="rounded-lg bg-emerald-100 p-2.5 text-emerald-600 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Won Projects</span>
                <span className="text-lg font-extrabold text-slate-800">
                  {tenantData.leads.filter(l => l.stage === 'Won').length} Deals Converted
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50/50 p-4 border border-slate-100/60 flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2.5 text-purple-600 shrink-0">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Funnel Gross Value</span>
                <span className="text-lg font-extrabold text-slate-800">
                  ${tenantData.leads.reduce((sum, l) => sum + l.value, 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Lead Kanban-Style Columns (Full Pipeline Grid) */}
          <div className="grid gap-4 md:grid-cols-6 overflow-x-auto pb-4">
            {stages.map((stage) => {
              const stageLeads = tenantData.leads.filter(l => l.stage === stage);
              const stageValue = stageLeads.reduce((sum, l) => sum + l.value, 0);

              const headerColors: Record<string, string> = {
                Contacted: 'text-indigo-600 border-indigo-100 bg-indigo-50/30',
                Qualified: 'text-blue-600 border-blue-100 bg-blue-50/30',
                Proposal: 'text-purple-600 border-purple-100 bg-purple-50/30',
                Negotiation: 'text-amber-600 border-amber-100 bg-amber-50/30',
                Won: 'text-emerald-600 border-emerald-100 bg-emerald-50/30',
                Lost: 'text-rose-600 border-rose-100 bg-rose-50/30'
              };

              return (
                <div key={stage} className="min-w-[200px] flex flex-col rounded-xl bg-slate-50/30 border border-slate-100 p-3 h-[420px]">
                  <div className={`rounded-lg border px-2.5 py-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider ${headerColors[stage]}`}>
                    <span>{stage}</span>
                    <span>{stageLeads.length}</span>
                  </div>
                  
                  {stageLeads.length > 0 && (
                    <span className="text-[10px] font-bold text-slate-400 mt-2 block text-right px-1">
                      ${stageValue.toLocaleString()} Total
                    </span>
                  )}

                  {/* Leads List */}
                  <div className="mt-3 flex-1 overflow-y-auto space-y-2 pr-1 select-none">
                    <AnimatePresence initial={false}>
                      {stageLeads.length === 0 ? (
                        <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-lg p-4">
                          <span className="text-[10px] font-medium text-slate-300">Drop here</span>
                        </div>
                      ) : (
                        stageLeads.map((lead) => (
                          <motion.div
                            key={lead.id}
                            layoutId={lead.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            whileHover={{ y: -2 }}
                            className="bg-white border border-slate-100 rounded-lg p-3 shadow-xs hover:shadow-xs hover:border-indigo-100 transition-all cursor-pointer group"
                          >
                            <div className="flex items-start justify-between">
                              <h4 className="text-xs font-bold text-slate-800 break-words max-w-[85%]">{lead.name}</h4>
                              <button
                                onClick={() => deleteLead(lead.id)}
                                className="text-slate-300 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-[10px] font-semibold text-slate-400 block truncate">{lead.company}</span>
                            <div className="mt-3 pt-2 border-t border-slate-50 flex items-center justify-between">
                              <span className="text-xs font-black text-indigo-600">${lead.value.toLocaleString()}</span>
                              
                              {/* Stage shifter control (Simple click progression) */}
                              <select
                                value={lead.stage}
                                onChange={(e) => updateLeadStage(lead.id, e.target.value as Lead['stage'])}
                                className="text-[9px] font-bold border border-slate-200 rounded-md p-1 bg-white focus:outline-hidden focus:border-indigo-500 cursor-pointer"
                              >
                                {stages.map(st => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Customers Directory */
        <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Customer Name</th>
                  <th className="py-3.5 px-6">Enterprise / Company</th>
                  <th className="py-3.5 px-6">Contact Info</th>
                  <th className="py-3.5 px-6">Status Isolator</th>
                  <th className="py-3.5 px-6 text-right">Gross Contract Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {tenantData.customers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-400 font-medium">
                      No customer records active for this tenant yet. Convert Leads to Won to populate instantly.
                    </td>
                  </tr>
                ) : (
                  tenantData.customers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs select-none">
                            {c.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">{c.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium">Registered: {new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs font-bold text-slate-600">{c.company}</td>
                      <td className="py-4 px-6">
                        <div className="space-y-0.5">
                          <span className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                            <Mail className="h-3.5 w-3.5 text-slate-400" />
                            {c.email}
                          </span>
                          {c.phone && (
                            <span className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                              <Phone className="h-3.5 w-3.5 text-slate-400" />
                              {c.phone}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={c.status}
                          onChange={(e) => updateCustomerStatus(c.id, e.target.value as any)}
                          className="text-xs font-semibold border border-slate-200 rounded-lg p-1.5 bg-white focus:outline-hidden focus:border-indigo-500"
                        >
                          <option value="Active">Active</option>
                          <option value="Lead">Lead</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </td>
                      <td className="py-4 px-6 text-right text-xs font-extrabold text-slate-800">
                        ${c.value.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==========================================
          LEAD DIALOG MODAL
          ========================================== */}
      {showAddLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAddLead(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Register Sales Lead</h3>
            
            <form onSubmit={handleCreateLead} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lead Representative Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enterprise Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Corp"
                    value={leadCompany}
                    onChange={(e) => setLeadCompany(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contract Value ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 15000"
                    value={leadValue}
                    onChange={(e) => setLeadValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Business Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Initial Pipeline Stage</label>
                <select
                  value={leadStage}
                  onChange={(e) => setLeadStage(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                >
                  {stages.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAddLead(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Provision Lead
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          CUSTOMER DIALOG MODAL
          ========================================== */}
      {showAddCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAddCust(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Add Customer Record</h3>

            <form onSubmit={handleCreateCust} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customer Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bob Johnson"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Company / Org</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Johnson Logistics"
                    value={custCompany}
                    onChange={(e) => setCustCompany(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contract Value ($)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={custValue}
                    onChange={(e) => setCustValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact Email</label>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact Phone</label>
                  <input
                    type="text"
                    placeholder="+1 555-0000"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAddCust(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Provision Record
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
