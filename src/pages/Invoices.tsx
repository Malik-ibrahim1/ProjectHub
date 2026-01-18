import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import CreateInvoiceDialog from "@/components/dashboard/CreateInvoiceDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Download, 
  Eye, 
  FileText, 
  CreditCard,
  Clock,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Loader2,
  Mail,
  MoreVertical,
  Trash2
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useToast } from "@/hooks/use-toast";
import { useSlack } from "@/hooks/useSlack";
import { format, isPast, parseISO } from "date-fns";
import { useSearchParams } from "react-router-dom";

interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  due_date: string | null;
  paid_at: string | null;
  created_at: string;
  project_id: string | null;
  client_id: string;
}

const statusConfig = {
  paid: { label: "Paid", icon: CheckCircle, color: "text-status-success bg-status-success/10" },
  pending: { label: "Pending", icon: Clock, color: "text-status-warning bg-status-warning/10" },
  overdue: { label: "Overdue", icon: AlertCircle, color: "text-status-error bg-status-error/10" },
};

const Invoices = () => {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { toast } = useToast();
  const { sendNotification } = useSlack();
  const [searchParams] = useSearchParams();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [processingPayment, setProcessingPayment] = useState<string | null>(null);
  const [sendingOverdueAlerts, setSendingOverdueAlerts] = useState(false);
  const overdueCheckDone = useRef(false);

  useEffect(() => {
    // Handle payment success/cancel from Stripe redirect
    const payment = searchParams.get('payment');
    const invoiceId = searchParams.get('invoice');
    
    if (payment === 'success' && invoiceId) {
      toast({
        title: "Payment Successful!",
        description: `Invoice ${invoiceId} has been paid.`,
      });
    } else if (payment === 'cancelled') {
      toast({
        variant: "destructive",
        title: "Payment Cancelled",
        description: "The payment was cancelled.",
      });
    }
  }, [searchParams, toast]);

  useEffect(() => {
    if (user) {
      fetchInvoices();
    }
  }, [user]);

  const fetchInvoices = async () => {
    if (!user) return;

    try {
      let query = supabase.from('invoices').select('*').order('created_at', { ascending: false });
      
      // Admins see all invoices, clients see only their own
      if (!isAdmin) {
        query = query.eq('client_id', user.id);
      }
      
      const { data, error } = await query;

      if (error) throw error;
      setInvoices(data as Invoice[]);
    } catch (error: any) {
      console.error('Error fetching invoices:', error);
      toast({
        variant: "destructive",
        title: "Error loading invoices",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (invoice: Invoice) => {
    setProcessingPayment(invoice.id);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-payment', {
        body: {
          invoiceId: invoice.invoice_number,
          amount: invoice.amount,
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast({
        variant: "destructive",
        title: "Payment Error",
        description: error.message || "Failed to initiate payment",
      });
    } finally {
      setProcessingPayment(null);
    }
  };

  const handleSendReminder = async (invoice: Invoice) => {
    try {
      await supabase.functions.invoke('send-invoice-email', {
        body: {
          invoiceId: invoice.id,
          type: 'payment_reminder',
        },
      });
      toast({
        title: "Reminder sent",
        description: `Payment reminder sent for ${invoice.invoice_number}`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to send reminder",
        description: error.message,
      });
    }
  };

  const handleDeleteInvoice = async (invoice: Invoice) => {
    if (!confirm(`Are you sure you want to delete invoice ${invoice.invoice_number}?`)) return;
    
    try {
      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', invoice.id);

      if (error) throw error;

      toast({
        title: "Invoice deleted",
        description: `Invoice ${invoice.invoice_number} has been deleted.`,
      });
      fetchInvoices();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting invoice",
        description: error.message,
      });
    }
  };

  const handleMarkAsPaid = async (invoice: Invoice) => {
    try {
      const { error } = await supabase
        .from('invoices')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', invoice.id);

      if (error) throw error;

      // Send payment confirmation email
      await supabase.functions.invoke('send-invoice-email', {
        body: {
          invoiceId: invoice.id,
          type: 'payment_received',
        },
      });

      // Send Slack notification for payment received
      await sendNotification(
        'Payment Received',
        `Invoice *${invoice.invoice_number}* has been paid!\nAmount: PKR ${Number(invoice.amount).toLocaleString()}`,
        'success'
      );

      toast({
        title: "Invoice marked as paid",
        description: `${invoice.invoice_number} has been marked as paid.`,
      });
      fetchInvoices();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error updating invoice",
        description: error.message,
      });
    }
  };

  // Check for overdue invoices and send Slack notifications
  const checkOverdueInvoices = async () => {
    if (!isAdmin || overdueCheckDone.current) return;
    overdueCheckDone.current = true;

    const overdueInvoices = invoices.filter(inv => {
      if (inv.status === 'paid' || !inv.due_date) return false;
      return isPast(parseISO(inv.due_date)) && inv.status !== 'overdue';
    });

    for (const invoice of overdueInvoices) {
      // Update status to overdue
      await supabase
        .from('invoices')
        .update({ status: 'overdue' })
        .eq('id', invoice.id);

      // Send Slack notification
      await sendNotification(
        'Invoice Overdue',
        `Invoice *${invoice.invoice_number}* is now overdue!\nAmount: PKR ${Number(invoice.amount).toLocaleString()}\nDue date: ${format(parseISO(invoice.due_date!), 'MMM d, yyyy')}`,
        'warning'
      );
    }

    if (overdueInvoices.length > 0) {
      fetchInvoices();
    }
  };

  // Check for overdue invoices when invoices are loaded
  useEffect(() => {
    if (invoices.length > 0 && isAdmin) {
      checkOverdueInvoices();
    }
  }, [invoices, isAdmin]);

  // Manual send overdue alerts
  const handleSendOverdueAlerts = async () => {
    const overdueInvoices = invoices.filter(inv => inv.status === 'overdue');
    
    if (overdueInvoices.length === 0) {
      toast({
        title: "No overdue invoices",
        description: "There are no overdue invoices to send alerts for.",
      });
      return;
    }

    setSendingOverdueAlerts(true);
    try {
      for (const invoice of overdueInvoices) {
        await sendNotification(
          'Invoice Overdue Alert',
          `Invoice *${invoice.invoice_number}* is overdue!\nAmount: PKR ${Number(invoice.amount).toLocaleString()}${invoice.due_date ? `\nDue date: ${format(parseISO(invoice.due_date), 'MMM d, yyyy')}` : ''}`,
          'error'
        );
      }

      toast({
        title: "Alerts sent",
        description: `Sent ${overdueInvoices.length} overdue invoice alert(s) to Slack.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error sending alerts",
        description: error.message,
      });
    } finally {
      setSendingOverdueAlerts(false);
    }
  };

  const filteredInvoices = invoices
    .filter(inv => filter === "all" || inv.status === filter)
    .filter(inv => 
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const totalPaid = invoices.filter(i => i.status === "paid").reduce((sum, i) => sum + Number(i.amount), 0);
  const totalPending = invoices.filter(i => i.status === "pending").reduce((sum, i) => sum + Number(i.amount), 0);
  const totalOverdue = invoices.filter(i => i.status === "overdue").reduce((sum, i) => sum + Number(i.amount), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <DashboardHeader 
          title="Invoices" 
          subtitle="Track payments and billing history (PKR)"
        />
        
        <div className="p-4 lg:p-8">
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="glass-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-status-success/10 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-status-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Paid</p>
                  <p className="text-2xl font-bold">PKR {totalPaid.toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-status-warning/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-status-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">PKR {totalPending.toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-status-error/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-status-error" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Overdue</p>
                  <p className="text-2xl font-bold">PKR {totalOverdue.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 pl-10 pr-4 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring w-64"
                />
              </div>
              
              <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg">
                {["all", "paid", "pending", "overdue"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-3 py-1.5 rounded-md text-sm capitalize transition-colors ${
                      filter === status 
                        ? "bg-background text-foreground" 
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-3">
                {invoices.some(inv => inv.status === 'overdue') && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleSendOverdueAlerts}
                    disabled={sendingOverdueAlerts}
                    className="gap-2 text-status-error border-status-error/30 hover:bg-status-error/10"
                  >
                    {sendingOverdueAlerts ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    Send Overdue Alerts
                  </Button>
                )}
                <CreateInvoiceDialog onInvoiceCreated={fetchInvoices} />
              </div>
            )}
          </div>
          
          {/* Invoices table */}
          {filteredInvoices.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No invoices found</p>
            </div>
          ) : (
            <div className="glass-card overflow-hidden overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Invoice</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Description</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Due Date</th>
                    <th className="text-right px-6 py-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => {
                    const status = statusConfig[invoice.status as keyof typeof statusConfig] || statusConfig.pending;
                    const StatusIcon = status.icon;
                    return (
                      <tr 
                        key={invoice.id} 
                        className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <FileText className="w-5 h-5 text-primary" />
                            </div>
                            <span className="font-medium">{invoice.invoice_number}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-muted-foreground">{invoice.description || "—"}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold">PKR {Number(invoice.amount).toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                            status.color
                          )}>
                            <StatusIcon className="w-3.5 h-3.5" />
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {invoice.due_date ? format(new Date(invoice.due_date), 'MMM d, yyyy') : "—"}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => setSelectedInvoice(invoice)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Download className="w-4 h-4" />
                            </Button>
                            {invoice.status !== "paid" && !isAdmin && (
                              <Button 
                                variant="default" 
                                size="sm" 
                                className="gap-1"
                                onClick={() => handlePayment(invoice)}
                                disabled={processingPayment === invoice.id}
                              >
                                {processingPayment === invoice.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <CreditCard className="w-4 h-4" />
                                )}
                                Pay
                              </Button>
                            )}
                            {isAdmin && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {invoice.status !== "paid" && (
                                    <>
                                      <DropdownMenuItem onClick={() => handleMarkAsPaid(invoice)}>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Mark as Paid
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleSendReminder(invoice)}>
                                        <Mail className="w-4 h-4 mr-2" />
                                        Send Reminder
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                    </>
                                  )}
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteInvoice(invoice)}
                                    className="text-destructive"
                                  >
                                    <AlertCircle className="w-4 h-4 mr-2" />
                                    Delete Invoice
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Invoice detail modal */}
          {selectedInvoice && (
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="glass-card w-full max-w-lg p-8 animate-scale-in">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">{selectedInvoice.invoice_number}</h2>
                  <button 
                    onClick={() => setSelectedInvoice(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Description</span>
                    <span className="font-medium">{selectedInvoice.description || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Due Date</span>
                    <span className="font-medium">
                      {selectedInvoice.due_date ? format(new Date(selectedInvoice.due_date), 'MMM d, yyyy') : "—"}
                    </span>
                  </div>
                  {selectedInvoice.paid_at && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Paid Date</span>
                      <span className="font-medium text-status-success">
                        {format(new Date(selectedInvoice.paid_at), 'MMM d, yyyy')}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="border-t border-border pt-4 flex justify-between items-center">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-bold">PKR {Number(selectedInvoice.amount).toLocaleString()}</span>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button variant="outline" className="flex-1 gap-2">
                    <Download className="w-4 h-4" />
                    Download PDF
                  </Button>
                  {selectedInvoice.status !== "paid" && (
                    <Button 
                      variant="hero" 
                      className="flex-1 gap-2"
                      onClick={() => {
                        setSelectedInvoice(null);
                        handlePayment(selectedInvoice);
                      }}
                    >
                      <CreditCard className="w-4 h-4" />
                      Pay Now
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Invoices;
