import { useState, useEffect } from "react";
import { NavLink, Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Calendar, Users, BarChart3, Ban, Settings, LogOut, Bell, Menu, X, User, ChevronLeft, ChevronRight, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { storage } from "@/lib/storage";
import { authService } from "@/lib/auth.service";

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
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const [userName, setUserName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = storage.getUser();
    if (user) {
      setUserName(user.fullName || "");
    }
    setLoading(false);
  }, []);

  const title = pageTitle[currentPath] || "Dashboard";

  const sidebarWidth = collapsed ? "w-[72px]" : "w-60";
  const mainMargin = collapsed ? "lg:ml-[72px]" : "lg:ml-60";

  const getInitials = () => {
    if (!userName) return "D";
    return userName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const handleLogout = () => {
    authService.logout();
  };

  return (
    <div className="flex min-h-screen bg-dash-page-bg" dir="ltr">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full bg-white shadow-lg border-r border-border flex flex-col transition-all duration-300 lg:translate-x-0",
          sidebarWidth,
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Close button mobile */}
        <button className="absolute top-4 right-4 lg:hidden text-muted-foreground" onClick={() => setSidebarOpen(false)}>
          <X size={20} />
        </button>

        {/* Collapse toggle - desktop only */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-20 z-10 h-6 w-6 items-center justify-center rounded-full bg-white border border-border shadow-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Doctor info */}
        <div className="p-6 flex flex-col items-center border-b border-border">
          <div className="relative">
            <div className={cn(
              "rounded-full bg-dash-green/10 text-dash-green flex items-center justify-center font-bold",
              collapsed ? "w-10 h-10 text-sm" : "w-16 h-16 text-xl"
            )}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : getInitials()}
            </div>
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-dash-green rounded-full border-2 border-white" />
          </div>
          {!collapsed && (
            <>
              <h3 className="mt-3 font-semibold text-foreground text-sm">
                {loading ? "Loading..." : userName || "Doctor"}
              </h3>
              <p className="text-xs text-muted-foreground">Doctor</p>
            </>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = item.end ? currentPath === item.to : currentPath.startsWith(item.to) && (item.to !== "/doctor" || currentPath === "/doctor");
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                  isActive
                    ? "bg-dash-green/10 text-dash-green border-l-[3px] border-dash-green"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon size={18} />
                {!collapsed && item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full",
              collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5"
            )}
          >
            <LogOut size={18} />
            {!collapsed && "Logout"}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className={cn("flex-1 transition-all duration-300", mainMargin)}>
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-border px-4 lg:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden text-muted-foreground" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <h1 className="text-xl font-bold text-foreground">{title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <Bell size={20} className="text-muted-foreground" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center">3</span>
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <div className="w-8 h-8 rounded-full bg-dash-green/10 text-dash-green flex items-center justify-center text-xs font-bold">
                    {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : getInitials()}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium">
                    {loading ? "..." : userName || "Doctor"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/doctor/settings">
                    <User size={14} className="mr-2" />
                    View Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/doctor/settings">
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
}
