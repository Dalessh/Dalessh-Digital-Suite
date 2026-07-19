/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Plus, CheckCircle2, AlertCircle, Clock, X, CreditCard, Sparkles, Send, Receipt, ShieldAlert } from 'lucide-react';
import { Invoice } from '../../types';

export const InvoicingModule: React.FC = () => {
  const { tenantData, addInvoice, updateInvoiceStatus } = useBusinessOS();
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);

  // Multi-Provider Simulator State
  const [paymentProvider, setPaymentProvider] = useState<'stripe' | 'paypal' | 'mpesa' | 'ecocash' | 'mywallet'>('stripe');
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');

  // Stripe
  const [stripeName, setStripeName] = useState('');
  const [stripeCard, setStripeCard] = useState('');
  const [stripeExpiry, setStripeExpiry] = useState('');
  const [stripeCvv, setStripeCvv] = useState('');

  // PayPal
  const [paypalEmail, setPaypalEmail] = useState('');

  // M-Pesa
  const [mpesaPhone, setMpesaPhone] = useState('');

  // EcoCash
  const [ecocashPhone, setEcocashPhone] = useState('');

  // MyWallet
  const [mywalletId, setMywalletId] = useState('');
  const [mywalletPin, setMywalletPin] = useState('');
  const [mywalletBalance, setMywalletBalance] = useState<number>(() => {
    const saved = localStorage.getItem('dalessh_mywallet_balance');
    return saved ? Number(saved) : 25000;
  });

  // Invoice creation states
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [invoiceDueDate, setInvoiceDueDate] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemPrice, setItemPrice] = useState('');
  const [invoiceItems, setInvoiceItems] = useState<{ name: string; quantity: number; price: number }[]>([]);

  // Calculate invoice sums
  const totalInvoiced = tenantData.invoices.reduce((sum, i) => sum + i.total, 0);
  const paidAmt = tenantData.invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
  const pendingAmt = tenantData.invoices.filter(i => i.status === 'Pending').reduce((sum, i) => sum + i.total, 0);
  const overdueAmt = tenantData.invoices.filter(i => i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0);

  const handleAddItem = () => {
    if (!itemName || !itemQty || !itemPrice) return;
    setInvoiceItems([
      ...invoiceItems,
      {
        name: itemName,
        quantity: Number(itemQty),
        price: Number(itemPrice)
      }
    ]);
    setItemName('');
    setItemQty('1');
    setItemPrice('');
  };

  const handleRemoveItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, idx) => idx !== index));
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || invoiceItems.length === 0 || !invoiceDueDate) return;

    const customer = tenantData.customers.find(c => c.id === selectedCustomerId);
    if (!customer) return;

    const total = invoiceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    addInvoice({
      customerId: selectedCustomerId,
      customerName: customer.name,
      dueDate: invoiceDueDate,
      items: invoiceItems,
      total,
      status: 'Pending'
    });

    // Reset
    setSelectedCustomerId('');
    setInvoiceDueDate('');
    setInvoiceItems([]);
    setShowAddInvoice(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;

    // Validation per provider
    if (paymentProvider === 'stripe') {
      if (!stripeName || stripeCard.length < 16 || !stripeExpiry || !stripeCvv) return;
    } else if (paymentProvider === 'paypal') {
      if (!paypalEmail || !paypalEmail.includes('@')) return;
    } else if (paymentProvider === 'mpesa') {
      if (!mpesaPhone || mpesaPhone.length < 8) return;
    } else if (paymentProvider === 'ecocash') {
      if (!ecocashPhone || ecocashPhone.length < 8) return;
    } else if (paymentProvider === 'mywallet') {
      if (!mywalletId || mywalletPin.length < 4) return;
      if (mywalletBalance < payingInvoice.total) {
        setPaymentStatus('failed');
        return;
      }
    }

    setPaymentStatus('processing');

    // Simulate payment processor network roundtrip delay
    setTimeout(() => {
      let isSuccess = true;
      let displayMethod = 'Stripe Card';

      if (paymentProvider === 'stripe') {
        isSuccess = stripeCard.startsWith('4111') || stripeCard.startsWith('4');
        displayMethod = 'Stripe Card';
      } else if (paymentProvider === 'paypal') {
        isSuccess = paypalEmail.endsWith('.com') || paypalEmail.includes('@');
        displayMethod = `PayPal (${paypalEmail})`;
      } else if (paymentProvider === 'mpesa') {
        // Simulating a failed PIN or response for testing if ends with 9
        isSuccess = !mpesaPhone.endsWith('9');
        displayMethod = `M-Pesa (${mpesaPhone})`;
      } else if (paymentProvider === 'ecocash') {
        isSuccess = !ecocashPhone.endsWith('9');
        displayMethod = `EcoCash (${ecocashPhone})`;
      } else if (paymentProvider === 'mywallet') {
        isSuccess = mywalletPin === '1234' || mywalletPin.length === 4;
        displayMethod = `MyWallet (${mywalletId})`;
        if (isSuccess) {
          const newBalance = mywalletBalance - payingInvoice.total;
          setMywalletBalance(newBalance);
          localStorage.setItem('dalessh_mywallet_balance', String(newBalance));
        }
      }

      if (isSuccess) {
        setPaymentStatus('success');
        setTimeout(() => {
          updateInvoiceStatus(payingInvoice.id, 'Paid', displayMethod);
          
          // Reset
          setPaymentStatus('idle');
          setPayingInvoice(null);
          setStripeName('');
          setStripeCard('');
          setStripeExpiry('');
          setStripeCvv('');
          setPaypalEmail('');
          setMpesaPhone('');
          setEcocashPhone('');
          setMywalletId('');
          setMywalletPin('');
        }, 1500);
      } else {
        setPaymentStatus('failed');
      }
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh Billing & Invoicing Engine</h2>
          <p className="text-xs text-slate-400">Issue corporate receipts, trigger automated payments, and view billing tallies isolates</p>
        </div>

        <button
          onClick={() => setShowAddInvoice(true)}
          className="flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>New Customer Invoice</span>
        </button>
      </div>

      {/* KPI Tally Board */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Billed Volume</span>
          <span className="text-lg font-extrabold text-slate-800 block mt-1">${totalInvoiced.toLocaleString()}</span>
          <span className="text-[10px] text-slate-400 font-medium">All invoices generated</span>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5 text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Gross Settled Receipts</span>
          </span>
          <span className="text-lg font-extrabold text-slate-800 block mt-1">${paidAmt.toLocaleString()}</span>
          <span className="text-[10px] text-slate-400 font-medium">Paid transaction records</span>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5 text-amber-500">
            <Clock className="h-3.5 w-3.5" />
            <span>Outstanding Pending</span>
          </span>
          <span className="text-lg font-extrabold text-slate-800 block mt-1">${pendingAmt.toLocaleString()}</span>
          <span className="text-[10px] text-slate-400 font-medium">Awaiting deposit clearance</span>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5 text-rose-500">
            <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
            <span>Deficient Overdue</span>
          </span>
          <span className="text-lg font-extrabold text-slate-800 block mt-1">${overdueAmt.toLocaleString()}</span>
          <span className="text-[10px] text-slate-400 font-medium">Past limits - attention required</span>
        </div>
      </div>

      {/* Invoices List Panel */}
      <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Invoice ID</th>
                <th className="py-3.5 px-6">Recipient Customer</th>
                <th className="py-3.5 px-6">Issue / Due Date</th>
                <th className="py-3.5 px-6">Billing Items</th>
                <th className="py-3.5 px-6">Status Indicator</th>
                <th className="py-3.5 px-6 text-right">Sum Total</th>
                <th className="py-3.5 px-6 text-center">Settlement Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tenantData.invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-400 font-medium">
                    No invoicing records found. Create an invoice to initiate records.
                  </td>
                </tr>
              ) : (
                tenantData.invoices.map((inv) => {
                  const badging: Record<Invoice['status'], string> = {
                    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                    Pending: 'bg-amber-50 text-amber-700 border-amber-100',
                    Overdue: 'bg-rose-50 text-rose-700 border-rose-100 animate-pulse'
                  };

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 text-xs font-mono font-bold text-slate-500">{inv.invoiceNumber}</td>
                      <td className="py-4 px-6">
                        <span className="text-xs font-bold text-slate-800 block">{inv.customerName}</span>
                      </td>
                      <td className="py-4 px-6 text-xs font-medium text-slate-500">
                        <div className="space-y-0.5">
                          <span>Issued: {inv.date}</span>
                          <span className="block text-[10px] text-slate-400">Due: {inv.dueDate}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="max-w-[180px] truncate space-y-0.5">
                          {inv.items.map((it, idx) => (
                            <span key={idx} className="block text-[10px] font-medium text-slate-500 truncate">
                              {it.name} x {it.quantity}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badging[inv.status]}`}>
                          {inv.status === 'Paid' && <CheckCircle2 className="h-3 w-3" />}
                          {inv.status === 'Pending' && <Clock className="h-3 w-3" />}
                          {inv.status === 'Overdue' && <AlertCircle className="h-3 w-3" />}
                          <span>{inv.status}</span>
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right text-xs font-extrabold text-slate-800">
                        ${inv.total.toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {inv.status !== 'Paid' ? (
                          <button
                            onClick={() => {
                              setPayingInvoice(inv);
                              setPaymentStatus('idle');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Pay with Stripe</span>
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 inline-flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                            <Receipt className="h-3.5 w-3.5 text-slate-400" />
                            <span>{inv.paymentMethod || 'Settled'}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==========================================
          CREATE INVOICE PANEL DIALOG
          ========================================== */}
      {showAddInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAddInvoice(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">New Customer Invoice</h3>

            <form onSubmit={handleCreateInvoice} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Recipient Customer</label>
                  <select
                    required
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="">-- Choose Customer --</option>
                    {tenantData.customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Due Date</label>
                  <input
                    type="date"
                    required
                    value={invoiceDueDate}
                    onChange={(e) => setInvoiceDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Add Billing Items Subpanel */}
              <div className="rounded-xl border border-slate-100 p-3 bg-slate-50/50 space-y-3">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Add Line Items</span>
                
                <div className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Product/Service description"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="sm:col-span-6 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-hidden"
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    className="sm:col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-hidden"
                  />
                  <input
                    type="number"
                    placeholder="Price ($)"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="sm:col-span-3 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="sm:col-span-1 flex items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 p-1.5 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Added Items List */}
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {invoiceItems.length === 0 ? (
                    <span className="text-[11px] text-slate-400 italic block text-center py-2">No billing items added yet</span>
                  ) : (
                    invoiceItems.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded-lg border border-slate-100">
                        <div className="font-semibold text-slate-700">
                          <span>{it.name}</span>
                          <span className="text-slate-400 font-medium text-[10px] ml-2">Qty: {it.quantity} x ${it.price}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-slate-900">${it.quantity * it.price}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="text-rose-500 hover:text-rose-700 font-bold"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {invoiceItems.length > 0 && (
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-500">Auto-Calculated Gross Sum:</span>
                  <span className="text-lg font-black text-indigo-600">
                    ${invoiceItems.reduce((sum, i) => sum + (i.price * i.quantity), 0).toLocaleString()}
                  </span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAddInvoice(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={invoiceItems.length === 0 || !selectedCustomerId}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 disabled:opacity-40 transition-colors"
                >
                  Create & Issue Invoice
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          MULTI-PROVIDER PAYMENT SIMULATOR MODAL OVERLAY
          ========================================== */}
      <AnimatePresence>
        {payingInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="w-full max-w-md rounded-3xl bg-slate-900 text-white p-6 shadow-2xl relative border border-slate-800"
            >
              <button
                onClick={() => setPayingInvoice(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <div className="rounded-xl bg-indigo-500/10 px-2.5 py-2 text-indigo-400 border border-indigo-500/20">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Dalessh Gateway Checkout</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Secure Multichannel Payment Endpoint</p>
                </div>
              </div>

              {/* Payment Provider Selection Tab Bar */}
              <div className="flex gap-1 overflow-x-auto pb-2 border-b border-slate-800/60 mb-4 mt-3 scrollbar-none">
                {[
                  { id: 'stripe', label: 'Card/Stripe' },
                  { id: 'paypal', label: 'PayPal' },
                  { id: 'mpesa', label: 'M-Pesa' },
                  { id: 'ecocash', label: 'EcoCash' },
                  { id: 'mywallet', label: 'MyWallet' }
                ].map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPaymentProvider(p.id as any);
                      setPaymentStatus('idle');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition-colors ${
                      paymentProvider === p.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {paymentStatus === 'idle' && (
                <div className="space-y-4">
                  {/* Transaction summary */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Charge Volume</span>
                      <h4 className="text-sm font-bold text-slate-200 mt-0.5">{payingInvoice.customerName}</h4>
                    </div>
                    <span className="text-2xl font-black text-indigo-400">${payingInvoice.total.toLocaleString()}</span>
                  </div>

                  {/* Dynamic Form Content */}
                  <form onSubmit={handlePaymentSubmit} className="space-y-4">
                    {paymentProvider === 'stripe' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cardholder Full Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Sarah Connor"
                            value={stripeName}
                            onChange={(e) => setStripeName(e.target.value)}
                            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Visa / MasterCard / Stripe test Card</span>
                            <span className="text-[9px] text-indigo-400">Starts with 4</span>
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={16}
                            placeholder="4111 2222 3333 4444 (Test)"
                            value={stripeCard}
                            onChange={(e) => setStripeCard(e.target.value.replace(/[^0-9]/g, ''))}
                            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono tracking-widest"
                          />
                        </div>

                        <div className="grid gap-4 grid-cols-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expiry Date</label>
                            <input
                              type="text"
                              required
                              placeholder="MM/YY"
                              maxLength={5}
                              value={stripeExpiry}
                              onChange={(e) => setStripeExpiry(e.target.value)}
                              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono text-center"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secure CVV</label>
                            <input
                              type="password"
                              required
                              placeholder="***"
                              maxLength={3}
                              value={stripeCvv}
                              onChange={(e) => setStripeCvv(e.target.value.replace(/[^0-9]/g, ''))}
                              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono text-center"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentProvider === 'paypal' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PayPal Registered Email</label>
                          <input
                            type="email"
                            required
                            placeholder="e.g. buyer@example.com"
                            value={paypalEmail}
                            onChange={(e) => setPaypalEmail(e.target.value)}
                            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono"
                          />
                        </div>
                        <div className="rounded-xl bg-indigo-500/5 border border-indigo-500/10 p-3 text-[10px] text-slate-300 leading-relaxed">
                          <p>You will authorize the instant payment check via your PayPal account balance or linked funding source.</p>
                        </div>
                      </div>
                    )}

                    {paymentProvider === 'mpesa' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">M-Pesa Mobile Number</label>
                          <input
                            type="tel"
                            required
                            placeholder="e.g. +254 712 345 678"
                            value={mpesaPhone}
                            onChange={(e) => setMpesaPhone(e.target.value)}
                            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono"
                          />
                        </div>
                        <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/10 p-3 text-[10px] text-slate-300 leading-relaxed space-y-1">
                          <span className="font-bold text-emerald-400">⚡ STK Push Dispatch Mode</span>
                          <p>This will send an interactive prompt requesting your Safaricom M-Pesa PIN. Avoid phone numbers ending in "9" for test success.</p>
                        </div>
                      </div>
                    )}

                    {paymentProvider === 'ecocash' && (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">EcoCash Mobile Number</label>
                          <input
                            type="tel"
                            required
                            placeholder="e.g. +263 771 234 567"
                            value={ecocashPhone}
                            onChange={(e) => setEcocashPhone(e.target.value)}
                            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono"
                          />
                        </div>
                        <div className="rounded-xl bg-rose-500/5 border border-rose-500/10 p-3 text-[10px] text-slate-300 leading-relaxed space-y-1">
                          <span className="font-bold text-rose-400">⚡ USSD PIN Prompt Mode</span>
                          <p>Dispatching direct USSD prompt. Please keep phone numbers ending in "9" for simulated error testing.</p>
                        </div>
                      </div>
                    )}

                    {paymentProvider === 'mywallet' && (
                      <div className="space-y-4">
                        <div className="bg-slate-950/80 rounded-xl border border-slate-800/60 p-3 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Available Wallet Balance</span>
                          <span className="text-sm font-black text-emerald-400">${mywalletBalance.toLocaleString()}</span>
                        </div>
                        <div className="grid gap-4 grid-cols-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Wallet ID</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. WL-8839"
                              value={mywalletId}
                              onChange={(e) => setMywalletId(e.target.value)}
                              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secret PIN</label>
                            <input
                              type="password"
                              required
                              maxLength={4}
                              placeholder="4 digits"
                              value={mywalletPin}
                              onChange={(e) => setMywalletPin(e.target.value.replace(/[^0-9]/g, ''))}
                              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden text-white font-mono text-center"
                            />
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          Authorize instant checkout directly from your custom digital wallet balance.
                        </p>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
                    >
                      <span>Authorize Payment via {paymentProvider === 'stripe' ? 'Stripe' : paymentProvider === 'paypal' ? 'PayPal' : paymentProvider === 'mpesa' ? 'M-Pesa' : paymentProvider === 'ecocash' ? 'EcoCash' : 'MyWallet'}</span>
                      <span>(${payingInvoice.total.toLocaleString()})</span>
                    </button>
                  </form>
                </div>
              )}

              {paymentStatus === 'processing' && (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-indigo-500" />
                  <div className="text-center space-y-1">
                    <h4 className="text-xs font-bold text-slate-200">Processing Merchant Transaction...</h4>
                    <p className="text-[10px] text-slate-400">Communicating with secure {paymentProvider === 'stripe' ? 'Stripe API' : paymentProvider === 'paypal' ? 'PayPal Checkout' : paymentProvider === 'mpesa' ? 'Safaricom M-Pesa STK' : paymentProvider === 'ecocash' ? 'EcoCash USSD Gateways' : 'Internal Wallet Core'}</p>
                  </div>
                </div>
              )}

              {paymentStatus === 'success' && (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring' }}
                    className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40"
                  >
                    <CheckCircle2 className="h-6 w-6" />
                  </motion.div>
                  <div className="text-center space-y-1">
                    <h4 className="text-xs font-bold text-emerald-400">Payment Authorization Success!</h4>
                    <p className="text-[10px] text-slate-400">Tokenized payment settled safely with Dalessh</p>
                  </div>
                </div>
              )}

              {paymentStatus === 'failed' && (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="h-12 w-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/40 animate-bounce">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <div className="text-center space-y-1">
                    <h4 className="text-xs font-bold text-rose-400">Payment Authorization Denied</h4>
                    <p className="text-[10px] text-slate-400">
                      {paymentProvider === 'stripe' && 'Please check card details. Test cards start with "4111"'}
                      {paymentProvider === 'paypal' && 'Please check your email address and credentials.'}
                      {paymentProvider === 'mpesa' && 'Transaction timed out or incorrect PIN entered. Avoid ends-in-9 for test success.'}
                      {paymentProvider === 'ecocash' && 'USSD dispatch timed out or incorrect PIN entered. Avoid ends-in-9 for test success.'}
                      {paymentProvider === 'mywallet' && (mywalletBalance < payingInvoice.total ? 'Insufficient wallet balance.' : 'Incorrect secure PIN. Enter a 4-digit PIN.')}
                    </p>
                  </div>
                  <button
                    onClick={() => setPaymentStatus('idle')}
                    className="rounded-lg bg-slate-800 px-3.5 py-1.5 text-[10px] font-bold text-slate-200 border border-slate-700/60 hover:bg-slate-700"
                  >
                    Try Again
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
