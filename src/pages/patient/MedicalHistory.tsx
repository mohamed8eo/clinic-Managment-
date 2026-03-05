import { useState, useEffect } from "react";
import { Calendar, FileText, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { patientService, type MedicalHistoryItem } from "@/lib/patient.service";
import { format, parseISO } from "date-fns";

const MedicalHistory = () => {
  const [medicalHistory, setMedicalHistory] = useState<{
    totalRecords: number;
    recentVisits: MedicalHistoryItem[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMedicalHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await patientService.getMedicalHistory();
        setMedicalHistory(response);
      } catch (err) {
        console.error("Failed to fetch medical history:", err);
        setError("Failed to load medical history. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchMedicalHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading medical history...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-foreground">Medical History</h2>
        <p className="text-sm text-muted-foreground mt-1">Your past visits and medical records</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
          <Button variant="ghost" size="sm" onClick={() => window.location.reload()} className="ml-auto">Retry</Button>
        </div>
      )}

      {medicalHistory && medicalHistory.totalRecords > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText size={14} />
          {medicalHistory.totalRecords} record{medicalHistory.totalRecords !== 1 ? "s" : ""} with doctor notes
        </div>
      )}

      {!medicalHistory || medicalHistory.recentVisits.length === 0 ? (
        <Card className="border-none shadow-sm p-10 text-center">
          <FileText size={48} className="mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">No medical history yet</p>
          <p className="text-sm text-muted-foreground mt-1">Completed appointments with doctor notes will appear here</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {medicalHistory.recentVisits.map((visit) => (
            <Card key={visit.id} className="border-none shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-patient/10 text-patient flex items-center justify-center text-xs font-bold">
                      {visit.doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{visit.doctor.name}</p>
                      <p className="text-xs text-muted-foreground">{visit.doctor.specialization}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                      <Calendar size={14} className="text-patient" />
                      {format(parseISO(visit.date), "MMM d, yyyy")}
                    </p>
                    <p className="text-xs text-muted-foreground">{visit.time}</p>
                  </div>
                </div>
                <div className="mt-3 pl-13 space-y-1">
                  {visit.reasonForVisit && (
                    <p className="text-sm text-muted-foreground"><strong>Reason:</strong> {visit.reasonForVisit}</p>
                  )}
                  {visit.doctorNotes && (
                    <p className="text-sm text-dash-green"><strong>Doctor notes:</strong> {visit.doctorNotes}</p>
                  )}
                  {!visit.reasonForVisit && !visit.doctorNotes && (
                    <p className="text-sm text-muted-foreground italic">No additional notes</p>
                  )}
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
