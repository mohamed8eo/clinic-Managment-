import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Clock, Users } from "lucide-react";
import heroImage from "@/assets/hero-clinic.jpg";

const HeroSection = () => {
  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-hero-gradient-subtle -z-10" />
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 -z-10">
        <div className="w-[600px] h-[600px] rounded-full bg-primary blur-[120px] absolute -top-20 -right-20" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground animate-fade-in">
              <Shield className="w-4 h-4" />
              Trusted by 10,000+ patients
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight animate-fade-in-up">
              Your Health, <br />
              <span className="text-gradient">Our Priority</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
              Experience modern healthcare with compassionate doctors, cutting-edge technology, and personalized treatment plans designed around you.
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
              <Button size="lg" asChild>
                <Link to="/auth?mode=signup">
                  Book Appointment <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#services">Explore Services</a>
              </Button>
            </div>

            {/* Stats */}
            <div className="flex gap-8 pt-4 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
              {[
                { icon: Users, label: "Expert Doctors", value: "50+" },
                { icon: Clock, label: "Years Experience", value: "15+" },
                { icon: Shield, label: "Patient Rating", value: "4.9★" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — hero image */}
          <div className="relative animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <div className="rounded-2xl overflow-hidden card-shadow">
              <img src={heroImage} alt="Modern clinic consultation" className="w-full h-auto object-cover" />
            </div>
            {/* Floating card */}
            <div className="absolute -bottom-4 -left-4 bg-card rounded-xl p-4 card-shadow border flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-hero-gradient flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">24/7 Available</div>
                <div className="text-xs text-muted-foreground">Emergency care anytime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
