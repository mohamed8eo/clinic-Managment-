import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, Clock, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { patientService, type Booking } from "@/lib/patient.service";
import { format, parseISO } from "date-fns";

const BookingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await patientService.getBookingById(Number(id));
        setBooking(data);
      } catch (err) {
        console.error("Failed to load booking:", err);
        setError("Failed to load appointment details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading appointment...</span>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/patient/appointments">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to appointments
          </Link>
        </Button>
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error || "Appointment not found."}
        </div>
      </div>
    );
  }

  const dateLabel = format(parseISO(booking.date), "EEEE, MMMM d, yyyy");

  return (
    <div className="w-full max-w-xl mx-auto space-y-4 animate-fade-in">
      <Button asChild variant="ghost" size="sm">
        <Link to="/patient/appointments">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to appointments
        </Link>
      </Button>

      <Card className="border-none shadow-sm">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-patient/10 text-patient flex items-center justify-center text-sm font-bold">
              {booking.doctor.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <p className="font-semibold text-foreground">{booking.doctor.name}</p>
              <p className="text-xs text-muted-foreground">{booking.doctor.specialization}</p>
            </div>
          </div>

          <div className="p-3 bg-muted rounded-lg space-y-2 text-sm">
            <p className="flex items-center gap-2">
              <Calendar size={14} className="text-patient" /> {dateLabel}
            </p>
            <p className="flex items-center gap-2">
              <Clock size={14} className="text-patient" /> {booking.time}
            </p>
            <p className="text-xs text-muted-foreground">Code: {booking.code}</p>
          </div>

          {booking.reasonForVisit && (
            <p className="text-sm text-muted-foreground">
              <strong>Reason:</strong> {booking.reasonForVisit}
            </p>
          )}

          {booking.notes && (
            <p className="text-sm text-dash-green">
              <strong>Doctor notes:</strong> {booking.notes}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BookingDetails;

