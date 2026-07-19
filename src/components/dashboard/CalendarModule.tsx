/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, Users, Tag, X } from 'lucide-react';

export const CalendarModule: React.FC = () => {
  const { tenantData, addCalendarEvent, deleteCalendarEvent } = useBusinessOS();
  const [showAdd, setShowAdd] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('30');
  const [type, setType] = useState<'Meeting' | 'Call' | 'Task' | 'Reminder'>('Meeting');
  const [participants, setParticipants] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;

    addCalendarEvent({
      title,
      date,
      time,
      duration: Number(duration),
      type,
      participants: participants ? participants.split(',').map(p => p.trim()) : []
    });

    setTitle('');
    setDate('');
    setTime('');
    setDuration('30');
    setType('Meeting');
    setParticipants('');
    setShowAdd(false);
  };

  // Group events by date for a simple scheduled list
  const sortedEvents = [...tenantData.calendarEvents].sort((a, b) => {
    return new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime();
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Dalessh Business Calendar & alignment Scheduler</h2>
          <p className="text-xs text-slate-400">Coordinate alignments, product launches, client calls, and track duration blocks isolates</p>
        </div>

        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 self-start rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Event</span>
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Left: Interactive Schedule Feed */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs md:col-span-8 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-indigo-500" />
            <span>Timeline Scheduler Feed</span>
          </h3>

          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
            {sortedEvents.length === 0 ? (
              <p className="text-xs text-slate-400 py-12 text-center">No scheduled events active for this workspace.</p>
            ) : (
              sortedEvents.map((ev) => {
                const colors = {
                  Meeting: 'bg-indigo-50 text-indigo-700 border-indigo-100',
                  Call: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                  Task: 'bg-purple-50 text-purple-700 border-purple-100',
                  Reminder: 'bg-amber-50 text-amber-700 border-amber-100'
                };

                return (
                  <div
                    key={ev.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 hover:border-indigo-100 hover:shadow-2xs transition-all bg-white"
                  >
                    <div className="flex items-start gap-4">
                      {/* Date indicator badge */}
                      <div className="rounded-xl bg-slate-50 border border-slate-100 h-14 w-14 shrink-0 flex flex-col items-center justify-center font-sans text-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {new Date(ev.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-base font-black text-slate-800">
                          {new Date(ev.date).getDate()}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`rounded-full border px-2 py-0.2 text-[9px] font-black uppercase tracking-wider ${colors[ev.type]}`}>
                            {ev.type}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-400" />
                            {ev.time} ({ev.duration} mins)
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-800">{ev.title}</h4>
                        
                        {ev.participants.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1.5">
                            {ev.participants.map((p, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-md px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                                <Users className="h-2.5 w-2.5 text-slate-400" />
                                <span>{p}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => deleteCalendarEvent(ev.id)}
                      className="text-slate-300 hover:text-rose-600 transition-colors shrink-0 self-end sm:self-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Quick Diagnostic Panel */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs md:col-span-4 space-y-4">
          <h3 className="text-sm font-bold text-slate-800">Time Optimization Metrics</h3>
          
          <div className="space-y-4">
            <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100/50 space-y-1.5">
              <span className="block text-[10px] font-bold text-indigo-600 uppercase">Alignment Hours</span>
              <span className="text-2xl font-black text-indigo-900 block">
                {Math.round(tenantData.calendarEvents.reduce((sum, e) => sum + e.duration, 0) / 60)} hrs
              </span>
              <p className="text-[10px] text-indigo-700/80 leading-relaxed">
                Total hours committed to alignments. High durations suggest deep collaboration cycles inside Dalessh workspace.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scheduled breakdown</span>
              <div className="grid grid-cols-2 gap-2">
                {['Meeting', 'Call', 'Task', 'Reminder'].map((t) => {
                  const count = tenantData.calendarEvents.filter(e => e.type === t).length;
                  return (
                    <div key={t} className="border border-slate-50 rounded-xl p-2.5 bg-slate-50/30">
                      <span className="text-[10px] font-bold text-slate-400 block">{t}s</span>
                      <span className="text-sm font-black text-slate-700 mt-0.5 block">{count} events</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==========================================
          ADD EVENT DIALOG MODAL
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
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Schedule Calendar Event</h3>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Event Topic Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Core Board Alignment"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Start Time</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duration (Minutes)</label>
                  <input
                    type="number"
                    required
                    placeholder="30"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Event Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="Meeting">Meeting</option>
                    <option value="Call">Call</option>
                    <option value="Task">Task</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Participants (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Connor, Miles Dyson, John Connor"
                  value={participants}
                  onChange={(e) => setParticipants(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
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
                  Schedule Event
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
