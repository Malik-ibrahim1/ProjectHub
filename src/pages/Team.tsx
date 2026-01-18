import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  UserPlus, 
  Mail, 
  MoreVertical,
  Shield,
  User,
  Clock,
  Check,
  X
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface Invitation {
  id: string;
  email: string;
  role: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

const Team = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"client" | "team_member">("client");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(false);

  const sendInvitation = async () => {
    if (!inviteEmail || !user) return;
    
    setLoading(true);
    
    const token = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    const { error } = await supabase
      .from('invitations')
      .insert({
        email: inviteEmail,
        role: inviteRole,
        invited_by: user.id,
        token,
        expires_at: expiresAt.toISOString(),
      });
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Failed to send invitation",
        description: error.message,
      });
    } else {
      toast({
        title: "Invitation sent!",
        description: `An invitation has been sent to ${inviteEmail}`,
      });
      setShowInviteModal(false);
      setInviteEmail("");
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <DashboardHeader 
          title="Team Management" 
          subtitle="Invite and manage team members and clients"
        />
        
        <div className="p-4 md:p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text"
                placeholder="Search members..."
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            
            <Button 
              variant="hero" 
              className="gap-2 w-full md:w-auto"
              onClick={() => setShowInviteModal(true)}
            >
              <UserPlus className="w-4 h-4" />
              Invite Member
            </Button>
          </div>
          
          {/* Current User */}
          <div className="mb-8">
            <h3 className="font-semibold mb-4">Your Profile</h3>
            <div className="glass-card p-4 md:p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-bold text-primary">
                    {profile?.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-lg">{profile?.full_name || 'User'}</p>
                  <p className="text-muted-foreground">{user?.email}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      Client
                    </span>
                    {profile?.company && (
                      <span className="text-sm text-muted-foreground">{profile.company}</span>
                    )}
                    {profile?.city && profile?.country && (
                      <span className="text-sm text-muted-foreground">
                        📍 {profile.city}, {profile.country}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Pending Invitations */}
          <div className="mb-8">
            <h3 className="font-semibold mb-4">Invite New Members</h3>
            <div className="glass-card p-6 text-center">
              <Mail className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                Invite clients and team members to collaborate on projects
              </p>
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => setShowInviteModal(true)}
              >
                <UserPlus className="w-4 h-4" />
                Send Invitation
              </Button>
            </div>
          </div>
          
          {/* Role Explanation */}
          <div>
            <h3 className="font-semibold mb-4">Roles & Permissions</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="glass-card p-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-semibold mb-2">Admin</h4>
                <p className="text-sm text-muted-foreground">
                  Full access to all projects, invoices, and team management. Can invite and remove members.
                </p>
              </div>
              <div className="glass-card p-6">
                <div className="w-10 h-10 rounded-lg bg-status-info/10 flex items-center justify-center mb-4">
                  <User className="w-5 h-5 text-status-info" />
                </div>
                <h4 className="font-semibold mb-2">Team Member</h4>
                <p className="text-sm text-muted-foreground">
                  Can manage projects, respond to feedback, and view all project details.
                </p>
              </div>
              <div className="glass-card p-6">
                <div className="w-10 h-10 rounded-lg bg-status-success/10 flex items-center justify-center mb-4">
                  <User className="w-5 h-5 text-status-success" />
                </div>
                <h4 className="font-semibold mb-2">Client</h4>
                <p className="text-sm text-muted-foreground">
                  Can view assigned projects, provide feedback, upload files, and view invoices.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md p-6 md:p-8 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Invite Team Member</h2>
              <button 
                onClick={() => setShowInviteModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.pk"
                  className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setInviteRole("client")}
                    className={cn(
                      "p-4 rounded-lg border text-left transition-colors",
                      inviteRole === "client" 
                        ? "border-primary bg-primary/10" 
                        : "border-border hover:bg-secondary"
                    )}
                  >
                    <User className="w-5 h-5 mb-2 text-primary" />
                    <p className="font-medium">Client</p>
                    <p className="text-xs text-muted-foreground">View projects & feedback</p>
                  </button>
                  <button
                    onClick={() => setInviteRole("team_member")}
                    className={cn(
                      "p-4 rounded-lg border text-left transition-colors",
                      inviteRole === "team_member" 
                        ? "border-primary bg-primary/10" 
                        : "border-border hover:bg-secondary"
                    )}
                  >
                    <Shield className="w-5 h-5 mb-2 text-primary" />
                    <p className="font-medium">Team Member</p>
                    <p className="text-xs text-muted-foreground">Manage projects</p>
                  </button>
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowInviteModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  variant="hero" 
                  className="flex-1 gap-2"
                  onClick={sendInvitation}
                  disabled={loading || !inviteEmail}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  Send Invite
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;
