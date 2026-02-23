import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, TrendingUp, BarChart3, Users, Clock, CheckCircle2, XCircle, Ban, FileText, Trash2, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { doctorService, type DoctorDashboardStats, type DoctorAppointment, type BlockedTime } from "@/lib/doctor.service";

const statusColors: Record<string, string> = {
  booked: "bg-patient/10 text-patient border-patient/20",
  confirmed: "bg-dash-teal/10 text-dash-teal border-dash-teal/20",
  completed: "bg-dash-green/10 text-dash-green border-dash-green/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  no_show: "bg-muted text-muted-foreground border-border",
};

const statusDotColors: Record<string, string> = {
  booked: "bg-patient",
  confirmed: "bg-dash-teal",
  completed: "bg-dash-green",
  cancelled: "bg-destructive",
  no_show: "bg-muted-foreground",
};

const colorMap: Record<string, { bg: string; text: string }> = {
  "dash-green": { bg: "bg-dash-green/10", text: "text-dash-green" },
  "dash-blue": { bg: "bg-dash-blue/10", text: "text-dash-blue" },
  "dash-purple": { bg: "bg-dash-purple/10", text: "text-dash-purple" },
  "dash-orange": { bg: "bg-dash-orange/10", text: "text-dash-orange" },
  "dash-teal": { bg: "bg-dash-teal/10", text: "text-dash-teal" },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<DoctorDashboardStats | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<DoctorAppointment[]>([]);
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [dashboardStats, today, blocked] = await Promise.all([
          doctorService.getDashboardStats(),
          doctorService.getTodayAppointments(),
          doctorService.getBlockedTimes(),
        ]);
        setStats(dashboardStats);
        setTodayAppointments(today.appointments);
        setBlockedTimes(blocked.blockedTimes.slice(0, 3));
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleComplete = async (appointmentId: number) => {
    setActionLoading(appointmentId);
    try {
      await doctorService.updateAppointmentStatus(appointmentId, "completed");
      toast({ title: "✅ Appointment marked as completed" });
      // Refresh data
      const [dashboardStats, today] = await Promise.all([
        doctorService.getDashboardStats(),
        doctorService.getTodayAppointments(),
      ]);
      setStats(dashboardStats);
      setTodayAppointments(today.appointments);
    } catch (err) {
      toast({ title: "Failed to update appointment", variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (appointmentId: number) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    setActionLoading(appointmentId);
    try {
      await doctorService.updateAppointmentStatus(appointmentId, "cancelled");
      toast({ title: "❌ Appointment cancelled" });
      // Refresh data
      const [dashboardStats, today] = await Promise.all([
        doctorService.getDashboardStats(),
        doctorService.getTodayAppointments(),
      ]);
      setStats(dashboardStats);
      setTodayAppointments(today.appointments);
    } catch (err) {
      toast({ title: "Failed to cancel appointment", variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnblock = async (blockId: number) => {
    try {
      await doctorService.unblockTime(blockId);
      toast({ title: "Time unblocked" });
      const blocked = await doctorService.getBlockedTimes();
      setBlockedTimes(blocked.blockedTimes.slice(0, 3));
    } catch (err) {
      toast({ title: "Failed to unblock time", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-dash-green" />
        <span className="ml-2 text-muted-foreground">Loading dashboard...</span>
      </div>
    );
  }

  const statCards = stats ? [
    { 
      label: "Today's Appointments", 
      value: stats.today.total, 
      sub: `${stats.today.completed} completed · ${stats.today.remaining} remaining`, 
      icon: Calendar, 
      color: "dash-green" 
    },
    { label: "This Week", value: stats.week.total, icon: TrendingUp, color: "dash-blue" },
    { label: "This Month", value: stats.month.total, icon: BarChart3, color: "dash-purple" },
    { label: "Total Patients", value: stats.totalPatients, icon: Users, color: "dash-orange" },
    { 
      label: "Next Appointment", 
      value: stats.nextAppointment?.time || "—", 
      sub: stats.nextAppointment?.patientName || "No upcoming", 
      icon: Clock, 
      color: "dash-teal" 
    },
  ] : [];

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card, i) => {
          const c = colorMap[card.color];
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                      <p className="mt-1 text-2xl font-bold">{card.value}</p>
                      {card.sub && <p className="mt-0.5 text-xs text-muted-foreground">{card.sub}</p>}
                    </div>
                    <div className={cn("rounded-lg p-2", c.bg)}>
                      <card.icon className={cn("h-5 w-5", c.text)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Two Columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Today's Schedule */}
        <Card className="lg:col-span-3 border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
                <Calendar className="h-12 w-12" />
                <p>No appointments today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((apt) => (
                  <div key={apt.id} className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50">
                    <span className="w-20 shrink-0 text-sm font-medium text-muted-foreground">{apt.time}</span>
                    <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", statusDotColors[apt.status] || "bg-muted")} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{apt.patient.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{apt.reasonForVisit || "No reason specified"}</p>
                    </div>
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", statusColors[apt.status] || "bg-muted text-muted-foreground")}>
                      {apt.status}
                    </span>
                    <div className="hidden items-center gap-1 sm:flex">
                      {apt.status !== "completed" && apt.status !== "cancelled" && (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 text-xs text-dash-green hover:text-dash-green"
                          onClick={() => handleComplete(apt.id)}
                          disabled={actionLoading === apt.id}
                        >
                          {actionLoading === apt.id ? (
                            <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          )}
                          Complete
                        </Button>
                      )}
                      {apt.status !== "cancelled" && apt.status !== "completed" && (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 text-xs text-destructive hover:text-destructive"
                          onClick={() => handleCancel(apt.id)}
                          disabled={actionLoading === apt.id}
                        >
                          {actionLoading === apt.id ? (
                            <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <XCircle className="mr-1 h-3.5 w-3.5" />
                          )}
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Quick Actions */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate("/doctor/block-time")}>
                <Ban className="h-4 w-4" /> Block Time Slot
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate("/doctor/calendar")}>
                <Calendar className="h-4 w-4" /> View Full Calendar
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2" onClick={() => navigate("/doctor/reports")}>
                <FileText className="h-4 w-4" /> Generate Report
              </Button>
            </CardContent>
          </Card>

          {/* Blocked Times */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Blocked Times</CardTitle>
            </CardHeader>
            <CardContent>
              {blockedTimes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No blocked times</p>
              ) : (
                blockedTimes.map((bt) => (
                  <div key={bt.id} className="flex items-center justify-between border-b py-3 last:border-0">
                    <div>
                      <p className="text-sm font-medium">
                        {new Date(bt.blocked_date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {bt.is_full_day ? "Full Day" : `${bt.start_time?.substring(0, 5)} - ${bt.end_time?.substring(0, 5)}`}
                        {bt.reason && ` · ${bt.reason}`}
                      </p>
                    </div>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => handleUnblock(bt.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
