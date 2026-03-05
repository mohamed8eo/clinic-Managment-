import { useState, useEffect, useCallback } from "react";
import { Check, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Search, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientService, type Specialization, type Doctor, type TimeSlot } from "@/lib/patient.service";
import { useLocation } from "react-router-dom";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isBefore, isToday, isSameDay } from "date-fns";
import axios from "axios";

const steps = ["Specialization", "Doctor", "Date & Time", "Confirm"];

const specializationIcons: Record<string, string> = {
  "General Medicine": "🏥",
  "Cardiology": "❤️",
  "Pediatrics": "👶",
  "Dermatology": "💊",
  "Orthopedics": "🦴",
  "Neurology": "🧠",
  "Gynecology": "👩‍⚕️",
  "Dentistry": "🦷",
  "Ophthalmology": "👁️",
  "Surgery": "🔬",
  "Psychiatry": "🧘",
  "ENT": "👂",
};

const BookAppointment = () => {
  const [step, setStep] = useState(0);
  const [searchSpec, setSearchSpec] = useState("");
  const [selectedSpec, setSelectedSpec] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [calMonth, setCalMonth] = useState(new Date());
  const [bookingCode, setBookingCode] = useState("");

  const location = useLocation();

  // API state
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSpecs, setLoadingSpecs] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doctorUnavailable, setDoctorUnavailable] = useState(false);

  // Fetch specializations on mount and optionally preselect from URL
  useEffect(() => {
    const fetchSpecializations = async () => {
      setLoadingSpecs(true);
      setError(null);
      try {
        const response = await patientService.getSpecializations();
        setSpecializations(response.specializations);

        // Preselect specialization / doctor from query params when coming from FindDoctors
        const params = new URLSearchParams(location.search);
        const doctorIdParam = params.get("doctorId");
        const specParam = params.get("spec");

        if (specParam) {
          setSelectedSpec(specParam);
        }

        if (doctorIdParam) {
          const doctorId = Number(doctorIdParam);
          if (!isNaN(doctorId)) {
            // We will select the doctor once doctors for this specialization are loaded
            setSelectedDoctor((prev) => (prev && prev.id === doctorId ? prev : null));
          }
        }
      } catch (err) {
        console.error("Failed to fetch specializations:", err);
        setError("Failed to load specializations. Please try again.");
      } finally {
        setLoadingSpecs(false);
      }
    };
    fetchSpecializations();
  }, [location.search]);

  // Fetch doctors when specialization is selected
  useEffect(() => {
    if (!selectedSpec) {
      setDoctors([]);
      return;
    }
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      setError(null);
      try {
        const response = await patientService.getDoctorsBySpecialization(selectedSpec);
        setDoctors(response.doctors);

        // If URL provided a doctorId, auto-select that doctor
        const params = new URLSearchParams(location.search);
        const doctorIdParam = params.get("doctorId");
        if (doctorIdParam) {
          const doctorId = Number(doctorIdParam);
          if (!isNaN(doctorId)) {
            const found = response.doctors.find((d) => d.id === doctorId);
            if (found) {
              setSelectedDoctor(found);
              setStep(2); // jump directly to date & time selection
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setDoctors([]);
        } else {
          setError("Failed to load doctors. Please try again.");
        }
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, [selectedSpec, location.search]);

  // Fetch slots when doctor and date are selected
  const fetchSlots = useCallback(async () => {
    if (!selectedDoctor || !selectedDate) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setError(null);
    setDoctorUnavailable(false);
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const response = await patientService.getDoctorSlots(selectedDoctor.id, dateStr);
      if (!response.available) {
        setDoctorUnavailable(true);
        setSlots([]);
      } else {
        setSlots(response.slots);
      }
    } catch (err) {
      console.error("Failed to fetch slots:", err);
      setError("Failed to load available slots. Please try again.");
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [selectedDoctor, selectedDate]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const filteredSpecs = specializations.filter(s => s.name.toLowerCase().includes(searchSpec.toLowerCase()));
  const morningSlots = slots.filter(s => {
    const hour = parseInt(s.time.split(":")[0]);
    return hour < 12;
  });
  const afternoonSlots = slots.filter(s => {
    const hour = parseInt(s.time.split(":")[0]);
    return hour >= 12;
  });

  const handleConfirm = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) return;
    
    setSubmitting(true);
    setError(null);
    try {
      const response = await patientService.createBooking({
        doctorId: selectedDoctor.id,
        appointmentDate: format(selectedDate, "yyyy-MM-dd"),
        appointmentTime: selectedTime,
        reasonForVisit: reason || undefined,
      });
      setBookingCode(response.booking.code);
      setSuccess(true);
    } catch (err) {
      console.error("Failed to create booking:", err);
      let message = "Failed to book appointment. Please try again.";
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        message = err.response.data.message;
      }
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(0);
    setSuccess(false);
    setSelectedSpec("");
    setSelectedDoctor(null);
    setSelectedDate(null);
    setSelectedTime("");
    setReason("");
    setAgreed(false);
    setBookingCode("");
    setError(null);
  };

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-fade-in">
        <Card className="border-none shadow-lg max-w-md w-full text-center">
          <CardContent className="p-8">
            <div className="w-16 h-16 bg-dash-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="text-dash-green" size={32} />
            </div>
            <h2 className="text-xl font-bold text-foreground">Appointment Booked!</h2>
            <p className="text-2xl font-mono font-bold text-patient mt-3">{bookingCode}</p>
            <p className="text-sm text-muted-foreground mt-2">Save this code for your records</p>
            <div className="mt-4 p-3 bg-muted rounded-lg text-sm text-left space-y-1">
              <p><strong>Doctor:</strong> {selectedDoctor?.name}</p>
              <p><strong>Date:</strong> {selectedDate ? format(selectedDate, "MMMM d, yyyy") : ""}</p>
              <p><strong>Time:</strong> {slots.find(s => s.time === selectedTime)?.display}</p>
            </div>
            <div className="mt-6 flex gap-3 justify-center">
              <Button asChild variant="outline"><a href="/patient/appointments">View Appointments</a></Button>
              <Button className="bg-patient hover:bg-patient/90" onClick={resetForm}>Book Another</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderCalendar = () => {
    const monthStart = startOfMonth(calMonth);
    const monthEnd = endOfMonth(calMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDay = getDay(monthStart);
    const today_date = new Date();
    today_date.setHours(0, 0, 0, 0);

    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCalMonth(subMonths(calMonth, 1))} className="p-1 hover:bg-muted rounded"><ChevronLeft size={18} /></button>
          <span className="font-semibold text-sm">{format(calMonth, "MMMM yyyy")}</span>
          <button onClick={() => setCalMonth(addMonths(calMonth, 1))} className="p-1 hover:bg-muted rounded"><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => <div key={d} className="py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startDay }).map((_, i) => <div key={`e-${i}`} />)}
          {days.map(day => {
            const past = isBefore(day, today_date) && !isToday(day);
            const selected = selectedDate && isSameDay(day, selectedDate);
            return (
              <button
                key={day.toISOString()}
                disabled={past}
                onClick={() => setSelectedDate(day)}
                className={`w-9 h-9 rounded-full text-sm flex items-center justify-center transition-colors ${
                  selected ? "bg-patient text-white" : past ? "text-muted-foreground/40 cursor-not-allowed" : isToday(day) ? "border border-patient text-patient" : "hover:bg-muted text-foreground"
                }`}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Progress */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2 shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              i < step ? "bg-dash-green text-white" : i === step ? "bg-patient text-white" : "bg-muted text-muted-foreground"
            }`}>
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            <span className={`text-sm ${i === step ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{s}</span>
            {i < steps.length - 1 && <div className={`w-8 sm:w-16 h-0.5 ${i < step ? "bg-dash-green" : "bg-muted"}`} />}
          </div>
        ))}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Step 1: Specialization */}
      {step === 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">What type of doctor do you need?</h2>
          <div className="relative max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search specializations..." value={searchSpec} onChange={e => setSearchSpec(e.target.value)} className="pl-9" />
          </div>
          
          {loadingSpecs ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-patient" />
              <span className="ml-2 text-muted-foreground">Loading specializations...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredSpecs.map(spec => (
                <button
                  key={spec.name}
                  onClick={() => setSelectedSpec(spec.name)}
                  className={`p-4 rounded-xl border-2 text-left transition-all hover:shadow-md ${
                    selectedSpec === spec.name ? "border-patient bg-patient/5 shadow-md" : "border-border hover:border-patient/30"
                  }`}
                >
                  <span className="text-2xl">{specializationIcons[spec.name] || "🏥"}</span>
                  <p className="font-semibold text-foreground mt-2">{spec.name}</p>
                  <p className="text-xs text-muted-foreground">{spec.doctorCount} doctors</p>
                </button>
              ))}
            </div>
          )}
          
          <div className="flex justify-end">
            <Button disabled={!selectedSpec} onClick={() => setStep(1)} className="bg-patient hover:bg-patient/90">Continue</Button>
          </div>
        </div>
      )}

      {/* Step 2: Doctor */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setStep(0)}><ChevronLeft size={16} /> Back</Button>
            <h2 className="text-xl font-bold text-foreground">Select a {selectedSpec} Doctor</h2>
          </div>
          
          {loadingDoctors ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-patient" />
              <span className="ml-2 text-muted-foreground">Loading doctors...</span>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">Showing {doctors.length} doctors</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {doctors.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDoctor(doc)}
                    className={`p-5 rounded-xl border-2 text-left transition-all hover:shadow-md ${
                      selectedDoctor?.id === doc.id ? "border-patient bg-patient/5 shadow-md" : "border-border hover:border-patient/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-14 rounded-full bg-patient/10 text-patient flex items-center justify-center text-lg font-bold">
                        {doc.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        {selectedDoctor?.id === doc.id && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-dash-green rounded-full flex items-center justify-center"><Check size={12} className="text-white" /></div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.specialization}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{doc.phone}</span>
                    </div>
                  </button>
                ))}
              </div>
              {doctors.length === 0 && !loadingDoctors && (
                <Card className="border-none shadow-sm p-8 text-center">
                  <p className="text-muted-foreground">No doctors found for this specialization</p>
                </Card>
              )}
            </>
          )}
          <div className="flex justify-end">
            <Button disabled={!selectedDoctor} onClick={() => setStep(2)} className="bg-patient hover:bg-patient/90">Continue</Button>
          </div>
        </div>
      )}

      {/* Step 3: Date & Time */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</Button>
            <h2 className="text-xl font-bold text-foreground">When would you like to see {selectedDoctor?.name}?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <div className="md:col-span-2">
              <Card className="border-none shadow-sm">
                <CardContent className="p-4">
                  {renderCalendar()}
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
                  ) : doctorUnavailable ? (
                    <div className="p-4 bg-dash-warning/10 border border-dash-warning/20 rounded-lg text-sm text-dash-warning">
                      Doctor is not available on this day. Please select another date.
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">{slots.length} slots available</p>

                      {/* Morning */}
                      {morningSlots.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1"><Clock size={12} /> Morning</p>
                          <div className="grid grid-cols-3 gap-2">
                            {morningSlots.map(slot => (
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
                        </div>
                      )}

                      {/* Afternoon */}
                      {afternoonSlots.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1"><Clock size={12} /> Afternoon</p>
                          <div className="grid grid-cols-3 gap-2">
                            {afternoonSlots.map(slot => (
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
                        </div>
                      )}

                      {slots.length === 0 && !loadingSlots && !doctorUnavailable && (
                        <div className="p-4 bg-muted rounded-lg text-sm text-muted-foreground text-center">
                          No slots available for this date
                        </div>
                      )}
                    </>
                  )}

                  {/* Reason */}
                  <div>
                    <label className="text-sm font-medium text-foreground">Reason for visit (optional)</label>
                    <textarea
                      className="mt-1 w-full border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-patient/30 focus:border-patient bg-background resize-none"
                      rows={3}
                      maxLength={500}
                      placeholder="What brings you to the doctor?"
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground text-right">{reason.length}/500</p>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
                  <CalendarIcon size={20} className="mr-2" /> Select a date to see available slots
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</Button>
            <Button disabled={!selectedDate || !selectedTime} onClick={() => setStep(3)} className="bg-patient hover:bg-patient/90">Continue</Button>
          </div>
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 3 && (
        <div className="max-w-lg mx-auto space-y-6">
          <h2 className="text-xl font-bold text-foreground text-center">Confirm Your Appointment</h2>
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-patient/10 text-patient flex items-center justify-center font-bold">
                  {selectedDoctor?.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold">{selectedDoctor?.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedDoctor?.specialization}</p>
                </div>
              </div>
              <div className="p-3 bg-muted rounded-lg space-y-2 text-sm">
                <p className="flex items-center gap-2"><CalendarIcon size={14} className="text-patient" /> {selectedDate ? format(selectedDate, "EEEE, MMMM d, yyyy") : ""}</p>
                <p className="flex items-center gap-2"><Clock size={14} className="text-patient" /> {slots.find(s => s.time === selectedTime)?.display}</p>
                {reason && <p className="flex items-center gap-2">📝 {reason}</p>}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="rounded border-border" />
                I agree to the terms and conditions
              </label>
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}><ChevronLeft size={16} /> Go Back</Button>
            <Button disabled={!agreed || submitting} onClick={handleConfirm} className="bg-patient hover:bg-patient/90 min-w-[160px]">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Booking...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
