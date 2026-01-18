import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save, Edit2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSlack } from "@/hooks/useSlack";
import { cn } from "@/lib/utils";

interface ProjectStatusEditorProps {
  projectId: string;
  projectName: string;
  currentStatus: string;
  currentProgress: number;
  onUpdate: (status: string, progress: number) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', color: 'bg-status-info' },
  { value: 'pending', label: 'Pending', color: 'bg-muted-foreground' },
  { value: 'on-hold', label: 'On Hold', color: 'bg-status-warning' },
  { value: 'completed', label: 'Completed', color: 'bg-status-success' },
];

const ProjectStatusEditor = ({
  projectId,
  projectName,
  currentStatus,
  currentProgress,
  onUpdate,
}: ProjectStatusEditorProps) => {
  const { toast } = useToast();
  const { sendNotification } = useSlack();
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [progress, setProgress] = useState(currentProgress);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const statusChanged = status !== currentStatus;
    const oldStatus = currentStatus;

    try {
      const { error } = await supabase
        .from('projects')
        .update({ status, progress })
        .eq('id', projectId);

      if (error) throw error;

      toast({
        title: "Project updated",
        description: "Status and progress have been saved.",
      });

      // Send Slack notification only if status changed
      if (statusChanged) {
        sendNotification(
          'Project Status Changed',
          `*${projectName}* status changed from \`${oldStatus}\` → \`${status}\`${progress !== currentProgress ? ` • Progress: ${progress}%` : ''}`,
          status === 'completed' ? 'success' : status === 'on-hold' ? 'warning' : 'info'
        ).catch(console.error);
      }

      onUpdate(status, progress);
      setIsEditing(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to update",
        description: error.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setStatus(currentStatus);
    setProgress(currentProgress);
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsEditing(true)}
        className="gap-2"
      >
        <Edit2 className="w-4 h-4" />
        Edit Status
      </Button>
    );
  }

  return (
    <div className="glass-card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Edit Project Status</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Status</label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    <span className={cn("w-2 h-2 rounded-full", option.color)} />
                    {option.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium">Progress</label>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <Slider
            value={[progress]}
            onValueChange={(values) => setProgress(values[0])}
            max={100}
            step={5}
            className="w-full"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={handleCancel} disabled={saving}>
          Cancel
        </Button>
        <Button variant="hero" onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default ProjectStatusEditor;
