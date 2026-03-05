import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import OnboardingTutorial, { useShowTutorial } from "@/components/patient/OnboardingTutorial";
import { Calendar, CalendarPlus, Clipboard, XCircle, Clock, Search, FileText, ChevronLeft, ChevronRight, Loader2, AlertCircle, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { patientService, type Booking, type CompletePatientInfo } from "@/lib/patient.service";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { toast } from "@/hooks/use-toast";

const healthTips = [
  { icon: "💧", title: "Stay Hydrated", desc: "Drink at least 8 glasses of water daily for optimal health." },
  { icon: "🏃", title: "Stay Active", desc: "30 minutes of moderate exercise daily can boost your mood and energy." },
  { icon: "😴", title: "Quality Sleep", desc: "Aim for 7-9 hours of sleep each night for better health." },
  { icon: "🥗", title: "Eat Well", desc: "Include fruits and vegetables in every meal for essential nutrients." },
  { icon: "🧘", title: "Manage Stress", desc: "Practice deep breathing or meditation for 10 minutes daily." },
];

const statusColors: Record<string, string> = {
  booked: "bg-patient/10 text-patient border-patient/20",
  confirmed: "bg-dash-teal/10 text-dash-teal border-dash-teal/20",
  completed: "bg-dash-green/10 text-dash-green border-dash-green/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  no_show: "bg-muted text-muted-foreground border-border",
};

const Home = () => {
  const [tipIndex, setTipIndex] = useState(0);
  const showTutorial = useShowTutorial();
  const [tutorialActive, setTutorialActive] = useState(showTutorial);
  const [patientInfo, setPatientInfo] = useState<CompletePatientInfo | null>(null);
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [infoResponse, bookingsResponse] = await Promise.all([
          patientService.getCompleteInfo(),
          patientService.getBookings(),
        ]);
        setPatientInfo(infoResponse);
        setUpcomingBookings(bookingsResponse.upcoming.bookings);

        // Simple reminder: show toast if there was an appointment completed within last 24h
        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const recentCompleted = bookingsResponse.past.bookings.find((b) => {
          if (b.status !== "completed") return false;
          const d = parseISO(b.date + "T" + b.rawTime);
          return d > yesterday && d <= now;
        });

        if (recentCompleted) {
          toast({
            title: "Hope your visit went well",
            description: `You recently visited ${recentCompleted.doctor.name}. You can review notes in Medical Records.`,
          });
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const tip = healthTips[tipIndex];
  const profile = patientInfo?.profile;
  const stats = patientInfo?.statistics;

  const nextBooking = upcomingBookings[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-foreground">Welcome back, {profile?.fullName || "Patient"} 👋</h2>
        <p className="text-muted-foreground text-sm mt-1">Your health is our priority</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/patient/appointments">
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-none shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-patient/10 flex items-center justify-center">
                <Calendar className="text-patient" size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats?.appointments.upcoming || 0}</p>
                <p className="text-sm text-muted-foreground">Upcoming</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="border-none shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-dash-teal/10 flex items-center justify-center">
              <Clipboard className="text-dash-teal" size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats?.appointments.total || 0}</p>
              <p className="text-sm text-muted-foreground">Total Appointments</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
              <XCircle className="text-muted-foreground" size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats?.appointments.cancelled || 0}</p>
              <p className="text-sm text-muted-foreground">Cancelled</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {nextBooking ? (
            <Card className="border-none shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-patient to-dash-blue p-6 text-white">
                <p className="text-sm font-medium opacity-90">Your Next Appointment</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold">
                    {nextBooking.doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{nextBooking.doctor.name}</p>
                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">{nextBooking.doctor.specialization}</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    {format(parseISO(nextBooking.date), "EEEE, MMMM d, yyyy")}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} />
                    {nextBooking.time}
                  </div>
                </div>
                <p className="mt-2 text-xs opacity-80 flex items-center gap-1">
                  <Clock size={12} /> In {formatDistanceToNow(parseISO(nextBooking.date))}
                </p>
                {nextBooking.reasonForVisit && (
                  <p className="mt-3 text-sm opacity-90">{nextBooking.reasonForVisit}</p>
                )}
                <div className="mt-4 flex gap-3">
                  <Button asChild size="sm" variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none">
                    <Link to={`/patient/appointments/${nextBooking.id}`}>View Details</Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="secondary"
                    className="bg-white/10 hover:bg-white/20 text-white border-white/30"
                  >
                    <Link to="/patient/appointments">Manage</Link>
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="border-none shadow-sm p-8 text-center">
              <Calendar size={48} className="mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No upcoming appointments</p>
              <Button asChild className="mt-4 bg-patient hover:bg-patient/90">
                <Link to="/patient/book">Book an Appointment</Link>
              </Button>
            </Card>
          )}

          <Card className="border-none shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Recent Appointments</h3>
                <Link to="/patient/appointments" className="text-sm text-patient hover:underline">View All</Link>
              </div>
              {upcomingBookings.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No appointments yet</p>
              ) : (
                <div className="space-y-3">
                  {upcomingBookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                          {booking.doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{booking.doctor.name}</p>
                          <p className="text-xs text-muted-foreground">{format(parseISO(booking.date), "MMM d, yyyy")} · {booking.time}</p>
                        </div>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${statusColors[booking.status]}`}>
                        {booking.statusBadge?.label || booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/patient/book" data-tutorial="quick-book" className="flex items-center gap-3 p-3 rounded-xl bg-patient/10 hover:bg-patient/20 transition-colors">
                  <CalendarPlus className="text-patient" size={20} />
                  <span className="font-medium text-sm text-foreground">Book New Appointment</span>
                </Link>
                <Link to="/patient/doctors" className="flex items-center gap-3 p-3 rounded-xl bg-dash-teal/10 hover:bg-dash-teal/20 transition-colors">
                  <Search className="text-dash-teal" size={20} />
                  <span className="font-medium text-sm text-foreground">Find Doctors</span>
                </Link>
                <Link to="/patient/history" className="flex items-center gap-3 p-3 rounded-xl bg-dash-purple/10 hover:bg-dash-purple/20 transition-colors">
                  <FileText className="text-dash-purple" size={20} />
                  <span className="font-medium text-sm text-foreground">Medical Records</span>
                </Link>
              </div>
            </CardContent>
          </Card>

          {stats?.doctors.topDoctors && stats.doctors.topDoctors.length > 0 && (
            <Card className="border-none shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Users size={16} className="text-patient" />
                  <h3 className="font-semibold text-foreground">Your Top Doctors</h3>
                </div>
                <div className="space-y-3">
                  {stats.doctors.topDoctors.map((doctor, index) => (
                    <div key={doctor.id} className="flex items-center gap-3">
                      <span className="text-xs font-bold text-muted-foreground w-4">{index + 1}</span>
                      <div className="w-8 h-8 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                        {doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{doctor.name}</p>
                        <p className="text-xs text-muted-foreground">{doctor.specialization}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{doctor.visitCount} visits</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-none shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">Tip of the Day</h3>
                <div className="flex gap-1">
                  <button onClick={() => setTipIndex((i) => (i - 1 + healthTips.length) % healthTips.length)} className="p-1 rounded hover:bg-muted"><ChevronLeft size={16} /></button>
                  <button onClick={() => setTipIndex((i) => (i + 1) % healthTips.length)} className="p-1 rounded hover:bg-muted"><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="text-center p-4">
                <span className="text-4xl">{tip.icon}</span>
                <h4 className="mt-3 font-semibold text-foreground">{tip.title}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{tip.desc}</p>
              </div>
              <div className="flex justify-center gap-1 mt-2">
                {healthTips.map((_, i) => (
                  <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === tipIndex ? "bg-patient" : "bg-muted"}`} />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {tutorialActive && (
        <OnboardingTutorial onComplete={() => setTutorialActive(false)} />
      )}
    </div>
  );
};

export default Home;
