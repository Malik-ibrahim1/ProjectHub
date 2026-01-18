import { Star, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const testimonials = [
  {
    name: "Sarah Mitchell",
    role: "Product Manager",
    company: "TechFlow Inc.",
    quote: "This platform transformed how we manage client projects. Communication is seamless and our delivery times improved by 40%.",
    rating: 5,
    avatar: "SM"
  },
  {
    name: "David Chen",
    role: "CEO",
    company: "StartupLabs",
    quote: "Finally, a tool that bridges the gap between our team and clients. The real-time updates keep everyone aligned and happy.",
    rating: 5,
    avatar: "DC"
  },
  {
    name: "Emily Rodriguez",
    role: "Creative Director",
    company: "DesignCraft Studio",
    quote: "The integration with our existing tools was effortless. Our clients love the transparency and we love the efficiency.",
    rating: 5,
    avatar: "ER"
  },
  {
    name: "Michael Thompson",
    role: "Operations Director",
    company: "ScaleUp Agency",
    quote: "We reduced project delays by 60% after switching. The milestone tracking and automated reminders are game-changers.",
    rating: 5,
    avatar: "MT"
  },
  {
    name: "Jessica Park",
    role: "Founder",
    company: "PixelPerfect Design",
    quote: "Our clients are amazed by the professional portal experience. It elevated our brand perception significantly.",
    rating: 5,
    avatar: "JP"
  },
  {
    name: "Robert Williams",
    role: "Head of Digital",
    company: "Innovation Labs",
    quote: "The invoicing integration alone saved us 10 hours per week. Best investment we made for our workflow.",
    rating: 5,
    avatar: "RW"
  }
];

const Testimonials = () => {
  return (
    <section className="py-24 px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
            Testimonials
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mt-6 mb-4">
            Loved by teams{" "}
            <span className="bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent">
              worldwide
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            See what our customers have to say about transforming their client relationships
          </p>
        </div>

        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={testimonial.name} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <Card 
                  className="glass-card border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 h-full"
                >
                  <CardContent className="p-6 flex flex-col h-full">
                    {/* Quote icon */}
                    <Quote className="w-8 h-8 text-primary/30 mb-4" />
                    
                    {/* Rating stars */}
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star 
                          key={i} 
                          className="w-4 h-4 fill-yellow-500 text-yellow-500" 
                        />
                      ))}
                    </div>

                    {/* Quote */}
                    <p className="text-foreground/90 mb-6 leading-relaxed flex-grow">
                      "{testimonial.quote}"
                    </p>

                    {/* Author */}
                    <div className="flex items-center gap-3 mt-auto">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center text-primary-foreground font-semibold text-sm">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {testimonial.role}, {testimonial.company}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex justify-center gap-4 mt-8">
            <CarouselPrevious className="static translate-y-0 bg-secondary/50 border-border/50 hover:bg-primary/20 hover:border-primary/30" />
            <CarouselNext className="static translate-y-0 bg-secondary/50 border-border/50 hover:bg-primary/20 hover:border-primary/30" />
          </div>
        </Carousel>

        {/* Trust indicators */}
        <div className="mt-16 text-center">
          <p className="text-muted-foreground mb-6">Trusted by 500+ companies worldwide</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-70 hover:opacity-100 transition-opacity duration-300">
            {/* Spotify */}
            <svg className="h-8 w-auto text-foreground/60 hover:text-foreground transition-colors" viewBox="0 0 2931 882" fill="currentColor">
              <path d="M441 0C197.2 0 0 197.2 0 441s197.2 441 441 441 441-197.2 441-441S684.8 0 441 0zm202.3 635.9c-8 13-25.2 17.1-38.2 9.1-104.6-63.9-236.3-78.4-391.4-42.9-14.9 3.4-29.8-5.9-33.2-20.8-3.4-14.9 5.9-29.8 20.8-33.2 169.8-38.8 315.5-22.1 433.1 49.6 13 7.9 17.1 25.2 8.9 38.2zm54-127.4c-10 16.2-31.4 21.4-47.6 11.4-119.7-73.6-302.2-94.9-443.7-51.9-18.1 5.5-37.3-4.7-42.8-22.8-5.5-18.1 4.7-37.3 22.8-42.8 161.5-49.1 362.1-25.3 499.8 59.4 16.2 10.1 21.4 31.5 11.5 46.7zm4.6-132.7c-143.6-85.3-380.5-93.1-517.6-51.5-22 6.7-45.3-5.7-52-27.7s5.7-45.3 27.7-52c157.2-47.8 418.4-38.5 583.4 59.6 19.8 11.8 26.3 37.3 14.5 57.1-11.7 19.8-37.3 26.3-57 14.5z"/>
            </svg>
            
            {/* Slack */}
            <svg className="h-8 w-auto text-foreground/60 hover:text-foreground transition-colors" viewBox="0 0 2447.6 2452.5" fill="currentColor">
              <g>
                <path d="M897.4 0C762.1.1 652.6 109.9 652.7 245.2c-.1 135.3 109.5 245.1 244.8 245.2h244.8V245.3C1142.4 110 1032.9.2 897.4 0c.1 0 .1 0 0 0m0 654H244.8C109.5 654.1-.1 763.9 0 899.2c-.2 135.3 109.4 245.1 244.7 245.3h652.7c135.3-.1 244.9-109.9 244.8-245.2.1-135.4-109.5-245.2-244.8-245.3z"/>
                <path d="M2447.6 899.2c.1-135.3-109.5-245.1-244.8-245.2-135.3.1-244.9 109.9-244.8 245.2v245.3h244.8c135.3-.1 244.9-109.9 244.8-245.3zm-652.7 0v-654C1794.8 110 1685.4.2 1550.1 0c-135.3.1-244.9 109.9-244.8 245.2v654c-.2 135.3 109.4 245.1 244.7 245.3 135.3-.1 244.9-109.9 244.8-245.2z"/>
                <path d="M1550.1 2452.5c135.3-.1 244.9-109.9 244.8-245.2-.1-135.3-109.5-245.1-244.8-245.2h-244.8v245.2c-.1 135.2 109.5 245 244.8 245.2zm0-654.1h652.7c135.3-.1 244.9-109.9 244.8-245.2.2-135.3-109.4-245.1-244.7-245.3h-652.7c-135.3.1-244.9 109.9-244.8 245.2-.1 135.4 109.4 245.2 244.7 245.3z"/>
                <path d="M0 1553.2c-.1 135.3 109.5 245.1 244.8 245.2 135.3-.1 244.9-109.9 244.8-245.2V1308H244.8C109.5 1308.1-.1 1417.9 0 1553.2zm652.7 0v654c-.2 135.3 109.4 245.1 244.7 245.3 135.3-.1 244.9-109.9 244.8-245.2v-654c.2-135.3-109.4-245.1-244.7-245.3-135.4.1-244.9 109.9-244.8 245.2z"/>
              </g>
            </svg>
            
            {/* Airbnb */}
            <svg className="h-8 w-auto text-foreground/60 hover:text-foreground transition-colors" viewBox="0 0 292.4 320" fill="currentColor">
              <path d="M146.2 0C112.4 0 81 17.8 58.8 47.4c-18.9 25.2-30 56.6-37.4 85.5-7.4 28.8-10.5 56.6-10.5 77.8 0 32.5 6.8 57.6 20.4 74.8 13.6 17.2 33.3 25.8 58.8 25.8 17.8 0 35.2-5.8 52.3-17.4l3.8 13.1h38.4l-23.5-72.4c-8.1-25-12.2-43.4-12.2-55.2 0-8.8 2.1-15.5 6.3-20.2 4.2-4.7 9.9-7 17.2-7 9.4 0 16.8 4.5 22.2 13.6 5.5 9 8.2 21.6 8.2 37.6 0 13.3-2.1 28.2-6.4 44.7-4.3 16.5-11.2 34.9-20.8 55.3l37.8 13.8c11.9-24.6 20.7-47.8 26.4-69.7 5.7-21.9 8.6-41.8 8.6-59.7 0-31.9-8.2-57.3-24.7-76.1-16.5-18.9-38.7-28.3-66.6-28.3-21.2 0-39.8 6.3-55.7 18.9l-3.7-14.5H58.1l23.5 72.4c8.1 25 12.2 43.5 12.2 55.4 0 8.8-2.1 15.5-6.3 20.2-4.2 4.7-9.9 7-17.2 7-9.4 0-16.8-4.6-22.2-13.7-5.4-9.1-8.1-21.7-8.1-37.8 0-13.3 2.1-28.2 6.4-44.6 4.3-16.4 11.2-34.9 20.8-55.3l-37.8-13.8c-11.9 24.6-20.7 47.8-26.4 69.6C-3 155.4-6 175.3-6 193.2c0 31.9 8.2 57.3 24.7 76.1 16.5 18.9 38.7 28.3 66.6 28.3 21.2 0 39.8-6.3 55.7-18.9l3.7 14.5h75.4l-23.5-72.4c-8.1-25-12.2-43.5-12.2-55.4"/>
            </svg>
            
            {/* Dropbox */}
            <svg className="h-7 w-auto text-foreground/60 hover:text-foreground transition-colors" viewBox="0 0 43 40" fill="currentColor">
              <path d="M12.6 0L0 8.1l8.6 6.9 12.5-8.2L12.6 0zM0 22l12.6 8.1 8.5-6.9-12.5-8.1L0 22zm21.1 1.2l8.5 6.9L42.2 22l-8.6-6.9-12.5 8.1zm21.1-15L29.6 0l-8.5 6.8 12.5 8.2 8.6-6.9zM21.2 24.7l-8.6 6.9-3.9-2.5v2.8l12.5 7.5 12.5-7.5v-2.8l-3.9 2.5-8.6-6.9z"/>
            </svg>
            
            {/* Notion */}
            <svg className="h-8 w-auto text-foreground/60 hover:text-foreground transition-colors" viewBox="0 0 100 100" fill="currentColor">
              <path d="M6.017 4.313l55.333-4.087c6.797-.583 8.543-.19 12.817 2.917l17.663 12.443c2.913 2.14 3.883 2.723 3.883 5.053v68.243c0 4.277-1.553 6.807-6.99 7.193L24.467 99.967c-4.08.193-6.023-.39-8.16-3.113L3.3 79.94c-2.333-3.113-3.3-5.443-3.3-8.167V11.113c0-3.497 1.553-6.413 6.017-6.8z"/>
              <path fill="hsl(var(--background))" d="M61.35.227l-55.333 4.087C1.553 4.7 0 7.617 0 11.113v60.66c0 2.723.967 5.053 3.3 8.167l13.007 16.913c2.137 2.723 4.08 3.307 8.16 3.113l64.257-3.89c5.433-.387 6.99-2.917 6.99-7.193V20.64c0-2.21-.873-2.847-3.443-4.733L74.167 3.143c-4.273-3.107-6.02-3.5-12.817-2.917zM25.92 19.523c-5.247.353-6.437.433-9.417-1.99L8.927 11.507c-.77-.78-.383-1.753 1.557-1.947l53.193-3.887c4.467-.39 6.793 1.167 8.54 2.527l9.123 6.61c.39.197 1.36 1.36.193 1.36l-54.933 3.307-.68.047zM19.803 88.3V30.367c0-2.53.78-3.697 3.103-3.893L86 22.78c2.14-.193 3.107 1.167 3.107 3.693v57.547c0 2.53-.39 4.67-3.883 4.863l-60.377 3.5c-3.493.193-5.043-.97-5.043-4.083zm59.6-54.827c.387 1.75 0 3.5-1.75 3.7l-2.917.55v42.767c-2.53 1.36-4.86 2.137-6.797 2.137-3.107 0-3.883-.973-6.21-3.887l-19.03-29.94v28.967l6.02 1.363s0 3.5-4.857 3.5l-13.39.777c-.39-.78 0-2.723 1.357-3.11l3.497-.97v-38.3L30.48 40.667c-.39-1.75.58-4.277 3.3-4.473l14.367-.967 19.8 30.327v-26.83l-5.047-.58c-.39-2.143 1.163-3.7 3.103-3.89l13.4-.78z"/>
            </svg>
            
            {/* Stripe */}
            <svg className="h-8 w-auto text-foreground/60 hover:text-foreground transition-colors" viewBox="0 0 60 25" fill="currentColor">
              <path d="M59.64 14.28h-8.06c.19 1.93 1.6 2.55 3.2 2.55 1.64 0 2.96-.37 4.05-.95v3.32a12.5 12.5 0 0 1-4.56.82c-4.01 0-6.83-2.5-6.83-7.48 0-4.19 2.39-7.52 6.3-7.52 3.92 0 5.96 3.28 5.96 7.5 0 .4-.04 1.26-.06 1.76zm-6-5.73c-1.2 0-2 .9-2.18 2.62h4.3c-.01-1.7-.72-2.62-2.12-2.62zM40.95 20.3c-1.52 0-2.61-.32-3.76-1.02l.02-11.3a1.87 1.87 0 0 0-.02-.25V5.66l4.1-.7v14.02a5.2 5.2 0 0 0 1.87.37c2.2 0 3.41-1.4 3.41-4.68 0-2.95-1.4-4.47-3.6-4.47-.53 0-.99.08-1.54.26V6.14c.53-.1 1.11-.18 1.77-.18 4.6 0 7.6 2.82 7.6 7.68 0 5.19-3.18 6.66-9.85 6.66zm-10.17-.04c-3.08 0-5.35-.9-6.37-1.82l1.47-3.1c1.06.74 2.75 1.46 4.63 1.46 1.35 0 2.25-.42 2.25-1.32 0-.83-.8-1.2-2.57-1.76-3.2-1-5.07-2.24-5.07-5.08C25.12 5.3 27.96 4 31.3 4c2.44 0 4.26.58 5.63 1.36l-1.5 3.1c-.96-.53-2.32-1.05-3.9-1.05-1.3 0-2.06.47-2.06 1.22 0 .84.82 1.12 2.52 1.63 3.32 1 5.25 2.4 5.25 5.15 0 3.57-2.76 4.85-6.46 4.85zM15.25 6.3a2.3 2.3 0 0 0-.08-.6L11.4 5l-.27 1.23c-.44-.16-.98-.27-1.6-.27-2.54 0-4.46 1.88-4.46 5.83 0 5.55 3.54 5.96 4.8 5.96.9 0 1.72-.16 2.53-.47v3.75c-.98.3-2.07.42-3.2.42C4.25 21.45 0 17.96 0 12.07 0 6.35 3.52 3.9 8.03 3.9c1.2 0 2.32.19 3.33.53l-.03-.04c.06.07.1.17.1.28V5h-.01l3.83-.7v15.96l-4.1.7V5.68c0 .2.05.4.1.62z"/>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
