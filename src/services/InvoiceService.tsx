/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Invoice, Customer, Tenant } from '../types';
import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: 'Helvetica', color: '#1f2937' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30, borderBottom: '1 solid #e5e7eb', paddingBottom: 20 },
  logo: { fontSize: 24, fontWeight: 'bold', color: '#4f46e5' },
  companyInfo: { textAlign: 'right' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginVertical: 30, color: '#111827' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', color: '#6b7280', marginBottom: 8, letterSpacing: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  label: { color: '#6b7280' },
  value: { fontWeight: '600', color: '#111827' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f3f4f6', padding: 10, borderRadius: 4 },
  tableRow: { flexDirection: 'row', padding: 10, borderBottom: '1 solid #e5e7eb' },
  col: { flex: 1 },
  colDesc: { flex: 3 },
  colQty: { flex: 1, textAlign: 'center' },
  colPrice: { flex: 1, textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20, paddingTop: 20, borderTop: '2 solid #4f46e5' },
  totalLabel: { fontSize: 14, fontWeight: 'bold', color: '#111827', marginRight: 20 },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: '#4f46e5' },
  footer: { marginTop: 40, paddingTop: 20, borderTop: '1 solid #e5e7eb', textAlign: 'center', color: '#9ca3af', fontSize: 10 },
  statusBadge: { padding: '4 8', borderRadius: 4, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  statusPaid: { backgroundColor: '#dcfce7', color: '#166534' },
  statusPending: { backgroundColor: '#fef3c7', color: '#92400e' },
  statusOverdue: { backgroundColor: '#fee2e2', color: '#991b1b' },
});

interface InvoicePDFProps {
  invoice: Invoice;
  customer: Customer;
  tenant: Tenant;
}

const InvoiceDocument = ({ invoice, customer, tenant }: InvoicePDFProps) => {
  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: tenant.currency || 'USD' }).format(amount);
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const getStatusStyle = (status: Invoice['status']) => {
    switch (status) {
      case 'Paid': return styles.statusPaid;
      case 'Pending': return styles.statusPending;
      case 'Overdue': return styles.statusOverdue;
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>{tenant.name}</Text>
            <Text style={{ fontSize: 9, color: '#6b7280', marginTop: 2 }}>{tenant.industry}</Text>
          </View>
          <View style={styles.companyInfo}>
            <Text style={{ fontSize: 9 }}>{tenant.domain}</Text>
            <Text style={{ fontSize: 9 }}>{tenant.domain}</Text>
          </View>
        </View>

          <View style={{ alignItems: 'center', marginBottom: 30 }}>
            <Text style={styles.title}>INVOICE</Text>
            <View style={{ backgroundColor: invoice.status === 'Paid' ? '#dcfce7' : invoice.status === 'Pending' ? '#fef3c7' : '#fee2e2', padding: '4 8', borderRadius: 4 }}>
              {invoice.status}
            </View>
          </View>

        {/* Invoice Info & Bill To */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 }}>
          <View style={{ width: '48%' }}>
            <Text style={styles.sectionTitle}>Invoice Details</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Invoice #:</Text>
              <Text style={styles.value}>{invoice.invoiceNumber}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Date:</Text>
              <Text style={styles.value}>{formatDate(invoice.date)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Due Date:</Text>
              <Text style={styles.value}>{formatDate(invoice.dueDate)}</Text>
            </View>
          </View>
          <View style={{ width: '48%', textAlign: 'right' }}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>{customer.name}</Text>
            <Text style={{ fontSize: 10, color: '#6b7280' }}>{customer.company}</Text>
            <Text style={{ fontSize: 10, color: '#6b7280' }}>{customer.email}</Text>
            {customer.phone && <Text style={{ fontSize: 10, color: '#6b7280' }}>{customer.phone}</Text>}
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.section}>
          <View style={styles.tableHeader}>
            <Text style={[styles.col, styles.colDesc]}>Description</Text>
            <Text style={[styles.col, styles.colQty]}>Qty</Text>
            <Text style={[styles.col, styles.colPrice]}>Unit Price</Text>
            <Text style={[styles.col, styles.colPrice]}>Amount</Text>
          </View>
          {invoice.items.map((item, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text style={[styles.col, styles.colDesc]}>{item.name}</Text>
              <Text style={[styles.col, styles.colQty]}>{item.quantity}</Text>
              <Text style={[styles.col, styles.colPrice]}>{formatCurrency(item.price)}</Text>
              <Text style={[styles.col, styles.colPrice]}>{formatCurrency(item.quantity * item.price)}</Text>
            </View>
          ))}
        </View>

        {/* Total */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(invoice.total)}</Text>
        </View>

        {/* Payment Info */}
        {invoice.paymentMethod && (
          <View style={{ marginTop: 30, padding: 15, backgroundColor: '#f9fafb', borderRadius: 4 }}>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Method:</Text>
              <Text style={styles.value}>{invoice.paymentMethod}</Text>
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business!</Text>
          <Text style={{ marginTop: 4 }}>{tenant.name} &mdash; {tenant.domain}</Text>
        </View>
      </Page>
    </Document>
  );
};

export const generateInvoicePDF = (invoice: Invoice, customer: Customer, tenant: Tenant): Blob => {
  const element = React.createElement(InvoiceDocument, { invoice, customer, tenant });
  // Note: In a real implementation, you'd use @react-pdf/renderer's PDFDownloadLink or renderToStream
  // This is a placeholder - actual PDF generation would happen on the server
  throw new Error('PDF generation must run on server. Use renderToStream from @react-pdf/renderer');
};

export { InvoiceDocument, styles };