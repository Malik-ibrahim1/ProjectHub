import { MessageSquare, FileUp, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "message",
    title: "New feedback on Homepage Design",
    project: "Website Redesign",
    time: "2 hours ago",
    icon: MessageSquare,
  },
  {
    id: 2,
    type: "file",
    title: "Brand Guidelines v2.pdf uploaded",
    project: "Brand Identity",
    time: "4 hours ago",
    icon: FileUp,
  },
  {
    id: 3,
    type: "approval",
    title: "Logo concepts approved",
    project: "Brand Identity",
    time: "1 day ago",
    icon: CheckCircle,
  },
  {
    id: 4,
    type: "update",
    title: "Project moved to review phase",
    project: "Mobile App",
    time: "2 days ago",
    icon: Clock,
  },
];

const iconConfig = {
  message: "bg-status-info/10 text-status-info",
  file: "bg-primary/10 text-primary",
  approval: "bg-status-success/10 text-status-success",
  update: "bg-status-warning/10 text-status-warning",
};

const RecentActivity = () => {
  return (
    <div className="glass-card p-6">
      <h3 className="font-semibold text-lg mb-6">Recent Activity</h3>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div 
            key={activity.id}
            className="flex items-start gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
          >
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
              iconConfig[activity.type as keyof typeof iconConfig]
            )}>
              <activity.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{activity.title}</p>
              <p className="text-xs text-muted-foreground">{activity.project}</p>
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
