import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    description: "Perfect for freelancers and small agencies",
    features: [
      "Up to 5 active clients",
      "Basic project status",
      "File sharing (5GB)",
      "Email notifications",
      "Standard support",
    ],
    cta: "Start free trial",
    popular: false,
  },
  {
    name: "Professional",
    price: "$79",
    period: "/month",
    description: "For growing agencies with multiple clients",
    features: [
      "Up to 25 active clients",
      "Advanced project tracking",
      "File sharing (50GB)",
      "Custom branding",
      "Invoice integration",
      "Priority support",
      "Slack & ClickUp sync",
    ],
    cta: "Start free trial",
    popular: true,
  },
  {
    name: "Agency",
    price: "$199",
    period: "/month",
    description: "For large agencies with enterprise needs",
    features: [
      "Unlimited clients",
      "Full feature access",
      "Unlimited storage",
      "White-label portal",
      "API access",
      "Dedicated account manager",
      "SSO & advanced security",
    ],
    cta: "Contact sales",
    popular: false,
  },
];

const Pricing = () => {
  return (
    <section id="pricing" className="py-32 relative">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-primary font-medium mb-4">Pricing</p>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Simple, transparent pricing
          </h2>
          <p className="text-muted-foreground text-lg">
            Start free for 14 days. No credit card required.
          </p>
        </div>
        
        {/* Pricing cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div 
              key={plan.name}
              className={`glass-card p-8 relative ${
                plan.popular ? 'border-primary/50 scale-105' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    Most popular
                  </span>
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <p className="text-muted-foreground text-sm">{plan.description}</p>
              </div>
              
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
              
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <Check className="w-4 h-4 text-status-success flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link to="/dashboard">
                <Button 
                  variant={plan.popular ? "hero" : "outline"} 
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
