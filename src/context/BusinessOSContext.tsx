/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Tenant,
  Customer,
  Lead,
  Invoice,
  InventoryItem,
  Employee,
  Project,
  ProjectTask,
  CalendarEvent,
  WorkflowRule,
  AuditLog,
  TenantData,
  SubscriptionPlan,
  User
} from '../types';

interface BusinessOSContextType {
  user: User | null;
  tenants: Tenant[];
  currentTenant: Tenant | null;
  tenantData: TenantData;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string, role: string, tenantName?: string, industry?: string, plan?: SubscriptionPlan) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  selectTenant: (id: string) => void;
  registerTenant: (name: string, industry: string, plan: SubscriptionPlan) => Promise<Tenant>;
  updateTenantPlan: (id: string, plan: SubscriptionPlan) => void;
  
  // CRM
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateCustomerStatus: (id: string, status: Customer['status']) => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateLeadStage: (id: string, stage: Lead['stage']) => void;
  deleteLead: (id: string) => void;

  // Billing & Invoicing
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'date' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status'], paymentMethod?: string) => void;

  // Inventory
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateInventoryQuantity: (id: string, change: number) => void;
  deleteInventoryItem: (id: string) => void;

  // HR & Payroll
  addEmployee: (employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateEmployeePayStatus: (id: string, status: Employee['payStatus']) => void;
  deleteEmployee: (id: string) => void;

  // Projects
  addProject: (project: Omit<Project, 'id' | 'tasks' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateProjectStatus: (id: string, status: Project['status']) => void;
  addTaskToProject: (projectId: string, task: Omit<ProjectTask, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  updateTaskStatus: (projectId: string, taskId: string, status: ProjectTask['status']) => void;

  // Calendar
  addCalendarEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  deleteCalendarEvent: (id: string) => void;

  // Workflows
  addWorkflow: (rule: Omit<WorkflowRule, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => void;
  toggleWorkflow: (id: string) => void;
  deleteWorkflow: (id: string) => void;

  // Utilities
  addLog: (action: string, details: string) => void;
  clearLogs: () => void;
}

const BusinessOSContext = createContext<BusinessOSContextType | undefined>(undefined);

const emptyTenantData: TenantData = {
  customers: [],
  leads: [],
  invoices: [],
  inventory: [],
  employees: [],
  projects: [],
  calendarEvents: [],
  workflows: [],
  auditLogs: []
};

// Auth token storage
const TOKEN_KEY = 'dalessh_token';
const USER_KEY = 'dalessh_user';

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(url, { ...options, headers });
}

export const BusinessOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [currentTenantId, setCurrentTenantId] = useState<string>('');
  const [tenantData, setTenantData] = useState<TenantData>(emptyTenantData);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 1. Initial Authentication & Tenant Load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = localStorage.getItem(USER_KEY);
        const storedToken = getToken();
        if (storedUser && storedToken) {
          const parsedUser = JSON.parse(storedUser) as User;
          setUser(parsedUser);
          await loadWorkspace(parsedUser.tenantId);
        } else {
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Error during context authorization initialization', err);
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Helper to load tenants and target workspace data
  const loadWorkspace = async (targetTenantId: string) => {
    setIsLoading(true);
    try {
      // Fetch Tenants list
      const tenantsRes = await fetchWithAuth('/api/tenants');
      if (tenantsRes.ok) {
        const tenantsList = await tenantsRes.json();
        setTenants(tenantsList);
      }

      // Fetch Workspace Data
      const dataRes = await fetchWithAuth(`/api/tenants/${targetTenantId}/data`);
      if (dataRes.ok) {
        const dataset = await dataRes.json();
        setTenantData(dataset);
        setCurrentTenantId(targetTenantId);
      }
    } catch (err) {
      console.error('Failed to load workspace from database', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Authentication Methods
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) {
        const errData = await res.json();
        setIsLoading(false);
        return { success: false, error: errData.error || 'Authentication failed' };
      }

      const { user: loggedInUser, token } = await res.json();
      setToken(token);
      localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      
      await loadWorkspace(loggedInUser.tenantId);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'Server connection error' };
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: string,
    tenantName?: string,
    industry?: string,
    plan?: SubscriptionPlan
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role, tenantName, industry, plan })
      });

      if (!res.ok) {
        const errData = await res.json();
        setIsLoading(false);
        return { success: false, error: errData.error || 'Registration failed' };
      }

      const { user: registeredUser, token } = await res.json();
      setToken(token);
      localStorage.setItem(USER_KEY, JSON.stringify(registeredUser));
      setUser(registeredUser);

      await loadWorkspace(registeredUser.tenantId);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err.message || 'Server connection error' };
    }
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setTenants([]);
    setCurrentTenantId('');
    setTenantData(emptyTenantData);
  };

  // 3. Database Sync Helper
  const saveTenantData = useCallback(async (updatedData: TenantData, customTenantId?: string) => {
    const targetId = customTenantId || currentTenantId;
    if (!targetId) return;
    
    // Optimistic local state update for zero latency
    setTenantData(updatedData);

    try {
      await fetchWithAuth(`/api/tenants/${targetId}/data`, {
        method: 'POST',
        body: JSON.stringify({ data: updatedData })
      });
    } catch (err) {
      console.error('Failed to sync workspace updates to the database', err);
    }
  }, [currentTenantId]);

  // Select a different tenant (isolation swap)
  const selectTenant = useCallback(async (id: string) => {
    if (!tenants.some(t => t.id === id)) return;
    setIsLoading(true);
    setCurrentTenantId(id);
    
    // Update user local association
    if (user) {
      const updatedUser = { ...user, tenantId: id };
      setUser(updatedUser);
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    }

    try {
      const dataRes = await fetchWithAuth(`/api/tenants/${id}/data`);
      if (dataRes.ok) {
        const dataset = await dataRes.json();
        setTenantData(dataset);
      }
    } catch (err) {
      console.error('Failed to swap isolation workspace from database', err);
    } finally {
      setIsLoading(false);
    }
  }, [tenants, user]);

  // Register a new SaaS Tenant
  const registerTenant = useCallback(async (name: string, industry: string, plan: SubscriptionPlan) => {
    setIsLoading(true);
    try {
      const res = await fetchWithAuth('/api/tenants', {
        method: 'POST',
        body: JSON.stringify({ name, industry, plan })
      });

      if (!res.ok) {
        throw new Error('Failed to register tenant on the server');
      }

      const newTenant = await res.json();
      setTenants(prev => [...prev, newTenant]);

      // Seed default blank data for the new tenant
      const initialData: TenantData = {
        customers: [
          { id: 'gen_c1', name: 'Sample Client', email: 'client@sample.com', phone: '+1 555-1000', company: 'Sample Enterprise', status: 'Active', value: 5000, createdAt: new Date().toISOString() }
        ],
        leads: [
          { id: 'gen_l1', name: 'John Doe', company: 'Doe Retail Group', email: 'john@doe.net', value: 12000, stage: 'Qualified', createdAt: new Date().toISOString() }
        ],
        invoices: [],
        inventory: [],
        employees: [],
        projects: [],
        calendarEvents: [],
        workflows: [
          { id: 'gen_w1', name: 'Welcome Notification Trigger', trigger: 'Lead created', action: 'Send automated greeting email template', active: true, createdAt: new Date().toISOString() }
        ],
        auditLogs: [
          { id: 'init-log', action: 'Tenant Provisioned', details: `Tenant workspace was provisioned on plan: ${plan}`, timestamp: new Date().toISOString(), user: 'System Deployer', createdAt: new Date().toISOString() }
        ]
      };

      await fetchWithAuth(`/api/tenants/${newTenant.id}/data`, {
        method: 'POST',
        body: JSON.stringify({ data: initialData })
      });

      // Swap to this tenant immediately
      await selectTenant(newTenant.id);
      return newTenant;
    } catch (err) {
      console.error(err);
      setIsLoading(false);
      throw err;
    }
  }, [selectTenant]);

  // Change Subscription Plan
  const updateTenantPlan = async (id: string, plan: SubscriptionPlan) => {
    try {
      const res = await fetchWithAuth(`/api/tenants/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ plan })
      });

      if (res.ok) {
        setTenants(prev => prev.map(t => t.id === id ? { ...t, plan } : t));
        addLog('Plan Upgraded', `Tenant plan updated to ${plan}`);
      }
    } catch (err) {
      console.error('Failed to upgrade tenant plan in database', err);
    }
  };

  // Helper to append a system audit log
  const addLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      action,
      details,
      timestamp: new Date().toISOString(),
      user: user?.name || 'System User',
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      auditLogs: [newLog, ...tenantData.auditLogs].slice(0, 50)
    };
    saveTenantData(updatedData);
  };

  const clearLogs = () => {
    const updatedData = {
      ...tenantData,
      auditLogs: []
    };
    saveTenantData(updatedData);
  };

  // ==========================================
  // CRM OPERATIONS
  // ==========================================
  const addCustomer = (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      customers: [...tenantData.customers, newCustomer]
    };
    saveTenantData(updatedData);
    addLog('Customer Created', `Added customer: ${customer.name} from ${customer.company}`);
  };

  const updateCustomerStatus = (id: string, status: Customer['status']) => {
    const updatedData = {
      ...tenantData,
      customers: tenantData.customers.map(c => c.id === id ? { ...c, status } : c)
    };
    saveTenantData(updatedData);
    const c = tenantData.customers.find(x => x.id === id);
    addLog('Customer Updated', `Updated status of ${c?.name} to ${status}`);
  };

  const addLead = (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newLead: Lead = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      leads: [...tenantData.leads, newLead]
    };
    saveTenantData(updatedData);
    addLog('Lead Created', `Added sales lead: ${lead.name} (${lead.company}) worth $${lead.value}`);
  };

  const updateLeadStage = (id: string, stage: Lead['stage']) => {
    const lead = tenantData.leads.find(l => l.id === id);
    if (!lead) return;

    let updatedInvoices = [...tenantData.invoices];
    let updatedCustomers = [...tenantData.customers];

    const activeAutoInvoice = tenantData.workflows.some(w => w.id === 'w1' && w.active);
    
    if (stage === 'Won' && lead.stage !== 'Won') {
      const alreadyCustomer = tenantData.customers.some(c => c.email === lead.email);
      let customerId = `cust-${Date.now()}`;
      
      if (!alreadyCustomer) {
        const newCust: Customer = {
          id: customerId,
          name: lead.name,
          email: lead.email,
          phone: '',
          company: lead.company,
          status: 'Active',
          value: lead.value,
          createdAt: new Date().toISOString()
        };
        updatedCustomers.push(newCust);
      } else {
        const existing = tenantData.customers.find(c => c.email === lead.email);
        if (existing) {
          customerId = existing.id;
          updatedCustomers = tenantData.customers.map(c => c.id === existing.id ? { ...c, value: c.value + lead.value, status: 'Active' } : c);
        }
      }

      if (activeAutoInvoice) {
        const invoiceNum = `INV-AUTO-${100 + updatedInvoices.length + 1}`;
        const autoInvoice: Invoice = {
          id: `inv-auto-${Date.now()}`,
          invoiceNumber: invoiceNum,
          customerId: customerId,
          customerName: lead.name,
          date: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          items: [
            { name: `Sales Deal Fulfillment: ${lead.company}`, quantity: 1, price: lead.value }
          ],
          total: lead.value,
          status: 'Pending',
          createdAt: new Date().toISOString()
        };
        updatedInvoices.push(autoInvoice);
      }
    }

    const updatedData = {
      ...tenantData,
      leads: tenantData.leads.map(l => l.id === id ? { ...l, stage, updatedAt: new Date().toISOString() } : l),
      customers: updatedCustomers,
      invoices: updatedInvoices
    };

    saveTenantData(updatedData);
    addLog('Lead Stage Updated', `Moved lead ${lead.name} to ${stage}`);
    
    if (stage === 'Won' && activeAutoInvoice) {
      addLog('Workflow Triggered', `Auto-Invoice rule triggered for Won Lead: ${lead.name}`);
    }
  };

  const deleteLead = (id: string) => {
    const lead = tenantData.leads.find(l => l.id === id);
    const updatedData = {
      ...tenantData,
      leads: tenantData.leads.map(l => l.id === id ? { ...l, deletedAt: new Date().toISOString() } : l)
    };
    saveTenantData(updatedData);
    if (lead) {
      addLog('Lead Deleted', `Removed lead: ${lead.name}`);
    }
  };

  // ==========================================
  // BILLING & INVOICING OPERATIONS
  // ==========================================
  const addInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'date' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const nextNum = tenantData.invoices.length + 1;
    const padding = nextNum < 10 ? '00' : nextNum < 100 ? '0' : '';
    const invoiceNumber = `INV-2026-${padding}${nextNum}`;

    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      invoiceNumber,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    const updatedData = {
      ...tenantData,
      invoices: [...tenantData.invoices, newInvoice]
    };
    saveTenantData(updatedData);
    addLog('Invoice Created', `Issued Invoice ${invoiceNumber} to ${invoice.customerName} for $${invoice.total}`);
  };

  const updateInvoiceStatus = (id: string, status: Invoice['status'], paymentMethod?: string) => {
    const inv = tenantData.invoices.find(i => i.id === id);
    const updatedData = {
      ...tenantData,
      invoices: tenantData.invoices.map(i => i.id === id ? { ...i, status, paymentMethod: status === 'Paid' ? (paymentMethod || 'Stripe Gateway') : i.paymentMethod } : i)
    };
    saveTenantData(updatedData);
    if (inv) {
      addLog('Invoice Updated', `Invoice ${inv.invoiceNumber} status set to ${status} via ${paymentMethod || 'Stripe Gateway'}`);
    }
  };

  // ==========================================
  // INVENTORY OPERATIONS
  // ==========================================
  const addInventoryItem = (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inv-item-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      inventory: [...tenantData.inventory, newItem]
    };
    saveTenantData(updatedData);
    addLog('Inventory Created', `Added stock item: ${item.name} (${item.sku})`);
  };

  const updateInventoryQuantity = (id: string, change: number) => {
    const item = tenantData.inventory.find(i => i.id === id);
    if (!item) return;

    const newQuantity = Math.max(0, item.quantity + change);
    const lowStockTrigger = tenantData.workflows.find(w => w.id === 'w2' && w.active);

    const updatedData = {
      ...tenantData,
      inventory: tenantData.inventory.map(i => i.id === id ? { ...i, quantity: newQuantity } : i)
    };

    saveTenantData(updatedData);
    addLog('Inventory Stock Adjusted', `Adjusted quantity of ${item.name} by ${change}. New quantity: ${newQuantity}`);

    if (newQuantity <= item.minStock && item.quantity > item.minStock && lowStockTrigger) {
      addLog('Workflow Triggered', `Low Stock alert workflow triggered for sku: ${item.sku}. Quantity is below limit of ${item.minStock}`);
    }
  };

  const deleteInventoryItem = (id: string) => {
    const item = tenantData.inventory.find(i => i.id === id);
    const updatedData = {
      ...tenantData,
      inventory: tenantData.inventory.map(i => i.id === id ? { ...i, deletedAt: new Date().toISOString() } : i)
    };
    saveTenantData(updatedData);
    if (item) {
      addLog('Inventory Deleted', `Removed inventory item: ${item.name}`);
    }
  };

  // ==========================================
  // HR & PAYROLL OPERATIONS
  // ==========================================
  const addEmployee = (employee: Omit<Employee, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newEmployee: Employee = {
      ...employee,
      id: `emp-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      employees: [...tenantData.employees, newEmployee]
    };
    saveTenantData(updatedData);
    addLog('Employee Added', `Onboarded employee: ${employee.name} as ${employee.role}`);
  };

  const updateEmployeePayStatus = (id: string, status: Employee['payStatus']) => {
    const emp = tenantData.employees.find(e => e.id === id);
    const updatedData = {
      ...tenantData,
      employees: tenantData.employees.map(e => e.id === id ? { ...e, payStatus: status } : e)
    };
    saveTenantData(updatedData);
    if (emp) {
      addLog('Payroll Updated', `Employee ${emp.name} payroll status set to ${status}`);
    }
  };

  const deleteEmployee = (id: string) => {
    const emp = tenantData.employees.find(e => e.id === id);
    const updatedData = {
      ...tenantData,
      employees: tenantData.employees.map(e => e.id === id ? { ...e, deletedAt: new Date().toISOString() } : e)
    };
    saveTenantData(updatedData);
    if (emp) {
      addLog('Employee Offboarded', `Removed employee records for: ${emp.name}`);
    }
  };

  // ==========================================
  // PROJECT OPERATIONS
  // ==========================================
  const addProject = (project: Omit<Project, 'id' | 'tasks' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newProject: Project = {
      ...project,
      id: `proj-${Date.now()}`,
      tasks: [],
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      projects: [...tenantData.projects, newProject]
    };
    saveTenantData(updatedData);
    addLog('Project Created', `Created project board: ${project.name}`);
  };

  const updateProjectStatus = (id: string, status: Project['status']) => {
    const proj = tenantData.projects.find(p => p.id === id);
    const updatedData = {
      ...tenantData,
      projects: tenantData.projects.map(p => p.id === id ? { ...p, status } : p)
    };
    saveTenantData(updatedData);
    if (proj) {
      addLog('Project Board Updated', `Project: ${proj.name} status updated to ${status}`);
    }
  };

  const addTaskToProject = (projectId: string, task: Omit<ProjectTask, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const proj = tenantData.projects.find(p => p.id === projectId);
    if (!proj) return;

    const newTask: ProjectTask = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const updatedData = {
      ...tenantData,
      projects: tenantData.projects.map(p => {
        if (p.id === projectId) {
          return {
            ...p,
            tasks: [...p.tasks, newTask]
          };
        }
        return p;
      })
    };

    saveTenantData(updatedData);
    addLog('Project Task Added', `Added task "${task.title}" on project board: ${proj.name}`);
  };

  const updateTaskStatus = (projectId: string, taskId: string, status: ProjectTask['status']) => {
    const proj = tenantData.projects.find(p => p.id === projectId);
    if (!proj) return;

    const task = proj.tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedData = {
      ...tenantData,
      projects: tenantData.projects.map(p => {
        if (p.id === projectId) {
          return {
            ...p,
            tasks: p.tasks.map(t => t.id === taskId ? { ...t, status } : t)
          };
        }
        return p;
      })
    };

    saveTenantData(updatedData);
    addLog('Project Task Updated', `Updated task "${task.title}" status to ${status} in board: ${proj.name}`);
  };

  // ==========================================
  // CALENDAR OPERATIONS
  // ==========================================
  const addCalendarEvent = (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newEvent: CalendarEvent = {
      ...event,
      id: `event-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      calendarEvents: [...tenantData.calendarEvents, newEvent]
    };
    saveTenantData(updatedData);
    addLog('Calendar Event Added', `Scheduled event: ${event.title} on ${event.date} at ${event.time}`);
  };

  const deleteCalendarEvent = (id: string) => {
    const ev = tenantData.calendarEvents.find(e => e.id === id);
    const updatedData = {
      ...tenantData,
      calendarEvents: tenantData.calendarEvents.map(e => e.id === id ? { ...e, deletedAt: new Date().toISOString() } : e)
    };
    saveTenantData(updatedData);
    if (ev) {
      addLog('Calendar Event Removed', `Deleted scheduled event: ${ev.title}`);
    }
  };

  // ==========================================
  // WORKFLOW OPERATIONS
  // ==========================================
  const addWorkflow = (rule: Omit<WorkflowRule, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const newRule: WorkflowRule = {
      ...rule,
      id: `flow-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updatedData = {
      ...tenantData,
      workflows: [...tenantData.workflows, newRule]
    };
    saveTenantData(updatedData);
    addLog('Workflow Created', `Defined automation rule: ${rule.name}`);
  };

  const toggleWorkflow = (id: string) => {
    const rule = tenantData.workflows.find(w => w.id === id);
    const updatedData = {
      ...tenantData,
      workflows: tenantData.workflows.map(w => w.id === id ? { ...w, active: !w.active } : w)
    };
    saveTenantData(updatedData);
    if (rule) {
      addLog('Workflow State Flipped', `${rule.name} set to ${!rule.active ? 'ACTIVE' : 'INACTIVE'}`);
    }
  };

  const deleteWorkflow = (id: string) => {
    const rule = tenantData.workflows.find(w => w.id === id);
    const updatedData = {
      ...tenantData,
      workflows: tenantData.workflows.map(w => w.id === id ? { ...w, deletedAt: new Date().toISOString() } : w)
    };
    saveTenantData(updatedData);
    if (rule) {
      addLog('Workflow Deleted', `Removed automation rule: ${rule.name}`);
    }
  };

  const currentTenant = tenants.find(t => t.id === currentTenantId) || null;

  return (
    <BusinessOSContext.Provider
      value={{
        user,
        tenants,
        currentTenant,
        tenantData,
        isLoading,
        login,
        register,
        logout,
        selectTenant,
        registerTenant,
        updateTenantPlan,
        addCustomer,
        updateCustomerStatus,
        addLead,
        updateLeadStage,
        deleteLead,
        addInvoice,
        updateInvoiceStatus,
        addInventoryItem,
        updateInventoryQuantity,
        deleteInventoryItem,
        addEmployee,
        updateEmployeePayStatus,
        deleteEmployee,
        addProject,
        updateProjectStatus,
        addTaskToProject,
        updateTaskStatus,
        addCalendarEvent,
        deleteCalendarEvent,
        addWorkflow,
        toggleWorkflow,
        deleteWorkflow,
        addLog,
        clearLogs
      }}
    >
      {children}
    </BusinessOSContext.Provider>
  );
};

export const useBusinessOS = () => {
  const context = useContext(BusinessOSContext);
  if (context === undefined) {
    throw new Error('useBusinessOS must be used within a BusinessOSProvider');
  }
  return context;
};