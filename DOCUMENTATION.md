# Dalessh BusinessOS - Complete Specifications & Documentation

Welcome to the **Dalessh BusinessOS** system specification guide. This manual details the complete architecture, features, hosting configuration, zero-cost AI simulation operations, and global/regional payment network integrations.

---

## 1. What is Dalessh BusinessOS?

Dalessh BusinessOS is a unified, enterprise-grade, multi-tenant Business Operating System (SaaS) designed to consolidate business tools. By combining core commercial applications into one secure workspace, it acts as a comprehensive cockpit for scaling companies.

### Included Modules
1. **Overview Dashboard**: Unified corporate health console showcasing live charts, operational metrics, and immediate highlights.
2. **CRM Pipelines**: Multi-stage Kanban board to manage sales leads, track customer conversion ratios, and log company records.
3. **Billing & Invoicing**: Complete invoice creation tool with simulated real-time multi-channel payment networks.
4. **Asset Inventory**: Warehouse telemetry tracking stock levels, unit pricing, and raising automated warning flags on low-stock volumes.
5. **HR & Payroll Ledger**: Human resources list to register employees, assign departmental roles, define salaries, and execute monthly bank disbursements.
6. **Scrum Projects**: Agile board to create software sprints, define tasks, assign priority tags, and transition active items from "To Do" to "Done".
7. **Time Scheduler (Calendar)**: Interactive calendar layout to organize business events, coordinate client meetings, and track corporate schedules.
8. **Cognitive AI Advisor**: Live assistant grounded in the tenant's actual database counts, providing instant insights.
9. **SaaS Hub Licensing**: Multi-tenant billing portal simulating B2B license purchases (Free, Professional, Enterprise) and allowing workspace provisioning.
10. **Automation Hub**: Internal administrative terminal detailing automation triggers and complete system telemetry audits.

---

## 2. Gemini AI Cognitive Integration & Cost Management

The platform features an advanced server-side AI Assistant driven by **Gemini 3.5 Flash** (`@google/genai` TypeScript SDK).

### Grounding & Prompt Injectors
When the user sends a message, the server gathers complete metrics of their active tenant, including:
- Customer counts
- Sales pipeline value
- Outstanding invoice tallies
- Low-stock inventory items
- Monthly salary payroll totals

This information is combined into a structured system template and sent to Gemini. Consequently, the AI responds with actual data-grounded insights for the tenant.

### Zero-Cost Simulator Mode
* **The Problem**: You might not have an active Google Gemini API key or want to avoid usage fees during demonstration phases.
* **Our Solution**: Dalessh BusinessOS features a **Simulation Fallback Engine**. The server verifies if `GEMINI_API_KEY` is loaded. If missing, it intercepts the call, reads the tenant's metrics, and returns a simulated diagnostic response:
  ```json
  {
    "text": "The GEMINI_API_KEY is not configured yet. Set it in Settings > Secrets to enable actual cognitive analysis of your business datasets. Currently operating in simulation mode. You have 12 active leads and 3 pending invoices..."
  }
  ```
  This guarantees that **the application will never crash or throw error messages** even when no key is provided, allowing you to demonstrate the AI feature to prospective buyers completely for free.
* **Activating Real AI**: When ready to switch, the developer can register for a **free API key** on Google AI Studio, insert it in the platform secrets list as `GEMINI_API_KEY`, and the platform will instantly switch to live cognitive analysis.

---

## 3. Multi-Channel Payment Integrations

To support global and regional commerce, the Billing & Invoicing module features a custom checkout gateway supporting five different systems.

### Simulated Payment Providers
To enable risk-free client trials, every checkout is driven by highly realistic simulator engines that mimic real API behavior, transaction delays, and errors:

1. **Stripe Secure Card**
   * **Scope**: Global Card Processor.
   * **Simulation**: Displays card swipe UI and validates inputs. Test credit cards starting with `4111` authorize successfully. Other combinations simulate merchant declines.
2. **PayPal Wallet**
   * **Scope**: Global Electronic Wallet.
   * **Simulation**: Prompts for PayPal email validation, processes authorization, and updates invoices to "Paid".
3. **Safaricom M-Pesa**
   * **Scope**: East African Mobile Money.
   * **Simulation**: Emulates Safaricom STK Push API. Requests the user's mobile number and triggers a simulated push screen on the interface. Numbers ending in `9` simulate user cancellation or timeout. All other numbers succeed immediately.
4. **EcoCash Mobile**
   * **Scope**: Southern African Mobile Money.
   * **Simulation**: Emulates mobile USSD push payment confirmations. Mobile numbers ending in `9` trigger simulated invalid USSD credentials or insufficient balance errors.
5. **MyWallet Balance**
   * **Scope**: Native Isolated Digital Currency.
   * **Simulation**: Uses a persistent client-side digital balance ($25,000 pre-loaded), allowing users to pay directly. Validates a secure 4-digit PIN (`1234` or custom) before debiting the wallet.

### Real Production Integration
To transition from simulated flows to live transactions:
* **Stripe**: Embed the `@stripe/stripe-js` package and load Stripe Elements in the frontend, linking them to a secure Express server-side endpoint handling `stripe.paymentIntents.create`.
* **PayPal**: Install the `@paypal/react-paypal-js` library, configuring your PayPal Merchant Client ID.
* **M-Pesa / EcoCash**: Construct server-side endpoints executing secure API requests directly to Safaricom's Daraja API or EcoCash's Econet merchant API.

---

## 4. Multi-Tenant Architecture & Data Isolation

Dalessh BusinessOS guarantees strict database isolation between tenant workspaces.

* **Tenant Registration**: Users can provision fresh business nodes (e.g. "Apex Retail", "Orion Tech") on the SaaS Hub licensing tab.
* **Sandbox Separation**: Each tenant's data is stored under separate storage structures. Switching tenants in the sidebar re-renders the complete workspace context in less than 20 milliseconds.
* **Virtual Subdomains**: Newly created companies are allocated a mapped virtual subdomain (e.g. `apexretail.dalessh.com`) displayed in the main corporate portal.

---

## 5. Technology Stack, Hosting & Shared Previews

### Technical Details
* **Frontend**: React 18 (TypeScript), styled with Tailwind CSS, with fluid, animated transitions powered by Motion/React.
* **Backend**: Node.js Express server handling secure API routing and Gemini API client sessions.
* **Icons**: Standardized clean iconography from `lucide-react`.

### Live Hosting & Shared Previews
* **Server Ingress**: The application runs within a container securely hosted on **Google Cloud Run**.
* **Global Access**: Using your **Shared App URL**, anyone in the world can open the application in their browser and interact with the system.
* **Client Preservation**: Since state is preserved, prospective clients can build pipelines, draft invoices, add employees, and test the payment simulators, seeing their inputs remain secure and intact!
