import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import StatCard from "@/components/dashboard/StatCard";
import StatCardSkeleton from "@/components/dashboard/StatCardSkeleton";
import ProjectCard from "@/components/dashboard/ProjectCard";
import ProjectCardSkeleton from "@/components/dashboard/ProjectCardSkeleton";
import RecentActivity from "@/components/dashboard/RecentActivity";
import RecentActivitySkeleton from "@/components/dashboard/RecentActivitySkeleton";
import CreateProjectDialog from "@/components/dashboard/CreateProjectDialog";
import SendMessageDialog from "@/components/dashboard/SendMessageDialog";
import ProfileCard from "@/components/dashboard/ProfileCard";
import { FolderOpen, MessageSquare, FileText, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  due_date: string | null;
}

const Dashboard = () => {
  const { profile, user } = useAuth();
  const { role } = useUserRole();
  const [projects, setProjects] = useState<Project[]>([]);
  const canCreateProject = role === 'admin' || role === 'team_member';
  const [stats, setStats] = useState({
    activeProjects: 0,
    pendingMessages: 0,
    pendingInvoices: "PKR 0",
    completedTasks: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    if (!user) return;
    
    // Fetch projects user is a member of
    const { data: memberData } = await supabase
      .from('project_members')
      .select('project_id')
      .eq('user_id', user.id);
    
    if (memberData && memberData.length > 0) {
      const projectIds = memberData.map(m => m.project_id);
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .in('id', projectIds);
      
      if (projectsData) {
        setProjects(projectsData);
        setStats(prev => ({
          ...prev,
          activeProjects: projectsData.filter(p => p.status === 'active').length,
          completedTasks: projectsData.filter(p => p.status === 'completed').length,
        }));
      }
    }
  }, [user]);

  const fetchMessages = useCallback(async () => {
    if (!user) return;
    
    const { count: unreadMessages } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('receiver_id', user.id)
      .eq('is_read', false);
    
    setStats(prev => ({
      ...prev,
      pendingMessages: unreadMessages || 0,
    }));
  }, [user]);

  const fetchInvoices = useCallback(async () => {
    if (!user) return;
    
    const { data: invoicesData } = await supabase
      .from('invoices')
      .select('amount')
      .eq('client_id', user.id)
      .eq('status', 'pending');
    
    const totalPending = invoicesData?.reduce((sum, inv) => sum + Number(inv.amount), 0) || 0;
    
    setStats(prev => ({
      ...prev,
      pendingInvoices: `PKR ${totalPending.toLocaleString()}`,
    }));
  }, [user]);

  // Initial data fetch
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      await Promise.all([fetchProjects(), fetchMessages(), fetchInvoices()]);
      setLoading(false);
    };
    
    fetchData();
  }, [user, fetchProjects, fetchMessages, fetchInvoices]);

  // Real-time subscriptions
  useEffect(() => {
    if (!user) return;

    // Subscribe to project changes
    const projectsChannel = supabase
      .channel('dashboard-projects')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects' },
        () => fetchProjects()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'project_members' },
        () => fetchProjects()
      )
      .subscribe();

    // Subscribe to message changes
    const messagesChannel = supabase
      .channel('dashboard-messages')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` },
        () => fetchMessages()
      )
      .subscribe();

    // Subscribe to invoice changes
    const invoicesChannel = supabase
      .channel('dashboard-invoices')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices', filter: `client_id=eq.${user.id}` },
        () => fetchInvoices()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(projectsChannel);
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(invoicesChannel);
    };
  }, [user, fetchProjects, fetchMessages, fetchInvoices]);

  const getProjectStatus = (status: string): "in-progress" | "review" | "completed" | "on-hold" => {
    switch (status) {
      case 'active': return 'in-progress';
      case 'completed': return 'completed';
      case 'on-hold': return 'on-hold';
      case 'pending': return 'review';
      default: return 'in-progress';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <DashboardHeader 
          title={`Welcome back, ${profile?.full_name?.split(' ')[0] || 'User'}`}
          subtitle="Here's what's happening with your projects"
        >
          <div className="flex gap-3">
            <SendMessageDialog />
            {canCreateProject && (
              <CreateProjectDialog onProjectCreated={fetchProjects} />
            )}
          </div>
        </DashboardHeader>
        
        <div className="p-4 md:p-8">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
            {loading ? (
              <>
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </>
            ) : (
              <>
                <StatCard 
                  title="Active Projects" 
                  value={stats.activeProjects.toString()} 
                  change="Current projects"
                  changeType="neutral"
                  icon={FolderOpen}
                />
                <StatCard 
                  title="Pending Messages" 
                  value={stats.pendingMessages.toString()} 
                  change={stats.pendingMessages > 0 ? "Unread" : "All read"}
                  changeType={stats.pendingMessages > 0 ? "neutral" : "positive"}
                  icon={MessageSquare}
                />
                <StatCard 
                  title="Pending Invoices" 
                  value={stats.pendingInvoices} 
                  change="Outstanding"
                  changeType="neutral"
                  icon={FileText}
                />
                <StatCard 
                  title="Completed Projects" 
                  value={stats.completedTasks.toString()} 
                  change="All time"
                  changeType="positive"
                  icon={CheckCircle}
                />
              </>
            )}
          </div>
          
          {/* Main content */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Projects */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Your Projects</h2>
                <Link to="/dashboard/projects" className="text-sm text-primary hover:underline">
                  View all
                </Link>
              </div>
              
              {loading ? (
                <div className="grid md:grid-cols-2 gap-6">
                  <ProjectCardSkeleton />
                  <ProjectCardSkeleton />
                  <ProjectCardSkeleton />
                  <ProjectCardSkeleton />
                </div>
              ) : projects.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {projects.slice(0, 4).map((project) => (
                    <Link key={project.id} to={`/dashboard/projects/${project.id}`}>
                      <ProjectCard 
                        title={project.name}
                        client=""
                        status={getProjectStatus(project.status)}
                        progress={project.progress || 0}
                        dueDate={project.due_date ? new Date(project.due_date).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' }) : 'TBD'}
                        messages={0}
                        files={0}
                      />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-8 text-center">
                  <FolderOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground mb-2">No projects yet</p>
                  <p className="text-sm text-muted-foreground">
                    Projects will appear here once you're added to them
                  </p>
                </div>
              )}
            </div>
            
            {/* Activity & Profile */}
            <div className="lg:col-span-1 space-y-6">
              <ProfileCard />
              {loading ? <RecentActivitySkeleton /> : <RecentActivity />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
