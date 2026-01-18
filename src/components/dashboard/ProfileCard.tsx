import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Settings, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const ProfileCard = () => {
  const { profile, user } = useAuth();
  const { role, loading: roleLoading } = useUserRole();

  const getInitials = (name: string | null | undefined) => {
    if (!name) return user?.email?.charAt(0).toUpperCase() || "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeVariant = (role: string | null) => {
    switch (role) {
      case "admin":
        return "default";
      case "team_member":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getRoleLabel = (role: string | null) => {
    switch (role) {
      case "admin":
        return "Admin";
      case "team_member":
        return "Team Member";
      case "client":
        return "Client";
      default:
        return "Member";
    }
  };

  if (roleLoading) {
    return (
      <div className="glass-card p-4">
        <div className="flex items-center gap-4">
          <Skeleton className="w-14 h-14 rounded-full" />
          <div className="flex-1">
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link
      to="/dashboard/settings"
      className="glass-card p-4 flex items-center gap-4 group hover:border-primary/50 transition-all duration-300"
    >
      {/* Avatar */}
      <div className="relative">
        {profile?.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt="Profile"
            className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
            <span className="text-lg font-bold text-primary">
              {getInitials(profile?.full_name)}
            </span>
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-status-success border-2 border-background" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-foreground truncate">
          {profile?.full_name || "User"}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant={getRoleBadgeVariant(role)} className="text-xs">
            {getRoleLabel(role)}
          </Badge>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex items-center gap-1 text-muted-foreground group-hover:text-primary transition-colors">
        <Settings className="w-4 h-4" />
        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
};

export default ProfileCard;
