import { useState } from "react";
import { format, subYears, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight, Check, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface DateOfBirthPickerProps {
  value: Date | null;
  onChange: (d: Date) => void;
  error?: string;
  touched?: boolean;
}

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const monthsAr = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const DateOfBirthPicker = ({ value, onChange, error, touched }: DateOfBirthPickerProps) => {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const today = new Date();
  const maxDate = subYears(today, 1);
  const [viewDate, setViewDate] = useState(value || new Date(2000, 0, 1));

  const locale = lang === "ar" ? ar : enUS;
  const dayNames = lang === "ar" ? ["ح", "ن", "ث", "ر", "خ", "ج", "س"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);

  const days: Date[] = [];
  let d = calStart;
  while (d <= calEnd) {
    days.push(d);
    d = addDays(d, 1);
  }

  const years: number[] = [];
  for (let y = today.getFullYear(); y >= 1920; y--) years.push(y);

  const isValid = value && value <= maxDate;

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-muted-foreground">{t("patient.dob")}</Label>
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
          <CalendarDays className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="flex-1">
            {value ? format(value, "PPP", { locale }) : t("patient.dobPlaceholder")}
          </span>
          {touched && value && (
            isValid ? <Check className="w-4 h-4 text-success" /> : <X className="w-4 h-4 text-destructive" />
          )}
        </button>

        {open && (
          <div className={cn(
            "absolute z-50 w-72 bg-card border rounded-lg shadow-lg p-4",
            lang === "ar" ? "right-full mr-2 top-0" : "left-full ml-2 top-0"
          )}>
            {/* Month/Year selects */}
            <div className="flex items-center justify-between mb-3 gap-2">
              <button type="button" onClick={() => setViewDate(subMonths(viewDate, 1))} className="p-1 hover:bg-muted rounded">
                {lang === "ar" ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <div className="flex gap-2">
                <select
                  value={viewDate.getMonth()}
                  onChange={(e) => setViewDate(new Date(viewDate.getFullYear(), +e.target.value, 1))}
                  className="text-sm bg-background border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {(lang === "ar" ? monthsAr : months).map((m, i) => (
                    <option key={i} value={i}>{m}</option>
                  ))}
                </select>
                <select
                  value={viewDate.getFullYear()}
                  onChange={(e) => setViewDate(new Date(+e.target.value, viewDate.getMonth(), 1))}
                  className="text-sm bg-background border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <button type="button" onClick={() => setViewDate(addMonths(viewDate, 1))} className="p-1 hover:bg-muted rounded">
                {lang === "ar" ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {dayNames.map((dn) => (
                <div key={dn} className="text-center text-xs text-muted-foreground font-medium py-1">{dn}</div>
              ))}
            </div>

            {/* Days */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, i) => {
                const disabled = day > maxDate;
                const isSelected = value && isSameDay(day, value);
                const isCurrentMonth = isSameMonth(day, viewDate);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={disabled}
                    onClick={() => { onChange(day); setOpen(false); }}
                    className={cn(
                      "h-8 w-full rounded-full text-xs transition-colors",
                      !isCurrentMonth && "text-muted-foreground/40",
                      disabled && "opacity-30 cursor-not-allowed",
                      isSelected && "bg-patient text-patient-foreground font-bold",
                      !isSelected && !disabled && isCurrentMonth && "hover:bg-muted text-foreground"
                    )}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{t("validation.dobAge")}</p>
      {error && touched && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
};

export default DateOfBirthPicker;
