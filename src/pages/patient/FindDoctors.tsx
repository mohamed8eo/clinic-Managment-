import { useState, useMemo } from "react";
import { Search, Star, Mail, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { doctors, specializations } from "@/data/mockPatientData";
import { Link } from "react-router-dom";

const FindDoctors = () => {
  const [search, setSearch] = useState("");
  const [specFilter, setSpecFilter] = useState("");
  const [sortBy, setSortBy] = useState("relevance");

  const filtered = useMemo(() => {
    let list = doctors;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q));
    }
    if (specFilter) list = list.filter(d => d.specialization === specFilter);
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [search, specFilter, sortBy]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search hero */}
      <Card className="border-none shadow-sm bg-gradient-to-r from-patient/5 to-dash-teal/5">
        <CardContent className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-1">Find the Right Doctor</h2>
          <p className="text-sm text-muted-foreground mb-4">Search by name or specialization</p>
          <div className="relative max-w-xl">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by doctor name or specialization..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10 h-11" />
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <select value={specFilter} onChange={e => setSpecFilter(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-background">
          <option value="">All Specializations</option>
          {specializations.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="text-sm border border-border rounded-lg px-3 py-2 bg-background">
          <option value="relevance">Sort by: Relevance</option>
          <option value="rating">Sort by: Rating</option>
          <option value="name">Sort by: Name</option>
        </select>
        {(specFilter || search) && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setSpecFilter(""); }}>Clear Filters</Button>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card className="border-none shadow-sm p-10 text-center">
          <Search size={48} className="mx-auto text-muted-foreground mb-3" />
          <p className="font-medium text-foreground">No doctors found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
          <Button variant="ghost" className="mt-3" onClick={() => { setSearch(""); setSpecFilter(""); }}>Clear Filters</Button>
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
                  <div className="flex items-center gap-2">
                    <Star size={14} className="text-dash-warning fill-dash-warning" />
                    {doc.rating} ({doc.reviews} reviews)
                  </div>
                  <p>{doc.experience} · {doc.patients}+ patients</p>
                  <div className={`flex items-center gap-1.5 ${doc.availableToday ? "text-dash-green" : "text-destructive"}`}>
                    <div className={`w-2 h-2 rounded-full ${doc.availableToday ? "bg-dash-green" : "bg-destructive"}`} />
                    {doc.availableToday ? "Available today" : "Not available today"}
                  </div>
                  <div className="flex items-center gap-2"><Phone size={12} />{doc.phone}</div>
                  <div className="flex items-center gap-2"><Mail size={12} />{doc.email}</div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">View Profile</Button>
                  <Button size="sm" className="flex-1 bg-patient hover:bg-patient/90" asChild>
                    <Link to="/patient/book">Book Now</Link>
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
