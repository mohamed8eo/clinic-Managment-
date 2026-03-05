import { useState, useEffect, useMemo } from "react";
import { Search, Eye, X, Mail, Phone, MapPin, Cake, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { doctorService, DoctorPatient, PatientVisit } from "@/lib/doctor.service";

function calcAge(dob: string | null) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000));
}

const statusColors: Record<string, string> = {
  completed: "bg-dash-green/10 border-dash-green/20 text-dash-green",
  confirmed: "bg-dash-teal/10 border-dash-teal/20 text-dash-teal",
  booked: "bg-dash-blue/10 border-dash-blue/20 text-dash-blue",
  cancelled: "bg-destructive/10 border-destructive/20 text-destructive",
  "no-show": "bg-muted border-muted-foreground/20 text-muted-foreground",
};

export default function Patients() {
  const [search, setSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [patients, setPatients] = useState<DoctorPatient[]>([]);
  const [patientHistory, setPatientHistory] = useState<PatientVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const data = await doctorService.getPatients();
      setPatients(data.patients);
    } catch (error) {
      console.error("Failed to fetch patients:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientHistory = async (patientId: number) => {
    setLoadingHistory(true);
    try {
      const data = await doctorService.getPatientHistory(patientId);
      setPatientHistory(data.visits);
    } catch (error) {
      console.error("Failed to fetch patient history:", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientHistory(selectedPatientId);
    }
  }, [selectedPatientId]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.includes(q)
    );
  }, [patients, search]);

  const selected = selectedPatientId ? patients.find((p) => p.id === selectedPatientId) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search patients by name, email, or phone..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">#</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Patient</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Phone</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Gender</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Last Visit</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Total Visits</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.id} className="border-b transition-colors hover:bg-muted/30 even:bg-muted/20">
                  <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-dash-green/10 text-xs font-bold text-dash-green">
                        {p.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.phone}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">{p.gender || "-"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.lastVisit || "-"}</td>
                  <td className="px-4 py-3 font-medium">{p.totalVisits}</td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setSelectedPatientId(p.id)}>
                      <Eye className="mr-1 h-3.5 w-3.5" /> View
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    No patients found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedPatientId(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-lg rounded-xl bg-card border shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between border-b p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dash-green/10 text-lg font-bold text-dash-green">
                    {selected.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{selected.name}</h2>
                    <p className="text-sm text-muted-foreground">{selected.totalVisits} visits</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedPatientId(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-6">
                <Tabs defaultValue="history">
                  <TabsList className="w-full">
                    <TabsTrigger value="history" className="flex-1">
                      Visit History
                    </TabsTrigger>
                    <TabsTrigger value="details" className="flex-1">
                      Details
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="history" className="mt-4 max-h-60 overflow-y-auto">
                    {loadingHistory ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      </div>
                    ) : patientHistory.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">No visit history</p>
                    ) : (
                      <div className="space-y-2">
                        {patientHistory.map((v) => (
                          <div key={v.id} className="flex items-center justify-between rounded-lg border p-3">
                            <div>
                              <p className="text-sm font-medium">{v.reason || "General consultation"}</p>
                              <p className="text-xs text-muted-foreground">
                                {v.date} at {v.time}
                              </p>
                              {v.doctor?.name && (
                                <p className="text-[11px] text-muted-foreground">
                                  Doctor: <span className="font-medium">{v.doctor.name}</span>
                                  {v.doctor.specialization ? ` · ${v.doctor.specialization}` : ""}
                                </p>
                              )}
                              {v.notes && (
                                <p className="mt-1 text-[11px] text-dash-green line-clamp-2">
                                  Notes: {v.notes}
                                </p>
                              )}
                            </div>
                            <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium capitalize", statusColors[v.status])}>
                              {v.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                  <TabsContent value="details" className="mt-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" /> {selected.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" /> {selected.phone}
                    </div>
                    {selected.dateOfBirth && (
                      <div className="flex items-center gap-2 text-sm">
                        <Cake className="h-4 w-4 text-muted-foreground" /> {selected.dateOfBirth}
                        {calcAge(selected.dateOfBirth) !== null && ` (Age ${calcAge(selected.dateOfBirth)})`}
                      </div>
                    )}
                    {selected.address && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" /> {selected.address}
                      </div>
                    )}
                    {selected.gender && (
                      <p className="text-sm capitalize">
                        <strong>Gender:</strong> {selected.gender}
                      </p>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
