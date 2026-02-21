import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Mail, ArrowRight, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageToggle from "@/components/LanguageToggle";
import RoleSelection from "@/components/auth/RoleSelection";
import PatientSignUpForm from "@/components/auth/PatientSignUpForm";
import DoctorSignUpForm from "@/components/auth/DoctorSignUpForm";
import { authService } from "@/lib/auth.service";
import { storage } from "@/lib/storage";
import { patientService } from "@/lib/patient.service";
import axios from "axios";

type Step = "main" | "role" | "patient-form" | "doctor-form" | "success";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialMode = searchParams.get("mode") === "signin" ? "signin" : "signup";
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [step, setStep] = useState<Step>("main");
  const [selectedRole, setSelectedRole] = useState<"patient" | "doctor" | null>(null);
  const { t, lang } = useLanguage();
  const BackArrow = lang === "ar" ? ArrowRight : ArrowLeft;

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Check for OAuth callback token on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const refreshToken = params.get('refreshToken');
    
    if (token) {
      // Store token directly in localStorage
      localStorage.setItem('accessToken', token);
      
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      
      // Decode token to get user info
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        
        const user = {
          id: decoded.sub,
          email: decoded.email || '',
          fullName: decoded.fullName || '',
          role: decoded.role || 'patient',
        };
        
        localStorage.setItem('user', JSON.stringify(user));
        
        // Clear URL params
        window.history.replaceState({}, document.title, '/auth');
        
        // Check if user needs to complete profile (for social login)
        const checkProfileAndRedirect = async () => {
          try {
            const profile = await patientService.getProfile();
            
            // Check if user is missing required profile data
            if (!profile.phone || !profile.gender || !profile.dateOfBirth) {
              navigate('/complete-profile');
              return;
            }
            
            // Profile complete, redirect based on role
            if (user.role === 'doctor') {
              navigate('/doctor');
            } else {
              navigate('/patient');
            }
          } catch (error) {
            console.error('Failed to check profile:', error);
            // If profile check fails, redirect anyway
            if (user.role === 'doctor') {
              navigate('/doctor');
            } else {
              navigate('/patient');
            }
          }
        };
        
        checkProfileAndRedirect();
      } catch (error) {
        console.error('Error decoding token:', error);
        // Even if decoding fails, redirect to patient
        window.history.replaceState({}, document.title, '/auth');
        navigate('/patient');
      }
    }
  }, [navigate]);

  const toggleMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setShowEmailForm(false);
    setStep("main");
    setSelectedRole(null);
    setLoginError(null);
  };

  const isSignUp = mode === "signup";

  const handleSuccess = () => {
    setStep("success");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    try {
      const response = await authService.login({
        email: email.trim().toLowerCase(),
        password: password,
      });
      
      // Redirect based on user role
      if (response.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/patient');
      }
    } catch (err: unknown) {
      console.error('Login error:', err);
      let errorMessage = 'Invalid email or password';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        if (Array.isArray(err.response.data.message)) {
          errorMessage = err.response.data.message[0];
        } else {
          errorMessage = err.response.data.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      setLoginError(errorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    authService.loginWithGoogle();
  };

  const handleGithubLogin = () => {
    authService.loginWithGithub();
  };

  // Success screen
  if (step === "success") {
    return (
      <div className="min-h-screen bg-hero-gradient-subtle flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="w-full max-w-md bg-card rounded-2xl border card-shadow p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <CheckCircle2 className="w-20 h-20 text-success mx-auto mb-4" />
          </motion.div>
          <h2 className="text-2xl font-extrabold text-foreground mb-2">{t("success.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("success.redirect")}</p>
        </motion.div>
      </div>
    );
  }

  // Role selection or sign-up form steps
  if (isSignUp && (step === "role" || step === "patient-form" || step === "doctor-form")) {
    return (
      <div className="min-h-screen bg-hero-gradient-subtle flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <BackArrow className="w-4 h-4" /> {t("auth.back")}
            </Link>
            <LanguageToggle />
          </div>

          <div className="bg-card rounded-2xl border card-shadow p-8">
            <div className="flex items-center gap-2 justify-center mb-6">
              <div className="w-10 h-10 rounded-lg bg-hero-gradient flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">MediCare</span>
            </div>

            <AnimatePresence mode="wait">
              {step === "role" && (
                <RoleSelection
                  key="role"
                  selected={selectedRole}
                  onSelect={setSelectedRole}
                  onContinue={() => setStep(selectedRole === "patient" ? "patient-form" : "doctor-form")}
                  onBack={() => setStep("main")}
                />
              )}
              {step === "patient-form" && (
                <PatientSignUpForm key="patient" onBack={() => setStep("role")} onSuccess={handleSuccess} />
              )}
              {step === "doctor-form" && (
                <DoctorSignUpForm key="doctor" onBack={() => setStep("role")} onSuccess={handleSuccess} />
              )}
            </AnimatePresence>

            <p className="text-center text-sm text-muted-foreground mt-6">
              {t("auth.hasAccount")}{" "}
              <button onClick={toggleMode} className="text-primary font-semibold hover:underline">
                {t("auth.switchSignin")}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Main auth screen (sign in / sign up options)
  return (
    <div className="min-h-screen bg-hero-gradient-subtle flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <BackArrow className="w-4 h-4" /> {t("auth.back")}
          </Link>
          <LanguageToggle />
        </div>

        <div className="bg-card rounded-2xl border card-shadow p-8">
          <div className="flex items-center gap-2 justify-center mb-6">
            <div className="w-10 h-10 rounded-lg bg-hero-gradient flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">MediCare</span>
          </div>

          <h1 className="text-2xl font-extrabold text-foreground text-center mb-1">
            {isSignUp ? t("auth.signup.title") : t("auth.signin.title")}
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-8">
            {isSignUp ? t("auth.signup.desc") : t("auth.signin.desc")}
          </p>

          <div className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full h-12 text-sm font-medium" 
              onClick={handleGoogleLogin}
            >
              <svg className="w-5 h-5 me-3" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {t("auth.google")}
            </Button>

            <Button 
              variant="outline" 
              className="w-full h-12 text-sm font-medium" 
              onClick={handleGithubLogin}
            >
              <svg className="w-5 h-5 me-3" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              {t("auth.github")}
            </Button>

            <div className="relative py-3">
              <Separator />
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-xs text-muted-foreground">
                {t("auth.or")}
              </span>
            </div>

            {isSignUp ? (
              <Button
                variant="outline"
                className="w-full h-12 text-sm font-medium"
                onClick={() => setStep("role")}
              >
                <Mail className="w-5 h-5 me-3" />
                {t("auth.email")}
              </Button>
            ) : !showEmailForm ? (
              <Button
                variant="outline"
                className="w-full h-12 text-sm font-medium"
                onClick={() => setShowEmailForm(true)}
              >
                <Mail className="w-5 h-5 me-3" />
                {t("auth.email")}
              </Button>
            ) : (
              <form className="space-y-4 animate-fade-in" onSubmit={handleLogin}>
                {loginError && (
                  <div className="p-3 bg-destructive/10 border border-destructive rounded-lg text-sm text-destructive">
                    {loginError}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">{t("auth.emailLabel")}</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="you@example.com" 
                    className="h-11"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setLoginError(null);
                    }}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{t("auth.password")}</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="h-11"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError(null);
                    }}
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-sm font-semibold"
                  disabled={loginLoading}
                >
                  {loginLoading ? (
                    <><Loader2 className="w-4 h-4 me-2 animate-spin" /> {t("auth.signinBtn")}</>
                  ) : (
                    t("auth.signinBtn")
                  )}
                </Button>
              </form>
            )}
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {isSignUp ? t("auth.hasAccount") : t("auth.noAccount")}{" "}
            <button onClick={toggleMode} className="text-primary font-semibold hover:underline">
              {isSignUp ? t("auth.switchSignin") : t("auth.switchSignup")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;

