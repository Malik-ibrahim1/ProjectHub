import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Circle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSlack } from "@/hooks/useSlack";
import { cn } from "@/lib/utils";

interface Milestone {
  id: string;
  title: string;
  description: string | null;
  status: string;
  due_date: string | null;
}

interface MilestoneCardProps {
  milestone: Milestone;
  index: number;
  projectName: string;
  canEdit: boolean;
  onUpdate: (id: string, status: string) => void;
}

const MilestoneCard = ({
  milestone,
  index,
  projectName,
  canEdit,
  onUpdate,
}: MilestoneCardProps) => {
  const { toast } = useToast();
  const { sendNotification } = useSlack();
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    if (!canEdit || updating) return;
    
    setUpdating(true);
    const oldStatus = milestone.status;

    try {
      const { error } = await supabase
        .from('milestones')
        .update({ status: newStatus })
        .eq('id', milestone.id);

      if (error) throw error;

      toast({
        title: newStatus === 'completed' ? "Milestone completed!" : "Milestone updated",
        description: `${milestone.title} is now ${newStatus}.`,
      });

      // Send Slack notification for milestone completion
      if (newStatus === 'completed' && oldStatus !== 'completed') {
        sendNotification(
          'Milestone Completed',
          `✅ *${milestone.title}* in project *${projectName}* has been completed!`,
          'success'
        ).catch(console.error);
      }

      onUpdate(milestone.id, newStatus);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to update milestone",
        description: error.message,
      });
    } finally {
      setUpdating(false);
    }
  };

  const getNextStatus = () => {
    switch (milestone.status) {
      case 'pending': return 'in-progress';
      case 'in-progress': return 'completed';
      case 'completed': return 'pending';
      default: return 'pending';
    }
  };

  return (
    <div className={cn(
      "flex items-center gap-4 p-3 rounded-lg transition-colors",
      canEdit && "hover:bg-secondary/50"
    )}>
      {/* Status indicator/button */}
      <button
        onClick={() => canEdit && handleStatusChange(getNextStatus())}
        disabled={!canEdit || updating}
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all",
          milestone.status === "completed" && "bg-status-success/20 text-status-success",
          milestone.status === "in-progress" && "bg-status-info/20 text-status-info",
          milestone.status === "pending" && "bg-muted text-muted-foreground",
          canEdit && "cursor-pointer hover:scale-110"
        )}
      >
        {updating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : milestone.status === "completed" ? (
          <CheckCircle className="w-4 h-4" />
        ) : milestone.status === "in-progress" ? (
          <Circle className="w-4 h-4 fill-current" />
        ) : (
          <span className="text-xs font-medium">{index + 1}</span>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          "font-medium",
          milestone.status === "completed" && "line-through text-muted-foreground",
          milestone.status === "pending" && "text-muted-foreground"
        )}>
          {milestone.title}
        </p>
        {milestone.description && (
          <p className="text-sm text-muted-foreground truncate">
            {milestone.description}
          </p>
        )}
      </div>

      {/* Due date */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="w-4 h-4" />
        {milestone.due_date 
          ? new Date(milestone.due_date).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })
          : 'TBD'
        }
      </div>

      {/* Status badge */}
      <span className={cn(
        "px-2 py-1 text-xs rounded-full font-medium whitespace-nowrap",
        milestone.status === "completed" && "bg-status-success/20 text-status-success",
        milestone.status === "in-progress" && "bg-status-info/20 text-status-info",
        milestone.status === "pending" && "bg-muted text-muted-foreground"
      )}>
        {milestone.status === 'in-progress' ? 'In Progress' : milestone.status.charAt(0).toUpperCase() + milestone.status.slice(1)}
      </span>
    </div>
  );
};

export default MilestoneCard;
