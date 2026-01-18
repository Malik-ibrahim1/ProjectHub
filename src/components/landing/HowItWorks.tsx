import { ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Connect your tools",
    description: "Sync with Slack, ClickUp, Jira, or any tool via webhooks. We pull project updates automatically.",
  },
  {
    number: "02", 
    title: "Invite your clients",
    description: "Each client gets their own branded portal with secure login. No training required.",
  },
  {
    number: "03",
    title: "Collaborate seamlessly",
    description: "Clients see what they need, give feedback, and approve work—all in one clean interface.",
  },
];

const integrations = [
  { name: "Slack", color: "bg-[#611f69]" },
  { name: "ClickUp", color: "bg-gradient-to-br from-[#7B68EE] to-[#49CCF9]" },
  { name: "Jira", color: "bg-[#2684FF]" },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-32 relative bg-secondary/20">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-primary font-medium mb-4">How it works</p>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Set up in minutes,
            <span className="block text-muted-foreground">not months</span>
          </h2>
        </div>
        
        {/* Steps */}
        <div className="max-w-4xl mx-auto mb-20">
          {steps.map((step, index) => (
            <div 
              key={step.number}
              className="flex items-start gap-6 mb-12 last:mb-0"
            >
              <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <span className="text-primary font-bold text-xl">{step.number}</span>
              </div>
              <div className="flex-grow pt-2">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-2xl font-semibold">{step.title}</h3>
                  {index < steps.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-muted-foreground hidden md:block" />
                  )}
                </div>
                <p className="text-muted-foreground text-lg">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Integrations */}
        <div className="glass-card p-8 max-w-3xl mx-auto text-center">
          <p className="text-sm text-muted-foreground mb-6">Integrates with your favorite tools</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {integrations.map((tool) => (
              <div 
                key={tool.name}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border/50 cursor-pointer transition-all duration-300 hover:scale-105 hover:bg-secondary hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10"
              >
                <div className={`w-4 h-4 rounded ${tool.color} transition-transform duration-300 group-hover:rotate-12`} />
                <span className="text-sm font-medium">{tool.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
