import { useState, useEffect, memo, useCallback, forwardRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageSquarePlus, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface SendMessageDialogProps {
  onMessageSent?: () => void;
}

interface User {
  user_id: string;
  full_name: string | null;
  email: string | null;
}

const SendMessageDialog = forwardRef<HTMLButtonElement, SendMessageDialogProps>(
  ({ onMessageSent }, ref) => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [formData, setFormData] = useState({
      receiver_id: "",
      content: "",
    });

    const fetchUsers = useCallback(async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('user_id, full_name, email')
        .neq('user_id', user.id);
      if (data) setUsers(data);
    }, [user]);

    useEffect(() => {
      if (open) {
        fetchUsers();
      }
    }, [open, fetchUsers]);

    const handleReceiverChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
      setFormData(prev => ({ ...prev, receiver_id: e.target.value }));
    }, []);

    const handleContentChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setFormData(prev => ({ ...prev, content: e.target.value }));
    }, []);

    const handleClose = useCallback(() => setOpen(false), []);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user || !formData.receiver_id || !formData.content.trim()) return;

      setLoading(true);
      try {
        const { error } = await supabase
          .from('messages')
          .insert({
            sender_id: user.id,
            receiver_id: formData.receiver_id,
            content: formData.content.trim(),
          });

        if (error) throw error;

        toast({
          title: "Message sent",
          description: "Your message has been sent successfully.",
        });

        setFormData({ receiver_id: "", content: "" });
        setOpen(false);
        onMessageSent?.();
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Error sending message",
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    }, [user, formData, toast, onMessageSent]);

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button ref={ref} variant="hero" className="gap-2">
            <MessageSquarePlus className="w-4 h-4" />
            New Message
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send New Message</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium mb-2">To *</label>
              <select
                required
                value={formData.receiver_id}
                onChange={handleReceiverChange}
                className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select a recipient</option>
                {users.map((u) => (
                  <option key={u.user_id} value={u.user_id}>
                    {u.full_name || u.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message *</label>
              <textarea
                required
                value={formData.content}
                onChange={handleContentChange}
                placeholder="Type your message..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" variant="hero" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send Message
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
);

SendMessageDialog.displayName = 'SendMessageDialog';

export default memo(SendMessageDialog);