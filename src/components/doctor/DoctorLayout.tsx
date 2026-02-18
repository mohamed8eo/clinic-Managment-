import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Calendar, Users, BarChart3, Ban, Settings, LogOut, Bell, Menu, X,
} from "lucide-react";
import { doctorInfo } from "@/data/mockDoctorData";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/doctor", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/doctor/calendar", icon: Calendar, label: "Calendar" },
  { to: "/doctor/patients", icon: Users, label: "Patients" },
  { to: "/doctor/reports", icon: BarChart3, label: "Reports" },
  { to: "/doctor/block-time", icon: Ban, label: "Blocked Times" },
  { to: "/doctor/settings", icon: Settings, label: "Settings" },
];

const pageTitle: Record<string, string> = {
  "/doctor": "Dashboard",
  "/doctor/calendar": "Calendar",
  "/doctor/patients": "Patients",
  "/doctor/reports": "Reports",
  "/doctor/block-time": "Blocked Times",
  "/doctor/settings": "Settings",
};

export default function DoctorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const title = pageTitle[location.pathname] || "Dashboard";

  return (
    <div className="flex h-screen overflow-hidden bg-dash-page-bg" dir="ltr">
      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-dash-sidebar text-dash-sidebar-foreground transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Doctor info */}
        <div className="flex flex-col items-center gap-2 border-b border-white/10 p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-dash-sidebar-active text-xl font-bold text-white">
            {doctorInfo.initials}
          </div>
          <h3 className="text-sm font-semibold text-white">{doctorInfo.name}</h3>
          <p className="text-xs text-dash-sidebar-foreground">{doctorInfo.specialization}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/doctor"}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-dash-sidebar-active text-white"
                    : "text-dash-sidebar-foreground hover:bg-white/5 hover:text-white"
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => navigate("/")}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-dash-sidebar-foreground transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">{title}</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted-foreground md:block">
              {now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
              {" · "}
              {now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>

            <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted">
              <Bell className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                3
              </span>
            </button>

            <div className="hidden items-center gap-2 md:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-dash-green text-xs font-bold text-white">
                {doctorInfo.initials}
              </div>
              <span className="text-sm font-medium">{doctorInfo.name}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
