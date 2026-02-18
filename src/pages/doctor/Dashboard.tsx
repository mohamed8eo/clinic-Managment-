import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, TrendingUp, BarChart3, Users, Clock, CheckCircle2, XCircle, StickyNote, Ban, FileText, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { dashboardStats, appointments, blockedTimes, statusColors, statusDotColors } from "@/data/mockDoctorData";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const statCards = [
  { label: "Today's Appointments", value: dashboardStats.todayAppointments, sub: `${dashboardStats.todayCompleted} completed · ${dashboardStats.todayRemaining} remaining`, icon: Calendar, color: "dash-green" },
  { label: "This Week", value: dashboardStats.thisWeek, icon: TrendingUp, color: "dash-blue" },
  { label: "This Month", value: dashboardStats.thisMonth, icon: BarChart3, color: "dash-purple" },
  { label: "Total Patients", value: dashboardStats.totalPatients, icon: Users, color: "dash-orange" },
  { label: "Next Appointment", value: dashboardStats.nextAppointment.time, sub: dashboardStats.nextAppointment.patient, icon: Clock, color: "dash-teal" },
];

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
  const today = new Date().toISOString().split("T")[0];
  const todayAppointments = appointments.filter((a) => a.date === today);

  return (
    <div className="space-y-6">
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
                    <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", statusDotColors[apt.status])} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{apt.patient.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{apt.reason}</p>
                    </div>
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", statusColors[apt.status])}>
                      {apt.status}
                    </span>
                    <div className="hidden items-center gap-1 sm:flex">
                      {apt.status !== "completed" && apt.status !== "cancelled" && (
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-dash-green hover:text-dash-green"
                          onClick={() => toast({ title: "✅ Appointment marked as completed" })}>
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Complete
                        </Button>
                      )}
                      {apt.status !== "cancelled" && apt.status !== "completed" && (
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive hover:text-destructive"
                          onClick={() => toast({ title: "❌ Appointment cancelled" })}>
                          <XCircle className="mr-1 h-3.5 w-3.5" /> Cancel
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
              {blockedTimes.slice(0, 3).map((bt) => (
                <div key={bt.id} className="flex items-center justify-between border-b py-3 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{new Date(bt.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</p>
                    <p className="text-xs text-muted-foreground">
                      {bt.type === "full-day" ? "Full Day" : `${bt.startTime} - ${bt.endTime}`}
                      {bt.reason && ` · ${bt.reason}`}
                    </p>
                  </div>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => toast({ title: "Time unblocked" })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
