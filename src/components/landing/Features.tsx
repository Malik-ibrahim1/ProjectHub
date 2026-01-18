import { 
  FolderOpen, 
  MessageSquare, 
  FileText, 
  Eye, 
  CheckCircle, 
  Bell 
} from "lucide-react";

const features = [
  {
    icon: Eye,
    title: "Project Visibility",
    description: "Real-time project status updates without exposing your internal workflows or tools.",
  },
  {
    icon: MessageSquare,
    title: "Structured Feedback",
    description: "Collect organized client feedback with threaded comments and approval workflows.",
  },
  {
    icon: FolderOpen,
    title: "File Sharing",
    description: "Secure file exchange with version control and organized asset libraries.",
  },
  {
    icon: FileText,
    title: "Invoice Tracking",
    description: "Clients can view invoices, payment history, and outstanding balances in one place.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Automated updates keep clients informed without overwhelming your inbox.",
  },
  {
    icon: CheckCircle,
    title: "Milestone Approvals",
    description: "Get sign-offs on deliverables with built-in approval workflows.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-32 relative">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-primary font-medium mb-4">Features</p>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Everything clients need,
            <span className="block text-muted-foreground">nothing they don't</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            A focused interface designed for client collaboration, not internal project management.
          </p>
          
          {/* Integrations */}
          <div className="flex items-center justify-center gap-4">
            <p className="text-sm text-muted-foreground">Integrates with</p>
            <div className="flex items-center gap-3">
              <div className="glass-card px-4 py-2 rounded-full flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-[#611f69]" />
                <span className="text-sm font-medium">Slack</span>
              </div>
              <div className="glass-card px-4 py-2 rounded-full flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gradient-to-br from-[#7B68EE] to-[#49CCF9]" />
                <span className="text-sm font-medium">ClickUp</span>
              </div>
              <div className="glass-card px-4 py-2 rounded-full flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-[#2684FF]" />
                <span className="text-sm font-medium">Jira</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="glass-card p-8 hover:border-primary/30 transition-all duration-300 group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
