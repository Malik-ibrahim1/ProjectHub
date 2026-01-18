import { useState, useEffect } from "react";
import { CheckCircle2, Clock, DollarSign, TrendingUp, Users } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const DashboardPreview = () => {
  const [progress1, setProgress1] = useState(0);
  const [progress2, setProgress2] = useState(0);
  const [progress3, setProgress3] = useState(0);
  const [activeMessage, setActiveMessage] = useState(0);

  useEffect(() => {
    const timer1 = setTimeout(() => setProgress1(85), 500);
    const timer2 = setTimeout(() => setProgress2(62), 700);
    const timer3 = setTimeout(() => setProgress3(94), 900);
    
    const messageInterval = setInterval(() => {
      setActiveMessage((prev) => (prev + 1) % 3);
    }, 3000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearInterval(messageInterval);
    };
  }, []);

  const messages = [
    { name: "Sarah M.", text: "Love the new design direction!", time: "2m ago" },
    { name: "John D.", text: "Invoice approved ✓", time: "5m ago" },
    { name: "Emma W.", text: "Can we schedule a call?", time: "12m ago" },
  ];

  return (
    <TooltipProvider delayDuration={200}>
      <div className="p-4 h-80 bg-gradient-to-b from-card to-background grid grid-cols-3 gap-4">
        {/* Left Column - Stats */}
        <div className="space-y-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="glass-card p-3 rounded-lg animate-fade-up cursor-pointer hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-status-success/20 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-status-success" />
                  </div>
                  <span className="text-xs text-muted-foreground">Revenue</span>
                </div>
                <p className="text-xl font-bold">$24,500</p>
                <span className="text-xs text-status-success">+12.5%</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="text-xs">Monthly recurring revenue from active clients</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="glass-card p-3 rounded-lg animate-fade-up delay-100 cursor-pointer hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Users className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-xs text-muted-foreground">Active Clients</span>
                </div>
                <p className="text-xl font-bold">48</p>
                <span className="text-xs text-primary">+3 this month</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="text-xs">Clients with active projects this month</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="glass-card p-3 rounded-lg animate-fade-up delay-200 cursor-pointer hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-status-warning/20 flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-status-warning" />
                  </div>
                  <span className="text-xs text-muted-foreground">Pending</span>
                </div>
                <p className="text-xl font-bold">$8,200</p>
                <span className="text-xs text-muted-foreground">3 invoices</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="text-xs">Invoices awaiting client payment</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Middle Column - Projects */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground mb-2 animate-fade-up">Active Projects</h4>
          
          <div className="glass-card p-3 rounded-lg space-y-3 animate-fade-up delay-100">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium">Website Redesign</span>
                    <span className="text-xs text-status-success">{progress1}%</span>
                  </div>
                  <Progress value={progress1} className="h-1.5" />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Due in 5 days • 2 tasks remaining</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium">Mobile App</span>
                    <span className="text-xs text-primary">{progress2}%</span>
                  </div>
                  <Progress value={progress2} className="h-1.5" />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Due in 12 days • 8 tasks remaining</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="cursor-pointer hover:opacity-80 transition-opacity">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium">Brand Identity</span>
                    <span className="text-xs text-status-success">{progress3}%</span>
                  </div>
                  <Progress value={progress3} className="h-1.5" />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Due tomorrow • Final review pending</p>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="glass-card p-3 rounded-lg animate-fade-up delay-200">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Upcoming</span>
            </div>
            <div className="space-y-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                    <div className="w-1.5 h-1.5 rounded-full bg-status-warning" />
                    <span className="text-xs">Client call - 2:00 PM</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">Weekly sync with Acme Corp</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span className="text-xs">Design review - 4:30 PM</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">Internal team design critique</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Right Column - Messages */}
        <div className="space-y-3">
          <div className="flex items-center justify-between animate-fade-up">
            <h4 className="text-sm font-medium text-muted-foreground">Recent Messages</h4>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="w-5 h-5 rounded-full bg-destructive/80 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                  <span className="text-[10px] font-bold text-destructive-foreground">3</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">3 unread messages</p>
              </TooltipContent>
            </Tooltip>
          </div>
          
          <div className="space-y-2">
            {messages.map((msg, idx) => (
              <Tooltip key={idx}>
                <TooltipTrigger asChild>
                  <div 
                    className={`glass-card p-3 rounded-lg transition-all duration-500 cursor-pointer ${
                      activeMessage === idx 
                        ? "border-primary/50 bg-primary/5 scale-[1.02]" 
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center flex-shrink-0">
                        <span className="text-[10px] font-bold text-primary-foreground">
                          {msg.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-xs font-medium">{msg.name}</span>
                          <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">{msg.text}</p>
                      </div>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <p className="text-xs">Click to reply to {msg.name}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>

          <div className="glass-card p-3 rounded-lg flex items-center gap-2 animate-fade-up delay-300">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span className="text-xs">All tasks on track</span>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default DashboardPreview;
