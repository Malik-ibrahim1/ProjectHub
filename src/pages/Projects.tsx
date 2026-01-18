import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ProjectCard from "@/components/dashboard/ProjectCard";
import CreateProjectDialog from "@/components/dashboard/CreateProjectDialog";
import InviteUserDialog from "@/components/dashboard/InviteUserDialog";
import { Search, Grid, List, FolderOpen } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  due_date: string | null;
}

const Projects = () => {
  const { user } = useAuth();
  const { isAdmin, isTeamMember } = useUserRole();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    if (!user) return;
    
    // Admins see all projects
    if (isAdmin) {
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (projectsData) {
        setProjects(projectsData);
      }
    } else {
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
        }
      }
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, [user, isAdmin]);

  const getProjectStatus = (status: string): "in-progress" | "review" | "completed" | "on-hold" => {
    switch (status) {
      case 'active': return 'in-progress';
      case 'completed': return 'completed';
      case 'on-hold': return 'on-hold';
      case 'pending': return 'review';
      default: return 'in-progress';
    }
  };

  const filteredProjects = projects
    .filter(p => filter === "all" || 
      (filter === "in-progress" && p.status === "active") ||
      (filter === "completed" && p.status === "completed") ||
      (filter === "review" && p.status === "pending") ||
      (filter === "on-hold" && p.status === "on-hold")
    )
    .filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <DashboardHeader 
          title="Projects" 
          subtitle="Manage and track all your active projects"
        />
        
        <div className="p-4 md:p-8">
          {/* Toolbar */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-4 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              
              <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg overflow-x-auto w-full sm:w-auto">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    filter === "all" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter("in-progress")}
                  className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    filter === "in-progress" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setFilter("review")}
                  className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    filter === "review" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Review
                </button>
                <button
                  onClick={() => setFilter("completed")}
                  className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    filter === "completed" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Completed
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {(isAdmin || isTeamMember) && (
                <>
                  <CreateProjectDialog onProjectCreated={fetchProjects} />
                  <InviteUserDialog onInvited={fetchProjects} />
                </>
              )}
              <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "grid" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "list" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Projects Grid/List */}
          {loading ? (
            <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="glass-card p-6 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-4" />
                  <div className="h-3 bg-muted rounded w-1/2 mb-6" />
                  <div className="h-2 bg-muted rounded w-full" />
                </div>
              ))}
            </div>
          ) : filteredProjects.length > 0 ? (
            <div className={viewMode === "grid" 
              ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6" 
              : "space-y-4"
            }>
              {filteredProjects.map((project) => (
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
            <div className="glass-card p-12 text-center">
              <FolderOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No projects found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? "Try adjusting your search" : (isAdmin || isTeamMember) ? "Create your first project to get started" : "Projects will appear here once you're added to them"}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Projects;
