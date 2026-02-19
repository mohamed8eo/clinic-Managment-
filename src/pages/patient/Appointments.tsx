import { useState, useMemo } from "react";
import { Calendar, Search, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientBookings, patientStatusColors, patientStatusBorderColors, PatientBooking } from "@/data/mockPatientData";
import { format, differenceInHours } from "date-fns";
import { Link } from "react-router-dom";

type TabFilter = "all" | "upcoming" | "past" | "cancelled";

const Appointments = () => {
  const [tab, setTab] = useState<TabFilter>("all");
  const [search, setSearch] = useState("");

  const now = new Date();
  const categorized = useMemo(() => {
    const upcoming = patientBookings.filter(b => (b.status === "booked" || b.status === "confirmed") && new Date(b.date) >= new Date(now.toISOString().split("T")[0]));
    const past = patientBookings.filter(b => b.status === "completed" || b.status === "no-show" || (new Date(b.date) < new Date(now.toISOString().split("T")[0]) && b.status !== "cancelled"));
    const cancelled = patientBookings.filter(b => b.status === "cancelled");
    return { all: patientBookings, upcoming, past, cancelled };
  }, []);

  const filtered = useMemo(() => {
    let list = categorized[tab];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(b => b.doctor.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q));
    }
    return list;
  }, [tab, search, categorized]);

  const tabs: { key: TabFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: categorized.all.length },
    { key: "upcoming", label: "Upcoming", count: categorized.upcoming.length },
    { key: "past", label: "Past", count: categorized.past.length },
    { key: "cancelled", label: "Cancelled", count: categorized.cancelled.length },
  ];

  const canModify = (b: PatientBooking) => {
    if (b.status !== "booked" && b.status !== "confirmed") return false;
    const apptDate = new Date(b.date + "T" + convertTo24(b.time));
    return differenceInHours(apptDate, now) > 2;
  };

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
            <Card key={booking.id} className={`border-none shadow-sm border-l-4 ${patientStatusBorderColors[booking.status]}`}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-mono bg-muted px-2 py-1 rounded">{booking.code}</span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${patientStatusColors[booking.status]}`}>
                        {booking.status}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {format(new Date(booking.date), "MMM d, yyyy")} · {booking.time}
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

                    <p className="text-sm text-muted-foreground">Reason: {booking.reasonForVisit}</p>
                    {booking.notes && <p className="text-sm text-muted-foreground italic">Notes: {booking.notes}</p>}
                  </div>

                  <div className="flex gap-2 sm:flex-col">
                    {canModify(booking) ? (
                      <>
                        <Button size="sm" variant="outline" className="text-patient border-patient/30 hover:bg-patient/10">Reschedule</Button>
                        <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10">Cancel</Button>
                      </>
                    ) : (booking.status === "booked" || booking.status === "confirmed") && new Date(booking.date) >= new Date(now.toISOString().split("T")[0]) ? (
                      <p className="text-xs text-dash-warning flex items-center gap-1">⚠️ Cannot modify - less than 2 hours away</p>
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

function convertTo24(time: string) {
  const [t, period] = time.split(" ");
  let [h, m] = t.split(":").map(Number);
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default Appointments;
