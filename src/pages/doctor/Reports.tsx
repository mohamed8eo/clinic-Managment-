import { useState, useEffect } from "react";
import { TrendingUp, Download, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { motion } from "framer-motion";
import { doctorService, DoctorReport } from "@/lib/doctor.service";

type Period = "day" | "week" | "month" | "year";

const COLORS = ["hsl(160, 84%, 39%)", "hsl(217, 91%, 60%)", "hsl(262, 83%, 58%)", "hsl(0, 84%, 60%)", "hsl(45, 93%, 47%)"];

export default function Reports() {
  const [period, setPeriod] = useState<Period>("month");
  const [report, setReport] = useState<DoctorReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [period]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await doctorService.getReport(period);
      setReport(data);
    } catch (error) {
      console.error("Failed to fetch report:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await doctorService.getReport(period);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report-${period}-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!report) {
    return <div className="text-center py-20 text-muted-foreground">Failed to load report</div>;
  }

  const statCards = [
    { label: "Total Appointments", value: report.stats.totalAppointments, trend: `${report.stats.completionRate}% completion` },
    { label: "Completed", value: report.stats.completed, percent: report.stats.completionRate },
    { label: "Cancelled", value: report.stats.cancelled, percent: report.stats.cancellationRate },
    { label: "Unique Patients", value: report.stats.uniquePatients },
  ];

  const chartData = report.dailyBreakdown.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    total: d.total,
    completed: d.completed,
    cancelled: d.cancelled,
  }));

  const statusDistribution = [
    { name: "Completed", value: report.stats.completed, color: "hsl(160, 84%, 39%)" },
    { name: "Cancelled", value: report.stats.cancelled, color: "hsl(0, 84%, 60%)" },
    { name: "Booked", value: report.stats.booked, color: "hsl(217, 91%, 60%)" },
    { name: "Confirmed", value: report.stats.confirmed, color: "hsl(262, 83%, 58%)" },
    { name: "No Show", value: report.stats.noShow, color: "hsl(45, 93%, 47%)" },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["day", "week", "month", "year"] as Period[]).map((p) => (
            <Button key={p} variant="ghost" size="sm"
              className={cn(period === p && "border-b-2 border-dash-green text-dash-green rounded-none")}
              onClick={() => setPeriod(p)}>
              {p === "day" ? "Today" : p === "week" ? "This Week" : p === "month" ? "This Month" : "This Year"}
            </Button>
          ))}
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={handleExport} disabled={exporting}>
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="border shadow-sm">
              <CardContent className="p-5">
                <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-2xl font-bold">{s.value}</span>
                  {s.trend && <span className="flex items-center text-xs font-medium text-dash-green"><TrendingUp className="mr-0.5 h-3 w-3" />{s.trend}</span>}
                </div>
                {s.percent !== undefined && (
                  <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                    <div className="h-full rounded-full bg-dash-green" style={{ width: `${s.percent}%` }} />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-base">Appointments Over Time</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={{ r: 4 }} name="Total" />
                <Line type="monotone" dataKey="completed" stroke="hsl(160, 84%, 39%)" strokeWidth={2} dot={{ r: 4 }} name="Completed" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-base">Status Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                  {statusDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border shadow-sm overflow-hidden">
          <CardHeader className="pb-2"><CardTitle className="text-base">Top Reasons for Visit</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead><tr className="border-b"><th className="px-3 py-2 text-left text-muted-foreground">Rank</th><th className="px-3 py-2 text-left text-muted-foreground">Reason</th><th className="px-3 py-2 text-left text-muted-foreground">Count</th></tr></thead>
              <tbody>
                {report.topReasons.slice(0, 5).map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="px-3 py-2">{i === 0 ? "1st" : i === 1 ? "2nd" : i === 2 ? "3rd" : i + 1}</td>
                    <td className="px-3 py-2 font-medium">{r.reason}</td>
                    <td className="px-3 py-2">{r.count}</td>
                  </tr>
                ))}
                {report.topReasons.length === 0 && (
                  <tr><td colSpan={3} className="px-3 py-4 text-center text-muted-foreground">No data available</td></tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card className="border shadow-sm overflow-hidden">
          <CardHeader className="pb-2"><CardTitle className="text-base">Busiest Time Slots</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead><tr className="border-b"><th className="px-3 py-2 text-left text-muted-foreground">Time</th><th className="px-3 py-2 text-left text-muted-foreground">Appointments</th><th className="px-3 py-2 text-left text-muted-foreground">Bar</th></tr></thead>
              <tbody>
                {report.busiestSlots.slice(0, 5).map((s, i) => {
                  const maxCount = Math.max(...report.busiestSlots.map((b) => b.count), 1);
                  return (
                    <tr key={i} className="border-b last:border-0">
                      <td className="px-3 py-2 font-medium">{s.time}</td>
                      <td className="px-3 py-2">{s.count}</td>
                      <td className="px-3 py-2">
                        <div className="h-2 w-24 rounded-full bg-muted"><div className="h-full rounded-full bg-dash-blue" style={{ width: `${(s.count / maxCount) * 100}%` }} /></div>
                      </td>
                    </tr>
                  );
                })}
                {report.busiestSlots.length === 0 && (
                  <tr><td colSpan={3} className="px-3 py-4 text-center text-muted-foreground">No data available</td></tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
