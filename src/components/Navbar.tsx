import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageToggle from "@/components/LanguageToggle";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (location.pathname !== "/") return;
    e.preventDefault();
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 glass border-b transition-shadow duration-300 ${scrolled ? "card-shadow" : ""}`}
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
            setMobileOpen(false);
          }}
          className="flex items-center gap-2"
        >
          <div className="w-9 h-9 rounded-lg bg-hero-gradient flex items-center justify-center">
            <Heart className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">MediCare</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a href="#services" onClick={(e) => handleAnchor(e, "#services")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("nav.services")}</a>
          <a href="#benefits" onClick={(e) => handleAnchor(e, "#benefits")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("nav.benefits")}</a>
          <a href="#about" onClick={(e) => handleAnchor(e, "#about")} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{t("nav.about")}</a>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <LanguageToggle />
          <Button variant="ghost" asChild>
            <Link to="/auth?mode=signin">{t("nav.signin")}</Link>
          </Button>
          <Button asChild>
            <Link to="/auth?mode=signup">{t("nav.getStarted")}</Link>
          </Button>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <LanguageToggle />
          <button className="text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden border-t bg-card px-4 overflow-hidden"
          >
            <div className="flex flex-col gap-3 pb-4 pt-2">
              <a href="#services" onClick={(e) => handleAnchor(e, "#services")} className="py-2 text-sm font-medium text-muted-foreground">{t("nav.services")}</a>
              <a href="#benefits" onClick={(e) => handleAnchor(e, "#benefits")} className="py-2 text-sm font-medium text-muted-foreground">{t("nav.benefits")}</a>
              <a href="#about" onClick={(e) => handleAnchor(e, "#about")} className="py-2 text-sm font-medium text-muted-foreground">{t("nav.about")}</a>
              <div className="flex gap-3 pt-2">
                <Button variant="ghost" className="flex-1" asChild>
                  <Link to="/auth?mode=signin">{t("nav.signin")}</Link>
                </Button>
                <Button className="flex-1" asChild>
                  <Link to="/auth?mode=signup">{t("nav.getStarted")}</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
