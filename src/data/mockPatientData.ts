export const patientInfo = {
  name: "John Doe",
  email: "john.doe@email.com",
  phone: "+1 234 567 8900",
  dateOfBirth: "1990-05-15",
  gender: "male",
  avatar: null,
  initials: "JD",
};

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  avatar: null;
  rating: number;
  reviews: number;
  experience: string;
  patients: number;
  availableToday: boolean;
  bio: string;
}

export interface PatientBooking {
  id: number;
  code: string;
  date: string;
  time: string;
  status: "booked" | "confirmed" | "completed" | "cancelled" | "no-show";
  doctor: Pick<Doctor, "name" | "specialization" | "phone" | "email">;
  reasonForVisit: string;
  notes?: string;
  createdAt: string;
}

const today = new Date().toISOString().split("T")[0];
const twoDaysLater = new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0];
const threeDaysLater = new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0];
const fiveDaysAgo = new Date(Date.now() - 5 * 86400000).toISOString().split("T")[0];
const tenDaysAgo = new Date(Date.now() - 10 * 86400000).toISOString().split("T")[0];
const twentyDaysAgo = new Date(Date.now() - 20 * 86400000).toISOString().split("T")[0];

export const patientBookings: PatientBooking[] = [
  {
    id: 1, code: "APT-123456-001", date: twoDaysLater, time: "2:00 PM", status: "booked",
    doctor: { name: "Dr. Sarah Johnson", specialization: "Cardiology", phone: "+1 555 0100", email: "dr.sarah@clinic.com" },
    reasonForVisit: "Regular heart checkup", createdAt: today,
  },
  {
    id: 2, code: "APT-123456-002", date: threeDaysLater, time: "10:00 AM", status: "confirmed",
    doctor: { name: "Dr. Ahmed Hassan", specialization: "Dermatology", phone: "+1 555 0200", email: "dr.ahmed@clinic.com" },
    reasonForVisit: "Skin rash evaluation", createdAt: today,
  },
  {
    id: 3, code: "APT-123456-003", date: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0], time: "11:30 AM", status: "booked",
    doctor: { name: "Dr. Maria Garcia", specialization: "Pediatrics", phone: "+1 555 0300", email: "dr.maria@clinic.com" },
    reasonForVisit: "Child vaccination", createdAt: today,
  },
  {
    id: 4, code: "APT-123456-004", date: fiveDaysAgo, time: "9:00 AM", status: "completed",
    doctor: { name: "Dr. Sarah Johnson", specialization: "Cardiology", phone: "+1 555 0100", email: "dr.sarah@clinic.com" },
    reasonForVisit: "ECG Test", notes: "Results normal. Follow up in 6 months.", createdAt: twentyDaysAgo,
  },
  {
    id: 5, code: "APT-123456-005", date: tenDaysAgo, time: "3:00 PM", status: "completed",
    doctor: { name: "Dr. James Wilson", specialization: "Orthopedics", phone: "+1 555 0400", email: "dr.james@clinic.com" },
    reasonForVisit: "Knee pain assessment", notes: "Prescribed physical therapy.", createdAt: twentyDaysAgo,
  },
  {
    id: 6, code: "APT-123456-006", date: twentyDaysAgo, time: "1:00 PM", status: "cancelled",
    doctor: { name: "Dr. Lisa Chen", specialization: "Neurology", phone: "+1 555 0500", email: "dr.lisa@clinic.com" },
    reasonForVisit: "Migraine consultation", createdAt: new Date(Date.now() - 25 * 86400000).toISOString().split("T")[0],
  },
];

export const specializations = [
  { name: "General Medicine", icon: "🏥", doctorCount: 8 },
  { name: "Cardiology", icon: "❤️", doctorCount: 5 },
  { name: "Pediatrics", icon: "👶", doctorCount: 6 },
  { name: "Dermatology", icon: "💊", doctorCount: 4 },
  { name: "Orthopedics", icon: "🦴", doctorCount: 3 },
  { name: "Neurology", icon: "🧠", doctorCount: 4 },
  { name: "Gynecology", icon: "👩‍⚕️", doctorCount: 5 },
  { name: "Dentistry", icon: "🦷", doctorCount: 7 },
  { name: "Ophthalmology", icon: "👁️", doctorCount: 3 },
  { name: "Surgery", icon: "🔬", doctorCount: 4 },
  { name: "Psychiatry", icon: "🧘", doctorCount: 3 },
  { name: "ENT", icon: "👂", doctorCount: 2 },
];

