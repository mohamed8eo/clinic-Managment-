import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/lib/auth.service";
import { patientService } from "@/lib/patient.service";
import { storage } from "@/lib/storage";
import axios from "axios";
import { toast } from "@/hooks/use-toast";

const CompleteProfile = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    phone: "",
    gender: "",
    dateOfBirth: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if user is authenticated and needs to complete profile
  useEffect(() => {
    const checkAuth = async () => {
      if (!storage.isAuthenticated()) {
        navigate("/auth?mode=signin");
        return;
      }

      try {
        const profile = await patientService.getProfile();
        
        // If profile is already complete, redirect
        if (profile.phone && profile.gender && profile.dateOfBirth) {
          navigate("/patient");
          return;
        }

        // Pre-fill any existing data
        setForm({
          phone: profile.phone || "",
          gender: profile.gender || "",
          dateOfBirth: profile.dateOfBirth 
            ? new Date(profile.dateOfBirth).toISOString().split("T")[0] 
            : "",
          address: profile.address || "",
        });
      } catch (err) {
        console.error("Failed to check profile:", err);
        // If not authenticated, redirect to login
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

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.phone || !form.gender || !form.dateOfBirth) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await authService.completeSocialProfile({
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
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
      <div className="w-full max-w-md">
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Phone Number *</Label>
              <Input
                type="tel"
                placeholder="+20 123 456 7890"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Date of Birth *</Label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Gender *</Label>
              <div className="flex gap-2">
                {["male", "female", "other"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleChange("gender", g)}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      form.gender === g
                        ? "bg-patient text-white"
                        : "border border-border text-foreground hover:bg-muted"
                    }`}
                  >
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Address (optional)</Label>
              <textarea
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Enter your address"
                className="w-full border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-patient/30 focus:border-patient bg-background resize-none"
                rows={3}
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-sm font-semibold bg-patient hover:bg-patient/90"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
