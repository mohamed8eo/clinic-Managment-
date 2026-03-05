import { useState, useEffect, useMemo } from "react";
import { Search, Loader2, AlertCircle, Mail, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientService, type Doctor, type Specialization } from "@/lib/patient.service";
import { Link, useNavigate } from "react-router-dom";

const FindDoctors = () => {
  const [search, setSearch] = useState("");
  const [specFilter, setSpecFilter] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [specsResponse] = await Promise.all([
          patientService.getSpecializations(),
        ]);
        setSpecializations(specsResponse.specializations);
        // For now, we'll load all doctors when no filter is selected
        // In a real app, you might have a /patient/doctors endpoint without filter
        setDoctors([]);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch doctors when specialization filter changes
  useEffect(() => {
    if (!specFilter) {
      setDoctors([]);
      return;
    }
    const fetchDoctors = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await patientService.getDoctorsBySpecialization(specFilter);
        setDoctors(response.doctors);
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [specFilter]);

  const filtered = useMemo(() => {
    let list = doctors;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(d => 
        d.name.toLowerCase().includes(q) || 
        d.specialization.toLowerCase().includes(q)
      );
    }
    if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [search, sortBy, doctors]);

  if (loading && specializations.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search hero */}
      <Card className="border-none shadow-sm bg-gradient-to-r from-patient/5 to-dash-teal/5">
        <CardContent className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-1">Find the Right Doctor</h2>
          <p className="text-sm text-muted-foreground mb-4">Search by name or specialization</p>
          <div className="relative max-w-xl">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search by doctor name..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="pl-10 h-11" 
            />
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <select 
          value={specFilter} 
          onChange={e => setSpecFilter(e.target.value)} 
          className="text-sm border border-border rounded-lg px-3 py-2 bg-background"
        >
          <option value="">Select Specialization</option>
          {specializations.map(s => (
            <option key={s.name} value={s.name}>{s.name} ({s.doctorCount})</option>
          ))}
        </select>
        <select 
          value={sortBy} 
          onChange={e => setSortBy(e.target.value)} 
          className="text-sm border border-border rounded-lg px-3 py-2 bg-background"
        >
          <option value="relevance">Sort by: Relevance</option>
          <option value="name">Sort by: Name</option>
        </select>
        {specFilter && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setSpecFilter(""); }}>Clear Filters</Button>
        )}
      </div>

      {/* Doctor profile modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="bg-background rounded-2xl shadow-xl max-w-md w-full mx-4 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Doctor Profile</h3>
              <button
                className="text-sm text-muted-foreground hover:text-foreground"
                onClick={() => setSelectedDoctor(null)}
              >
                Close
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-patient/10 text-patient flex items-center justify-center text-lg font-bold">
                {selectedDoctor.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="font-semibold text-foreground">{selectedDoctor.name}</p>
                <span className="text-xs bg-patient/10 text-patient px-2 py-0.5 rounded-full">
                  {selectedDoctor.specialization}
                </span>
              </div>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Phone size={12} /> {selectedDoctor.phone}
              </div>
              <div className="flex items-center gap-2">
                <Mail size={12} /> {selectedDoctor.email}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1 bg-patient hover:bg-patient/90"
                onClick={() => {
                  navigate(`/patient/book?doctorId=${selectedDoctor.id}&spec=${encodeURIComponent(selectedDoctor.specialization)}`);
                }}
              >
                Book Appointment
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setSelectedDoctor(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {!specFilter ? (
        <Card className="border-none shadow-sm p-10 text-center">
          <Search size={48} className="mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">Select a specialization to find doctors</p>
          <p className="text-sm text-muted-foreground mt-1">Use the dropdown above to filter by specialization</p>
        </Card>
      ) : loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-patient" />
          <span className="ml-2 text-muted-foreground">Loading doctors...</span>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-none shadow-sm p-10 text-center">
          <Search size={48} className="mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">No doctors found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
          <Button variant="ghost" className="mt-3" onClick={() => { setSearch(""); }}>Clear Search</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(doc => (
            <Card key={doc.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-full bg-patient/10 text-patient flex items-center justify-center text-lg font-bold">
                    {doc.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{doc.name}</p>
                    <span className="text-xs bg-patient/10 text-patient px-2 py-0.5 rounded-full">{doc.specialization}</span>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Phone size={12} />{doc.phone}</div>
                  <div className="flex items-center gap-2"><Mail size={12} />{doc.email}</div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedDoctor(doc)}
                  >
                    View Profile
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-patient hover:bg-patient/90"
                    onClick={() =>
                      navigate(
                        `/patient/book?doctorId=${doc.id}&spec=${encodeURIComponent(
                          doc.specialization,
                        )}`,
                      )
                    }
                  >
                    Book Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default FindDoctors;
