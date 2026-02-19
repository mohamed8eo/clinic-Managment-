import { Calendar, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { patientBookings, patientStatusColors } from "@/data/mockPatientData";
import { format } from "date-fns";

const MedicalHistory = () => {
  const completed = patientBookings.filter(b => b.status === "completed");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-foreground">Medical History</h2>
        <p className="text-sm text-muted-foreground mt-1">Your past visits and medical records</p>
      </div>

      {completed.length === 0 ? (
        <Card className="border-none shadow-sm p-10 text-center">
          <FileText size={48} className="mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">No medical history yet</p>
          <p className="text-sm text-muted-foreground mt-1">Completed appointments will appear here</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {completed.map(booking => (
            <Card key={booking.id} className="border-none shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                      {booking.doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{booking.doctor.name}</p>
                      <p className="text-xs text-muted-foreground">{booking.doctor.specialization}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                      <Calendar size={14} className="text-patient" />
                      {format(new Date(booking.date), "MMM d, yyyy")}
                    </p>
                    <p className="text-xs text-muted-foreground">{booking.time}</p>
                  </div>
                </div>
                <div className="mt-3 pl-13 space-y-1">
                  <p className="text-sm text-muted-foreground"><strong>Reason:</strong> {booking.reasonForVisit}</p>
                  {booking.notes && <p className="text-sm text-dash-green"><strong>Notes:</strong> {booking.notes}</p>}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{booking.code}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${patientStatusColors[booking.status]}`}>
                    {booking.status}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicalHistory;
