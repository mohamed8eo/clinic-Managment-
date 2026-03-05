import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Award,
  Check,
  X,
  ArrowLeft,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { authService } from "@/lib/auth.service";
import PasswordInput from "./PasswordInput";
import PhoneInput from "./PhoneInput";
import PhotoUpload from "./PhotoUpload";
import SpecializationDropdown from "./SpecializationDropdown";
import axios from "axios";

interface DoctorSignUpFormProps {
  onBack: () => void;
  onSuccess: () => void;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DoctorSignUpForm = ({ onBack, onSuccess }: DoctorSignUpFormProps) => {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const BackArrow = lang === "ar" ? ArrowRight : ArrowLeft;

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    countryCode: "+20",
    phone: "",
    specialization: "",
    license: "",
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const photoPreview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  const [loading, setLoading] = useState(false);
  const [shakeForm, setShakeForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const touch = (f: string) => setTouched((p) => ({ ...p, [f]: true }));
  const set = (f: string, v: string) => {
    setForm((p) => ({ ...p, [f]: v }));
    touch(f);
    setError(null);
  };

  const errors: Record<string, string> = {};
  if (!form.name.trim()) errors.name = t("validation.required");
  if (!emailRegex.test(form.email)) errors.email = t("validation.emailInvalid");
  if (form.password.length < 8) errors.password = t("validation.passwordMin");
  if (!/[A-Z]/.test(form.password)) errors.password = t("validation.passwordUppercase");
  if (!/[a-z]/.test(form.password)) errors.password = t("validation.passwordLowercase");
  if (!/[0-9]/.test(form.password)) errors.password = t("validation.passwordNumber");
  // Require at least one non-alphanumeric character as a special character
  if (!/[^A-Za-z0-9]/.test(form.password)) errors.password = t("validation.passwordSpecial");
  if (!form.phone || form.phone.length < 6)
    errors.phone = t("validation.phoneRequired");
  if (!form.specialization)
    errors.specialization = t("validation.specializationRequired");
  if (!form.license.trim()) errors.license = t("validation.licenseRequired");
  if (form.license && !/^[A-Z0-9-]+$/.test(form.license.trim()))
    errors.license = t("validation.licenseFormat");

  const isValid = Object.keys(errors).length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched: Record<string, boolean> = {};
    Object.keys(form).forEach((k) => (allTouched[k] = true));
    setTouched(allTouched);

    if (!isValid) {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await authService.registerDoctor({
        fullName: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.countryCode + form.phone,
        specialization: form.specialization.trim(),
        licenseNumber: form.license.trim().toUpperCase(),
      });
      
      onSuccess();
      
      setTimeout(() => {
        navigate('/doctor');
      }, 1500);
    } catch (err: unknown) {
      console.error('Registration error:', err);
      let errorMessage = 'Registration failed. Please try again.';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        if (Array.isArray(err.response.data.message)) {
          errorMessage = err.response.data.message[0];
        } else {
          errorMessage = err.response.data.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <BackArrow className="w-4 h-4" /> {t("role.back")}
        </button>
        <h2 className="text-2xl font-extrabold text-foreground">
          {t("doctor.title")}
        </h2>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive rounded-lg text-sm text-destructive">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={cn("space-y-4", shakeForm && "animate-shake")}
      >
        {/* Photo */}
        <PhotoUpload preview={photoPreview} onFileSelect={setPhoto} />

        {/* Name */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">
            {t("doctor.fullName")}
          </Label>
          <div className="relative">
            <User className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={() => touch("name")}
              placeholder={t("doctor.fullNamePlaceholder")}
              className={cn(
                "h-12 ps-10 pe-8 rounded-lg",
                errors.name && touched.name && "border-destructive",
              )}
            />
            {touched.name && form.name && (
              <span className="absolute end-3 top-1/2 -translate-y-1/2">
                {!errors.name ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <X className="w-4 h-4 text-destructive" />
                )}
              </span>
            )}
          </div>
          {errors.name && touched.name && (
            <p className="text-xs text-destructive">{errors.name}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">
            {t("doctor.email")}
          </Label>
          <div className="relative">
            <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              onBlur={() => touch("email")}
              placeholder={t("doctor.emailPlaceholder")}
              className={cn(
                "h-12 ps-10 pe-8 rounded-lg",
                errors.email && touched.email && "border-destructive",
              )}
            />
            {touched.email && form.email && (
              <span className="absolute end-3 top-1/2 -translate-y-1/2">
                {!errors.email ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <X className="w-4 h-4 text-destructive" />
                )}
              </span>
            )}
          </div>
          {errors.email && touched.email && (
            <p className="text-xs text-destructive">{errors.email}</p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          value={form.password}
          onChange={(v) => set("password", v)}
          label={t("doctor.password")}
          placeholder={t("doctor.passwordPlaceholder")}
          error={errors.password}
          touched={touched.password}
        />

        {/* Phone */}
        <PhoneInput
          countryCode={form.countryCode}
          phone={form.phone}
          onCountryCodeChange={(c) => set("countryCode", c)}
          onPhoneChange={(p) => set("phone", p)}
          label={t("doctor.phone")}
          placeholder={t("doctor.phonePlaceholder")}
          error={errors.phone}
          touched={touched.phone}
        />

        {/* Specialization */}
        <SpecializationDropdown
          value={form.specialization}
          onChange={(v) => set("specialization", v)}
          error={errors.specialization}
          touched={touched.specialization}
        />

        {/* License */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">
            {t("doctor.license")}
          </Label>
          <div className="relative">
            <Award className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={form.license}
              onChange={(e) => set("license", e.target.value.toUpperCase())}
              onBlur={() => touch("license")}
              placeholder={t("doctor.licensePlaceholder")}
              className={cn(
                "h-12 ps-10 pe-8 rounded-lg",
                errors.license && touched.license && "border-destructive",
              )}
            />
            {touched.license && form.license && (
              <span className="absolute end-3 top-1/2 -translate-y-1/2">
                {!errors.license ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <X className="w-4 h-4 text-destructive" />
                )}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {t("doctor.licenseHint")}
          </p>
          {errors.license && touched.license && (
            <p className="text-xs text-destructive">{errors.license}</p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 text-sm font-semibold bg-doctor hover:bg-doctor/90 text-doctor-foreground"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 me-2 animate-spin" />{" "}
              {t("doctor.creating")}
            </>
          ) : (
            t("doctor.submit")
          )}
        </Button>
      </form>
    </motion.div>
  );
};

export default DoctorSignUpForm;

