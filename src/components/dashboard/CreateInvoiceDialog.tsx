import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSlack } from "@/hooks/useSlack";

interface CreateInvoiceDialogProps {
  onInvoiceCreated: () => void;
}

interface Client {
  user_id: string;
  full_name: string | null;
  email: string | null;
}

interface Project {
  id: string;
  name: string;
}

const CreateInvoiceDialog = ({ onInvoiceCreated }: CreateInvoiceDialogProps) => {
  const { toast } = useToast();
  const { sendNotification } = useSlack();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [formData, setFormData] = useState({
    client_id: "",
    project_id: "",
    amount: "",
    description: "",
    due_date: "",
  });

  useEffect(() => {
    if (open) {
      fetchClients();
      fetchProjects();
    }
  }, [open]);

  const fetchClients = async () => {
    const { data } = await supabase.from('profiles').select('user_id, full_name, email');
    if (data) setClients(data);
  };

  const fetchProjects = async () => {
    const { data } = await supabase.from('projects').select('id, name');
    if (data) setProjects(data);
  };

  const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `INV-${year}${month}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id || !formData.amount) return;

    setLoading(true);
    try {
      const { data: invoice, error } = await supabase
        .from('invoices')
        .insert({
          client_id: formData.client_id,
          project_id: formData.project_id || null,
          amount: parseFloat(formData.amount),
          currency: 'PKR',
          description: formData.description || null,
          due_date: formData.due_date || null,
          invoice_number: generateInvoiceNumber(),
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      // Send email notification
      try {
        await supabase.functions.invoke('send-invoice-email', {
          body: {
            invoiceId: invoice.id,
            type: 'new_invoice',
          },
        });
        toast({
          title: "Invoice created & email sent",
          description: "Invoice has been created and the client has been notified.",
        });
      } catch (emailError) {
        console.error('Email notification failed:', emailError);
        toast({
          title: "Invoice created",
          description: "Invoice created but email notification failed.",
        });
      }

      // Send Slack notification
      const clientName = clients.find(c => c.user_id === formData.client_id)?.full_name || 'Unknown Client';
      sendNotification(
        'New Invoice Created',
        `*${invoice.invoice_number}* for ${clientName} • Amount: PKR ${parseFloat(formData.amount).toLocaleString()}`,
        'info'
      ).catch(console.error);

      setFormData({ client_id: "", project_id: "", amount: "", description: "", due_date: "" });
      setOpen(false);
      onInvoiceCreated();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error creating invoice",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="hero" className="gap-2">
          <Plus className="w-4 h-4" />
          New Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Invoice</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium mb-2">Client *</label>
            <select
              required
              value={formData.client_id}
              onChange={(e) => setFormData(prev => ({ ...prev, client_id: e.target.value }))}
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.user_id} value={client.user_id}>
                  {client.full_name || client.email}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Project (Optional)</label>
            <select
              value={formData.project_id}
              onChange={(e) => setFormData(prev => ({ ...prev, project_id: e.target.value }))}
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Amount (PKR) *</label>
            <input
              type="number"
              required
              min="1"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              placeholder="50000"
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Invoice for website design..."
              rows={2}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Due Date</label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData(prev => ({ ...prev, due_date: e.target.value }))}
              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="hero" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Invoice
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateInvoiceDialog;
