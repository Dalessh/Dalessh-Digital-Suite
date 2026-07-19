/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Plus, CheckCircle2, DollarSign, UserMinus, ShieldAlert, Sparkles, X, Landmark, Send, Calendar } from 'lucide-react';

export const HRModule: React.FC = () => {
  const { tenantData, addEmployee, updateEmployeePayStatus, deleteEmployee, addLog } = useBusinessOS();
  const [showAdd, setShowAdd] = useState(false);
  const [payrollState, setPayrollState] = useState<'idle' | 'calculating' | 'settled'>('idle');

  // New Employee Input States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [salary, setSalary] = useState('');
  const [bankAccount, setBankAccount] = useState('');

  const totalPayroll = tenantData.employees.reduce((sum, e) => sum + e.salary, 0);
  const pendingStaff = tenantData.employees.filter(e => e.payStatus === 'Pending');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !role || !salary) return;

    addEmployee({
      name,
      email,
      role,
      department,
      salary: Number(salary),
      payStatus: 'Pending',
      bankAccount: bankAccount || `US-****${Math.floor(1000 + Math.random() * 9000)}`
    });

    // Reset
    setName('');
    setEmail('');
    setRole('');
    setDepartment('Engineering');
    setSalary('');
    setBankAccount('');
    setShowAdd(false);
  };

  // Simulate bulk payroll payout
  const handleSettlePayroll = () => {
    if (pendingStaff.length === 0) return;
    setPayrollState('calculating');

    setTimeout(() => {
      pendingStaff.forEach(emp => {
        updateEmployeePayStatus(emp.id, 'Paid');
      });
      addLog('Payroll Settled', `Direct deposit completed for ${pendingStaff.length} employee records worth $${pendingStaff.reduce((sum, e) => sum + e.salary, 0).toLocaleString()}`);
      setPayrollState('settled');
    }, 2500);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh HR Registry & payroll Ledger</h2>
          <p className="text-xs text-slate-400">Track company salaries, departments, roles, and settle automated ACH payouts isolates</p>
        </div>

        <div className="flex items-center gap-2">
          {pendingStaff.length > 0 && (
            <button
              onClick={handleSettlePayroll}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-500 transition-all active:scale-[0.98]"
            >
              <Landmark className="h-4 w-4" />
              <span>Settle Payroll Ledger</span>
            </button>
          )}

          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            <span>Onboard Employee</span>
          </button>
        </div>
      </div>

      {/* KPI Tally */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs flex items-center gap-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 shrink-0">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Headcount Volume</span>
            <span className="text-lg font-extrabold text-slate-800 block mt-0.5">{tenantData.employees.length} Active Staff</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs flex items-center gap-4">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600 shrink-0">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Monthly Ledger</span>
            <span className="text-lg font-extrabold text-slate-800 block mt-0.5">${totalPayroll.toLocaleString()}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs flex items-center gap-4">
          <div className={`rounded-xl p-3 shrink-0 ${pendingStaff.length > 0 ? 'bg-amber-50 text-amber-600 animate-pulse' : 'bg-emerald-50 text-emerald-600'}`}>
            <Landmark className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unsettled Salaries</span>
            {pendingStaff.length > 0 ? (
              <span className="text-lg font-extrabold text-amber-600 block mt-0.5">
                {pendingStaff.length} pending (${pendingStaff.reduce((sum, e) => sum + e.salary, 0).toLocaleString()})
              </span>
            ) : (
              <span className="text-lg font-extrabold text-emerald-600 block mt-0.5">All Ledger Settled</span>
            )}
          </div>
        </div>
      </div>

      {/* Staff Directory Table */}
      <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Staff Member</th>
                <th className="py-3.5 px-6">Corporate Role</th>
                <th className="py-3.5 px-6">Department</th>
                <th className="py-3.5 px-6">Direct Deposit Account</th>
                <th className="py-3.5 px-6">Monthly Salary</th>
                <th className="py-3.5 px-6">Salary Ledger Status</th>
                <th className="py-3.5 px-6 text-center">Admin Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tenantData.employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-400 font-medium">
                    No active staff members registered. Add employees to initialize.
                  </td>
                </tr>
              ) : (
                tenantData.employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-extrabold text-xs">
                          {emp.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">{emp.name}</span>
                          <span className="text-[10px] text-slate-400 font-semibold block">{emp.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs font-bold text-slate-600">{emp.role}</td>
                    <td className="py-4 px-6">
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200/50">
                        {emp.department}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs font-mono text-slate-500">{emp.bankAccount || 'Not Specified'}</td>
                    <td className="py-4 px-6 text-xs font-extrabold text-slate-800">
                      ${emp.salary.toLocaleString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        emp.payStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                      }`}>
                        {emp.payStatus === 'Paid' ? <CheckCircle2 className="h-3 w-3" /> : <Landmark className="h-3 w-3" />}
                        <span>{emp.payStatus}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => deleteEmployee(emp.id)}
                        className="text-slate-300 hover:text-rose-500 transition-colors inline-flex items-center justify-center p-1"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==========================================
          ADD STAFF DIALOG MODAL
          ========================================== */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAdd(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Onboard Employee</h3>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Connor"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Corporate Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. name@dalessh.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Operations Executive"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="Management">Management</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Customer Success">Customer Success</option>
                    <option value="Sales & Marketing">Sales & Marketing</option>
                    <option value="R&D">R&D</option>
                    <option value="Human Resources">Human Resources</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Monthly Salary ($)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 5000"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bank Route (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. US-****5566"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Onboard Employee
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          PAYROLL BULK PROCESSOR OVERLAY
          ========================================== */}
      <AnimatePresence>
        {payrollState !== 'idle' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-slate-950 text-white p-6 shadow-2xl relative border border-slate-800 text-center"
            >
              {payrollState === 'calculating' ? (
                <div className="py-8 space-y-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-emerald-500 mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold">Initiating Automated Direct Deposits...</h3>
                    <p className="text-[10px] text-slate-400">Verifying bank routers and generating tax summaries</p>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl max-h-32 overflow-y-auto">
                    {pendingStaff.map(e => (
                      <div key={e.id} className="flex justify-between items-center text-[10px] font-mono py-1 border-b border-slate-800/50 last:border-0 text-slate-300">
                        <span>{e.name}</span>
                        <span>${e.salary.toLocaleString()} → {e.bankAccount || 'ACH'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-8 space-y-4">
                  <div className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40 mx-auto">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-emerald-400">Payroll Ledger Settled!</h3>
                    <p className="text-[10px] text-slate-400">All direct deposit funds have cleared successfully.</p>
                  </div>
                  <button
                    onClick={() => setPayrollState('idle')}
                    className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 border border-slate-700/60 hover:bg-slate-700 transition-colors"
                  >
                    Return to Registry
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
