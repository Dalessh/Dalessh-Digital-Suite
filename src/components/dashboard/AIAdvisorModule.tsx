/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, Bot, User, BrainCircuit, Play, HelpCircle, ArrowRight, RefreshCw } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AIAdvisorModule: React.FC = () => {
  const { currentTenant, tenantData } = useBusinessOS();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'ai',
      text: `Greetings, Executive. I am your Dalessh cognitive AI business advisor, grounded in the real-time operational datasets of **${currentTenant?.name || 'Dalessh Solutions'}**.

I can compile dynamic stock reorder spreadsheets, draft transaction emails, trace conversion funnel leaks, or outline corporate plans. What board report can I compile for you today?`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Construct isolated tenant metrics to ground Gemini AI accurately
  const getTenantDiagnostics = () => {
    const leadsVal = tenantData.leads.reduce((sum, l) => sum + l.value, 0);
    const totalInvoiced = tenantData.invoices.reduce((sum, i) => sum + i.total, 0);
    const pendingInvoices = tenantData.invoices.filter(i => i.status === 'Pending');
    const lowStock = tenantData.inventory.filter(i => i.quantity <= i.minStock);
    const monthlyPayroll = tenantData.employees.reduce((sum, e) => sum + e.salary, 0);

    return {
      tenantName: currentTenant?.name || '',
      industry: currentTenant?.industry || '',
      plan: currentTenant?.plan || '',
      currency: currentTenant?.currency || 'USD',
      leadsCount: tenantData.leads.length,
      leadsValue: leadsVal,
      customersCount: tenantData.customers.length,
      invoicesCount: tenantData.invoices.length,
      totalInvoiced,
      pendingInvoicesCount: pendingInvoices.length,
      pendingInvoicesValue: pendingInvoices.reduce((sum, i) => sum + i.total, 0),
      inventoryItemsCount: tenantData.inventory.length,
      lowStockCount: lowStock.length,
      employeesCount: tenantData.employees.length,
      monthlyPayroll,
      projectsCount: tenantData.projects.length
    };
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const activePrompt = customPrompt || prompt;
    if (!activePrompt.trim()) return;

    // Append user message
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: activePrompt,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activePrompt,
          tenantInfo: getTenantDiagnostics()
        })
      });

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text || "I apologize, I encountered a communication bridge block with Gemini server channels.",
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      console.error('Failed to query assistant', e);
      const errMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: "System communication bridge block occurred. Please verify process environment secrets are loaded.",
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Preset query buttons
  const presets = [
    { label: "Funnel Analysis", query: "Analyze our Sales Funnel bottlenecks and list recommendations based on current pipeline counts." },
    { label: "Inventory Order", query: "Compile an email template to suppliers reordering our low-stock items based on min stock limits." },
    { label: "Pending Collection", query: "Draft a polite collection reminder email for outstanding pending invoice totals." },
    { label: "Executive Summary", query: "Provide a concise corporate health report detailing active leads, monthly payroll, and invoice ratios." }
  ];

  return (
    <div className="flex flex-col h-[520px] rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
      {/* AI Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center border border-indigo-400/20 shadow-md">
            <BrainCircuit className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-tight">Dalessh Intelligent Advisor</h3>
            <span className="text-[9px] font-semibold text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded-sm uppercase tracking-wide">
              Gemini 3.5 Cognitive Grounding Active
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            setMessages([
              {
                id: 'init-reset',
                sender: 'ai',
                text: `Greetings, Executive. I've refreshed my cognitive bridge models. I am prepared to analyze your live datasets for **${currentTenant?.name}**.`,
                timestamp: new Date().toISOString()
              }
            ]);
          }}
          className="text-slate-400 hover:text-white transition-colors"
          title="Clear Conversation"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Messages Thread Container */}
      <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50 space-y-4">
        {messages.map((m) => {
          const isAi = m.sender === 'ai';

          return (
            <div key={m.id} className={`flex gap-3 max-w-[85%] ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}>
              <div className={`h-7 w-7 rounded-full shrink-0 flex items-center justify-center font-bold text-[10px] select-none ${
                isAi ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200'
              }`}>
                {isAi ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              <div className={`rounded-2xl p-4 text-xs leading-relaxed shadow-3xs border ${
                isAi 
                  ? 'bg-white border-slate-100 text-slate-700 font-medium' 
                  : 'bg-slate-900 text-slate-200 border-slate-800'
              }`}>
                {/* Format paragraphs in answers cleanly */}
                <div className="whitespace-pre-wrap font-sans">
                  {m.text}
                </div>
                <span className="block text-[9px] text-slate-400 font-medium text-right mt-2 select-none">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading Radar Animation */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto">
            <div className="h-7 w-7 rounded-full bg-indigo-600 text-white shrink-0 flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl p-4 bg-white border border-slate-100 shadow-3xs flex items-center gap-3">
              <div className="flex space-x-1.5 items-center py-1">
                <span className="h-2 w-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-indigo-600 animate-bounce" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase animate-pulse">
                Analyzing isolated business data...
              </span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Preset Query Bubbles Rail */}
      <div className="px-5 py-3 bg-white border-t border-slate-50 flex items-center gap-1.5 overflow-x-auto select-none">
        <HelpCircle className="h-4 w-4 text-slate-400 shrink-0" />
        {presets.map((p, idx) => (
          <button
            key={idx}
            disabled={isLoading}
            onClick={() => handleSendMessage(p.query)}
            className="rounded-lg bg-slate-50 border border-slate-150 px-2.5 py-1.5 text-[10px] font-bold text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 transition-all whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input panel */}
      <div className="px-5 py-3.5 bg-white border-t border-slate-150 flex items-center gap-3">
        <input
          type="text"
          disabled={isLoading}
          placeholder={`Instruct AI regarding ${currentTenant?.name}...`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-xs focus:border-indigo-500 focus:outline-hidden disabled:opacity-60 bg-white"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !prompt.trim()}
          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 p-2.5 text-white disabled:opacity-40 shadow-xs transition-all active:scale-[0.98] shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
