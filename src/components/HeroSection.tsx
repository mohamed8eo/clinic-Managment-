import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Clock, Users } from "lucide-react";
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-clinic.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0, 0, 0.2, 1] as const },
  }),
};

const HeroSection = () => {
  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
      <div className="absolute inset-0 bg-hero-gradient-subtle -z-10" />
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 -z-10">
        <div className="w-[600px] h-[600px] rounded-full bg-primary blur-[120px] absolute -top-20 -right-20" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0} className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground">
              <Shield className="w-4 h-4" />
              Trusted by 10,000+ patients
            </motion.div>
            <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
              Your Health, <br />
              <span className="text-gradient">Our Priority</span>
            </motion.h1>
            <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lg text-muted-foreground max-w-lg">
              Experience modern healthcare with compassionate doctors, cutting-edge technology, and personalized treatment plans designed around you.
            </motion.p>
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link to="/auth?mode=signup">
                  Book Appointment <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#services">Explore Services</a>
              </Button>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4} className="flex gap-8 pt-4">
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
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="relative"
          >
            <div className="rounded-2xl overflow-hidden card-shadow">
              <img src={heroImage} alt="Modern clinic consultation" className="w-full h-auto object-cover" />
            </div>
            <motion.div
              initial={{ opacity: 0, x: -30, y: 20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="absolute -bottom-4 -left-4 bg-card rounded-xl p-4 card-shadow border flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-hero-gradient flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">24/7 Available</div>
                <div className="text-xs text-muted-foreground">Emergency care anytime</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
