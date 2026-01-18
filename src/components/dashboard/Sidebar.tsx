import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  FolderOpen, 
  MessageSquare, 
  FileText, 
  Settings,
  LogOut,
  Bell,
  Users,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserRole } from "@/hooks/useUserRole";
import { ThemeToggle } from "@/components/ThemeToggle";

const Sidebar = () => {
  const location = useLocation();
  const { isAdmin, isTeamMember } = useUserRole();
  
  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: FolderOpen, label: "Projects", href: "/dashboard/projects" },
    { icon: MessageSquare, label: "Messages", href: "/dashboard/messages" },
    { icon: FileText, label: "Invoices", href: "/dashboard/invoices" },
    { icon: Bell, label: "Notifications", href: "/dashboard/notifications" },
    ...(isAdmin || isTeamMember ? [{ icon: Users, label: "Team", href: "/dashboard/team" }] : []),
  ];
  
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2 group">
          <Layers className="h-6 w-6 text-primary transition-transform duration-300 group-hover:rotate-180" />
          <span className="font-bold text-xl text-sidebar-foreground">ProjectHub</span>
        </Link>
        <ThemeToggle />
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    isActive 
                      ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      {/* Bottom section */}
      <div className="p-4 border-t border-sidebar-border">
        <Link
          to="/dashboard/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all duration-200"
        >
          <Settings className="w-5 h-5" />
          <span className="font-medium">Settings</span>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign out</span>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
