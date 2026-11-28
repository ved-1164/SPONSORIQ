import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, CheckCircle2, RefreshCw, Search, ArrowUpRight, FileText } from 'lucide-react';
import api from '../../api/client';
import { PaymentItem } from '../../types';

interface PaymentTrackerProps {
  onOpenCopilot: (prompt?: string) => void;
}

interface ConfirmedSponsor {
  brand_id: string;
  brand_name: string;
  opportunity_id: string;
  confirmed_value_inr: number;
  is_invoiced: boolean;
  payment_status: string;
  invoiced_amount: number;
  amount_received: number;
}

export const PaymentTracker: React.FC<PaymentTrackerProps> = ({ onOpenCopilot }) => {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [confirmedSponsors, setConfirmedSponsors] = useState<ConfirmedSponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'fully_paid' | 'partially_paid' | 'invoiced'>('all');
  const [search, setSearch] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Form states for logging new payment
  const [brandName, setBrandName] = useState('');
  const [brandId, setBrandId] = useState('');
  const [oppId, setOppId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-2025-${Math.floor(1000 + Math.random() * 9000)}`);
  const [invoiceAmount, setInvoiceAmount] = useState<number>(100000);
  const [receivedAmount, setReceivedAmount] = useState<number>(100000);
  const [paymentStatus, setPaymentStatus] = useState<string>('fully_paid');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [paymentsRes, sponsorsRes] = await Promise.all([
        api.get('/payments/overview'),
        api.get('/payments/confirmed-sponsors')
      ]);
      setPayments(paymentsRes.data.records || []);
      setSummary(paymentsRes.data.summary);
      setConfirmedSponsors(sponsorsRes.data || []);
    } catch (err) {
      console.error('Failed to load payments data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectSponsor = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const sponsor = confirmedSponsors.find((s) => s.brand_id === selectedId);
    if (sponsor) {
      setBrandId(sponsor.brand_id);
      setBrandName(sponsor.brand_name);
      setOppId(sponsor.opportunity_id);
      setInvoiceAmount(sponsor.confirmed_value_inr);
      setReceivedAmount(sponsor.confirmed_value_inr);
      setInvoiceNumber(`INV-2025-${Math.floor(1000 + Math.random() * 9000)}`);
      setPaymentStatus('fully_paid');
    }
  };

  const openInvoiceModalForSponsor = (sponsor: ConfirmedSponsor) => {
    setBrandId(sponsor.brand_id);
    setBrandName(sponsor.brand_name);
    setOppId(sponsor.opportunity_id);
    setInvoiceAmount(sponsor.confirmed_value_inr);
    setReceivedAmount(sponsor.confirmed_value_inr * 0.5); // Default 50% advance
    setPaymentStatus('partially_paid');
    setInvoiceNumber(`INV-2025-${Math.floor(1000 + Math.random() * 9000)}`);
    setShowAddModal(true);
  };

  const handleQuickUpdate = async (paymentId: string, newReceived: number, newStatus: string) => {
    setActionLoadingId(paymentId);
    try {
      await api.patch(`/payments/${paymentId}`, {
        amount_received_inr: newReceived,
        payment_status: newStatus,
        receipt_reference: `REMIT-${Date.now().toString().slice(-6)}`,
        payment_date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (err) {
      console.error('Failed to update payment:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/payments/record', {
        opportunity_id: oppId || 'O001',
        brand_id: brandId || 'A001',
        brand_name: brandName || 'Sponsor Partner',
        invoice_number: invoiceNumber,
        invoice_amount_inr: invoiceAmount,
        amount_received_inr: receivedAmount,
        payment_status: paymentStatus,
        logged_by: 'FINANCE_LEAD'
      });
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      console.error('Failed to log payment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    const matchesTab =
      activeTab === 'all' ? true : p.payment_status === activeTab;
    const matchesSearch =
      p.brand_name.toLowerCase().includes(search.toLowerCase()) ||
      p.invoice_number.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const uninvoicedSponsors = confirmedSponsors.filter((s) => !s.is_invoiced);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-semibold text-twisty-ink tracking-tight flex items-center gap-2 font-sans">
            <CreditCard className="w-5 h-5 text-twisty-coral" />
            Payment Collections & Cash Invoicing Ledger
          </h2>
          <p className="text-xs text-twisty-inkSubtle mt-0.5">
            Operational cash tracking for 24 confirmed sponsor accounts before Fugacity 2026
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (uninvoicedSponsors.length > 0) {
                openInvoiceModalForSponsor(uninvoicedSponsors[0]);
              } else {
                setShowAddModal(true);
              }
            }}
            className="px-4 py-2 rounded-full bg-twisty-coral hover:bg-twisty-coralHover text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            Log New Invoice / Payment
          </button>
          <button
            onClick={fetchData}
            className="p-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs transition-all"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-[22px] bg-white border border-slate-200/70 shadow-twisty-card">
            <span className="text-xs text-twisty-inkSubtle font-medium">Total Confirmed Value</span>
            <div className="text-2xl font-bold text-twisty-ink mt-1 font-sans whitespace-nowrap">
              ₹{summary.total_confirmed_partnership_value_inr.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">24 Confirmed Partnerships</div>
          </div>

          <div className="p-5 rounded-[22px] bg-white border border-slate-200/70 shadow-twisty-card">
            <span className="text-xs text-twisty-inkSubtle font-medium">Total Invoiced</span>
            <div className="text-2xl font-bold text-twisty-blue mt-1 font-sans whitespace-nowrap">
              ₹{summary.total_invoiced_inr.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {((summary.total_invoiced_inr / summary.total_confirmed_partnership_value_inr) * 100).toFixed(1)}% Billed to Sponsors
            </div>
          </div>

          <div className="p-5 rounded-[22px] bg-white border border-emerald-200/80 shadow-twisty-card">
            <span className="text-xs text-emerald-700 font-medium">Actual Cash Received</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1 font-sans whitespace-nowrap">
              ₹{summary.total_cash_collected_inr.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-emerald-700 mt-1 font-semibold">
              {summary.collection_efficiency_pct}% Remittance Efficiency
            </div>
          </div>

          <div className="p-5 rounded-[22px] bg-white border border-amber-200/80 shadow-twisty-card">
            <span className="text-xs text-amber-700 font-medium">Outstanding Balance</span>
            <div className="text-2xl font-bold text-amber-600 mt-1 font-sans whitespace-nowrap">
              ₹{summary.outstanding_invoiced_balance_inr.toLocaleString('en-IN')}
            </div>
            <div className="text-[11px] text-amber-700 mt-1">Pending Pre-Event Bank Remittance</div>
          </div>
        </div>
      )}

      {/* Uninvoiced Confirmed Partners Action Banner */}
      {uninvoicedSponsors.length > 0 && (
        <div className="p-5 rounded-[22px] bg-white border border-sky-200 shadow-twisty-card flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-twisty-blue flex items-center justify-center shrink-0 border border-sky-100">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-twisty-ink text-sm font-sans">
                {uninvoicedSponsors.length} Confirmed Sponsor Partners Awaiting Commercial Invoice
              </div>
              <div className="text-twisty-inkSubtle text-xs mt-0.5">
                Total Unbilled: <strong className="text-twisty-coral">INR {uninvoicedSponsors.reduce((acc, s) => acc + s.confirmed_value_inr, 0).toLocaleString('en-IN')}</strong> across {uninvoicedSponsors.map(s => s.brand_name).join(', ')}
              </div>
            </div>
          </div>
          <button
            onClick={() => openInvoiceModalForSponsor(uninvoicedSponsors[0])}
            className="px-4 py-2 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-twisty-blue text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 shadow-2xs"
          >
            <span>Issue Invoice: {uninvoicedSponsors[0].brand_name}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        {/* Status Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border border-slate-200 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden shrink-0">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'all'
                ? 'bg-white text-twisty-ink font-semibold shadow-2xs'
                : 'text-twisty-inkMuted hover:text-twisty-ink'
            }`}
          >
            All Invoices ({payments.length})
          </button>
          <button
            onClick={() => setActiveTab('fully_paid')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'fully_paid'
                ? 'bg-emerald-500 text-white font-semibold shadow-2xs'
                : 'text-twisty-inkMuted hover:text-twisty-ink'
            }`}
          >
            Fully Paid ({payments.filter((p) => p.payment_status === 'fully_paid').length})
          </button>
          <button
            onClick={() => setActiveTab('partially_paid')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'partially_paid'
                ? 'bg-twisty-blue text-white font-semibold shadow-2xs'
                : 'text-twisty-inkMuted hover:text-twisty-ink'
            }`}
          >
            Partially Paid ({payments.filter((p) => p.payment_status === 'partially_paid').length})
          </button>
          <button
            onClick={() => setActiveTab('invoiced')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'invoiced'
                ? 'bg-amber-500 text-white font-semibold shadow-2xs'
                : 'text-twisty-inkMuted hover:text-twisty-ink'
            }`}
          >
            Awaiting Remittance ({payments.filter((p) => p.payment_status === 'invoiced').length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search invoice # or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-full pl-8 pr-3 py-1.5 text-xs text-twisty-ink placeholder-slate-400 focus:outline-none focus:border-twisty-blue shadow-xs"
          />
        </div>
      </div>

      {/* Payment Records Table */}
      <div className="rounded-[24px] border border-slate-200/70 bg-white overflow-hidden shadow-twisty-card">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-twisty-ink flex items-center gap-2 font-sans">
            <span>Operational Payment Ledger</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">
              {filteredPayments.length} of {payments.length} Records
            </span>
          </h3>
          <span className="text-[11px] text-twisty-inkSubtle font-mono">Live Fugacity 2026 Collections</span>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="p-14 text-center text-twisty-inkSubtle text-xs">
            No payment records matching the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[860px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] uppercase font-semibold">
                  <th className="py-3 px-4 whitespace-nowrap">Invoice #</th>
                  <th className="py-3 px-4 whitespace-nowrap">Brand Name</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Invoiced Amount</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Cash Received</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Balance Due</th>
                  <th className="py-3 px-4 whitespace-nowrap">Remittance Ref</th>
                  <th className="py-3 px-4 text-center whitespace-nowrap">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-twisty-ink">
                {filteredPayments.map((p) => {
                  const balance = p.invoice_amount_inr - p.amount_received_inr;
                  const isActionLoading = actionLoadingId === p.payment_id;

                  return (
                    <tr key={p.payment_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold font-mono text-twisty-ink whitespace-nowrap">
                        {p.invoice_number}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-twisty-ink font-sans whitespace-nowrap">
                        {p.brand_name}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold border inline-block whitespace-nowrap ${
                          p.payment_status === 'fully_paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : p.payment_status === 'partially_paid'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {p.payment_status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-twisty-ink whitespace-nowrap">
                        ₹{p.invoice_amount_inr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                        ₹{p.amount_received_inr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium whitespace-nowrap">
                        {balance > 0 ? (
                          <span className="text-amber-600 font-semibold">₹{balance.toLocaleString('en-IN')}</span>
                        ) : (
                          <span className="text-slate-400">₹0</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-twisty-inkSubtle text-[11px] whitespace-nowrap">
                        {p.receipt_reference ? (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-mono text-slate-700 whitespace-nowrap inline-block">
                            {p.receipt_reference}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px] whitespace-nowrap">Awaiting Remittance</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {p.payment_status === 'invoiced' ? (
                          <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                            <button
                              disabled={isActionLoading}
                              onClick={() => handleQuickUpdate(p.payment_id, p.invoice_amount_inr * 0.5, 'partially_paid')}
                              className="px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-twisty-blue text-[10px] font-bold transition-all shadow-2xs whitespace-nowrap"
                              title="Record 50% Contractual Advance"
                            >
                              +50% Adv
                            </button>
                            <button
                              disabled={isActionLoading}
                              onClick={() => handleQuickUpdate(p.payment_id, p.invoice_amount_inr, 'fully_paid')}
                              className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold transition-all shadow-2xs whitespace-nowrap"
                              title="Mark 100% Remitted"
                            >
                              Settle 100%
                            </button>
                          </div>
                        ) : p.payment_status === 'partially_paid' ? (
                          <button
                            disabled={isActionLoading}
                            onClick={() => handleQuickUpdate(p.payment_id, p.invoice_amount_inr, 'fully_paid')}
                            className="px-3 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold transition-all shadow-2xs whitespace-nowrap"
                            title="Settle Outstanding Balance"
                          >
                            Collect Balance
                          </button>
                        ) : (
                          <span className="text-emerald-600 font-semibold inline-flex items-center justify-center gap-1 text-[11px] whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Payment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreatePayment} className="bg-white border border-slate-200 rounded-[28px] max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95 text-twisty-ink">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-twisty-ink text-sm flex items-center gap-2 font-sans">
                <Plus className="w-4 h-4 text-twisty-coral" />
                Log Commercial Sponsorship Invoice & Receipt
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-twisty-inkSubtle hover:text-twisty-ink text-xs font-medium"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Partner Dropdown */}
              <div>
                <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Select Confirmed Sponsor Partner:</label>
                <select
                  value={brandId}
                  onChange={handleSelectSponsor}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue"
                >
                  <option value="">-- Choose from 24 Confirmed Partners --</option>
                  {confirmedSponsors.map((s) => (
                    <option key={s.brand_id} value={s.brand_id}>
                      {s.brand_name} (Confirmed: INR {s.confirmed_value_inr.toLocaleString('en-IN')}) {s.is_invoiced ? '• [Already Invoiced]' : '• [Awaiting Invoice]'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Brand and Invoice Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Brand Name:</label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink placeholder-slate-400 focus:outline-none focus:border-twisty-blue"
                  />
                </div>
                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Invoice Number:</label>
                  <input
                    type="text"
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue font-mono"
                  />
                </div>
              </div>

              {/* Financial Amounts */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Invoice Amount (INR):</label>
                  <input
                    type="number"
                    required
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue font-mono"
                  />
                </div>
                <div>
                  <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Cash Received (INR):</label>
                  <input
                    type="number"
                    required
                    value={receivedAmount}
                    onChange={(e) => setReceivedAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-twisty-ink focus:outline-none focus:border-twisty-blue font-mono"
                  />
                </div>
              </div>

              {/* Payment Mode Presets */}
              <div>
                <label className="text-twisty-inkSubtle text-[11px] block mb-1 font-medium">Payment Status Preset:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReceivedAmount(0);
                      setPaymentStatus('invoiced');
                    }}
                    className={`py-2 px-3 rounded-xl border text-center transition-all ${
                      paymentStatus === 'invoiced'
                        ? 'bg-amber-50 border-amber-400 text-amber-700 font-bold shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    0% Awaiting
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReceivedAmount(invoiceAmount * 0.5);
                      setPaymentStatus('partially_paid');
                    }}
                    className={`py-2 px-3 rounded-xl border text-center transition-all ${
                      paymentStatus === 'partially_paid'
                        ? 'bg-sky-50 border-sky-400 text-twisty-blue font-bold shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    50% Advance
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReceivedAmount(invoiceAmount);
                      setPaymentStatus('fully_paid');
                    }}
                    className={`py-2 px-3 rounded-xl border text-center transition-all ${
                      paymentStatus === 'fully_paid'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-700 font-bold shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    100% Settled
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium transition-all"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-full bg-twisty-coral hover:bg-twisty-coralHover text-white text-xs font-bold transition-all shadow-sm"
              >
                {submitting ? 'Recording...' : 'Record In Ledger'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
