import { useState, useMemo, useRef, useEffect } from "react";
import { Phone, ChevronDown, Search, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

const countries = [
  { code: "+20", flag: "🇪🇬", name: "Egypt", nameAr: "مصر" },
  { code: "+966", flag: "🇸🇦", name: "Saudi Arabia", nameAr: "السعودية" },
  { code: "+971", flag: "🇦🇪", name: "UAE", nameAr: "الإمارات" },
  { code: "+1", flag: "🇺🇸", name: "United States", nameAr: "الولايات المتحدة" },
  { code: "+44", flag: "🇬🇧", name: "United Kingdom", nameAr: "المملكة المتحدة" },
  { code: "+49", flag: "🇩🇪", name: "Germany", nameAr: "ألمانيا" },
  { code: "+33", flag: "🇫🇷", name: "France", nameAr: "فرنسا" },
  { code: "+91", flag: "🇮🇳", name: "India", nameAr: "الهند" },
  { code: "+86", flag: "🇨🇳", name: "China", nameAr: "الصين" },
  { code: "+81", flag: "🇯🇵", name: "Japan", nameAr: "اليابان" },
  { code: "+962", flag: "🇯🇴", name: "Jordan", nameAr: "الأردن" },
  { code: "+961", flag: "🇱🇧", name: "Lebanon", nameAr: "لبنان" },
  { code: "+964", flag: "🇮🇶", name: "Iraq", nameAr: "العراق" },
  { code: "+965", flag: "🇰🇼", name: "Kuwait", nameAr: "الكويت" },
  { code: "+974", flag: "🇶🇦", name: "Qatar", nameAr: "قطر" },
  { code: "+968", flag: "🇴🇲", name: "Oman", nameAr: "عمان" },
  { code: "+973", flag: "🇧🇭", name: "Bahrain", nameAr: "البحرين" },
  { code: "+212", flag: "🇲🇦", name: "Morocco", nameAr: "المغرب" },
  { code: "+216", flag: "🇹🇳", name: "Tunisia", nameAr: "تونس" },
  { code: "+213", flag: "🇩🇿", name: "Algeria", nameAr: "الجزائر" },
  { code: "+90", flag: "🇹🇷", name: "Turkey", nameAr: "تركيا" },
  { code: "+55", flag: "🇧🇷", name: "Brazil", nameAr: "البرازيل" },
  { code: "+82", flag: "🇰🇷", name: "South Korea", nameAr: "كوريا الجنوبية" },
  { code: "+61", flag: "🇦🇺", name: "Australia", nameAr: "أستراليا" },
  { code: "+7", flag: "🇷🇺", name: "Russia", nameAr: "روسيا" },
];

interface PhoneInputProps {
  countryCode: string;
  phone: string;
  onCountryCodeChange: (code: string) => void;
  onPhoneChange: (phone: string) => void;
  label: string;
  placeholder: string;
  error?: string;
  touched?: boolean;
}

const PhoneInput = ({ countryCode, phone, onCountryCodeChange, onPhoneChange, label, placeholder, error, touched }: PhoneInputProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { t, lang } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);

  const selected = countries.find((c) => c.code === countryCode) || countries[0];

  const filtered = useMemo(() => {
    if (!search) return countries;
    const s = search.toLowerCase();
    return countries.filter((c) => c.name.toLowerCase().includes(s) || c.nameAr.includes(s) || c.code.includes(s));
  }, [search]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const isValid = phone.length >= 6;

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
      <div className="flex gap-2">
        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className={cn(
              "flex items-center gap-1 h-12 px-3 rounded-lg border bg-card text-sm whitespace-nowrap min-w-[100px]",
              error && touched ? "border-destructive" : "border-input"
            )}
          >
            <span>{selected.flag}</span>
            <span className="text-foreground">{selected.code}</span>
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </button>

          {open && (
            <div className="absolute top-full mt-1 z-50 w-64 bg-card border rounded-lg shadow-lg overflow-hidden">
              <div className="p-2 border-b">
                <div className="relative">
                  <Search className="absolute start-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder={t("country.search")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-8 ps-8 pe-2 text-sm rounded border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>
              <div className="max-h-48 overflow-y-auto">
                {filtered.map((c) => (
                  <button
                    key={c.code + c.name}
                    type="button"
                    onClick={() => { onCountryCodeChange(c.code); setOpen(false); setSearch(""); }}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors text-start",
                      c.code === countryCode && "bg-muted"
                    )}
                  >
                    <span>{c.flag}</span>
                    <span className="flex-1">{lang === "ar" ? c.nameAr : c.name}</span>
                    <span className="text-muted-foreground">{c.code}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative flex-1">
          <Phone className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="tel"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder={placeholder}
            className={cn(
              "h-12 ps-10 pe-8 rounded-lg",
              error && touched ? "border-destructive focus-visible:ring-destructive" : ""
            )}
          />
          {touched && phone && (
            <span className="absolute end-3 top-1/2 -translate-y-1/2">
              {isValid ? <Check className="w-4 h-4 text-success" /> : <X className="w-4 h-4 text-destructive" />}
            </span>
          )}
        </div>
      </div>
      {error && touched && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};

export default PhoneInput;
