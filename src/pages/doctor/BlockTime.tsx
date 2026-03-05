import { useState, useEffect } from "react";
import { Trash2, Calendar as CalIcon, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { doctorService, BlockedTime } from "@/lib/doctor.service";

const timeOptions = Array.from({ length: 16 }, (_, i) => {
  const hour24 = Math.floor(i / 2) + 9; // 09..16
  const min = i % 2 === 0 ? "00" : "30";
  const value = `${hour24.toString().padStart(2, "0")}:${min}`; // HH:mm for backend
  const ampm = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 > 12 ? hour24 - 12 : hour24 === 0 ? 12 : hour24;
  const label = `${hour12}:${min} ${ampm}`;
  return { value, label };
});

const reasonChips = ["Vacation", "Conference", "Training", "Personal", "Holiday"];

export default function BlockTimePage() {
  const [blockType, setBlockType] = useState<"full-day" | "specific">("full-day");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [reason, setReason] = useState("");
  const [filter, setFilter] = useState<"upcoming" | "all">("upcoming");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchBlockedTimes();
  }, []);

  const fetchBlockedTimes = async () => {
    setLoading(true);
    try {
      const data = await doctorService.getBlockedTimes();
      setBlockedTimes(data.blockedTimes);
    } catch (error) {
      toast({ title: "Failed to load blocked times", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!date) { toast({ title: "Please select a date", variant: "destructive" }); return; }
    if (blockType === "specific" && (!startTime || !endTime)) { toast({ title: "Please select time range", variant: "destructive" }); return; }
    if (blockType === "specific" && startTime && endTime && startTime >= endTime) {
      toast({ title: "Start time must be before end time", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await doctorService.blockTime({
        date,
        startTime: blockType === "specific" ? startTime : undefined,
        endTime: blockType === "specific" ? endTime : undefined,
        isFullDay: blockType === "full-day",
        reason: reason || undefined,
      });
      toast({ title: "Time blocked successfully" });
      setDate("");
      setStartTime("");
      setEndTime("");
      setReason("");
      fetchBlockedTimes();
    } catch (err: unknown) {
      let message = "Failed to block time";
      if (typeof err === "object" && err && "response" in err) {
        const anyErr = err as any;
        message = anyErr?.response?.data?.message || message;
      }
      toast({ title: message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnblock = async (id: number) => {
    try {
      await doctorService.unblockTime(id);
      toast({ title: "Time unblocked" });
      setConfirmId(null);
      fetchBlockedTimes();
    } catch {
      toast({ title: "Failed to unblock time", variant: "destructive" });
    }
  };

  const filteredBlocked = filter === "upcoming"
    ? blockedTimes.filter((b) => b.blocked_date >= todayStr)
    : blockedTimes;

  const formatTime = (time: string | null) => {
    if (!time) return "";
    const [h, m] = time.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${h12}:${m} ${ampm}`;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="border shadow-sm">
        <CardHeader><CardTitle className="text-lg">Block Time Slot</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Date</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={todayStr} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Block Type</label>
            <div className="flex gap-2">
              {(["full-day", "specific"] as const).map((t) => (
                <Button key={t} variant={blockType === t ? "default" : "outline"} size="sm"
                  className={cn(blockType === t && "bg-dash-green hover:bg-dash-green/90")}
                  onClick={() => setBlockType(t)}>
                  {t === "full-day" ? "Full Day" : "Specific Time"}
                </Button>
              ))}
            </div>
          </div>

          {blockType === "specific" && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Start Time</label>
                <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={startTime} onChange={(e) => setStartTime(e.target.value)}>
                  <option value="">Select</option>
                  {timeOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">End Time</label>
                <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={endTime} onChange={(e) => setEndTime(e.target.value)}>
                  <option value="">Select</option>
                  {timeOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </motion.div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">Reason (optional)</label>
            <Input placeholder="e.g., Conference, Vacation, Personal" value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="mt-2 flex flex-wrap gap-2">
              {reasonChips.map((chip) => (
                <button key={chip} onClick={() => setReason(chip)}
                  className={cn("rounded-full border px-3 py-1 text-xs transition-colors", reason === chip ? "bg-dash-green text-white border-dash-green" : "hover:bg-muted")}>
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <Button className="w-full bg-dash-green hover:bg-dash-green/90" onClick={handleSubmit} disabled={submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Block This Time
          </Button>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Blocked Schedule</CardTitle>
          <div className="flex gap-2">
            {(["upcoming", "all"] as const).map((f) => (
              <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm"
                className={cn("text-xs", filter === f && "bg-dash-green hover:bg-dash-green/90")}
                onClick={() => setFilter(f)}>
                {f === "upcoming" ? "Upcoming" : "All"}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredBlocked.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <CalIcon className="h-12 w-12" />
              <p>No blocked times scheduled</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBlocked.map((bt) => (
                <div key={bt.id} className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/30">
                  <div>
                    <p className="text-sm font-medium">
                      {new Date(bt.blocked_date).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {bt.is_full_day ? "Full Day" : `${formatTime(bt.start_time)} - ${formatTime(bt.end_time)}`}
                    </p>
                    {bt.reason && (
                      <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-xs">{bt.reason}</span>
                    )}
                  </div>
                  <div>
                    {confirmId === bt.id ? (
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost" className="text-xs" onClick={() => setConfirmId(null)}>Cancel</Button>
                        <Button size="sm" variant="destructive" className="text-xs" onClick={() => handleUnblock(bt.id)}>
                          Yes, Unblock
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirmId(bt.id)}>
                        <Trash2 className="mr-1 h-3.5 w-3.5" /> Unblock
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
