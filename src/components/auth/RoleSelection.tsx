import { motion } from "framer-motion";
import { User, Stethoscope, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface RoleSelectionProps {
  selected: "patient" | "doctor" | null;
  onSelect: (role: "patient" | "doctor") => void;
  onContinue: () => void;
  onBack: () => void;
}

const RoleSelection = ({ selected, onSelect, onContinue, onBack }: RoleSelectionProps) => {
  const { t, lang } = useLanguage();
  const BackArrow = lang === "ar" ? ArrowRight : ArrowLeft;

  const roles = [
    {
      key: "patient" as const,
      icon: User,
      title: t("role.patient"),
      desc: t("role.patient.desc"),
      color: "patient",
    },
    {
      key: "doctor" as const,
      icon: Stethoscope,
      title: t("role.doctor"),
      desc: t("role.doctor.desc"),
      color: "doctor",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-foreground">{t("role.title")}</h2>
        <p className="text-sm text-muted-foreground mt-1">{t("role.desc")}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {roles.map((role) => {
          const isActive = selected === role.key;
          return (
            <button
              key={role.key}
              type="button"
              onClick={() => onSelect(role.key)}
              className={cn(
                "relative flex flex-col items-center gap-3 p-6 rounded-xl border-2 transition-all duration-200 text-center",
                isActive
                  ? role.key === "patient"
                    ? "border-patient bg-patient-light shadow-md"
                    : "border-doctor bg-doctor-light shadow-md"
                  : "border-input bg-card hover:border-muted-foreground hover:shadow-sm"
              )}
            >
              <div
                className={cn(
                  "w-14 h-14 rounded-xl flex items-center justify-center transition-colors",
                  isActive
                    ? role.key === "patient"
                      ? "bg-patient text-patient-foreground"
                      : "bg-doctor text-doctor-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <role.icon className="w-7 h-7" />
              </div>
              <div>
                <h3 className={cn(
                  "font-bold text-sm",
                  isActive ? "text-foreground" : "text-foreground"
                )}>{role.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{role.desc}</p>
              </div>
              {isActive && (
                <motion.div
                  layoutId="role-check"
                  className={cn(
                    "absolute top-2 end-2 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs",
                    role.key === "patient" ? "bg-patient" : "bg-doctor"
                  )}
                >
                  ✓
                </motion.div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="h-11">
          <BackArrow className="w-4 h-4 me-1" /> {t("role.back")}
        </Button>
        <Button
          onClick={onContinue}
          disabled={!selected}
          className={cn(
            "flex-1 h-11 font-semibold transition-colors",
            selected === "doctor"
              ? "bg-doctor hover:bg-doctor/90 text-doctor-foreground"
              : ""
          )}
        >
          {t("role.continue")}
        </Button>
      </div>
    </motion.div>
  );
};

export default RoleSelection;
