import { useLanguage } from "@/contexts/LanguageContext";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

const LanguageToggle = () => {
  const { lang, setLang, t } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      className="gap-2 text-sm font-medium"
    >
      <Globe className="w-4 h-4" />
      {t("lang.toggle")}
    </Button>
  );
};

export default LanguageToggle;
