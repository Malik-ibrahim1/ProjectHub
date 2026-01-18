import { useState, useEffect } from "react";
import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { 
  User, 
  Bell, 
  Shield, 
  CreditCard,
  Link as LinkIcon,
  LogOut,
  Camera,
  Check,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import LoginActivitySection from "@/components/settings/LoginActivitySection";
import { SlackIntegrationSection } from "@/components/settings/SlackIntegrationSection";

const Settings = () => {
  const { toast } = useToast();
  const { user, profile, signOut, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    company: "",
    city: "",
    country: "",
  });

  const [notifications, setNotifications] = useState({
    projectUpdates: true,
    newMessages: true,
    invoiceReminders: true,
    milestoneApprovals: true,
    weeklyDigest: false,
    marketingEmails: false,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        email: profile.email || user?.email || "",
        phone: profile.phone || "",
        company: profile.company || "",
        city: profile.city || "Lahore",
        country: profile.country || "Pakistan",
      });
    }
  }, [profile, user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { error } = await updateProfile({
        full_name: formData.full_name,
        phone: formData.phone,
        company: formData.company,
        city: formData.city,
        country: formData.country,
      });
      
      if (!error) {
        toast({
          title: "Profile updated",
          description: "Your profile has been saved successfully.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-files')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('project-files')
        .getPublicUrl(filePath);

      await updateProfile({ avatar_url: publicUrl });
      
      toast({
        title: "Avatar updated",
        description: "Your profile photo has been updated.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords don't match",
        description: "Please ensure both passwords are the same.",
      });
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) throw error;

      toast({
        title: "Password updated",
        description: "Your password has been changed successfully.",
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message,
      });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/login';
  };

  const getInitials = (name: string | null) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "integrations", label: "Integrations", icon: LinkIcon },
  ];

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <DashboardHeader 
          title="Settings" 
          subtitle="Manage your account preferences"
        />
        
        <div className="p-4 lg:p-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar tabs */}
            <div className="lg:w-56 flex-shrink-0">
              <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors whitespace-nowrap",
                      activeTab === tab.id 
                        ? "bg-secondary text-foreground" 
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    )}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>
              
              <div className="hidden lg:block mt-8 pt-8 border-t border-border">
                <button 
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-status-error hover:bg-status-error/10 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Sign out</span>
                </button>
              </div>
            </div>
            
            {/* Content area */}
            <div className="flex-1 max-w-2xl">
              {/* Profile Tab */}
              {activeTab === "profile" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Profile Settings</h2>
                    
                    {/* Avatar */}
                    <div className="flex items-center gap-6 mb-8">
                      <div className="relative">
                        {profile?.avatar_url ? (
                          <img 
                            src={profile.avatar_url} 
                            alt="Avatar" 
                            className="w-24 h-24 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
                            <span className="text-2xl font-bold text-primary">
                              {getInitials(formData.full_name)}
                            </span>
                          </div>
                        )}
                        <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer">
                          {uploading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Camera className="w-4 h-4" />
                          )}
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={handleAvatarUpload}
                            disabled={uploading}
                          />
                        </label>
                      </div>
                      <div>
                        <p className="font-medium">Profile Photo</p>
                        <p className="text-sm text-muted-foreground mb-2">JPG, PNG or GIF. Max 5MB.</p>
                      </div>
                    </div>
                    
                    {/* Form */}
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium mb-2">Full Name</label>
                        <input
                          type="text"
                          value={formData.full_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                          className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Email Address</label>
                        <input
                          type="email"
                          value={formData.email}
                          disabled
                          className="w-full h-11 px-4 rounded-lg bg-secondary/50 border border-border text-muted-foreground cursor-not-allowed"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Phone Number</label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+92 300 1234567"
                          className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Company</label>
                        <input
                          type="text"
                          value={formData.company}
                          onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                          className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">City</label>
                          <input
                            type="text"
                            value={formData.city}
                            onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                            className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Country</label>
                          <input
                            type="text"
                            value={formData.country}
                            onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                            className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button variant="hero" onClick={handleSaveProfile} disabled={saving}>
                      {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Save Changes
                    </Button>
                  </div>
                </div>
              )}
              
              {/* Notifications Tab */}
              {activeTab === "notifications" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Notification Preferences</h2>
                    <p className="text-muted-foreground mb-6">Choose what updates you want to receive</p>
                    
                    <div className="space-y-4">
                      {[
                        { key: "projectUpdates", label: "Project Updates", desc: "Get notified when project status changes" },
                        { key: "newMessages", label: "New Messages", desc: "Receive notifications for new messages" },
                        { key: "invoiceReminders", label: "Invoice Reminders", desc: "Get reminded about upcoming and overdue invoices" },
                        { key: "milestoneApprovals", label: "Milestone Approvals", desc: "Get notified when milestones need your approval" },
                        { key: "weeklyDigest", label: "Weekly Digest", desc: "Receive a weekly summary of all activities" },
                        { key: "marketingEmails", label: "Marketing Emails", desc: "Receive product updates and tips" },
                      ].map((item) => (
                        <div 
                          key={item.key}
                          className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border"
                        >
                          <div>
                            <p className="font-medium">{item.label}</p>
                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                          </div>
                          <button
                            onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                            className={cn(
                              "w-12 h-7 rounded-full transition-colors relative",
                              notifications[item.key as keyof typeof notifications] 
                                ? "bg-primary" 
                                : "bg-muted"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-5 h-5 rounded-full bg-white transition-transform",
                              notifications[item.key as keyof typeof notifications] 
                                ? "translate-x-6" 
                                : "translate-x-1"
                            )} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button variant="hero" onClick={() => toast({ title: "Preferences saved" })}>
                      Save Preferences
                    </Button>
                  </div>
                </div>
              )}
              
              {/* Security Tab */}
              {activeTab === "security" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Security Settings</h2>
                    
                    <div className="space-y-6">
                      <div className="glass-card p-6">
                        <h3 className="font-medium mb-4">Change Password</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">Current Password</label>
                            <input
                              type="password"
                              value={passwordData.currentPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">New Password</label>
                            <input
                              type="password"
                              value={passwordData.newPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                            <input
                              type="password"
                              value={passwordData.confirmPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                              className="w-full h-11 px-4 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                            />
                          </div>
                          <Button variant="outline" onClick={handleUpdatePassword}>Update Password</Button>
                        </div>
                      </div>
                      
                      <div className="glass-card p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium">Two-Factor Authentication</h3>
                            <p className="text-sm text-muted-foreground mt-1">Add an extra layer of security to your account</p>
                          </div>
                          <Button variant="outline">Enable</Button>
                        </div>
                      </div>

                      <LoginActivitySection />
                    </div>
                  </div>
                </div>
              )}
              
              {/* Billing Tab */}
              {activeTab === "billing" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Billing Information</h2>
                    
                    <div className="glass-card p-6 mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium">Current Plan</h3>
                        <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">Professional</span>
                      </div>
                      <p className="text-muted-foreground mb-4">
                        Your plan includes access to all projects, unlimited messages, and priority support.
                      </p>
                      <Button variant="outline">View Plan Details</Button>
                    </div>
                    
                    <div className="glass-card p-6">
                      <h3 className="font-medium mb-4">Payment Method</h3>
                      <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50 border border-border">
                        <div className="w-12 h-8 rounded bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">•••• •••• •••• 4242</p>
                          <p className="text-sm text-muted-foreground">Expires 12/25</p>
                        </div>
                        <Button variant="ghost" size="sm">Update</Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Integrations Tab */}
              {activeTab === "integrations" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Connected Integrations</h2>
                    <p className="text-muted-foreground mb-6">Manage your connected apps and services</p>
                    
                    {/* Slack Integration */}
                    <SlackIntegrationSection />
                    
                    <div className="space-y-4 mt-6">
                      {[
                        { name: "Google Drive", desc: "Sync files with Google Drive", connected: true, color: "bg-[#4285F4]" },
                        { name: "Dropbox", desc: "Sync files with Dropbox", connected: false, color: "bg-[#0061FF]" },
                        { name: "Figma", desc: "Import designs from Figma", connected: false, color: "bg-foreground" },
                      ].map((integration) => (
                        <div 
                          key={integration.name}
                          className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border"
                        >
                          <div className="flex items-center gap-4">
                            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", integration.color)}>
                              <span className="text-white font-bold text-sm">{integration.name[0]}</span>
                            </div>
                            <div>
                              <p className="font-medium">{integration.name}</p>
                              <p className="text-sm text-muted-foreground">{integration.desc}</p>
                            </div>
                          </div>
                          {integration.connected ? (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-status-success flex items-center gap-1">
                                <Check className="w-4 h-4" /> Connected
                              </span>
                              <Button variant="ghost" size="sm">Disconnect</Button>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm">Connect</Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
