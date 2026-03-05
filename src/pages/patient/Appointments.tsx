import { useState, useEffect, useMemo } from "react";
import { Calendar, Search, X, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientService, type Booking } from "@/lib/patient.service";
import { format, differenceInHours, parseISO } from "date-fns";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

type TabFilter = "all" | "upcoming" | "past" | "cancelled";

const statusColors: Record<string, string> = {
  booked: "bg-patient/10 text-patient border-patient/20",
  confirmed: "bg-dash-teal/10 text-dash-teal border-dash-teal/20",
  completed: "bg-dash-green/10 text-dash-green border-dash-green/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  no_show: "bg-muted text-muted-foreground border-border",
};

const statusBorderColors: Record<string, string> = {
  booked: "border-l-patient",
  confirmed: "border-l-dash-teal",
  completed: "border-l-dash-green",
  cancelled: "border-l-destructive",
  no_show: "border-l-muted-foreground",
};

const Appointments = () => {
  const [tab, setTab] = useState<TabFilter>("all");
  const [search, setSearch] = useState("");
  const [bookings, setBookings] = useState<{
    upcoming: Booking[];
    past: Booking[];
  }>({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const navigate = useNavigate();

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await patientService.getBookings();
      setBookings({
        upcoming: response.upcoming.bookings,
        past: response.past.bookings,
      });
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      setError("Failed to load appointments. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelledBookings = useMemo(() => {
    return [...bookings.upcoming, ...bookings.past].filter(b => b.status === "cancelled");
  }, [bookings]);

  const allBookings = useMemo(() => {
    return [...bookings.upcoming, ...bookings.past].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [bookings]);

  const categorized = useMemo(() => ({
    all: allBookings,
    upcoming: bookings.upcoming,
    past: bookings.past,
    cancelled: cancelledBookings,
  }), [allBookings, bookings, cancelledBookings]);

  const filtered = useMemo(() => {
    let list = categorized[tab];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(b => 
        b.doctor.name.toLowerCase().includes(q) || 
        b.code.toLowerCase().includes(q)
      );
    }
    return list;
  }, [tab, search, categorized]);

  const tabs: { key: TabFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: categorized.all.length },
    { key: "upcoming", label: "Upcoming", count: categorized.upcoming.length },
    { key: "past", label: "Past", count: categorized.past.length },
    { key: "cancelled", label: "Cancelled", count: categorized.cancelled.length },
  ];

  const now = new Date();

  const canModify = (b: Booking) => {
    if (b.status !== "booked" && b.status !== "confirmed") return false;
    const apptDate = parseISO(b.date + "T" + b.rawTime);
    return differenceInHours(apptDate, now) > 2;
  };

  const handleCancel = async (bookingId: number) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    
    setCancellingId(bookingId);
    try {
      await patientService.cancelBooking(bookingId);
      await fetchBookings();
    } catch (err) {
      console.error("Failed to cancel booking:", err);
      let message = "Failed to cancel appointment. Please try again.";
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        message = err.response.data.message;
      }
      alert(message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading appointments...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
              tab === t.key ? "border-patient text-patient" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
          <Button variant="ghost" size="sm" onClick={fetchBookings} className="ml-auto">Retry</Button>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by doctor name or code..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9 h-10"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <X size={14} />
          </button>
        )}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <Card className="border-none shadow-sm p-10 text-center">
          <Calendar size={48} className="mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">No appointments found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search</p>
          <Button asChild className="mt-4 bg-patient hover:bg-patient/90">
            <Link to="/patient/book">Book your first appointment</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(booking => (
            <Card key={booking.id} className={`border-none shadow-sm border-l-4 ${statusBorderColors[booking.status]}`}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">{booking.code}</span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${statusColors[booking.status]}`}>
                        {booking.statusBadge?.label || booking.status}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {format(parseISO(booking.date), "MMM d, yyyy")} · {booking.time}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                        {booking.doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{booking.doctor.name}</p>
                        <p className="text-xs text-muted-foreground">{booking.doctor.specialization}</p>
                      </div>
                    </div>

                    {booking.reasonForVisit && (
                      <p className="text-sm text-muted-foreground">Reason: {booking.reasonForVisit}</p>
                    )}
                    {booking.notes && (
                      <p className="text-sm text-muted-foreground italic">Doctor notes: {booking.notes}</p>
                    )}
                  </div>

                  <div className="flex gap-2 sm:flex-col">
                    {canModify(booking) ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-patient border-patient/30 hover:bg-patient/10"
                          onClick={() => navigate(`/patient/appointments/${booking.id}/reschedule`)}
                        >
                          Reschedule
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancellingId === booking.id}
                        >
                          {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                        </Button>
                      </>
                    ) : (booking.status === "booked" || booking.status === "confirmed") && new Date(booking.date) >= new Date(now.toISOString().split("T")[0]) ? (
                      <p className="text-xs text-dash-warning flex items-center gap-1">Cannot modify - less than 2 hours away</p>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Appointments;
