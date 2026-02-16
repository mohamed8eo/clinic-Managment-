import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Lang = "ar" | "en";

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  dir: "rtl" | "ltr";
}

const translations: Record<Lang, Record<string, string>> = {
  ar: {
    // Navbar
    "nav.services": "خدماتنا",
    "nav.benefits": "المزايا",
    "nav.about": "من نحن",
    "nav.signin": "تسجيل الدخول",
    "nav.getStarted": "ابدأ الآن",

    // Hero
    "hero.badge": "موثوق من قبل أكثر من 10,000 مريض",
    "hero.title1": "صحتك،",
    "hero.title2": "أولويتنا",
    "hero.desc": "استمتع برعاية صحية حديثة مع أطباء متعاطفين، وتقنيات متطورة، وخطط علاج مخصصة مصممة من أجلك.",
    "hero.bookBtn": "حجز موعد",
    "hero.exploreBtn": "استكشف خدماتنا",
    "hero.stat.doctors": "أطباء خبراء",
    "hero.stat.doctorsVal": "+50",
    "hero.stat.experience": "سنوات الخبرة",
    "hero.stat.experienceVal": "+15",
    "hero.stat.rating": "تقييم المرضى",
    "hero.stat.ratingVal": "٤.٩★",
    "hero.available": "متاح 24/7",
    "hero.emergency": "رعاية طوارئ في أي وقت",
    "hero.imgAlt": "استشارة في العيادة الحديثة",

    // Benefits
    "benefits.tag": "لماذا تختارنا",
    "benefits.title1": "رعاية صحية تضع",
    "benefits.title2": "أنت أولاً",
    "benefits.desc": "نجمع بين التكنولوجيا المتقدمة والرعاية الحنونة لتقديم أفضل تجربة صحية.",
    "benefits.0.title": "أخصائيون خبراء",
    "benefits.0.desc": "الوصول إلى أطباء معتمدين في أكثر من 20 تخصصاً طبياً.",
    "benefits.1.title": "حجز سهل",
    "benefits.1.desc": "احجز مواعيدك عبر الإنترنت في ثوانٍ. لا انتظار على الهاتف.",
    "benefits.2.title": "سجلات آمنة",
    "benefits.2.desc": "بياناتك الطبية مشفرة ولا يمكن الوصول إليها إلا من قبلك وطبيبك.",
    "benefits.3.title": "مراقبة فورية",
    "benefits.3.desc": "تتبع مؤشراتك الصحية واحصل على رؤى مخصصة.",
    "benefits.4.title": "وصفات إلكترونية",
    "benefits.4.desc": "احصل على وصفاتك مباشرة في صيدليتك المفضلة.",
    "benefits.5.title": "رعاية شخصية",
    "benefits.5.desc": "خطط علاج مصممة وفقاً لملفك الصحي الفريد.",

    // Services
    "services.tag": "خدماتنا",
    "services.title1": "خدمات طبية",
    "services.title2": "شاملة",
    "services.desc": "من الفحوصات الروتينية إلى العلاجات المتخصصة، نغطي جميع احتياجاتك الصحية.",
    "services.0.name": "أمراض القلب",
    "services.0.desc": "صحة القلب والتشخيص",
    "services.1.name": "الأعصاب",
    "services.1.desc": "رعاية الدماغ والأعصاب",
    "services.2.name": "العظام",
    "services.2.desc": "علاج العظام والمفاصل",
    "services.3.name": "العيون",
    "services.3.desc": "الرؤية ورعاية العين",
    "services.4.name": "الأطفال",
    "services.4.desc": "الرعاية الصحية للأطفال",
    "services.5.name": "الجراحة",
    "services.5.desc": "إجراءات جراحية متقدمة",

    // CTA
    "cta.title": "هل أنت مستعد للسيطرة على صحتك؟",
    "cta.desc": "انضم إلى آلاف المرضى الذين يثقون بـ MediCare لاحتياجاتهم الصحية. سجل اليوم واحجز أول موعد لك.",
    "cta.btn": "إنشاء حساب مجاني",

    // Footer
    "footer.rights": "© {year} عيادة MediCare. جميع الحقوق محفوظة.",

    // Auth
    "auth.back": "العودة للرئيسية",
    "auth.signup.title": "إنشاء حسابك",
    "auth.signin.title": "مرحباً بعودتك",
    "auth.signup.desc": "ابدأ رحلتك الصحية",
    "auth.signin.desc": "سجل الدخول لإدارة مواعيدك",
    "auth.google": "المتابعة مع Google",
    "auth.github": "المتابعة مع GitHub",
    "auth.or": "أو",
    "auth.email": "المتابعة بالبريد الإلكتروني",
    "auth.name": "الاسم الكامل",
    "auth.namePlaceholder": "د. أحمد محمد",
    "auth.emailLabel": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.createBtn": "إنشاء حساب",
    "auth.signinBtn": "تسجيل الدخول",
    "auth.hasAccount": "لديك حساب بالفعل؟",
    "auth.noAccount": "ليس لديك حساب؟",
    "auth.switchSignin": "تسجيل الدخول",
    "auth.switchSignup": "إنشاء حساب",

    // Language
    "lang.toggle": "English",
  },
  en: {
    "nav.services": "Services",
    "nav.benefits": "Benefits",
    "nav.about": "About",
    "nav.signin": "Sign In",
    "nav.getStarted": "Get Started",

    "hero.badge": "Trusted by 10,000+ patients",
    "hero.title1": "Your Health,",
    "hero.title2": "Our Priority",
    "hero.desc": "Experience modern healthcare with compassionate doctors, cutting-edge technology, and personalized treatment plans designed around you.",
    "hero.bookBtn": "Book Appointment",
    "hero.exploreBtn": "Explore Services",
    "hero.stat.doctors": "Expert Doctors",
    "hero.stat.doctorsVal": "50+",
    "hero.stat.experience": "Years Experience",
    "hero.stat.experienceVal": "15+",
    "hero.stat.rating": "Patient Rating",
    "hero.stat.ratingVal": "4.9★",
    "hero.available": "24/7 Available",
    "hero.emergency": "Emergency care anytime",
    "hero.imgAlt": "Modern clinic consultation",

    "benefits.tag": "Why Choose Us",
    "benefits.title1": "Healthcare That Puts",
    "benefits.title2": "You First",
    "benefits.desc": "We combine advanced technology with compassionate care to deliver the best healthcare experience.",
    "benefits.0.title": "Expert Specialists",
    "benefits.0.desc": "Access to board-certified doctors across 20+ medical specialties.",
    "benefits.1.title": "Easy Scheduling",
    "benefits.1.desc": "Book appointments online in seconds. No waiting on hold.",
    "benefits.2.title": "Secure Records",
    "benefits.2.desc": "Your medical data is encrypted and accessible only to you and your doctor.",
    "benefits.3.title": "Real-time Monitoring",
    "benefits.3.desc": "Track your health metrics and get personalized insights.",
    "benefits.4.title": "E-Prescriptions",
    "benefits.4.desc": "Get prescriptions sent directly to your preferred pharmacy.",
    "benefits.5.title": "Personalized Care",
    "benefits.5.desc": "Treatment plans tailored to your unique health profile.",

    "services.tag": "Our Services",
    "services.title1": "Comprehensive Medical",
    "services.title2": "Services",
    "services.desc": "From routine check-ups to specialized treatments, we cover all your healthcare needs.",
    "services.0.name": "Cardiology",
    "services.0.desc": "Heart health & diagnostics",
    "services.1.name": "Neurology",
    "services.1.desc": "Brain & nerve care",
    "services.2.name": "Orthopedics",
    "services.2.desc": "Bones & joint treatment",
    "services.3.name": "Ophthalmology",
    "services.3.desc": "Vision & eye care",
    "services.4.name": "Pediatrics",
    "services.4.desc": "Children's healthcare",
    "services.5.name": "Surgery",
    "services.5.desc": "Advanced surgical procedures",

    "cta.title": "Ready to Take Control of Your Health?",
    "cta.desc": "Join thousands of patients who trust MediCare for their healthcare needs. Sign up today and book your first appointment.",
    "cta.btn": "Create Free Account",

    "footer.rights": "© {year} MediCare Clinic. All rights reserved.",

    "auth.back": "Back to home",
    "auth.signup.title": "Create your account",
    "auth.signin.title": "Welcome back",
    "auth.signup.desc": "Get started with your healthcare journey",
    "auth.signin.desc": "Sign in to manage your appointments",
    "auth.google": "Continue with Google",
    "auth.github": "Continue with GitHub",
    "auth.or": "or",
    "auth.email": "Continue with Email",
    "auth.name": "Full Name",
    "auth.namePlaceholder": "Dr. John Doe",
    "auth.emailLabel": "Email",
    "auth.password": "Password",
    "auth.createBtn": "Create Account",
    "auth.signinBtn": "Sign In",
    "auth.hasAccount": "Already have an account?",
    "auth.noAccount": "Don't have an account?",
    "auth.switchSignin": "Sign In",
    "auth.switchSignup": "Sign Up",

    "lang.toggle": "العربية",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Lang>(() => {
    return (localStorage.getItem("lang") as Lang) || "ar";
  });

  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
  }, [lang, dir]);

  const t = (key: string): string => {
    return translations[lang][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
