import { Bone, Brain, Eye, HeartPulse, Baby, Scissors } from "lucide-react";
import { motion } from "framer-motion";

const services = [
  { icon: HeartPulse, name: "Cardiology", desc: "Heart health & diagnostics" },
  { icon: Brain, name: "Neurology", desc: "Brain & nerve care" },
  { icon: Bone, name: "Orthopedics", desc: "Bones & joint treatment" },
  { icon: Eye, name: "Ophthalmology", desc: "Vision & eye care" },
  { icon: Baby, name: "Pediatrics", desc: "Children's healthcare" },
  { icon: Scissors, name: "Surgery", desc: "Advanced surgical procedures" },
];

const ServicesSection = () => {
  return (
    <section id="services" className="py-20 bg-secondary/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Our Services</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            Comprehensive Medical <span className="text-gradient">Services</span>
          </h2>
          <p className="text-muted-foreground">
            From routine check-ups to specialized treatments, we cover all your healthcare needs.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {services.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="bg-card border rounded-xl p-5 text-center card-shadow hover:card-shadow-hover transition-shadow duration-300 group cursor-pointer"
            >
              <div className="w-14 h-14 mx-auto rounded-full bg-secondary flex items-center justify-center mb-3 group-hover:bg-hero-gradient transition-colors duration-300">
                <s.icon className="w-7 h-7 text-secondary-foreground group-hover:text-primary-foreground transition-colors duration-300" />
              </div>
              <h3 className="font-bold text-foreground text-sm">{s.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
