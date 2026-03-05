import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Mail, Phone, MapPin, Cake, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { doctorService, DoctorAppointment } from "@/lib/doctor.service";

type View = "today" | "week" | "month";

const timeSlots = Array.from({ length: 17 }, (_, i) => {
  const hour = Math.floor(i / 2) + 9;
  const min = i % 2 === 0 ? "00" : "30";
  const ampm = hour >= 12 ? "PM" : "AM";
  const h = hour > 12 ? hour - 12 : hour;
  return `${h}:${min} ${ampm}`;
});

function calcAge(dob: string) {
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000));
}

const statusColors: Record<string, string> = {
  completed: "bg-dash-green/10 border-dash-green/20 text-dash-green",
  confirmed: "bg-dash-teal/10 border-dash-teal/20 text-dash-teal",
  booked: "bg-dash-blue/10 border-dash-blue/20 text-dash-blue",
  cancelled: "bg-destructive/10 border-destructive/20 text-destructive",
  "no-show": "bg-muted border-muted-foreground/20 text-muted-foreground",
};

const statusDotColors: Record<string, string> = {
  completed: "bg-dash-green",
  confirmed: "bg-dash-teal",
  booked: "bg-dash-blue",
  cancelled: "bg-destructive",
  "no-show": "bg-muted-foreground",
};

