import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, Shield, Clock, Users } from "lucide-react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import heroImage from "@/assets/hero-clinic.jpg";
import { useLanguage } from "@/contexts/LanguageContext";
import { useRef } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0, 0, 0.2, 1] as const },
  }),
};

const HeroSection = () => {
  const { t, lang } = useLanguage();
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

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
              {t("hero.badge")}
            </motion.div>
            <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
              {t("hero.title1")} <br />
              <span className="text-gradient">{t("hero.title2")}</span>
            </motion.h1>
            <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lg text-muted-foreground max-w-lg">
              {t("hero.desc")}
            </motion.p>
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link to="/auth?mode=signup">
                  {t("hero.bookBtn")} <Arrow className="ms-2 w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#services">{t("hero.exploreBtn")}</a>
              </Button>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4} className="flex gap-8 pt-4">
              {[
                { icon: Users, label: t("hero.stat.doctors"), value: t("hero.stat.doctorsVal") },
                { icon: Clock, label: t("hero.stat.experience"), value: t("hero.stat.experienceVal") },
                { icon: Shield, label: t("hero.stat.rating"), value: t("hero.stat.ratingVal") },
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
            style={{ perspective: 800 }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              const centerX = rect.width / 2;
              const centerY = rect.height / 2;
              const rotateX = ((y - centerY) / centerY) * 12;
              const rotateY = ((x - centerX) / centerX) * -12;
              const imgEl = e.currentTarget.querySelector('.hero-tilt') as HTMLElement;
              if (imgEl) {
                imgEl.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(0.97)`;
              }
            }}
            onMouseLeave={(e) => {
              const imgEl = e.currentTarget.querySelector('.hero-tilt') as HTMLElement;
              if (imgEl) {
                imgEl.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
              }
            }}
          >
            <div className="hero-tilt rounded-2xl overflow-hidden card-shadow transition-transform duration-300 ease-out" style={{ transformStyle: 'preserve-3d' }}>
              <img src={heroImage} alt={t("hero.imgAlt")} className="w-full h-auto object-cover" />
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
                <div className="text-sm font-semibold text-foreground">{t("hero.available")}</div>
                <div className="text-xs text-muted-foreground">{t("hero.emergency")}</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
