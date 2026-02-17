import { useState, useRef, useEffect, useMemo } from "react";
import { Stethoscope, ChevronDown, Search, Check, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

const specKeys = [
  "spec.general", "spec.cardiology", "spec.pediatrics", "spec.dermatology",
  "spec.orthopedics", "spec.neurology", "spec.psychiatry", "spec.gynecology",
  "spec.oncology", "spec.surgery", "spec.dentistry", "spec.ophthalmology",
  "spec.ent", "spec.urology", "spec.radiology",
];

interface SpecializationDropdownProps {
  value: string;
  onChange: (val: string) => void;
  error?: string;
  touched?: boolean;
}

const SpecializationDropdown = ({ value, onChange, error, touched }: SpecializationDropdownProps) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = useMemo(() => {
    if (!search) return specKeys;
    const s = search.toLowerCase();
    return specKeys.filter((k) => t(k).toLowerCase().includes(s));
  }, [search, t]);

  const selectedLabel = value ? t(value) : "";

  return (
    <div className="space-y-2" ref={ref}>
      <Label className="text-sm font-medium text-muted-foreground">{t("doctor.specialization")}</Label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className={cn(
            "w-full flex items-center gap-2 h-12 px-3 rounded-lg border bg-card text-sm text-start",
            error && touched ? "border-destructive" : "border-input",
            !value && "text-muted-foreground"
          )}
        >
          <Stethoscope className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="flex-1">{selectedLabel || t("doctor.specializationPlaceholder")}</span>
          {touched && value && <Check className="w-4 h-4 text-success" />}
          <ChevronDown className="w-3 h-3 text-muted-foreground" />
        </button>

        {open && (
          <div className="absolute top-full mt-1 z-50 w-full bg-card border rounded-lg shadow-lg overflow-hidden">
            <div className="p-2 border-b">
              <div className="relative">
                <Search className="absolute start-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t("doctor.specializationSearch")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-8 ps-8 pe-2 text-sm rounded border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filtered.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => { onChange(key); setOpen(false); setSearch(""); }}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-muted transition-colors text-start",
                    value === key && "bg-muted font-medium"
                  )}
                >
                  <span className="flex-1">{t(key)}</span>
                  {value === key && <Check className="w-3.5 h-3.5 text-doctor" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {error && touched && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};

export default SpecializationDropdown;
