import { Heart, Stethoscope, CalendarCheck, ShieldCheck, Activity, Pill } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const icons = [Stethoscope, CalendarCheck, ShieldCheck, Activity, Pill, Heart];

const BenefitsSection = () => {
  const { t } = useLanguage();

  const benefits = icons.map((icon, i) => ({
    icon,
    title: t(`benefits.${i}.title`),
    description: t(`benefits.${i}.desc`),
  }));

  return (
    <section id="benefits" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">{t("benefits.tag")}</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            {t("benefits.title1")} <span className="text-gradient">{t("benefits.title2")}</span>
          </h2>
          <p className="text-muted-foreground">{t("benefits.desc")}</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="group bg-card border rounded-xl p-6 card-shadow hover:card-shadow-hover transition-shadow duration-300"
            >
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-4 group-hover:bg-hero-gradient transition-colors duration-300">
                <b.icon className="w-6 h-6 text-secondary-foreground group-hover:text-primary-foreground transition-colors duration-300" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{b.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{b.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
