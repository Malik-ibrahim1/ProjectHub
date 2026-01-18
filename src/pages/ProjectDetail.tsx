import MobileSidebar from "@/components/dashboard/MobileSidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ProjectStatusEditor from "@/components/dashboard/ProjectStatusEditor";
import MilestoneCard from "@/components/dashboard/MilestoneCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, 
  Download, 
  Upload, 
  MessageSquare, 
  CheckCircle, 
  Clock,
  FileText,
  Image,
  Film,
  FileArchive,
  Send,
  ThumbsUp,
  MoreVertical,
  Loader2
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useUserRole } from "@/hooks/useUserRole";

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  due_date: string | null;
  created_at: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string | null;
  status: string;
  due_date: string | null;
}

interface ProjectFile {
  id: string;
  name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

interface Remark {
  id: string;
  content: string;
  status: string | null;
  created_at: string;
  user_id: string;
  profiles?: { full_name: string | null } | null;
}

const fileIcons: Record<string, typeof FileText> = {
  design: FileText,
  document: FileText,
  video: Film,
  archive: FileArchive,
  image: Image,
};

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const { isAdmin, isTeamMember } = useUserRole();
  const [activeTab, setActiveTab] = useState<"overview" | "files" | "feedback">("overview");
  const [newFeedback, setNewFeedback] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [remarks, setRemarks] = useState<Remark[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProjectData = async () => {
      if (!id) return;
      
      // Fetch project
      const { data: projectData } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      
      if (projectData) {
        setProject(projectData);
      }
      
      // Fetch milestones
      const { data: milestonesData } = await supabase
        .from('milestones')
        .select('*')
        .eq('project_id', id)
        .order('due_date', { ascending: true });
      
      if (milestonesData) {
        setMilestones(milestonesData);
      }
      
      // Fetch files
      const { data: filesData } = await supabase
        .from('project_files')
        .select('*')
        .eq('project_id', id)
        .order('created_at', { ascending: false });
      
      if (filesData) {
        setFiles(filesData);
      }
      
      // Fetch remarks
      const { data: remarksData } = await supabase
        .from('remarks')
        .select('*')
        .eq('project_id', id)
        .order('created_at', { ascending: false });
      
      if (remarksData) {
        setRemarks(remarksData);
      }
      
      setLoading(false);
    };
    
    fetchProjectData();
  }, [id]);

  const submitFeedback = async () => {
    if (!newFeedback.trim() || !user || !id) return;
    
    setSubmitting(true);
    
    const { error } = await supabase
      .from('remarks')
      .insert({
        project_id: id,
        user_id: user.id,
        content: newFeedback,
        status: 'pending',
      });
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Failed to submit feedback",
        description: error.message,
      });
    } else {
      toast({
        title: "Feedback submitted!",
        description: "Your feedback has been sent to the team.",
      });
      setNewFeedback("");
      
      // Refresh remarks
      const { data: remarksData } = await supabase
        .from('remarks')
        .select('*')
        .eq('project_id', id)
        .order('created_at', { ascending: false });
      
      if (remarksData) {
        setRemarks(remarksData);
      }
    }
    
    setSubmitting(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !id) return;
    
    setUploading(true);
    
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/${id}/${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('project-files')
      .upload(filePath, file);
    
    if (uploadError) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: uploadError.message,
      });
      setUploading(false);
      return;
    }
    
    const { data: urlData } = supabase.storage
      .from('project-files')
      .getPublicUrl(filePath);
    
    const { error: dbError } = await supabase
      .from('project_files')
      .insert({
        project_id: id,
        name: file.name,
        file_url: urlData.publicUrl,
        file_type: file.type,
        file_size: file.size,
        uploaded_by: user.id,
      });
    
    if (dbError) {
      toast({
        variant: "destructive",
        title: "Failed to save file",
        description: dbError.message,
      });
    } else {
      toast({
        title: "File uploaded!",
        description: `${file.name} has been uploaded successfully.`,
      });
      
      // Refresh files
      const { data: filesData } = await supabase
        .from('project_files')
        .select('*')
        .eq('project_id', id)
        .order('created_at', { ascending: false });
      
      if (filesData) {
        setFiles(filesData);
      }
    }
    
    setUploading(false);
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'Unknown size';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <MobileSidebar />
        <main className="lg:ml-64 pt-16 lg:pt-0 flex items-center justify-center min-h-screen">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <MobileSidebar />
        <main className="lg:ml-64 pt-16 lg:pt-0 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Project not found</h2>
            <Link to="/dashboard/projects" className="text-primary hover:underline">
              Back to projects
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MobileSidebar />
      
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <DashboardHeader 
          title={project.name}
          subtitle={project.description || "No description"}
        />
        
        <div className="p-4 md:p-8">
          {/* Back button */}
          <Link 
            to="/dashboard/projects" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </Link>
          
          {/* Tabs */}
          <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg w-fit mb-8 overflow-x-auto">
            {["overview", "files", "feedback"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as typeof activeTab)}
                className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors whitespace-nowrap ${
                  activeTab === tab 
                    ? "bg-background text-foreground" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Project info */}
                <div className="glass-card p-6">
                  <h3 className="font-semibold text-lg mb-4">About this project</h3>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {project.description || "No description provided."}
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Status</p>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "w-2 h-2 rounded-full",
                          project.status === 'active' && "bg-status-info",
                          project.status === 'completed' && "bg-status-success",
                          project.status === 'on-hold' && "bg-status-warning",
                          project.status === 'pending' && "bg-muted-foreground"
                        )} />
                        <span className="font-medium capitalize">{project.status}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Progress</p>
                      <p className="font-medium">{project.progress}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Start Date</p>
                      <p className="font-medium">
                        {new Date(project.created_at).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Due Date</p>
                      <p className="font-medium">
                        {project.due_date 
                          ? new Date(project.due_date).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })
                          : 'TBD'
                        }
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Status Editor for admins/team members */}
                {(isAdmin || isTeamMember) && (
                  <ProjectStatusEditor
                    projectId={project.id}
                    projectName={project.name}
                    currentStatus={project.status}
                    currentProgress={project.progress}
                    onUpdate={(newStatus, newProgress) => {
                      setProject(prev => prev ? { ...prev, status: newStatus, progress: newProgress } : null);
                    }}
                  />
                )}
                
                {/* Milestones */}
                <div className="glass-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg">Milestones</h3>
                    {milestones.length > 0 && (
                      <span className="text-sm text-muted-foreground">
                        {milestones.filter(m => m.status === 'completed').length} of {milestones.length} completed
                      </span>
                    )}
                  </div>
                  
                  {/* Progress bar */}
                  {milestones.length > 0 && (
                    <div className="mb-6">
                      <Progress 
                        value={(milestones.filter(m => m.status === 'completed').length / milestones.length) * 100} 
                        className="h-2"
                      />
                    </div>
                  )}

                  {milestones.length > 0 ? (
                    <div className="space-y-2">
                      {milestones.map((milestone, index) => (
                        <MilestoneCard
                          key={milestone.id}
                          milestone={milestone}
                          index={index}
                          projectName={project.name}
                          canEdit={isAdmin || isTeamMember}
                          onUpdate={(id, newStatus) => {
                            setMilestones(prev => 
                              prev.map(m => m.id === id ? { ...m, status: newStatus } : m)
                            );
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No milestones defined yet</p>
                  )}
                </div>
              </div>
              
              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick actions */}
                <div className="glass-card p-6">
                  <h3 className="font-semibold mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <label className="block">
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={handleFileUpload}
                        disabled={uploading}
                      />
                      <Button variant="outline" className="w-full justify-start gap-2" asChild>
                        <span className="cursor-pointer">
                          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          {uploading ? "Uploading..." : "Upload Files"}
                        </span>
                      </Button>
                    </label>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start gap-2"
                      onClick={() => setActiveTab("feedback")}
                    >
                      <MessageSquare className="w-4 h-4" />
                      Send Feedback
                    </Button>
                    <Button variant="hero" className="w-full justify-start gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Approve Milestone
                    </Button>
                  </div>
                </div>
                
                {/* Stats */}
                <div className="glass-card p-6">
                  <h3 className="font-semibold mb-4">Project Stats</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Files</span>
                      <span className="font-medium">{files.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Feedback</span>
                      <span className="font-medium">{remarks.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Milestones</span>
                      <span className="font-medium">{milestones.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Files Tab */}
          {activeTab === "files" && (
            <div className="space-y-6">
              {/* Upload area */}
              <label className="block cursor-pointer">
                <input 
                  type="file" 
                  className="hidden" 
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <div className="glass-card p-8 border-2 border-dashed border-border hover:border-primary/50 transition-colors">
                  <div className="text-center">
                    {uploading ? (
                      <Loader2 className="w-10 h-10 mx-auto mb-4 text-primary animate-spin" />
                    ) : (
                      <Upload className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
                    )}
                    <p className="font-medium mb-1">
                      {uploading ? "Uploading file..." : "Drop files here or click to upload"}
                    </p>
                    <p className="text-sm text-muted-foreground">Support for images, documents, and archives up to 100MB</p>
                  </div>
                </div>
              </label>
              
              {/* Files list */}
              <div className="glass-card overflow-hidden">
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold">All Files ({files.length})</h3>
                </div>
                {files.length > 0 ? (
                  <div className="divide-y divide-border">
                    {files.map((file) => {
                      const Icon = fileIcons[file.file_type?.split('/')[0] || 'document'] || FileText;
                      return (
                        <div key={file.id} className="flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{file.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatFileSize(file.file_size)} • {new Date(file.created_at).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                          <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="icon">
                              <Download className="w-4 h-4" />
                            </Button>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    No files uploaded yet
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Feedback Tab */}
          {activeTab === "feedback" && (
            <div className="max-w-3xl space-y-6">
              {/* New feedback input */}
              <div className="glass-card p-6">
                <h3 className="font-semibold mb-4">Leave Feedback</h3>
                <div className="space-y-4">
                  <textarea
                    value={newFeedback}
                    onChange={(e) => setNewFeedback(e.target.value)}
                    placeholder="Share your thoughts, suggestions, or requests..."
                    className="w-full h-32 px-4 py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                      Your feedback will be visible to the project team
                    </p>
                    <Button 
                      variant="hero" 
                      className="gap-2 w-full sm:w-auto"
                      onClick={submitFeedback}
                      disabled={submitting || !newFeedback.trim()}
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      Submit Feedback
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Feedback list */}
              <div className="space-y-4">
                <h3 className="font-semibold">Previous Feedback ({remarks.length})</h3>
                {remarks.length > 0 ? (
                  remarks.map((remark) => (
                    <div key={remark.id} className="glass-card p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              You
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">Your Feedback</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(remark.created_at).toLocaleDateString('en-PK', { 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          remark.status === "pending" && "bg-status-warning/20 text-status-warning",
                          remark.status === "reviewed" && "bg-status-info/20 text-status-info",
                          remark.status === "resolved" && "bg-status-success/20 text-status-success"
                        )}>
                          {remark.status}
                        </span>
                      </div>
                      <p className="text-muted-foreground">{remark.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="glass-card p-8 text-center text-muted-foreground">
                    No feedback submitted yet
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProjectDetail;
