import { useState, useEffect, useCallback } from "react";
import { X, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";

const TUTORIAL_KEY = "patient_tutorial_completed";

interface TutorialStep {
  selector: string;
  title: string;
  description: string;
  position: "top" | "bottom" | "left" | "right";
  route?: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    selector: '[data-tutorial="quick-book"]',
    title: "Book an Appointment",
    description: "Tap here to start booking a new appointment with a doctor. This is the fastest way to get care!",
    position: "bottom",
  },
  {
    selector: '[data-tutorial="nav-appointments"]',
    title: "Your Appointments",
    description: "View and manage all your upcoming and past appointments here.",
    position: "right",
  },
  {
    selector: '[data-tutorial="nav-doctors"]',
    title: "Find Doctors",
    description: "Browse and search for specialists in our network to find the right doctor for you.",
    position: "right",
  },
  {
    selector: '[data-tutorial="nav-history"]',
    title: "Medical History",
    description: "Access your complete medical records, prescriptions, and visit history anytime.",
    position: "right",
  },
  {
    selector: '[data-tutorial="nav-settings"]',
    title: "Your Settings",
    description: "Update your profile, change your password, and manage your account preferences.",
    position: "right",
  },
];

export function useShowTutorial() {
  return !localStorage.getItem(TUTORIAL_KEY);
}

export function markTutorialComplete() {
  localStorage.setItem(TUTORIAL_KEY, "true");
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TooltipPos {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  transform?: string;
}

function getTooltipPosition(rect: SpotlightRect, position: string): TooltipPos {
  const pad = 16;
  switch (position) {
    case "bottom":
      return {
        top: rect.top + rect.height + pad,
        left: rect.left + rect.width / 2,
        transform: "translateX(-50%)",
      };
    case "top":
      return {
        top: rect.top - pad,
        left: rect.left + rect.width / 2,
        transform: "translate(-50%, -100%)",
      };
    case "right":
      return {
        top: rect.top + rect.height / 2,
        left: rect.left + rect.width + pad,
        transform: "translateY(-50%)",
      };
    case "left":
      return {
        top: rect.top + rect.height / 2,
        left: rect.left - pad,
        transform: "translate(-100%, -50%)",
      };
    default:
      return { top: rect.top + rect.height + pad, left: rect.left };
  }
}

export default function OnboardingTutorial({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const step = tutorialSteps[currentStep];

  const positionSpotlight = useCallback(() => {
    const el = document.querySelector(step.selector);
    if (el) {
      const rect = el.getBoundingClientRect();
      const padding = 8;
      setSpotlightRect({
        top: rect.top - padding,
        left: rect.left - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      });
      setVisible(true);
    } else {
      setSpotlightRect(null);
      setVisible(true);
    }
  }, [step.selector]);

  useEffect(() => {
    // If step requires a different route, navigate first
    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
      const timer = setTimeout(positionSpotlight, 400);
      return () => clearTimeout(timer);
    }
    // Small delay for elements to render
    const timer = setTimeout(positionSpotlight, 200);
    return () => clearTimeout(timer);
  }, [currentStep, step.route, location.pathname, navigate, positionSpotlight]);

  useEffect(() => {
    window.addEventListener("resize", positionSpotlight);
    return () => window.removeEventListener("resize", positionSpotlight);
  }, [positionSpotlight]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setVisible(false);
      setTimeout(() => setCurrentStep((s) => s + 1), 150);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setVisible(false);
      setTimeout(() => setCurrentStep((s) => s - 1), 150);
    }
  };

  const handleFinish = () => {
    markTutorialComplete();
    onComplete();
  };

  const handleSkip = () => {
    markTutorialComplete();
    onComplete();
  };

  if (!visible && !spotlightRect) return null;

  const tooltipStyle = spotlightRect
    ? getTooltipPosition(spotlightRect, step.position)
    : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };

  return (
    <div className="fixed inset-0 z-[9999]">
      {/* Dark overlay with spotlight cutout */}
      <svg className="absolute inset-0 w-full h-full" style={{ pointerEvents: "none" }}>
        <defs>
          <mask id="spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {spotlightRect && (
              <rect
                x={spotlightRect.left}
                y={spotlightRect.top}
                width={spotlightRect.width}
                height={spotlightRect.height}
                rx="12"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0,0,0,0.65)"
          mask="url(#spotlight-mask)"
        />
      </svg>

      {/* Spotlight border glow */}
      {spotlightRect && (
        <div
          className="absolute rounded-xl border-2 border-patient shadow-[0_0_20px_rgba(59,130,246,0.4)] pointer-events-none transition-all duration-300"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
          }}
        />
      )}

      {/* Click-through overlay */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

      {/* Tooltip */}
      <div
        className={`absolute z-10 bg-white rounded-2xl shadow-2xl border border-border p-5 w-[320px] max-w-[90vw] transition-all duration-300 ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
        style={{
          ...tooltipStyle,
          position: "fixed",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-patient/10 flex items-center justify-center">
              <Sparkles size={16} className="text-patient" />
            </div>
            <span className="text-xs font-semibold text-patient">
              Step {currentStep + 1} of {tutorialSteps.length}
            </span>
          </div>
          <button
            onClick={handleSkip}
            className="p-1 rounded-full hover:bg-muted transition-colors text-muted-foreground"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <h3 className="text-base font-bold text-foreground mb-1">{step.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>

        {/* Progress bar */}
        <div className="flex gap-1 my-4">
          {tutorialSteps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= currentStep ? "bg-patient" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleSkip}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip Tour
          </button>
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button size="sm" variant="outline" onClick={handlePrev} className="h-8 px-3 text-xs">
                <ChevronLeft size={14} />
                Back
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleNext}
              className="h-8 px-4 text-xs bg-patient hover:bg-patient/90"
            >
              {currentStep === tutorialSteps.length - 1 ? "Get Started!" : "Next"}
              {currentStep < tutorialSteps.length - 1 && <ChevronRight size={14} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