export default function CalendarPage() {
  const [view, setView] = useState<View>("today");
  const [selectedApt, setSelectedApt] = useState<DoctorAppointment | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingNotes, setSavingNotes] = useState(false);
  const { toast } = useToast();

  const [todayAppointments, setTodayAppointments] = useState<DoctorAppointment[]>([]);
  const [weekData, setWeekData] = useState<{
    days: Array<{ date: string; dayName: string; appointments: DoctorAppointment[]; count: number }>;
  } | null>(null);
  const [monthData, setMonthData] = useState<{
    days: Array<{ date: string; dayName: string; appointments: DoctorAppointment[]; count: number }>;
  } | null>(null);

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });

  const monthDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const monthYear = monthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const firstDay = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
  const startPad = (firstDay.getDay() + 6) % 7;
  const totalDays = lastDay.getDate();
  const monthCells = Array.from({ length: 42 }, (_, i) => {
    const dayNum = i - startPad + 1;
    if (dayNum < 1 || dayNum > totalDays) return null;
    const d = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNum);
    return d;
  });

  useEffect(() => {
    fetchAppointments();
  }, [view, monthOffset]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      if (view === "today") {
        const data = await doctorService.getTodayAppointments();
        setTodayAppointments(data.appointments);
      } else if (view === "week") {
        const data = await doctorService.getWeekAppointments();
        setWeekData(data);
      } else if (view === "month") {
        const data = await doctorService.getMonthAppointments();
        setMonthData(data);
      }
    } catch (error) {
      toast({ title: "Failed to load appointments", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedApt) return;
    setSavingNotes(true);
    try {
      // Decide whether to complete the visit or just save notes
      let targetStatus = selectedApt.status;

      try {
        const appointmentDate = selectedApt.date;
        const timePart = selectedApt.rawTime?.substring(0, 5);
        if (appointmentDate && timePart) {
          const appointmentDateTime = new Date(`${appointmentDate}T${timePart}:00`);
          const now = new Date();

          // If the appointment time has passed or is now, mark as completed
          if (appointmentDateTime <= now) {
            targetStatus = "completed";
          }
        }
      } catch {
        // If anything goes wrong with time parsing, fall back to existing status
      }

      await doctorService.updateAppointmentStatus(selectedApt.id, targetStatus, notes);
      toast({ title: targetStatus === "completed" ? "Visit completed with notes" : "Notes saved" });

      // Refresh calendar data so status/notes are in sync
      await fetchAppointments();
    } catch {
      toast({ title: "Failed to save notes", variant: "destructive" });
    } finally {
      setSavingNotes(false);
    }
  };

  const getApptsForDate = (dateStr: string): DoctorAppointment[] => {
    if (weekData) {
      const day = weekData.days.find((d) => d.date === dateStr);
      return day?.appointments || [];
    }
    if (monthData) {
      const day = monthData.days.find((d) => d.date === dateStr);
      return day?.appointments || [];
    }
    return [];
  };

  const getAppointmentDateTime = (apt: DoctorAppointment) => {
    try {
      const timePart = apt.rawTime?.substring(0, 5);
      if (!apt.date || !timePart) return null;
      return new Date(`${apt.date}T${timePart}:00`);
    } catch {
      return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["today", "week", "month"] as View[]).map((v) => (
          <Button key={v} variant={view === v ? "default" : "outline"} size="sm"
            className={cn(view === v && "bg-dash-green hover:bg-dash-green/90")}
            onClick={() => setView(v)}>
            {v === "today" ? "Today" : v === "week" ? "This Week" : "This Month"}
          </Button>
        ))}
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {view === "today" && (
                <motion.div key="today" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="border shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1">
                        {timeSlots.map((slot) => {
                          const apt = todayAppointments.find((a) => a.time === slot);
                          return (
                            <div key={slot} className="flex items-stretch gap-3 min-h-[44px]">
                              <span className="w-20 shrink-0 py-2 text-xs text-muted-foreground">{slot}</span>
                              {apt ? (
                                <button
                                  onClick={() => { setSelectedApt(apt); setNotes(apt.notes || ""); }}
                                  className={cn(
                                    "flex-1 rounded-lg border px-3 py-2 text-left text-sm transition-all hover:shadow-md cursor-pointer",
                                    apt.status === "cancelled" ? "bg-destructive/5 border-destructive/20 line-through opacity-60" :
                                    apt.status === "completed" ? "bg-dash-green/5 border-dash-green/20" :
                                    apt.status === "confirmed" ? "bg-dash-teal/5 border-dash-teal/20" :
                                    "bg-dash-blue/5 border-dash-blue/20"
                                  )}>
                                  <span className="font-medium">{apt.patient.name}</span>
                                  <span className="ml-2 text-xs text-muted-foreground">· {apt.reasonForVisit || "General consultation"}</span>
                                </button>
                              ) : (
                                <div className="flex-1 rounded-lg border border-dashed border-border/50 bg-muted/30" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {view === "week" && weekData && (
                <motion.div key="week" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {weekDates.map((d) => {
                      const ds = d.toISOString().split("T")[0];
                      const dayApts = getApptsForDate(ds);
                      const isToday = ds === todayStr;
                      return (
                        <Card
                          key={ds}
                          className={cn(
                            "border shadow-sm min-w-[170px] max-w-[220px] shrink-0",
                            isToday && "ring-2 ring-dash-green",
                          )}
                        >
                          <CardHeader className="p-3 pb-2">
                            <div className="flex items-center justify-between">
                              <p className={cn("text-xs font-medium", isToday ? "text-dash-green" : "text-muted-foreground")}>
                                {d.toLocaleDateString("en-US", { weekday: "short" })}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {d.toLocaleDateString("en-US", { month: "short" })}
                              </p>
                            </div>
                            <div className="flex items-end justify-between">
                              <p className="text-lg font-bold">{d.getDate()}</p>
                              {dayApts.length > 0 && (
                                <span className="rounded-full bg-dash-green/10 px-2 py-0.5 text-[10px] font-medium text-dash-green">
                                  {dayApts.length} appts
                                </span>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="p-3 pt-0 space-y-2">
                            {dayApts.length === 0 && <p className="text-[10px] text-muted-foreground">No appts</p>}
                            {dayApts.slice(0, 4).map((a) => (
                              <button key={a.id} onClick={() => { setSelectedApt(a); setNotes(a.notes || ""); }}
                                className="w-full rounded-lg border p-2 text-left text-[11px] hover:bg-muted/50 transition-colors">
                                <div className="flex items-center gap-1">
                                  <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusDotColors[a.status])} />
                                  <span className="truncate font-medium">{a.patient.name}</span>
                                </div>
                                <p className="text-muted-foreground truncate">{a.time}</p>
                              </button>
                            ))}
                            {dayApts.length > 4 && (
                              <p className="text-[10px] text-dash-blue">+{dayApts.length - 4} more</p>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {view === "month" && monthData && (
                <motion.div key="month" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="border shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                      <Button variant="ghost" size="icon" onClick={() => setMonthOffset((o) => o - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                      <CardTitle className="text-base">{monthYear}</CardTitle>
                      <Button variant="ghost" size="icon" onClick={() => setMonthOffset((o) => o + 1)}><ChevronRight className="h-4 w-4" /></Button>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-7 gap-1">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                          <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
                        ))}
                        {monthCells.map((d, i) => {
                          if (!d) return <div key={i} />;
                          const ds = d.toISOString().split("T")[0];
                          const dayApts = getApptsForDate(ds);
                          const isToday = ds === todayStr;
                          const dots = dayApts.slice(0, 3).map((a) => a.status);
                          return (
                            <button key={i} onClick={() => { if (dayApts.length) { setSelectedApt(dayApts[0]); setNotes(dayApts[0].notes || ""); } }}
                              className={cn(
                                "min-h-[78px] sm:min-h-[90px] rounded-lg border p-2 text-left transition-colors hover:bg-muted/50",
                                isToday && "ring-2 ring-dash-green"
                              )}>
                              <div className="flex items-center justify-between">
                                <p className={cn("text-xs font-medium", isToday ? "text-dash-green" : "")}>
                                  {d.getDate()}
                                </p>
                                {dayApts.length > 0 && (
                                  <span className="rounded-full bg-dash-green/10 px-1.5 py-0.5 text-[10px] font-medium text-dash-green">
                                    {dayApts.length}
                                  </span>
                                )}
                              </div>

                              {dayApts.length > 0 && (
                                <div className="mt-2 flex items-center gap-1">
                                  {dots.map((s, idx) => (
                                    <span
                                      key={idx}
                                      className={cn(
                                        "h-1.5 w-1.5 rounded-full",
                                        statusDotColors[s] || "bg-muted-foreground",
                                      )}
                                    />
                                  ))}
                                  {dayApts.length > 3 && (
                                    <span className="text-[10px] text-muted-foreground">+{dayApts.length - 3}</span>
                                  )}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        <AnimatePresence>
          {selectedApt && (
            <motion.div
              initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 100, opacity: 0 }}
              className="w-80 shrink-0 hidden lg:block"
            >
              <Card className="border shadow-sm sticky top-0">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div>
                    <CardTitle className="text-lg">{selectedApt.patient.name}</CardTitle>
                    <span className={cn("mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-medium capitalize", statusColors[selectedApt.status])}>
                      {selectedApt.status}
                    </span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSelectedApt(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(() => {
                    const dt = getAppointmentDateTime(selectedApt);
                    const isActive =
                      dt !== null &&
                      dt <= new Date() &&
                      !["completed", "cancelled"].includes(selectedApt.status);
                    if (!isActive) return null;
                    return (
                      <div className="rounded-lg border border-dash-green/30 bg-dash-green/5 p-3 text-sm">
                        <p className="font-medium text-dash-green">Session started</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Please write the visit report and submit to complete the appointment.
                        </p>
                      </div>
                    );
                  })()}
                  <div className="flex items-center justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-dash-green/10 text-lg font-bold text-dash-green">
                      {selectedApt.patient.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2 text-center text-sm font-medium">{selectedApt.code}</div>
                  <p className="text-sm"><strong>Date:</strong> {selectedApt.date} at {selectedApt.time}</p>
                  <p className="text-sm"><strong>Reason:</strong> {selectedApt.reasonForVisit || "General consultation"}</p>

                  <div className="space-y-2 border-t pt-3">
                    <div className="flex items-center gap-2 text-sm"><Mail className="h-3.5 w-3.5 text-muted-foreground" /> {selectedApt.patient.email}</div>
                    <div className="flex items-center gap-2 text-sm"><Phone className="h-3.5 w-3.5 text-muted-foreground" /> {selectedApt.patient.phone}</div>
                    {selectedApt.patient.dateOfBirth && (
                      <div className="flex items-center gap-2 text-sm"><Cake className="h-3.5 w-3.5 text-muted-foreground" /> {selectedApt.patient.dateOfBirth} (Age {calcAge(selectedApt.patient.dateOfBirth)})</div>
                    )}
                    {selectedApt.patient.address && (
                      <div className="flex items-center gap-2 text-sm"><MapPin className="h-3.5 w-3.5 text-muted-foreground" /> {selectedApt.patient.address}</div>
                    )}
                    {selectedApt.patient.gender && (
                      <p className="text-sm capitalize"><strong>Gender:</strong> {selectedApt.patient.gender}</p>
                    )}
                  </div>

                  <div className="space-y-2 border-t pt-3">
                    <label className="text-sm font-medium">Doctor Notes</label>
                    <Textarea placeholder="Add notes..." className="text-sm" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                    <Button
                      size="sm"
                      className="bg-dash-green hover:bg-dash-green/90 w-full"
                      onClick={handleSaveNotes}
                      disabled={savingNotes || !notes.trim()}
                    >
                      {savingNotes && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {selectedApt.status === "completed" ? "Update Notes" : "Save Notes / Complete Visit"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
