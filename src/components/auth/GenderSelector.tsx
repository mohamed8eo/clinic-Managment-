import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface GenderSelectorProps {
  value: string;
  onChange: (val: string) => void;
  error?: string;
  touched?: boolean;
}

const GenderSelector = ({ value, onChange, error, touched }: GenderSelectorProps) => {
  const { t } = useLanguage();
  const options = [
    { key: "male", label: t("patient.male") },
    { key: "female", label: t("patient.female") },
    { key: "other", label: t("patient.other") },
  ];

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-muted-foreground">{t("patient.gender")}</Label>
      <div className="flex gap-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            className={cn(
              "flex-1 h-11 rounded-lg text-sm font-medium border-2 transition-all duration-200",
              value === opt.key
                ? "border-patient bg-patient-light text-patient"
                : "border-input bg-card text-muted-foreground hover:border-muted-foreground"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {error && touched && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};

export default GenderSelector;
