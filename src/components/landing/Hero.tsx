import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import DashboardPreview from "./DashboardPreview";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,hsl(38_92%_60%/0.15),transparent)]" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      
      {/* Grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(hsl(220_15%_18%/0.3)_1px,transparent_1px),linear-gradient(90deg,hsl(220_15%_18%/0.3)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black_40%,transparent_100%)]" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/80 border border-border/50 mb-8 animate-fade-up">
            <span className="w-2 h-2 rounded-full bg-status-success animate-pulse" />
            <span className="text-sm text-muted-foreground">Works alongside Slack, ClickUp & Jira</span>
          </div>
          
          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-up delay-100">
            Give your clients a
            <span className="block gradient-text">front-row seat</span>
          </h1>
          
          {/* Subheading */}
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-up delay-200">
            A dedicated client portal that keeps your agency's internal tools private 
            while giving clients real-time project visibility, streamlined feedback, and invoice tracking.
          </p>
          
          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up delay-300">
            <Link to="/dashboard">
              <Button variant="hero" size="xl">
                Start free trial
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="glass" size="xl">
              <Play className="w-5 h-5" />
              Watch demo
            </Button>
          </div>
          
          {/* Integrations */}
          <div className="mt-16 animate-fade-up delay-400">
            <p className="text-sm text-muted-foreground mb-6">Works seamlessly with your favorite tools</p>
            <div className="flex items-center justify-center gap-6">
              {/* Slack */}
              <div className="glass-card px-5 py-3 rounded-xl flex items-center gap-3 hover:border-primary/50 transition-colors cursor-pointer group">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z" fill="currentColor" className="text-muted-foreground group-hover:text-[#4A154B] transition-colors"/>
                </svg>
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Slack</span>
              </div>
              
              {/* ClickUp */}
              <div className="glass-card px-5 py-3 rounded-xl flex items-center gap-3 hover:border-primary/50 transition-colors cursor-pointer group">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path d="M3.5 16.5L7.5 13L12 17L16.5 13L20.5 16.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground group-hover:text-[#7B68EE] transition-colors"/>
                  <path d="M3.5 10.5L12 3L20.5 10.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground group-hover:text-[#49CCF9] transition-colors"/>
                </svg>
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">ClickUp</span>
              </div>
              
              {/* Jira */}
              <div className="glass-card px-5 py-3 rounded-xl flex items-center gap-3 hover:border-primary/50 transition-colors cursor-pointer group">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path d="M11.571 11.513H0l5.786 5.786 5.785-5.786z" fill="currentColor" className="text-muted-foreground group-hover:text-[#2684FF] transition-colors"/>
                  <path d="M5.786 5.727L0 11.513h11.571l-5.785-5.786z" fill="currentColor" className="text-muted-foreground group-hover:text-[#2684FF] transition-colors" fillOpacity="0.7"/>
                  <path d="M12.429 11.513H24l-5.786 5.786-5.785-5.786z" fill="currentColor" className="text-muted-foreground group-hover:text-[#2684FF] transition-colors"/>
                  <path d="M18.214 5.727l5.786 5.786H12.429l5.785-5.786z" fill="currentColor" className="text-muted-foreground group-hover:text-[#2684FF] transition-colors" fillOpacity="0.7"/>
                </svg>
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Jira</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Dashboard preview */}
        <div className="mt-20 max-w-5xl mx-auto animate-fade-up delay-500">
          <div className="glass-card p-2 glow-effect">
            <div className="bg-card rounded-lg border border-border/50 overflow-hidden">
              <div className="h-8 bg-secondary/50 flex items-center gap-2 px-4 border-b border-border/50">
                <div className="w-3 h-3 rounded-full bg-destructive/60" />
                <div className="w-3 h-3 rounded-full bg-status-warning/60" />
                <div className="w-3 h-3 rounded-full bg-status-success/60" />
              </div>
              <DashboardPreview />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