export const doctors: Doctor[] = [
  { id: 1, name: "Dr. Sarah Johnson", specialization: "Cardiology", phone: "+1 555 0100", email: "dr.sarah@clinic.com", avatar: null, rating: 4.9, reviews: 142, experience: "12+ years", patients: 230, availableToday: true, bio: "Board-certified cardiologist with expertise in interventional cardiology." },
  { id: 2, name: "Dr. Ahmed Hassan", specialization: "Dermatology", phone: "+1 555 0200", email: "dr.ahmed@clinic.com", avatar: null, rating: 4.8, reviews: 98, experience: "8+ years", patients: 180, availableToday: true, bio: "Specialized in cosmetic and clinical dermatology." },
  { id: 3, name: "Dr. Maria Garcia", specialization: "Pediatrics", phone: "+1 555 0300", email: "dr.maria@clinic.com", avatar: null, rating: 4.9, reviews: 210, experience: "15+ years", patients: 350, availableToday: false, bio: "Compassionate pediatrician dedicated to children's health." },
  { id: 4, name: "Dr. James Wilson", specialization: "Orthopedics", phone: "+1 555 0400", email: "dr.james@clinic.com", avatar: null, rating: 4.7, reviews: 76, experience: "10+ years", patients: 150, availableToday: true, bio: "Expert in sports medicine and joint replacement surgery." },
  { id: 5, name: "Dr. Lisa Chen", specialization: "Neurology", phone: "+1 555 0500", email: "dr.lisa@clinic.com", avatar: null, rating: 4.8, reviews: 115, experience: "11+ years", patients: 190, availableToday: false, bio: "Specialist in headache disorders and neurological conditions." },
  { id: 6, name: "Dr. Omar Ali", specialization: "General Medicine", phone: "+1 555 0600", email: "dr.omar@clinic.com", avatar: null, rating: 4.6, reviews: 200, experience: "20+ years", patients: 500, availableToday: true, bio: "Experienced general practitioner providing comprehensive primary care." },
  { id: 7, name: "Dr. Emily Brown", specialization: "Gynecology", phone: "+1 555 0700", email: "dr.emily@clinic.com", avatar: null, rating: 4.9, reviews: 165, experience: "9+ years", patients: 210, availableToday: true, bio: "Focused on women's health and reproductive medicine." },
  { id: 8, name: "Dr. David Kim", specialization: "Dentistry", phone: "+1 555 0800", email: "dr.david@clinic.com", avatar: null, rating: 4.7, reviews: 88, experience: "7+ years", patients: 160, availableToday: false, bio: "Cosmetic and restorative dentistry specialist." },
];

export const availableSlots = [
  { time: "09:00", display: "9:00 AM", period: "morning" },
  { time: "09:30", display: "9:30 AM", period: "morning" },
  { time: "10:00", display: "10:00 AM", period: "morning" },
  { time: "10:30", display: "10:30 AM", period: "morning" },
  { time: "11:00", display: "11:00 AM", period: "morning" },
  { time: "11:30", display: "11:30 AM", period: "morning" },
  { time: "12:30", display: "12:30 PM", period: "afternoon" },
  { time: "13:00", display: "1:00 PM", period: "afternoon" },
  { time: "13:30", display: "1:30 PM", period: "afternoon" },
  { time: "14:00", display: "2:00 PM", period: "afternoon" },
  { time: "14:30", display: "2:30 PM", period: "afternoon" },
  { time: "15:00", display: "3:00 PM", period: "afternoon" },
  { time: "15:30", display: "3:30 PM", period: "afternoon" },
  { time: "16:00", display: "4:00 PM", period: "afternoon" },
  { time: "16:30", display: "4:30 PM", period: "afternoon" },
];

// Randomly mark some as booked for mock
export const getAvailableSlotsForDate = (date: string) => {
  const bookedIndices = [2, 5, 8, 11]; // mock booked slots
  return availableSlots.map((slot, i) => ({
    ...slot,
    available: !bookedIndices.includes(i),
  }));
};

export const patientStatusColors: Record<string, string> = {
  booked: "bg-patient/10 text-patient border-patient/20",
  confirmed: "bg-dash-teal/10 text-dash-teal border-dash-teal/20",
  completed: "bg-dash-green/10 text-dash-green border-dash-green/20",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  "no-show": "bg-muted text-muted-foreground border-border",
};

export const patientStatusBorderColors: Record<string, string> = {
  booked: "border-l-patient",
  confirmed: "border-l-dash-teal",
  completed: "border-l-dash-green",
  cancelled: "border-l-destructive",
  "no-show": "border-l-muted-foreground",
};

export const healthTips = [
  { icon: "💧", title: "Stay Hydrated", desc: "Drink at least 8 glasses of water daily for optimal health." },
  { icon: "🏃", title: "Stay Active", desc: "30 minutes of moderate exercise daily can boost your mood and energy." },
  { icon: "😴", title: "Quality Sleep", desc: "Aim for 7-9 hours of sleep each night for better health." },
  { icon: "🥗", title: "Eat Well", desc: "Include fruits and vegetables in every meal for essential nutrients." },
  { icon: "🧘", title: "Manage Stress", desc: "Practice deep breathing or meditation for 10 minutes daily." },
];
