import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { patientService, type Booking, type TimeSlot } from "@/lib/patient.service";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isBefore, isToday, isSameDay } from "date-fns";
import axios from "axios";

const RescheduleAppointment = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [calMonth, setCalMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const data = await patientService.getBookingById(Number(id));
        setBooking(data);
        const currentDate = new Date(data.date);
        setSelectedDate(currentDate);
        setCalMonth(currentDate);
      } catch (err) {
        console.error("Failed to load booking:", err);
        setError("Failed to load appointment. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const fetchSlots = useCallback(async () => {
    if (!booking || !selectedDate) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setError(null);
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const response = await patientService.getDoctorSlots(booking.doctor.id, dateStr);
      setSlots(response.available ? response.slots : []);
    } catch (err) {
      console.error("Failed to fetch slots:", err);
      setError("Failed to load available slots. Please try again.");
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [booking, selectedDate]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleSave = async () => {
    if (!booking || !selectedDate || !selectedTime) return;
    setSaving(true);
    setError(null);
    try {
      await patientService.updateBooking(booking.id, {
        appointmentDate: format(selectedDate, "yyyy-MM-dd"),
        appointmentTime: selectedTime,
      });
      navigate("/patient/appointments");
    } catch (err) {
      console.error("Failed to reschedule booking:", err);
      let message = "Failed to reschedule appointment. Please try again.";
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        message = err.response.data.message;
      }
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading appointment...</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/patient/appointments">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to appointments
          </Link>
        </Button>
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          Appointment not found.
        </div>
      </div>
    );
  }

  const monthStart = startOfMonth(calMonth);
  const monthEnd = endOfMonth(calMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = getDay(monthStart);
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4 animate-fade-in">
      <Button asChild variant="ghost" size="sm">
        <Link to="/patient/appointments">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to appointments
        </Link>
      </Button>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <Card className="border-none shadow-sm">
        <CardContent className="p-6 space-y-6">
          <h2 className="text-xl font-bold text-foreground text-center">Reschedule Appointment</h2>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
              {booking.doctor.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{booking.doctor.name}</p>
              <p className="text-xs text-muted-foreground">{booking.doctor.specialization}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="md:col-span-2">
              <Card className="border-none shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <button
                      onClick={() => setCalMonth(subMonths(calMonth, 1))}
                      className="p-1 hover:bg-muted rounded"
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <span className="font-semibold text-sm">{format(calMonth, "MMMM yyyy")}</span>
                    <button
                      onClick={() => setCalMonth(addMonths(calMonth, 1))}
                      className="p-1 hover:bg-muted rounded"
                    >
                      <ArrowLeft size={16} className="rotate-180" />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                      <div key={d} className="py-1">
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: startDay }).map((_, i) => (
                      <div key={`e-${i}`} />
                    ))}
                    {days.map((day) => {
                      const past = isBefore(day, todayDate) && !isToday(day);
                      const selected = selectedDate && isSameDay(day, selectedDate);
                      return (
                        <button
                          key={day.toISOString()}
                          disabled={past}
                          onClick={() => setSelectedDate(day)}
                          className={`w-9 h-9 rounded-full text-sm flex items-center justify-center transition-colors ${
                            selected
                              ? "bg-patient text-white"
                              : past
                              ? "text-muted-foreground/40 cursor-not-allowed"
                              : isToday(day)
                              ? "border border-patient text-patient"
                              : "hover:bg-muted text-foreground"
                          }`}
                        >
                          {format(day, "d")}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-3 space-y-4">
              {selectedDate ? (
                <>
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <CalendarIcon size={16} className="text-patient" />
                    {format(selectedDate, "EEEE, MMMM d, yyyy")}
                  </p>

                  {loadingSlots ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin text-patient" />
                      <span className="ml-2 text-muted-foreground text-sm">Loading available slots...</span>
                    </div>
                  ) : slots.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.time}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                            selectedTime === slot.time
                              ? "bg-patient text-white"
                              : "border border-border hover:border-patient text-foreground"
                          }`}
                        >
                          {slot.display}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-muted rounded-lg text-sm text-muted-foreground text-center">
                      No slots available for this date
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
                  <CalendarIcon size={20} className="mr-2" /> Select a date to see available slots
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              disabled={!selectedDate || !selectedTime || saving}
              onClick={handleSave}
              className="bg-patient hover:bg-patient/90 min-w-[160px]"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RescheduleAppointment;

