import { Clock, MessageSquare, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  title: string;
  client: string;
  status: "in-progress" | "review" | "completed" | "on-hold";
  progress: number;
  dueDate: string;
  messages: number;
  files: number;
}

const statusConfig = {
  "in-progress": { label: "In Progress", color: "bg-status-info" },
  "review": { label: "In Review", color: "bg-status-warning" },
  "completed": { label: "Completed", color: "bg-status-success" },
  "on-hold": { label: "On Hold", color: "bg-muted-foreground" },
};

const ProjectCard = ({ 
  title, 
  client, 
  status, 
  progress, 
  dueDate, 
  messages, 
  files 
}: ProjectCardProps) => {
  const statusInfo = statusConfig[status];
  
  return (
    <div className="glass-card p-6 hover:border-primary/30 transition-all duration-300 cursor-pointer group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{title}</h3>
          <p className="text-sm text-muted-foreground">{client}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full", statusInfo.color)} />
          <span className="text-xs text-muted-foreground">{statusInfo.label}</span>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Progress</span>
          <span className="text-sm font-medium">{progress}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            <span>{messages}</span>
          </div>
          <div className="flex items-center gap-1">
            <Paperclip className="w-4 h-4" />
            <span>{files}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          <span>{dueDate}</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
