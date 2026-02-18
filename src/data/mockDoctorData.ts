export const doctorInfo = {
  name: "Dr. Sarah Johnson",
  specialization: "Cardiology",
  email: "dr.sarah@clinic.com",
  avatar: null,
  initials: "SJ",
};

export interface Patient {
  name: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
}

export interface Appointment {
  id: number;
  code: string;
  time: string;
  date: string;
  status: "completed" | "confirmed" | "booked" | "cancelled" | "no-show";
  patient: Patient;
  reason: string;
  notes?: string;
}

export interface BlockedTime {
  id: number;
  date: string;
  type: "full-day" | "specific";
  startTime?: string;
  endTime?: string;
  reason?: string;
}

const today = new Date().toISOString().split("T")[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

export const appointments: Appointment[] = [
  {
    id: 1, code: "APT-001", time: "09:00 AM", date: today, status: "completed",
    patient: { name: "John Doe", email: "john@email.com", phone: "+1234567890", gender: "male", dateOfBirth: "1990-05-15", address: "123 Main St" },
    reason: "General checkup",
  },
  {
    id: 2, code: "APT-002", time: "09:30 AM", date: today, status: "completed",
    patient: { name: "Emily Clark", email: "emily@email.com", phone: "+1234567891", gender: "female", dateOfBirth: "1988-02-20", address: "456 Elm St" },
    reason: "Blood pressure follow-up",
  },
  {
    id: 3, code: "APT-003", time: "10:00 AM", date: today, status: "completed",
    patient: { name: "Robert Wilson", email: "robert@email.com", phone: "+1234567892", gender: "male", dateOfBirth: "1975-11-08", address: "789 Oak Ave" },
    reason: "Chest pain evaluation",
  },
  {
    id: 4, code: "APT-004", time: "11:00 AM", date: today, status: "confirmed",
    patient: { name: "Jane Smith", email: "jane@email.com", phone: "+0987654321", gender: "female", dateOfBirth: "1985-08-22", address: "456 Oak Ave" },
    reason: "Follow-up visit",
  },
  {
    id: 5, code: "APT-005", time: "11:30 AM", date: today, status: "booked",
    patient: { name: "Michael Brown", email: "michael@email.com", phone: "+1122334455", gender: "male", dateOfBirth: "1992-03-10", address: "789 Pine Rd" },
    reason: "ECG Test",
  },
  {
    id: 6, code: "APT-006", time: "01:00 PM", date: today, status: "booked",
    patient: { name: "Sarah Davis", email: "sarah.d@email.com", phone: "+1567890123", gender: "female", dateOfBirth: "1995-07-30", address: "321 Maple Dr" },
    reason: "Heart palpitations",
  },
  {
    id: 7, code: "APT-007", time: "02:30 PM", date: today, status: "booked",
    patient: { name: "David Lee", email: "david@email.com", phone: "+1654321098", gender: "male", dateOfBirth: "1980-12-05", address: "654 Birch Ln" },
    reason: "Stress test",
  },
  {
    id: 8, code: "APT-008", time: "03:00 PM", date: today, status: "cancelled",
    patient: { name: "Anna Martinez", email: "anna@email.com", phone: "+1789012345", gender: "female", dateOfBirth: "1993-09-18", address: "987 Cedar Way" },
    reason: "Annual physical",
  },
  // Tomorrow
  {
    id: 9, code: "APT-009", time: "09:00 AM", date: tomorrow, status: "booked",
    patient: { name: "Chris Taylor", email: "chris@email.com", phone: "+1234509876", gender: "male", dateOfBirth: "1987-04-25", address: "111 Walnut St" },
    reason: "Cholesterol check",
  },
  {
    id: 10, code: "APT-010", time: "10:30 AM", date: tomorrow, status: "confirmed",
    patient: { name: "Lisa Anderson", email: "lisa@email.com", phone: "+1098765432", gender: "female", dateOfBirth: "1991-01-14", address: "222 Spruce Ave" },
    reason: "Blood work review",
  },
];

export const blockedTimes: BlockedTime[] = [
  { id: 1, date: nextWeek, type: "full-day", reason: "Conference" },
  { id: 2, date: tomorrow, type: "specific", startTime: "02:00 PM", endTime: "04:00 PM", reason: "Training" },
  { id: 3, date: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0], type: "full-day", reason: "Vacation" },
];

export const dashboardStats = {
  todayAppointments: 8,
  todayCompleted: 3,
  todayRemaining: 5,
  thisWeek: 42,
  thisMonth: 156,
  totalPatients: 89,
  nextAppointment: { time: "2:30 PM", patient: "David Lee" },
};

export const reportData = {
  totalAppointments: 156,
  totalTrend: 12,
  completed: 120,
  completedPercent: 77,
  cancelled: 18,
  cancelledPercent: 12,
  uniquePatients: 89,
  topReasons: [
    { reason: "General Checkup", count: 45, percent: 29 },
    { reason: "Follow-up Visit", count: 32, percent: 21 },
    { reason: "Blood Pressure", count: 28, percent: 18 },
    { reason: "ECG Test", count: 22, percent: 14 },
    { reason: "Chest Pain", count: 15, percent: 10 },
  ],
  busiestSlots: [
    { time: "09:00 AM", count: 35 },
    { time: "10:00 AM", count: 30 },
    { time: "11:00 AM", count: 28 },
    { time: "02:00 PM", count: 25 },
    { time: "03:00 PM", count: 20 },
    { time: "01:00 PM", count: 18 },
  ],
  chartData: [
    { date: "Mon", total: 8, completed: 6 },
    { date: "Tue", total: 7, completed: 5 },
    { date: "Wed", total: 9, completed: 8 },
    { date: "Thu", total: 6, completed: 4 },
    { date: "Fri", total: 10, completed: 9 },
    { date: "Sat", total: 4, completed: 3 },
    { date: "Sun", total: 2, completed: 1 },
  ],
  statusDistribution: [
    { name: "Completed", value: 120, color: "hsl(160, 84%, 39%)" },
    { name: "Cancelled", value: 18, color: "hsl(0, 84%, 60%)" },
    { name: "Booked", value: 12, color: "hsl(217, 91%, 60%)" },
    { name: "No Show", value: 6, color: "hsl(220, 10%, 50%)" },
  ],
};

export const statusColors: Record<string, string> = {
  completed: "bg-dash-green/10 text-dash-green border-dash-green/20",
  confirmed: "bg-dash-teal/10 text-dash-teal border-dash-teal/20",
  booked: "bg-dash-blue/10 text-dash-blue border-dash-blue/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  "no-show": "bg-muted text-muted-foreground border-border",
};

export const statusDotColors: Record<string, string> = {
  completed: "bg-dash-green",
  confirmed: "bg-dash-teal",
  booked: "bg-dash-blue",
  cancelled: "bg-destructive",
  "no-show": "bg-muted-foreground",
};
