import { useState } from "react";
import { TrendingUp, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { reportData } from "@/data/mockDoctorData";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { motion } from "framer-motion";

type Period = "today" | "week" | "month" | "year";

export default function Reports() {
  const [period, setPeriod] = useState<Period>("month");

  const statCards = [
    { label: "Total Appointments", value: reportData.totalAppointments, trend: `+${reportData.totalTrend}%` },
    { label: "Completed", value: reportData.completed, percent: reportData.completedPercent },
    { label: "Cancelled", value: reportData.cancelled, percent: reportData.cancelledPercent },
    { label: "Unique Patients", value: reportData.uniquePatients },
  ];

  return (
    <div className="space-y-6">
      {/* Period Selector + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["today", "week", "month", "year"] as Period[]).map((p) => (
            <Button key={p} variant="ghost" size="sm"
              className={cn(period === p && "border-b-2 border-dash-green text-dash-green rounded-none")}
              onClick={() => setPeriod(p)}>
              {p === "today" ? "Today" : p === "week" ? "This Week" : p === "month" ? "This Month" : "This Year"}
            </Button>
          ))}
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="h-4 w-4" /> Export Report
        </Button>
      </div>

      {/* Stat Cards */}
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

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-base">Appointments Over Time</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={reportData.chartData}>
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
                <Pie data={reportData.statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                  {reportData.statusDistribution.map((entry, i) => (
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

      {/* Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border shadow-sm overflow-hidden">
          <CardHeader className="pb-2"><CardTitle className="text-base">Top Reasons for Visit</CardTitle></CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead><tr className="border-b"><th className="px-3 py-2 text-left text-muted-foreground">Rank</th><th className="px-3 py-2 text-left text-muted-foreground">Reason</th><th className="px-3 py-2 text-left text-muted-foreground">Count</th><th className="px-3 py-2 text-left text-muted-foreground">%</th></tr></thead>
              <tbody>
                {reportData.topReasons.map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="px-3 py-2">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</td>
                    <td className="px-3 py-2 font-medium">{r.reason}</td>
                    <td className="px-3 py-2">{r.count}</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 rounded-full bg-muted"><div className="h-full rounded-full bg-dash-green" style={{ width: `${r.percent}%` }} /></div>
                        <span className="text-xs text-muted-foreground">{r.percent}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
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
                {reportData.busiestSlots.map((s, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="px-3 py-2 font-medium">{s.time}</td>
                    <td className="px-3 py-2">{s.count}</td>
                    <td className="px-3 py-2">
                      <div className="h-2 w-24 rounded-full bg-muted"><div className="h-full rounded-full bg-dash-blue" style={{ width: `${(s.count / 35) * 100}%` }} /></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
