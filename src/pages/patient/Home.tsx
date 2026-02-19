import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, CalendarPlus, Clipboard, XCircle, Clock, Search, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { patientInfo, patientBookings, healthTips, patientStatusColors } from "@/data/mockPatientData";
import { format, formatDistanceToNow } from "date-fns";

const Home = () => {
  const [tipIndex, setTipIndex] = useState(0);

  const upcoming = patientBookings.filter((b) => b.status === "booked" || b.status === "confirmed");
  const total = patientBookings.length;
  const cancelled = patientBookings.filter((b) => b.status === "cancelled").length;
  const nextBooking = upcoming[0];
  const recent = patientBookings.slice(0, 5);

  const tip = healthTips[tipIndex];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Welcome back, {patientInfo.name} 👋</h2>
        <p className="text-muted-foreground text-sm mt-1">Your health is our priority</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/patient/appointments">
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-none shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-patient/10 flex items-center justify-center">
                <Calendar className="text-patient" size={22} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{upcoming.length}</p>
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
              <p className="text-2xl font-bold text-foreground">{total}</p>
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
              <p className="text-2xl font-bold text-foreground">{cancelled}</p>
              <p className="text-sm text-muted-foreground">Cancelled</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-3 space-y-6">
          {/* Next Appointment */}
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
                    {format(new Date(nextBooking.date), "EEEE, MMMM d, yyyy")}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} />
                    {nextBooking.time}
                  </div>
                </div>
                <p className="mt-2 text-xs opacity-80 flex items-center gap-1">
                  <Clock size={12} /> In {formatDistanceToNow(new Date(nextBooking.date))}
                </p>
                <p className="mt-3 text-sm opacity-90">{nextBooking.reasonForVisit}</p>
                <div className="mt-4 flex gap-3">
                  <Button size="sm" variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none">View Details</Button>
                  <Button size="sm" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-white/30">Cancel</Button>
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

          {/* Recent */}
          <Card className="border-none shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Recent Appointments</h3>
                <Link to="/patient/appointments" className="text-sm text-patient hover:underline">View All</Link>
              </div>
              <div className="space-y-3">
                {recent.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                        {booking.doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{booking.doctor.name}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(booking.date), "MMM d, yyyy")} · {booking.time}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${patientStatusColors[booking.status]}`}>
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card className="border-none shadow-sm">
            <CardContent className="p-5">
              <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/patient/book" className="flex items-center gap-3 p-3 rounded-xl bg-patient/10 hover:bg-patient/20 transition-colors">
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

          {/* Health Tips */}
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
    </div>
  );
};

export default Home;
