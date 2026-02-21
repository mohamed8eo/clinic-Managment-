import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Loader2, AlertCircle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { authService } from "@/lib/auth.service";
import { patientService } from "@/lib/patient.service";
import { storage } from "@/lib/storage";
import PhoneInput from "@/components/auth/PhoneInput";
import GenderSelector from "@/components/auth/GenderSelector";
import DateOfBirthPicker from "@/components/auth/DateOfBirthPicker";
import axios from "axios";
import { toast } from "@/hooks/use-toast";

const CompleteProfile = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    countryCode: "+20",
    phone: "",
    gender: "" as "" | "male" | "female" | "other",
    dob: null as Date | null,
    address: "",
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shakeForm, setShakeForm] = useState(false);

  const touch = (f: string) => setTouched((p) => ({ ...p, [f]: true }));
  const set = (f: string, v: string | Date | null) => {
    setForm((p) => ({ ...p, [f]: v }));
    touch(f);
    setError(null);
  };

  // Validation
  const errors: Record<string, string> = {};
  if (!form.phone || form.phone.length < 6) errors.phone = t("validation.phoneRequired");
  if (!form.gender) errors.gender = t("validation.genderRequired");
  if (!form.dob) errors.dob = t("validation.dobRequired");

  const isValid = Object.keys(errors).length === 0;

  useEffect(() => {
    const checkAuth = async () => {
      if (!storage.isAuthenticated()) {
        navigate("/auth?mode=signin");
        return;
      }

      try {
        const profile = await patientService.getProfile();

        if (profile.phone && profile.gender && profile.dateOfBirth) {
          navigate("/patient");
          return;
        }

        setForm({
          countryCode: "+20",
          phone: profile.phone || "",
          gender: (profile.gender as "" | "male" | "female" | "other") || "",
          dob: profile.dateOfBirth ? new Date(profile.dateOfBirth) : null,
          address: profile.address || "",
        });
      } catch (err) {
        console.error("Failed to check profile:", err);
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          storage.clearAll();
          navigate("/auth?mode=signin");
        }
      } finally {
        setCheckingProfile(false);
      }
    };

    checkAuth();
  }, [navigate]);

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
      const response = await authService.completeSocialProfile({
        phone: form.countryCode + form.phone,
        dateOfBirth: form.dob!.toISOString().split("T")[0],
        gender: form.gender as "male" | "female" | "other",
        address: form.address || undefined,
      });

      storage.setUser(response.user);
      toast({ title: "Profile completed", description: "Welcome to MediCare!" });
      navigate("/patient");
    } catch (err) {
      console.error("Failed to complete profile:", err);
      let message = "Failed to save profile. Please try again.";
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        message = err.response.data.message;
      }
      setError(message);
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
    } finally {
      setLoading(false);
    }
  };

  if (checkingProfile) {
    return (
      <div className="min-h-screen bg-hero-gradient-subtle flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hero-gradient-subtle flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="bg-card rounded-2xl border card-shadow p-8">
          <div className="flex items-center gap-2 justify-center mb-6">
            <div className="w-10 h-10 rounded-lg bg-hero-gradient flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">MediCare</span>
          </div>

          <h1 className="text-2xl font-extrabold text-foreground text-center mb-2">
            Complete Your Profile
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-6">
            Please provide additional information to continue
          </p>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive mb-4">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={cn("space-y-4", shakeForm && "animate-shake")}>
            {/* Phone */}
            <PhoneInput
              countryCode={form.countryCode}
              phone={form.phone}
              onCountryCodeChange={(c) => set("countryCode", c)}
              onPhoneChange={(p) => set("phone", p)}
              label={t("patient.phone")}
              placeholder={t("patient.phonePlaceholder")}
              error={errors.phone}
              touched={touched.phone}
            />

            {/* Gender */}
            <GenderSelector
              value={form.gender}
              onChange={(v) => set("gender", v)}
              error={errors.gender}
              touched={touched.gender}
            />

            {/* DOB */}
            <DateOfBirthPicker
              value={form.dob}
              onChange={(d) => set("dob", d)}
              error={errors.dob}
              touched={touched.dob}
            />

            {/* Address */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                {t("patient.address")} <span className="text-xs text-muted-foreground">({t("patient.addressOptional")})</span>
              </Label>
              <div className="relative">
                <MapPin className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  placeholder={t("patient.addressPlaceholder")}
                  className="h-12 ps-10 rounded-lg"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-sm font-semibold bg-patient hover:bg-patient/90 text-patient-foreground"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 me-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default CompleteProfile;
