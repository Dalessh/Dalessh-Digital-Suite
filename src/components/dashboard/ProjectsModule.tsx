/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useBusinessOS } from '../../context/BusinessOSContext';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, Plus, CheckCircle2, ChevronRight, Play, AlertCircle, X, Trash2, Calendar, ClipboardList } from 'lucide-react';
import { Project, ProjectTask } from '../../types';

export const ProjectsModule: React.FC = () => {
  const { tenantData, addProject, updateProjectStatus, addTaskToProject, updateTaskStatus } = useBusinessOS();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(tenantData.projects[0]?.id || '');
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);

  // New Project States
  const [projName, setProjName] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projBudget, setProjBudget] = useState('');
  const [projDeadline, setProjDeadline] = useState('');

  // New Task States
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskPriority, setTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const currentProject = tenantData.projects.find(p => p.id === selectedProjectId) || tenantData.projects[0];

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName || !projDesc || !projDeadline) return;

    addProject({
      name: projName,
      description: projDesc,
      status: 'Planning',
      budget: Number(projBudget) || 0,
      deadline: projDeadline
    });

    setProjName('');
    setProjDesc('');
    setProjBudget('');
    setProjDeadline('');
    setShowAddProject(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle || !currentProject) return;

    addTaskToProject(currentProject.id, {
      title: taskTitle,
      assignee: taskAssignee || 'Unassigned',
      priority: taskPriority,
      status: 'Todo'
    });

    setTaskTitle('');
    setTaskAssignee('');
    setTaskPriority('Medium');
    setShowAddTask(false);
  };

  const columns: ProjectTask['status'][] = ['Todo', 'In Progress', 'Review', 'Done'];

  return (
    <div className="space-y-6">
      {/* Title / Project Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-slate-950">Dalessh Project Boards & Kanban Scrum</h2>
          <p className="text-xs text-slate-400">Manage development sprinters, project budgets, and assign tasks across silos</p>
          
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Board:</span>
            {tenantData.projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProjectId(p.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all border ${
                  (currentProject?.id === p.id)
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={() => setShowAddProject(true)}
            className="flex items-center gap-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200 px-4 py-2 text-xs font-semibold transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Create Board</span>
          </button>

          {currentProject && (
            <button
              onClick={() => setShowAddTask(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-all active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Scrum Task</span>
            </button>
          )}
        </div>
      </div>

      {currentProject ? (
        <div className="space-y-6">
          {/* Project Header Metrics */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800">{currentProject.name} Details</h3>
              <p className="text-xs text-slate-400 max-w-xl">{currentProject.description}</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-left">
                <span className="block text-[9px] font-bold text-slate-400 uppercase">Gross Budget</span>
                <span className="text-sm font-black text-slate-800">${currentProject.budget.toLocaleString()}</span>
              </div>
              <div className="text-left border-l border-slate-100 pl-4">
                <span className="block text-[9px] font-bold text-slate-400 uppercase">Deadline Limit</span>
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                  {currentProject.deadline}
                </span>
              </div>
              <div className="text-left border-l border-slate-100 pl-4">
                <span className="block text-[9px] font-bold text-slate-400 uppercase">Board Status</span>
                <select
                  value={currentProject.status}
                  onChange={(e) => updateProjectStatus(currentProject.id, e.target.value as any)}
                  className="text-xs font-semibold border border-slate-200 rounded-lg p-1 bg-white focus:outline-hidden"
                >
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Review">Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Kanban Columns Grid */}
          <div className="grid gap-4 md:grid-cols-4">
            {columns.map((col) => {
              const colTasks = currentProject.tasks.filter(t => t.status === col);

              const badges: Record<ProjectTask['status'], string> = {
                Todo: 'text-slate-500 bg-slate-100 border-slate-200',
                'In Progress': 'text-indigo-600 bg-indigo-50 border-indigo-100',
                Review: 'text-amber-600 bg-amber-50 border-amber-100',
                Done: 'text-emerald-600 bg-emerald-50 border-emerald-100'
              };

              return (
                <div key={col} className="rounded-2xl bg-slate-50/50 border border-slate-100 p-4 min-h-[380px] flex flex-col">
                  {/* Column Header */}
                  <div className={`rounded-xl border px-3 py-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide ${badges[col]}`}>
                    <span>{col}</span>
                    <span>{colTasks.length}</span>
                  </div>

                  {/* Tasks List */}
                  <div className="mt-4 flex-1 space-y-2 overflow-y-auto max-h-[360px] pr-1">
                    <AnimatePresence initial={false}>
                      {colTasks.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-xl p-6 text-center py-12">
                          <ClipboardList className="h-6 w-6 text-slate-300" />
                          <span className="text-[10px] font-medium text-slate-400 mt-2">Zero tasks active</span>
                        </div>
                      ) : (
                        colTasks.map((task) => {
                          const pColors = {
                            High: 'bg-rose-100 text-rose-700 border-rose-200',
                            Medium: 'bg-amber-100 text-amber-700 border-amber-200',
                            Low: 'bg-slate-100 text-slate-500 border-slate-200'
                          };

                          return (
                            <motion.div
                              key={task.id}
                              layoutId={task.id}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              className="bg-white border border-slate-100 rounded-xl p-3 shadow-2xs hover:shadow-xs hover:border-indigo-100 transition-all cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="text-xs font-bold text-slate-800 break-words">{task.title}</h4>
                                <span className={`text-[9px] font-black rounded-sm px-1.5 py-0.2 tracking-wider uppercase shrink-0 ${pColors[task.priority]}`}>
                                  {task.priority}
                                </span>
                              </div>

                              <div className="mt-3 pt-2.5 border-t border-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold truncate max-w-[100px]">
                                  <div className="h-4 w-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[9px]">
                                    {task.assignee[0]}
                                  </div>
                                  <span className="truncate">{task.assignee}</span>
                                </div>

                                <select
                                  value={task.status}
                                  onChange={(e) => updateTaskStatus(currentProject.id, task.id, e.target.value as any)}
                                  className="text-[9px] font-bold border border-slate-200 rounded-md p-1 bg-white focus:outline-hidden"
                                >
                                  {columns.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                  ))}
                                </select>
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
          <Briefcase className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-xs text-slate-400 font-medium mt-3">Please construct an initial project board sprinters first</p>
        </div>
      )}

      {/* ==========================================
          ADD PROJECT DIALOG MODAL
          ========================================== */}
      {showAddProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAddProject(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Create Board</h3>

            <form onSubmit={handleCreateProject} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Omnichannel Shopify Sync"
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description Objective</label>
                <textarea
                  required
                  placeholder="Summarize scrum targets..."
                  rows={3}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Financial Budget ($)</label>
                  <input
                    type="number"
                    placeholder="e.g. 50000"
                    value={projBudget}
                    onChange={(e) => setProjBudget(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Target Deadline</label>
                  <input
                    type="date"
                    required
                    value={projDeadline}
                    onChange={(e) => setProjDeadline(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAddProject(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Create Board
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ==========================================
          ADD TASK DIALOG MODAL
          ========================================== */}
      {showAddTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-100 p-6 shadow-2xl relative"
          >
            <button
              onClick={() => setShowAddTask(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Scrum Task Definition</h3>

            <form onSubmit={handleCreateTask} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Audit checkout APIs"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assignee Staff</label>
                  <select
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="">-- Choose Staff --</option>
                    {tenantData.employees.map(e => (
                      <option key={e.id} value={e.name}>{e.name} ({e.role})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Scrum Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-50">
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  Add Task
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
