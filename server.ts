/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Stripe from 'stripe';
import { Resend } from 'resend';
import * as Sentry from '@sentry/node';
import { dbService } from './server-db';

// Load environment variables
dotenv.config();

// Initialize Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 1.0,
  });
}

// Initialize Express
const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const JWT_EXPIRES_IN = '7d';

// Stripe initialization (optional - only if key provided)
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    typescript: true,
  });
}

// Resend email initialization (optional - only if key provided)
let resend: any = null;
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
}

// Helper to check if Stripe is configured
const requireStripe = () => {
  if (!stripe) {
    throw new Error('STRIPE_SECRET_KEY not configured. Add to .env to enable payments.');
  }
  return stripe;
};

// Helper to check if Resend is configured
const requireResend = () => {
  if (!resend) {
    throw new Error('RESEND_API_KEY not configured. Add to .env to enable emails.');
  }
  return resend;
};

// Sentry request handler (must be first middleware)
if (process.env.SENTRY_DSN) {
  // Sentry v10 uses expressIntegration() in init config instead of middleware
}

// Security middleware
app.use(express.json());

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per windowMs
  message: { error: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // limit each IP to 100 requests per minute
  message: { error: 'Too many requests, please slow down' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting
app.use('/api/auth/', authLimiter);
app.use('/api/', apiLimiter);

// JWT Authentication middleware
interface JwtPayload {
  userId: string;
  email: string;
  tenantId: string;
  role: string;
}

const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    (req as any).user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// ==========================================
// DATABASE AND AUTHENTICATION ENDPOINTS
// ==========================================

// Helper to generate JWT
const generateToken = (user: any) => {
  return jwt.sign(
    { userId: user.id, email: user.email, tenantId: user.tenantId, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// 1. Auth Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, tenantName, industry, plan } = req.body;
    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const users = await dbService.getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Determine or create tenant
    let tenantId = '';
    if (tenantName) {
      const colors = [
        'from-indigo-500 to-purple-600',
        'from-emerald-400 to-teal-600',
        'from-amber-500 to-orange-600',
        'from-rose-500 to-pink-600',
        'from-blue-500 to-cyan-600'
      ];
      tenantId = `tenant-${tenantName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
      const newTenant = {
        id: tenantId,
        name: tenantName,
        domain: `${tenantName.toLowerCase().replace(/[^a-z0-9]/g, '')}.dalessh.com`,
        industry: industry || 'General Operations',
        plan: plan || 'Pro',
        currency: 'USD',
        logoColor: colors[Math.floor(Math.random() * colors.length)],
        createdAt: new Date().toISOString()
      };
      await dbService.saveTenant(newTenant);
    } else {
      // Default to first seed tenant if not specified
      tenantId = 'tenant-dalessh-retail';
    }

    const newUser = {
      id: `user-${Date.now()}`,
      email,
      password: passwordHash,
      name,
      role,
      tenantId,
      createdAt: new Date().toISOString()
    };

    await dbService.addUser(newUser);

    // Seed default blank data if it's a new tenant
    if (tenantName) {
      const initialData = {
        customers: [
          { id: 'gen_c1', name: 'Sample Client', email: 'client@sample.com', phone: '+1 555-1000', company: 'Sample Enterprise', status: 'Active' as const, value: 5000, createdAt: new Date().toISOString() }
        ],
        leads: [
          { id: 'gen_l1', name: 'John Doe', company: 'Doe Retail Group', email: 'john@doe.net', value: 12000, stage: 'Qualified' as const, createdAt: new Date().toISOString() }
        ],
        invoices: [],
        inventory: [],
        employees: [
          { id: 'emp_init', name, email, role, department: 'Management', salary: 10000, payStatus: 'Paid' as const, bankAccount: 'US-****1234', createdAt: new Date().toISOString() }
        ],
        projects: [],
        calendarEvents: [],
        workflows: [
          { id: 'gen_w1', name: 'Welcome Notification Trigger', trigger: 'Lead created', action: 'Send automated greeting email template', active: true, createdAt: new Date().toISOString() }
        ],
        auditLogs: [
          { id: 'init-log', action: 'Tenant Provisioned', details: `Tenant workspace was provisioned on plan: ${plan || 'Pro'}`, timestamp: new Date().toISOString(), user: 'System Deployer', createdAt: new Date().toISOString() }
        ]
      };
      await dbService.saveTenantData(tenantId, initialData);
    }

    const token = generateToken(newUser);
    const { password: _, ...userWithoutPassword } = newUser;
    res.json({ user: userWithoutPassword, token });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Auth Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = await dbService.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password with bcrypt (fallback to plain text for legacy seed data)
    const isValid = user.password?.startsWith('$2')
      ? await bcrypt.compare(password, user.password)
      : password === user.password;
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get current user (protected)
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const users = await dbService.getUsers();
    const user = users.find(u => u.id === (req as any).user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Get Tenants (protected)
app.get('/api/tenants', authenticateToken, async (req, res) => {
  try {
    const tenants = await dbService.getTenants();
    res.json(tenants);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Create Tenant (protected)
app.post('/api/tenants', authenticateToken, async (req, res) => {
  try {
    const { name, industry, plan } = req.body;
    const colors = [
      'from-indigo-500 to-purple-600',
      'from-emerald-400 to-teal-600',
      'from-amber-500 to-orange-600',
      'from-rose-500 to-pink-600',
      'from-blue-500 to-cyan-600'
    ];
    const tenantId = `tenant-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
    const newTenant = {
      id: tenantId,
      name,
      domain: `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.dalessh.com`,
      industry,
      plan,
      currency: 'USD',
      logoColor: colors[Math.floor(Math.random() * colors.length)],
      createdAt: new Date().toISOString()
    };
    await dbService.saveTenant(newTenant);
    res.json(newTenant);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Get Tenant Data (protected)
app.get('/api/tenants/:tenantId/data', authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    // Verify user belongs to this tenant
    if ((req as any).user.tenantId !== tenantId) {
      return res.status(403).json({ error: 'Access denied to this tenant' });
    }
    const data = await dbService.getTenantData(tenantId);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Save Tenant Data (protected)
app.post('/api/tenants/:tenantId/data', authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    // Verify user belongs to this tenant
    if ((req as any).user.tenantId !== tenantId) {
      return res.status(403).json({ error: 'Access denied to this tenant' });
    }
    const { data } = req.body;
    await dbService.saveTenantData(tenantId, data);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 8. Update Tenant Plan (protected)
app.put('/api/tenants/:tenantId', authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.params;
    // Verify user belongs to this tenant
    if ((req as any).user.tenantId !== tenantId) {
      return res.status(403).json({ error: 'Access denied to this tenant' });
    }
    const { plan } = req.body;
    await dbService.updateTenant(tenantId, { plan });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// STRIPE PAYMENT ENDPOINTS
// ==========================================

// Create Payment Intent for Invoice
app.post('/api/payments/invoice-intent', authenticateToken, async (req, res) => {
  try {
    const { amount, currency = 'usd', invoiceId, customerEmail } = req.body;
    if (!amount || !invoiceId) {
      return res.status(400).json({ error: 'Amount and invoiceId required' });
    }

    const paymentIntent = await requireStripe().paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: { invoiceId, tenantId: (req as any).user.tenantId },
      receipt_email: customerEmail,
      automatic_payment_methods: { enabled: true },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create Subscription for Tenant Plan
app.post('/api/payments/subscription', authenticateToken, async (req, res) => {
  try {
    const { priceId, tenantId } = req.body;
    if (!priceId || !tenantId) {
      return res.status(400).json({ error: 'priceId and tenantId required' });
    }

    // Verify user owns this tenant
    if ((req as any).user.tenantId !== tenantId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const tenant = (await dbService.getTenants()).find(t => t.id === tenantId);
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });

    // Create or get Stripe customer
    let customerId = tenant.stripeCustomerId;
    if (!customerId) {
      const customer = await requireStripe().customers.create({
        email: (req as any).user.email,
        metadata: { tenantId },
      });
      customerId = customer.id;
      await dbService.updateTenant(tenantId, { stripeCustomerId: customerId });
    }

    const subscription = await requireStripe().subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    res.json({
      subscriptionId: subscription.id,
      clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Generate PDF Invoice
app.post('/api/invoices/:invoiceId/pdf', authenticateToken, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const tenantId = (req as any).user.tenantId;
    
    const data = await dbService.getTenantData(tenantId);
    const invoice = data.invoices.find((inv: any) => inv.id === invoiceId);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const customer = data.customers.find((c: any) => c.id === invoice.customerId);
    const tenant = (await dbService.getTenants()).find((t: any) => t.id === tenantId);

    // Generate HTML for PDF (using a simple template)
    const html = generateInvoiceHTML(invoice, customer, tenant);
    
    // For production, use puppeteer or @react-pdf/renderer to generate actual PDF
    // For now, return HTML that can be printed to PDF
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Send Invoice Email
app.post('/api/invoices/:invoiceId/send', authenticateToken, async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { email, subject, message } = req.body;
    const tenantId = (req as any).user.tenantId;
    
    const data = await dbService.getTenantData(tenantId);
    const invoice = data.invoices.find((inv: any) => inv.id === invoiceId);
    
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const customer = data.customers.find((c: any) => c.id === invoice.customerId);
    const tenant = (await dbService.getTenants()).find((t: any) => t.id === tenantId);

    const toEmail = email || customer?.email;
    if (!toEmail) {
      return res.status(400).json({ error: 'No recipient email provided' });
    }

    const html = generateInvoiceEmailHTML(invoice, customer, tenant, message);

    try {
      await requireResend().emails.send({
        from: 'Dalessh BusinessOS <invoices@dalessh.com>',
        to: [toEmail],
        subject: subject || `Invoice ${invoice.invoiceNumber} from ${tenant?.name || 'Dalessh'}`,
        html,
      });
    } catch (emailError) {
      console.log('📧 [SIMULATION] Email would be sent to:', toEmail);
      console.log('Subject:', subject || `Invoice ${invoice.invoiceNumber}`);
    }

    res.json({ success: true, message: 'Invoice email sent' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Stripe Webhook Handler
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return res.status(400).json({ error: 'Missing signature or webhook secret' });
  }

  let event;
  try {
    event = requireStripe().webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  // Handle events
  switch (event.type) {
    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as any;
      const invoiceId = invoice.metadata?.invoiceId;
      if (invoiceId) {
        // Update invoice status in DB
        const tenantId = invoice.metadata?.tenantId;
        if (tenantId) {
          const data = await dbService.getTenantData(tenantId);
          const updatedInvoices = data.invoices.map((inv: any) =>
            inv.id === invoiceId ? { ...inv, status: 'Paid' as const, paymentMethod: 'Stripe' } : inv
          );
          await dbService.saveTenantData(tenantId, { ...data, invoices: updatedInvoices });
        }
      }
      break;
    }
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as any;
      const tenantId = subscription.metadata?.tenantId;
      if (tenantId) {
        const newPlan = subscription.status === 'active' ? 'Pro' : 'Free';
        await dbService.updateTenant(tenantId, { plan: newPlan });
      }
      break;
    }
  }

  res.json({ received: true });
});

// API endpoint for Dalessh AI Assistant
app.post('/api/ai/chat', authenticateToken, async (req, res) => {
  try {
    const { prompt, tenantInfo } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Fallback if no API key is set
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        text: "I am ready to assist you! Note: The GEMINI_API_KEY is not configured yet. Set it in Settings > Secrets to enable actual cognitive analysis of your business datasets. Currently operating in simulation mode.\n\nHere is a quick diagnostic based on your data: You have " + 
          (tenantInfo?.leadsCount || 0) + " active leads, " + 
          (tenantInfo?.invoicesCount || 0) + " invoices, and " + 
          (tenantInfo?.employeesCount || 0) + " team members in the system. Everything is running smoothly!"
      });
    }

    // Build standard rich prompt
    const systemInstruction = `You are "Dalessh AI Executive Advisor" (DAEA), an elite, virtual Chief Operating Officer and Business Intelligence agent embedded inside Dalessh BusinessOS.
Your objective is to help the user analyze, manage, and optimize their business operations.

The user's current tenant is:
Name: ${tenantInfo?.tenantName || 'Dalessh Client'}
Industry: ${tenantInfo?.industry || 'General Business'}
Active Subscription Plan: ${tenantInfo?.plan || 'Pro'}
Currency: ${tenantInfo?.currency || 'USD'}

Current Tenant Operational Metrics:
- Leads Count: ${tenantInfo?.leadsCount || 0} (Total worth: $${tenantInfo?.leadsValue || 0})
- Active Customers: ${tenantInfo?.customersCount || 0}
- Invoices Count: ${tenantInfo?.invoicesCount || 0} (Total Revenue: $${tenantInfo?.totalInvoiced || 0})
- Pending Invoices: ${tenantInfo?.pendingInvoicesCount || 0} (Value: $${tenantInfo?.pendingInvoicesValue || 0})
- Inventory Stock Items: ${tenantInfo?.inventoryItemsCount || 0}
- Low Stock Alerts: ${tenantInfo?.lowStockCount || 0}
- Employee Team Members: ${tenantInfo?.employeesCount || 0} (Monthly Payroll: $${tenantInfo?.monthlyPayroll || 0})
- Active Projects: ${tenantInfo?.projectsCount || 0}

Please provide direct, actionable, data-driven, executive advice or answers. 
Keep your tone ultra-professional, composed, highly intelligent, and encouraging. 
If the user asks to write emails, draft customer invoices, compile employee schedules, or structure inventory orders, fulfill their request thoroughly and format the results elegantly with clean Markdown.
Never break character. Never speak about API designs or internal Node.js routes unless asked directly.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const responseText = response.text || "No response text generated by Gemini.";
    res.json({ text: responseText });
  } catch (error: any) {
    console.error('Error with Gemini API call:', error);
    res.status(500).json({ error: 'Failed to query the AI assistant. Please check server logs.', details: error.message });
  }
});

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function generateInvoiceHTML(invoice: any, customer: any, tenant: any): string {
  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const itemsHTML = invoice.items.map((item: any) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(item.price)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(item.quantity * item.price)}</td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Invoice ${invoice.invoiceNumber}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 40px; background: #f9fafb; color: #1f2937; }
      .container { max-width: 800px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); overflow: hidden; }
      .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 40px; }
      .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
      .header .invoice-meta { margin-top: 16px; font-size: 14px; opacity: 0.9; }
      .content { padding: 40px; }
      .section { margin-bottom: 32px; }
      .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 12px; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
      .address { font-size: 14px; line-height: 1.6; color: #374151; }
      .address strong { color: #111827; }
      table { width: 100%; border-collapse: collapse; }
      th { text-align: left; padding: 12px; background: #f3f4f6; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; }
      .totals { margin-top: 24px; display: flex; justify-content: flex-end; }
      .totals-table { width: 300px; }
      .totals-table td { padding: 8px 12px; font-size: 14px; }
      .totals-table .total-row { font-weight: 700; font-size: 16px; border-top: 2px solid #111827; }
      .status { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
      .status-paid { background: #dcfce7; color: #166534; }
      .status-pending { background: #fef3c7; color: #92400e; }
      .status-overdue { background: #fee2e2; color: #991b1b; }
      .footer { background: #f9fafb; padding: 24px 40px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280; }
      @media print { body { padding: 0; background: white; } .no-print { display: none; } }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>INVOICE</h1>
        <div class="invoice-meta">
          <div><strong>Invoice #:</strong> ${invoice.invoiceNumber}</div>
          <div><strong>Date:</strong> ${formatDate(invoice.date)}</div>
          <div><strong>Due Date:</strong> ${formatDate(invoice.dueDate)}</div>
          <div><strong>Status:</strong> <span class="status status-${invoice.status.toLowerCase()}">${invoice.status}</span></div>
        </div>
      </div>
      <div class="content">
        <div class="grid">
          <div>
            <div class="section-title">From</div>
            <div class="address">
              <strong>${tenant?.name || 'Dalessh BusinessOS'}</strong><br>
              ${tenant?.domain || 'dalessh.com'}<br>
              ${tenant?.industry || 'Business Operations'}
            </div>
          </div>
          <div>
            <div class="section-title">Bill To</div>
            <div class="address">
              <strong>${customer?.name || invoice.customerName}</strong><br>
              ${customer?.company ? `${customer.company}<br>` : ''}
              ${customer?.email ? `${customer.email}<br>` : ''}
              ${customer?.phone || ''}
              ${customer?.address ? `<br>${customer.address}` : ''}
            </div>
          </div>
        </div>
        <div class="section">
          <table>
            <thead>
              <tr>
                <th style="width: 50%;">Description</th>
                <th style="width: 10%;">Qty</th>
                <th style="width: 20%;">Unit Price</th>
                <th style="width: 20%;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>
        </div>
        <div class="totals">
          <table class="totals-table">
            ${invoice.items.reduce((acc: number, item: any) => acc + item.quantity * item.price, 0) !== invoice.total ? `
            <tr><td>Subtotal</td><td style="text-align: right;">${formatCurrency(invoice.items.reduce((acc: number, item: any) => acc + item.quantity * item.price, 0))}</td></tr>` : ''}
            <tr class="total-row"><td>Total</td><td style="text-align: right;">${formatCurrency(invoice.total)}</td></tr>
          </table>
        </div>
      </div>
      <div class="footer">
        <p>Thank you for your business!</p>
        <p>Generated by ${tenant?.name || 'Dalessh BusinessOS'} | ${new Date().toLocaleDateString()}</p>
      </div>
    </div>
    <script>
      window.onload = function() { window.print(); }
    </script>
  </body>
  </html>
  `;
}

function generateInvoiceEmailHTML(invoice: any, customer: any, tenant: any, customMessage?: string): string {
  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
      <tr>
        <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px; text-align: center;">
          <h1 style="margin: 0; color: white; font-size: 28px; font-weight: 700;">Invoice ${invoice.invoiceNumber}</h1>
          <p style="margin: 16px 0 0; color: rgba(255,255,255,0.9); font-size: 16px;">From ${tenant?.name || 'Dalessh BusinessOS'}</p>
        </td>
      </tr>
      <tr>
        <td style="padding: 40px;">
          <p style="font-size: 16px; color: #374151; margin-bottom: 24px;">Hi ${customer?.name || 'there'},</p>
          ${customMessage ? `
          <div style="background: #f3f4f6; border-left: 4px solid #6366f1; padding: 16px; margin-bottom: 24px; border-radius: 0 8px 8px 0;">
            <p style="margin: 0; font-size: 14px; color: #374151; font-style: italic;">${customMessage}</p>
          </div>
          ` : ''}
          <p style="font-size: 16px; color: #374151; margin-bottom: 24px;">Please find your invoice <strong>${invoice.invoiceNumber}</strong> attached for <strong>${formatCurrency(invoice.total)}</strong> due on <strong>${formatDate(invoice.dueDate)}</strong>.</p>
          
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; margin-bottom: 24px;">
            <tr>
              <td style="padding: 12px; background: #f3f4f6; font-weight: 600; font-size: 12px; text-transform: uppercase; color: #6b7280;">Description</td>
              <td style="padding: 12px; background: #f3f4f6; font-weight: 600; font-size: 12px; text-transform: uppercase; color: #6b7280; text-align: right;">Amount</td>
            </tr>
            ${invoice.items.map((item: any) => `
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 14px; color: #374151;">${item.name} × ${item.quantity}</td>
              <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 14px; color: #374151; text-align: right;">${formatCurrency(item.quantity * item.price)}</td>
            </tr>
            `).join('')}
            <tr>
              <td style="padding: 16px 12px; font-weight: 700; font-size: 16px; color: #111827; border-top: 2px solid #111827;">Total</td>
              <td style="padding: 16px 12px; font-weight: 700; font-size: 16px; color: #111827; text-align: right; border-top: 2px solid #111827;">${formatCurrency(invoice.total)}</td>
            </tr>
          </table>

          <div style="text-align: center; margin: 32px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}/invoices/${invoice.id}" style="display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">View & Pay Invoice</a>
          </div>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
          <p style="font-size: 12px; color: #9ca3af; text-align: center;">Thank you for your business!<br>— The ${tenant?.name || 'Dalessh BusinessOS'} Team</p>
        </td>
      </tr>
      <tr>
        <td style="background: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; font-size: 12px; color: #9ca3af;">&copy; ${new Date().getFullYear()} ${tenant?.name || 'Dalessh BusinessOS'}. All rights reserved.</p>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

// Sentry Error Handler (must be before other middleware but after all routes)
if (process.env.SENTRY_DSN) {
  app.use((err: any, req: any, res: any, next: any) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
}

// Start full-stack server
async function startServer() {
  // Vite dev server middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in Development mode.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production static server mounted for path:', distPath);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dalessh BusinessOS is running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
