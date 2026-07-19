/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import { Tenant, TenantData, User } from './src/types';

// Load env vars immediately (imported before dotenv.config() in server.ts)
dotenv.config();

const DB_FILE = path.join(process.cwd(), 'db.json');

let useRtdb = false;
let adminDb: any = null;
const DB_URL = "https://devicetracker-bba17-default-rtdb.firebaseio.com";

// Look for a database secret in env only (no hardcoded fallback)
const getSecret = () => {
  return process.env.FIREBASE_DATABASE_SECRET || process.env.FIREBASE_DATABASE_SECRET_2;
};

async function getRtdbPath(pathStr: string): Promise<any> {
  if (adminDb) {
    const snapshot = await adminDb.ref(pathStr).once("value");
    return snapshot.val();
  } else {
    const secret = getSecret();
    const url = `${DB_URL}/${pathStr}.json?auth=${secret}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`RTDB GET failed: ${res.statusText}`);
    return res.json();
  }
}

async function setRtdbPath(pathStr: string, data: any): Promise<void> {
  if (adminDb) {
    await adminDb.ref(pathStr).set(data);
  } else {
    const secret = getSecret();
    const url = `${DB_URL}/${pathStr}.json?auth=${secret}`;
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`RTDB SET failed: ${res.statusText}`);
  }
}

async function updateRtdbPath(pathStr: string, data: any): Promise<void> {
  if (adminDb) {
    await adminDb.ref(pathStr).update(data);
  } else {
    const secret = getSecret();
    const url = `${DB_URL}/${pathStr}.json?auth=${secret}`;
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`RTDB UPDATE failed: ${res.statusText}`);
  }
}

async function initFirebaseDatabase() {
  const secret = getSecret();
  
  // If no secret provided, skip Firebase entirely and use local storage
  if (!secret) {
    console.log("ℹ️ No FIREBASE_DATABASE_SECRET provided. Using local db.json storage.");
    useRtdb = false;
    return;
  }

  try {
    // Use REST API with database secret (no Admin SDK needed)
    console.log(`📡 Connecting to Firebase Realtime Database at ${DB_URL}...`);
    
    const testUrl = `${DB_URL}/system/status.json?auth=${secret}`;
    const response = await fetch(testUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lastConnected: new Date().toISOString(),
        platform: "Dalessh BusinessOS",
        status: "online",
        type: "realtime-database-rest"
      })
    });

    if (response.ok) {
      useRtdb = true;
      console.log("🔥 Successfully connected to Firebase Realtime Database via REST API (using Database Secret)!");
    } else {
      const text = await response.text();
      throw new Error(`REST API returned status ${response.status}: ${text}`);
    }
  } catch (error: any) {
    console.error("⚠️ Firebase Realtime Database connection failed. Defaulting to local db.json storage.");
    console.error("Reason:", error?.message || error);
    console.log("💡 Tip: Double check your Database Secret and Database URL configuration.");
    useRtdb = false;
  }
}

// Start Database connection check immediately
initFirebaseDatabase();

// Deep copy of initial seed data to prevent mutating references
const SEED_TENANTS: Tenant[] = [
  {
    id: 'tenant-dalessh-retail',
    name: 'Dalessh Retail Solutions',
    domain: 'retail.dalessh.com',
    industry: 'E-commerce & Retail',
    plan: 'Pro',
    currency: 'USD',
    logoColor: 'from-indigo-500 to-purple-600',
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'tenant-vertex-softwares',
    name: 'Vertex Softwares Ltd',
    domain: 'vertex.io',
    industry: 'SaaS & Enterprise Technology',
    plan: 'Enterprise',
    currency: 'EUR',
    logoColor: 'from-emerald-400 to-teal-600',
    createdAt: '2026-02-15T09:30:00Z'
  }
];

const SEED_DATA: Record<string, TenantData> = {
  'tenant-dalessh-retail': {
    customers: [
      { id: 'c1', name: 'Alice Smith', email: 'alice@gmail.com', phone: '+1 555-0199', company: 'Smith Designs', status: 'Active', value: 4500, createdAt: '2026-03-01T10:00:00Z' },
      { id: 'c2', name: 'Bob Johnson', email: 'bob@johnson.org', phone: '+1 555-0142', company: 'Johnson Logistics', status: 'Active', value: 12500, createdAt: '2026-03-12T11:20:00Z' },
      { id: 'c3', name: 'Charlie Green', email: 'charlie@greenfield.com', phone: '+1 555-0177', company: 'Greenfield Grocery', status: 'Inactive', value: 0, createdAt: '2026-04-05T09:15:00Z' },
      { id: 'c4', name: 'Diana Prince', email: 'diana@themyscira.com', phone: '+1 555-0111', company: 'Wayne Enterprises', status: 'Active', value: 24000, createdAt: '2026-04-20T14:30:00Z' }
    ],
    leads: [
      { id: 'l1', name: 'Edward Nygma', company: 'Enigma Labs', email: 'edward@enigmalabs.com', value: 15000, stage: 'Proposal', createdAt: '2026-07-10T10:00:00Z', updatedAt: '2026-07-15T10:00:00Z' },
      { id: 'l2', name: 'Harvey Dent', company: 'Gotham District', email: 'harvey@gotham.gov', value: 8500, stage: 'Qualified', createdAt: '2026-07-10T11:45:00Z', updatedAt: '2026-07-16T11:45:00Z' },
      { id: 'l3', name: 'Selina Kyle', company: 'Catwalk Imports', email: 'selina@kyle.net', value: 30000, stage: 'Negotiation', createdAt: '2026-07-10T15:20:00Z', updatedAt: '2026-07-17T15:20:00Z' },
      { id: 'l4', name: 'Bruce Wayne', company: 'Wayne Tech', email: 'bruce@wayne.corp', value: 120000, stage: 'Won', createdAt: '2026-07-10T01:10:00Z', updatedAt: '2026-07-18T01:10:00Z' },
      { id: 'l5', name: 'Oswald Cobblepot', company: 'Iceberg Lounge', email: 'oswald@iceberg.club', value: 50000, stage: 'Contacted', createdAt: '2026-07-10T09:00:00Z', updatedAt: '2026-07-14T09:00:00Z' }
    ],
    invoices: [
      {
        id: 'i1',
        invoiceNumber: 'INV-2026-001',
        customerId: 'c1',
        customerName: 'Alice Smith',
        date: '2026-07-01',
        dueDate: '2026-07-31',
        items: [
          { name: 'SaaS Platform Setup', quantity: 1, price: 1500 },
          { name: 'E-commerce Custom Layout', quantity: 1, price: 3000 }
        ],
        total: 4500,
        status: 'Paid',
        paymentMethod: 'Stripe Credit Card',
        createdAt: '2026-07-01T08:00:00Z'
      },
      {
        id: 'i2',
        invoiceNumber: 'INV-2026-002',
        customerId: 'c2',
        customerName: 'Bob Johnson',
        date: '2026-07-05',
        dueDate: '2026-08-05',
        items: [
          { name: 'Subscription Plan (Annual - Grow)', quantity: 1, price: 12500 }
        ],
        total: 12500,
        status: 'Pending',
        createdAt: '2026-07-05T09:00:00Z'
      },
      {
        id: 'i3',
        invoiceNumber: 'INV-2026-003',
        customerId: 'c4',
        customerName: 'Diana Prince',
        date: '2026-06-15',
        dueDate: '2026-07-15',
        items: [
          { name: 'Corporate Logistics Integration', quantity: 2, price: 12000 }
        ],
        total: 24000,
        status: 'Overdue',
        createdAt: '2026-06-15T10:00:00Z'
      }
    ],
    inventory: [
      { id: 'inv1', name: 'Dalessh POS Terminal v4', sku: 'POS-T4-IND', quantity: 45, minStock: 10, price: 349, category: 'Hardware', createdAt: '2026-06-01T08:00:00Z' },
      { id: 'inv2', name: 'Wireless Barcode Scanner', sku: 'BAR-WLS-02', quantity: 8, minStock: 15, price: 89, category: 'Accessories', createdAt: '2026-06-01T08:00:00Z' },
      { id: 'inv3', name: 'Thermal Receipt Roll (50pk)', sku: 'RECEIPT-T50', quantity: 120, minStock: 30, price: 29, category: 'Consumables', createdAt: '2026-06-01T08:00:00Z' },
      { id: 'inv4', name: 'Security RFID Tags (1000pk)', sku: 'RFID-1K-SEC', quantity: 14, minStock: 5, price: 199, category: 'Security', createdAt: '2026-06-01T08:00:00Z' }
    ],
    employees: [
      { id: 'e1', name: 'Sarah Connor', email: 'sarah@dalessh.com', role: 'Operations Director', department: 'Management', salary: 8500, payStatus: 'Paid', bankAccount: 'US-****4456', createdAt: '2026-05-01T08:00:00Z' },
      { id: 'e2', name: 'John Connor', email: 'john@dalessh.com', role: 'Support Specialist', department: 'Customer Success', salary: 3800, payStatus: 'Paid', bankAccount: 'US-****9922', createdAt: '2026-05-01T08:00:00Z' },
      { id: 'e3', name: 'Miles Dyson', email: 'miles@cyberdyne.org', role: 'Chief Architect', department: 'Engineering', salary: 12000, payStatus: 'Pending', bankAccount: 'US-****1010', createdAt: '2026-05-01T08:00:00Z' },
      { id: 'e4', name: 'Marcus Wright', email: 'marcus@dalessh.com', role: 'QA Engineer', department: 'Engineering', salary: 5200, payStatus: 'Paid', bankAccount: 'US-****7723', createdAt: '2026-05-01T08:00:00Z' }
    ],
    projects: [
      {
        id: 'p1',
        name: 'Warehouse Migration v2',
        description: 'Migrating the inventory flow mapping database to physical warehouse logistics in Chicago.',
        status: 'In Progress',
        budget: 50000,
        deadline: '2026-09-30',
        tasks: [
          { id: 'pt1', title: 'Audit current inventory databases', assignee: 'Miles Dyson', priority: 'High', status: 'Done', createdAt: '2026-06-15T08:00:00Z' },
          { id: 'pt2', title: 'Set up cloud server syncing rails', assignee: 'Miles Dyson', priority: 'High', status: 'In Progress', createdAt: '2026-06-15T08:00:00Z' },
          { id: 'pt3', title: 'Deploy wireless terminals to forklift operators', assignee: 'John Connor', priority: 'Medium', status: 'Todo', createdAt: '2026-06-15T08:00:00Z' },
          { id: 'pt4', title: 'Staff training seminars', assignee: 'Sarah Connor', priority: 'Low', status: 'Todo', createdAt: '2026-06-15T08:00:00Z' }
        ],
        createdAt: '2026-06-01T08:00:00Z'
      },
      {
        id: 'p2',
        name: 'Omnichannel POS Launch',
        description: 'Enabling real-time checkout synchronization with Shopify and WooCommerce.',
        status: 'Planning',
        budget: 15000,
        deadline: '2026-11-15',
        tasks: [
          { id: 'pt5', title: 'Draft API bridge endpoints', assignee: 'Miles Dyson', priority: 'High', status: 'Todo', createdAt: '2026-06-20T08:00:00Z' },
          { id: 'pt6', title: 'Write Shopify OAuth integration flow', assignee: 'Marcus Wright', priority: 'Medium', status: 'Todo', createdAt: '2026-06-20T08:00:00Z' }
        ],
        createdAt: '2026-06-01T08:00:00Z'
      }
    ],
    calendarEvents: [
      { id: 'ev1', title: 'Weekly Core Alignment', date: '2026-07-20', time: '10:00', duration: 45, type: 'Meeting', participants: ['Sarah Connor', 'Miles Dyson'], createdAt: '2026-07-01T08:00:00Z' },
      { id: 'ev2', title: 'Call Greenfield Grocery (Follow-up)', date: '2026-07-21', time: '14:30', duration: 15, type: 'Call', participants: ['John Connor'], createdAt: '2026-07-01T08:00:00Z' },
      { id: 'ev3', title: 'Review Annual Financial Audits', date: '2026-07-22', time: '11:00', duration: 120, type: 'Meeting', participants: ['Sarah Connor', 'Bruce Wayne'], createdAt: '2026-07-01T08:00:00Z' },
      { id: 'ev4', title: 'Deploy Security Patch v4.2', date: '2026-07-24', time: '22:00', duration: 60, type: 'Task', participants: ['Miles Dyson'], createdAt: '2026-07-01T08:00:00Z' }
    ],
    workflows: [
      { id: 'w1', name: 'Auto-invoice on Won Leads', trigger: 'Lead stage changed to Won', action: 'Generate Pending Draft Invoice for full Lead Value', active: true, createdAt: '2026-06-01T08:00:00Z' },
      { id: 'w2', name: 'Low Stock Alert Notification', trigger: 'Inventory stock level < minStock', action: 'Send Slack webhook + Email Operations team', active: true, createdAt: '2026-06-01T08:00:00Z' },
      { id: 'w3', name: 'Payroll Auto-Transfer Trigger', trigger: 'Last business day of the month', action: 'Direct Deposit matching Employees array salary values', active: false, createdAt: '2026-06-01T08:00:00Z' }
    ],
    auditLogs: [
      { id: 'log1', action: 'Tenant Initialized', details: 'Dalessh Retail Solutions workspace was created and seeded', timestamp: '2026-07-18T04:00:00Z', user: 'System', createdAt: '2026-07-18T04:00:00Z' },
      { id: 'log2', action: 'Lead Stage Updated', details: 'Bruce Wayne moved from Negotiation to Won (Value: $120,000)', timestamp: '2026-07-18T04:01:00Z', user: 'Sarah Connor', createdAt: '2026-07-18T04:01:00Z' },
      { id: 'log3', action: 'Invoice Issued', details: 'Pending Invoice INV-2026-002 created for Bob Johnson', timestamp: '2026-07-18T04:01:15Z', user: 'Sarah Connor', createdAt: '2026-07-18T04:01:15Z' }
    ]
  },
  'tenant-vertex-softwares': {
    customers: [
      { id: 'v_c1', name: 'Elon Musk', email: 'elon@spacex.com', phone: '+1 444-0909', company: 'SpaceX', status: 'Active', value: 80000, createdAt: '2026-04-10T12:00:00Z' },
      { id: 'v_c2', name: 'Satya Nadella', email: 'satya@microsoft.com', phone: '+1 444-0101', company: 'Microsoft Corp', status: 'Active', value: 150000, createdAt: '2026-05-18T10:30:00Z' }
    ],
    leads: [
      { id: 'v_l1', name: 'Tim Cook', company: 'Apple Inc', email: 'tcook@apple.com', value: 350000, stage: 'Negotiation', createdAt: '2026-07-10T09:15:00Z', updatedAt: '2026-07-17T09:15:00Z' },
      { id: 'v_l2', name: 'Jensen Huang', company: 'NVIDIA Corp', email: 'jensen@nvidia.com', value: 500000, stage: 'Proposal', createdAt: '2026-07-10T02:00:00Z', updatedAt: '2026-07-18T02:00:00Z' }
    ],
    invoices: [
      {
        id: 'v_i1',
        invoiceNumber: 'INV-VTX-001',
        customerId: 'v_c1',
        customerName: 'Elon Musk',
        date: '2026-07-01',
        dueDate: '2026-07-31',
        items: [
          { name: 'Enterprise Cloud Orchestrator', quantity: 1, price: 80000 }
        ],
        total: 80000,
        status: 'Paid',
        paymentMethod: 'ACH Direct',
        createdAt: '2026-07-01T08:00:00Z'
      }
    ],
    inventory: [
      { id: 'v_inv1', name: 'GPU Instance Cluster - Shared', sku: 'GPU-H100-S', quantity: 120, minStock: 20, price: 499, category: 'Cloud Infrastructure', createdAt: '2026-06-01T08:00:00Z' },
      { id: 'v_inv2', name: 'Developer Workspace Licenses', sku: 'LIC-DEV-WS', quantity: 450, minStock: 50, price: 29, category: 'Software Licenses', createdAt: '2026-06-01T08:00:00Z' }
    ],
    employees: [
      { id: 'v_e1', name: 'Guido van Rossum', email: 'guido@vertex.io', role: 'Fellow Engineer', department: 'R&D', salary: 18000, payStatus: 'Paid', bankAccount: 'NL-****8823', createdAt: '2026-05-01T08:00:00Z' },
      { id: 'v_e2', name: 'Linus Torvalds', email: 'linus@vertex.io', role: 'Core Kernel Dev', department: 'Engineering', salary: 19500, payStatus: 'Paid', bankAccount: 'FI-****9910', createdAt: '2026-05-01T08:00:00Z' }
    ],
    projects: [
      {
        id: 'v_p1',
        name: 'DeepLearn Engine v5',
        description: 'Training and deployment pipeline for custom fine-tuned LLM agents.',
        status: 'In Progress',
        budget: 450000,
        deadline: '2026-10-31',
        tasks: [
          { id: 'v_pt1', title: 'Data pipeline preparation and scraping controls', assignee: 'Guido van Rossum', priority: 'High', status: 'Done', createdAt: '2026-06-15T08:00:00Z' },
          { id: 'v_pt2', title: 'Supercomputing cluster resource allocation', assignee: 'Linus Torvalds', priority: 'High', status: 'In Progress', createdAt: '2026-06-15T08:00:00Z' }
        ],
        createdAt: '2026-06-01T08:00:00Z'
      }
    ],
    calendarEvents: [
      { id: 'v_ev1', title: 'Architecture Review: GPU scaling', date: '2026-07-21', time: '15:00', duration: 90, type: 'Meeting', participants: ['Guido van Rossum', 'Linus Torvalds'], createdAt: '2026-07-01T08:00:00Z' }
    ],
    workflows: [
      { id: 'v_w1', name: 'Auto-Scale GPU Provisioning', trigger: 'Instance stock falls below 15%', action: 'Trigger AWS Cluster Deployment Hook', active: true, createdAt: '2026-06-01T08:00:00Z' }
    ],
    auditLogs: [
      { id: 'v_log1', action: 'Enterprise Tenant Bootstrapped', details: 'Seeded with cloud computational records and engineers', timestamp: '2026-07-18T04:00:00Z', user: 'System', createdAt: '2026-07-18T04:00:00Z' }
    ]
  }
};

interface DbSchema {
  users: User[];
  tenants: Tenant[];
  tenantData: Record<string, TenantData>;
}

async function ensureDbInitialized(): Promise<DbSchema> {
  try {
    const fileExists = await fs.access(DB_FILE).then(() => true).catch(() => false);
    if (!fileExists) {
      const initialDb: DbSchema = {
        users: [
          {
            id: 'u1',
            email: 'admin@dalessh.com',
            password: 'password123', // Clean, secure local prototype password
            name: 'Sarah Connor',
            role: 'Chief Operations Officer',
            tenantId: 'tenant-dalessh-retail',
            createdAt: '2026-06-01T00:00:00Z'
          }
        ],
        tenants: SEED_TENANTS,
        tenantData: SEED_DATA
      };
      await fs.writeFile(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
      return initialDb;
    }

    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to initialize local JSON database. Falling back to memory.', error);
    return {
      users: [],
      tenants: SEED_TENANTS,
      tenantData: SEED_DATA
    };
  }
}

async function saveDb(db: DbSchema): Promise<void> {
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export const dbService = {
  getUsers: async (): Promise<User[]> => {
    if (useRtdb) {
      try {
        const usersObj = await getRtdbPath("users");
        let users: User[] = [];
        if (usersObj) {
          if (Array.isArray(usersObj)) {
            users = usersObj.filter(Boolean);
          } else {
            users = Object.values(usersObj);
          }
        }
        if (users.length === 0) {
          const localDb = await ensureDbInitialized();
          for (const u of localDb.users) {
            await setRtdbPath(`users/${u.id}`, u);
            users.push(u);
          }
        }
        return users;
      } catch (err) {
        console.error("RTDB getUsers failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    return localDb.users;
  },

  addUser: async (user: User): Promise<void> => {
    if (useRtdb) {
      try {
        await setRtdbPath(`users/${user.id}`, user);
        return;
      } catch (err) {
        console.error("RTDB addUser failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    localDb.users.push(user);
    await saveDb(localDb);
  },

  getTenants: async (): Promise<Tenant[]> => {
    if (useRtdb) {
      try {
        const tenantsObj = await getRtdbPath("tenants");
        let tenants: Tenant[] = [];
        if (tenantsObj) {
          if (Array.isArray(tenantsObj)) {
            tenants = tenantsObj.filter(Boolean);
          } else {
            tenants = Object.values(tenantsObj);
          }
        }
        if (tenants.length === 0) {
          for (const t of SEED_TENANTS) {
            await setRtdbPath(`tenants/${t.id}`, t);
            tenants.push(t);
          }
        }
        return tenants;
      } catch (err) {
        console.error("RTDB getTenants failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    return localDb.tenants;
  },

  saveTenant: async (tenant: Tenant): Promise<void> => {
    if (useRtdb) {
      try {
        await setRtdbPath(`tenants/${tenant.id}`, tenant);
        return;
      } catch (err) {
        console.error("RTDB saveTenant failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    localDb.tenants.push(tenant);
    await saveDb(localDb);
  },

  updateTenant: async (tenantId: string, updatedTenant: Partial<Tenant>): Promise<void> => {
    if (useRtdb) {
      try {
        await updateRtdbPath(`tenants/${tenantId}`, updatedTenant);
        return;
      } catch (err) {
        console.error("RTDB updateTenant failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    localDb.tenants = localDb.tenants.map(t => t.id === tenantId ? { ...t, ...updatedTenant } : t);
    await saveDb(localDb);
  },

  getTenantData: async (tenantId: string): Promise<TenantData> => {
    if (useRtdb) {
      try {
        const data = await getRtdbPath(`tenantData/${tenantId}`);
        if (data) {
          const normalizeArray = (arr: any) => {
            if (!arr) return [];
            if (Array.isArray(arr)) return arr.filter(Boolean);
            return Object.values(arr);
          };
          // Filter out soft-deleted items
          const filterDeleted = <T extends { deletedAt?: string }>(arr: T[]): T[] => 
            arr.filter(item => !item.deletedAt);
          
          return {
            customers: filterDeleted(normalizeArray(data.customers)),
            leads: filterDeleted(normalizeArray(data.leads)),
            invoices: filterDeleted(normalizeArray(data.invoices)),
            inventory: filterDeleted(normalizeArray(data.inventory)),
            employees: filterDeleted(normalizeArray(data.employees)),
            projects: filterDeleted(normalizeArray(data.projects)),
            calendarEvents: filterDeleted(normalizeArray(data.calendarEvents)),
            workflows: filterDeleted(normalizeArray(data.workflows)),
            auditLogs: filterDeleted(normalizeArray(data.auditLogs))
          };
        } else {
          const initial = SEED_DATA[tenantId] || {
            customers: [],
            leads: [],
            invoices: [],
            inventory: [],
            employees: [],
            projects: [],
            calendarEvents: [],
            workflows: [],
            auditLogs: [
              {
                id: 'init-log',
                action: 'Workspace Created',
                details: 'Welcome to your newly provisioned business workspace.',
                timestamp: new Date().toISOString(),
                user: 'System',
                createdAt: new Date().toISOString()
              }
            ]
          };
          await setRtdbPath(`tenantData/${tenantId}`, initial);
          return initial;
        }
      } catch (err) {
        console.error("RTDB getTenantData failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    if (!localDb.tenantData[tenantId]) {
      localDb.tenantData[tenantId] = {
        customers: [],
        leads: [],
        invoices: [],
        inventory: [],
        employees: [],
        projects: [],
        calendarEvents: [],
        workflows: [],
        auditLogs: [
          {
            id: 'init-log',
            action: 'Workspace Created',
            details: 'Welcome to your newly provisioned business workspace.',
            timestamp: new Date().toISOString(),
            user: 'System',
            createdAt: new Date().toISOString()
          }
        ]
      };
      await saveDb(localDb);
    }
    // Filter out soft-deleted items (those with deletedAt)
    const filterActive = <T extends { deletedAt?: string }>(arr: T[]): T[] => 
      arr.filter(item => !item.deletedAt);
    
    const tenantData = localDb.tenantData[tenantId];
    return {
      customers: filterActive(tenantData.customers),
      leads: filterActive(tenantData.leads),
      invoices: filterActive(tenantData.invoices),
      inventory: filterActive(tenantData.inventory),
      employees: filterActive(tenantData.employees),
      projects: filterActive(tenantData.projects),
      calendarEvents: filterActive(tenantData.calendarEvents),
      workflows: filterActive(tenantData.workflows),
      auditLogs: tenantData.auditLogs
    };
  },

  saveTenantData: async (tenantId: string, data: TenantData): Promise<void> => {
    if (useRtdb) {
      try {
        await setRtdbPath(`tenantData/${tenantId}`, data);
        return;
      } catch (err) {
        console.error("RTDB saveTenantData failed, falling back to db.json", err);
      }
    }
    const localDb = await ensureDbInitialized();
    localDb.tenantData[tenantId] = data;
    await saveDb(localDb);
  }
};
