/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SubscriptionPlan = 'Free' | 'Pro' | 'Enterprise';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string; // Soft delete
}

export interface Tenant extends BaseEntity {
  name: string;
  domain: string;
  industry: string;
  plan: SubscriptionPlan;
  currency: string;
  logoColor: string;
  stripeCustomerId?: string;
}

export interface Customer extends BaseEntity {
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'Active' | 'Lead' | 'Inactive';
  value: number;
}

export interface Lead extends BaseEntity {
  name: string;
  company: string;
  email: string;
  value: number;
  stage: 'Contacted' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';
}

export interface InvoiceItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Invoice extends BaseEntity {
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  total: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  paymentMethod?: string;
}

export interface InventoryItem extends BaseEntity {
  name: string;
  sku: string;
  quantity: number;
  minStock: number;
  price: number;
  category: string;
}

export interface Employee extends BaseEntity {
  name: string;
  email: string;
  role: string;
  department: string;
  salary: number;
  payStatus: 'Paid' | 'Pending';
  bankAccount?: string;
}

export interface ProjectTask extends BaseEntity {
  title: string;
  assignee: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Todo' | 'In Progress' | 'Review' | 'Done';
}

export interface Project extends BaseEntity {
  name: string;
  description: string;
  status: 'Planning' | 'In Progress' | 'Review' | 'Completed';
  budget: number;
  deadline: string;
  tasks: ProjectTask[];
}

export interface CalendarEvent extends BaseEntity {
  title: string;
  date: string;
  time: string;
  duration: number; // in minutes
  type: 'Meeting' | 'Call' | 'Task' | 'Reminder';
  participants: string[];
}

export interface WorkflowRule extends BaseEntity {
  name: string;
  trigger: string;
  action: string;
  active: boolean;
}

export interface AuditLog extends BaseEntity {
  action: string;
  details: string;
  timestamp: string;
  user: string;
}

export interface TenantData {
  customers: Customer[];
  leads: Lead[];
  invoices: Invoice[];
  inventory: InventoryItem[];
  employees: Employee[];
  projects: Project[];
  calendarEvents: CalendarEvent[];
  workflows: WorkflowRule[];
  auditLogs: AuditLog[];
}

export interface User extends BaseEntity {
  email: string;
  password?: string;
  name: string;
  role: string;
  tenantId: string;
}

export interface Restaurant {
  id: number;
  name: string;
  restaurantType: string;
  cuisineType: string;
  websiteUrl: string;
  phone: string;
  email: string;
  country: string;
  state: string;
  city: string;
  address: string;
  priceRange: string;
  dateAdded: string;
  sourcePage: string;
}

export interface RestaurantFilters {
  search?: string;
  cuisineType?: string;
  country?: string;
  city?: string;
  restaurantType?: string;
  priceRange?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedRestaurants {
  restaurants: Restaurant[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

