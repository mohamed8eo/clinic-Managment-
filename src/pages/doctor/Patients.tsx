import { useState, useMemo } from "react";
import { Search, Eye, Calendar, X, Mail, Phone, MapPin, Cake } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { appointments, statusColors } from "@/data/mockDoctorData";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

function calcAge(dob: string) {
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000));
}

export default function Patients() {
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);

  const patients = useMemo(() => {
    const map = new Map<string, { patient: typeof appointments[0]["patient"]; visits: typeof appointments; lastVisit: string; totalVisits: number }>();
    appointments.forEach((a) => {
      const key = a.patient.email;
      if (!map.has(key)) {
        map.set(key, { patient: a.patient, visits: [], lastVisit: a.date, totalVisits: 0 });
      }
      const p = map.get(key)!;
      p.visits.push(a);
      p.totalVisits++;
      if (a.date > p.lastVisit) p.lastVisit = a.date;
    });
    return Array.from(map.values());
  }, []);

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return p.patient.name.toLowerCase().includes(q) || p.patient.email.toLowerCase().includes(q) || p.patient.phone.includes(q);
  });

  const selected = selectedPatient ? patients.find((p) => p.patient.email === selectedPatient) : null;

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search patients by name, email, or phone..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Table */}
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
                <tr key={p.patient.email} className="border-b transition-colors hover:bg-muted/30 even:bg-muted/20">
                  <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-dash-green/10 text-xs font-bold text-dash-green">
                        {p.patient.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="font-medium">{p.patient.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.patient.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.patient.phone}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">{p.patient.gender}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.lastVisit}</td>
                  <td className="px-4 py-3 font-medium">{p.totalVisits}</td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setSelectedPatient(p.patient.email)}>
                      <Eye className="mr-1 h-3.5 w-3.5" /> View
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">No patients found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Patient Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedPatient(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-lg rounded-xl bg-card border shadow-lg" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between border-b p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dash-green/10 text-lg font-bold text-dash-green">
                    {selected.patient.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">{selected.patient.name}</h2>
                    <p className="text-sm text-muted-foreground">{selected.totalVisits} visits</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedPatient(null)}><X className="h-4 w-4" /></Button>
              </div>
              <div className="p-6">
                <Tabs defaultValue="history">
                  <TabsList className="w-full">
                    <TabsTrigger value="history" className="flex-1">Visit History</TabsTrigger>
                    <TabsTrigger value="details" className="flex-1">Details</TabsTrigger>
                  </TabsList>
                  <TabsContent value="history" className="mt-4 space-y-2 max-h-60 overflow-y-auto">
                    {selected.visits.map((v) => (
                      <div key={v.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{v.reason}</p>
                          <p className="text-xs text-muted-foreground">{v.date} at {v.time}</p>
                        </div>
                        <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium capitalize", statusColors[v.status])}>
                          {v.status}
                        </span>
                      </div>
                    ))}
                  </TabsContent>
                  <TabsContent value="details" className="mt-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-muted-foreground" /> {selected.patient.email}</div>
                    <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground" /> {selected.patient.phone}</div>
                    <div className="flex items-center gap-2 text-sm"><Cake className="h-4 w-4 text-muted-foreground" /> {selected.patient.dateOfBirth} (Age {calcAge(selected.patient.dateOfBirth)})</div>
                    <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-muted-foreground" /> {selected.patient.address}</div>
                    <p className="text-sm capitalize"><strong>Gender:</strong> {selected.patient.gender}</p>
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
