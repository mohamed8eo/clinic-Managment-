import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Calendar, Search, Stethoscope, ClipboardList, Settings, LogOut, Bell, Menu, X, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { patientService, type PatientProfile } from "@/lib/patient.service";
import { storage } from "@/lib/storage";
import { authService } from "@/lib/auth.service";

const navItems = [
  { label: "Home", icon: Home, path: "/patient" },
  { label: "My Appointments", icon: Calendar, path: "/patient/appointments" },
  { label: "Book Appointment", icon: Search, path: "/patient/book" },
  { label: "Find Doctors", icon: Stethoscope, path: "/patient/doctors" },
  { label: "Medical History", icon: ClipboardList, path: "/patient/history" },
  { label: "Settings", icon: Settings, path: "/patient/settings" },
];

const pageTitles: Record<string, string> = {
  "/patient": "Dashboard",
  "/patient/appointments": "My Appointments",
  "/patient/book": "Book Appointment",
  "/patient/doctors": "Find Doctors",
  "/patient/history": "Medical History",
  "/patient/settings": "Settings",
};

const PatientLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const currentPath = location.pathname;
  const pageTitle = pageTitles[currentPath] || "Dashboard";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profileData = await patientService.getProfile();
        setProfile(profileData);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        // If unauthorized, redirect to login
        const storedUser = storage.getUser();
        if (storedUser) {
          // Use stored user data as fallback
          setProfile({
            id: storedUser.id,
            email: storedUser.email,
            fullName: storedUser.fullName,
            phone: storedUser.phone || "",
            dateOfBirth: storedUser.dateOfBirth || "",
            age: 0,
            gender: storedUser.gender || "",
            address: storedUser.address || "",
            profilePicture: null,
            role: "patient",
            createdAt: "",
            updatedAt: "",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    authService.logout();
  };

  const getInitials = () => {
    if (!profile?.fullName) return "P";
    return profile.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="flex min-h-screen bg-dash-page-bg">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-60 bg-white shadow-lg border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {/* Close button mobile */}
        <button className="absolute top-4 right-4 lg:hidden text-muted-foreground" onClick={() => setSidebarOpen(false)}>
          <X size={20} />
        </button>

        {/* Profile */}
        <div className="p-6 flex flex-col items-center border-b border-border">
          <div className="relative">
            {profile?.profilePicture ? (
              <img
                src={profile.profilePicture}
                alt={profile.fullName}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xl font-bold">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : getInitials()}
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-dash-green rounded-full border-2 border-white" />
          </div>
          <h3 className="mt-3 font-semibold text-foreground text-sm">
            {loading ? "Loading..." : profile?.fullName || "Patient"}
          </h3>
          <p className="text-xs text-muted-foreground">Patient</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            const tutorialId =
              item.path === "/patient/appointments" ? "nav-appointments" :
              item.path === "/patient/doctors" ? "nav-doctors" :
              item.path === "/patient/history" ? "nav-history" :
              item.path === "/patient/settings" ? "nav-settings" : undefined;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                data-tutorial={tutorialId}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-patient/10 text-patient border-l-[3px] border-patient"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 lg:ml-60">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-border px-4 lg:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-muted-foreground" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <h1 className="text-xl font-bold text-foreground">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <Bell size={20} className="text-muted-foreground" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center">3</span>
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  {profile?.profilePicture ? (
                    <img
                      src={profile.profilePicture}
                      alt={profile.fullName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                      {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : getInitials()}
                    </div>
                  )}
                  <span className="hidden sm:inline text-sm font-medium">
                    {loading ? "..." : profile?.fullName || "Patient"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/patient/settings">
                    <User size={14} className="mr-2" />
                    View Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/patient/settings">
                    <Settings size={14} className="mr-2" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
                  <LogOut size={14} className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PatientLayout;
