import { useState, useMemo } from "react";
import { Lock, Eye, EyeOff, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface PasswordInputProps {
  value: string;
  onChange: (val: string) => void;
  label: string;
  placeholder: string;
  error?: string;
  touched?: boolean;
}

const getStrength = (pw: string): { level: number; label: string; key: string } => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { level: 1, label: "Weak", key: "validation.passwordWeak" };
  if (score <= 2) return { level: 2, label: "Medium", key: "validation.passwordMedium" };
  return { level: 3, label: "Strong", key: "validation.passwordStrong" };
};

const PasswordInput = ({ value, onChange, label, placeholder, error, touched }: PasswordInputProps) => {
  const [show, setShow] = useState(false);
  const { t } = useLanguage();
  const strength = useMemo(() => getStrength(value), [value]);
  const isValid = value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value);

  const barColor = strength.level === 1 ? "bg-destructive" : strength.level === 2 ? "bg-accent" : "bg-success";

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
      <div className="relative">
        <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "h-12 ps-10 pe-10 rounded-lg border",
            error && touched ? "border-destructive focus-visible:ring-destructive" : ""
          )}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
        {touched && value && (
          <span className="absolute end-10 top-1/2 -translate-y-1/2">
            {isValid ? <Check className="w-4 h-4 text-success" /> : <X className="w-4 h-4 text-destructive" />}
          </span>
        )}
      </div>
      {value && (
        <div className="space-y-1">
          <div className="flex gap-1 h-1.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn(
                  "flex-1 rounded-full transition-colors",
                  i <= strength.level ? barColor : "bg-muted"
                )}
              />
            ))}
          </div>
          <p className={cn("text-xs", strength.level === 1 ? "text-destructive" : strength.level === 2 ? "text-accent-foreground" : "text-success")}>
            {t(strength.key)}
          </p>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("validation.passwordHint")}</p>
      {error && touched && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};

export default PasswordInput;
