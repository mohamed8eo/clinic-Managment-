import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { storage, type User } from "@/lib/storage";
import { Loader2, AlertCircle } from "lucide-react";
import { authService } from "@/lib/auth.service";
import { patientService, type PatientProfile } from "@/lib/patient.service";
import axios from "axios";

type Tab = "profile" | "security" | "notifications" | "privacy";

const PatientSettings = () => {
  const [tab, setTab] = useState<Tab>("profile");
  const [user, setUser] = useState<User | null>(null);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [notifs, setNotifs] = useState({
    emailReminders: true,
    emailConfirmations: true,
    emailDoctorUpdates: false,
    emailNewsletter: false,
    smsReminders: true,
    smsUrgent: true,
    timing: "24",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const profileData = await patientService.getProfile();
        
        let dobString = "";
        if (profileData.dateOfBirth) {
          const date = new Date(profileData.dateOfBirth);
          if (!isNaN(date.getTime())) {
            dobString = date.toISOString().split("T")[0];
          }
        }
        
        setProfile({
          name: profileData.fullName || "",
          email: profileData.email || "",
          phone: profileData.phone || "",
          dob: dobString,
          gender: profileData.gender || "",
          address: profileData.address || "",
        });
        setProfilePicture(profileData.profilePicture || null);
        const userData: User = {
          id: profileData.id,
          email: profileData.email,
          fullName: profileData.fullName,
          role: "patient",
          phone: profileData.phone,
          dateOfBirth: dobString,
          gender: profileData.gender,
          address: profileData.address,
        };
        setUser(userData);
        storage.setUser(userData);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to load profile. Please try again.");
        const userData = storage.getUser();
        if (userData) {
          setUser(userData);
          setProfile({
            name: userData.fullName || "",
            email: userData.email || "",
            phone: userData.phone || "",
            dob: userData.dateOfBirth || "",
            gender: userData.gender || "",
            address: userData.address || "",
          });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const tabs: { key: Tab; label: string }[] = [
    { key: "profile", label: "Profile" },
    { key: "security", label: "Security" },
    { key: "notifications", label: "Notifications" },
    { key: "privacy", label: "Privacy" },
  ];

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const response = await patientService.updateProfile({
        fullName: profile.name,
        phone: profile.phone,
        dateOfBirth: profile.dob,
        gender: profile.gender,
        address: profile.address,
      });
      
      const updatedUser: User = {
        ...user!,
        fullName: response.profile.fullName,
        phone: response.profile.phone,
        dateOfBirth: response.profile.dateOfBirth,
        gender: response.profile.gender,
        address: response.profile.address,
      };
      
      storage.setUser(updatedUser);
      setUser(updatedUser);
      toast({ title: "Settings saved", description: "Your profile has been updated successfully." });
    } catch (err) {
      console.error("Failed to save profile:", err);
      let message = "Failed to save settings.";
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        message = err.response.data.message;
      }
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = () => {
    toast({ title: "Preferences saved", description: "Your notification preferences have been updated." });
  };

  const handleLogout = () => {
    authService.logout();
  };

  const getInitials = () => {
    if (!profile.name) return "P";
    return profile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 animate-spin text-patient" />
        <span className="ml-2 text-muted-foreground">Loading profile...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex gap-1 border-b border-border">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
              tab === t.key ? "border-patient text-patient" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {tab === "profile" && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-4 mb-6">
              {profilePicture ? (
                <img 
                  src={profilePicture} 
                  alt={profile.name} 
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-patient/10 text-patient flex items-center justify-center text-2xl font-bold">
                  {getInitials()}
                </div>
              )}
              <div>
                <p className="font-semibold text-foreground">{profile.name || "Patient"}</p>
                <p className="text-sm text-muted-foreground">{user?.role === "patient" ? "Patient Account" : "Doctor Account"}</p>
                <Button variant="outline" size="sm" className="mt-1">Change Photo</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Full Name</label>
                <Input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Email</label>
                <Input value={profile.email} readOnly className="mt-1 bg-muted" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Phone</label>
                <Input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Date of Birth</label>
                <Input type="date" value={profile.dob} onChange={e => setProfile({ ...profile, dob: e.target.value })} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Gender</label>
                <div className="flex gap-2 mt-1">
                  {["male", "female", "other"].map(g => (
                    <button
                      key={g}
                      onClick={() => setProfile({ ...profile, gender: g })}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        profile.gender === g ? "bg-patient text-white" : "border border-border text-foreground hover:bg-muted"
                      }`}
                    >
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground">Address</label>
              <textarea
                value={profile.address}
                onChange={e => setProfile({ ...profile, address: e.target.value })}
                className="mt-1 w-full border border-border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-patient/30 focus:border-patient bg-background resize-none"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <Button onClick={handleSaveProfile} disabled={saving} className="bg-patient hover:bg-patient/90">
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "security" && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 space-y-6">
            <div>
              <h3 className="font-semibold text-foreground mb-4">Change Password</h3>
              <div className="space-y-3 max-w-md">
                <div>
                  <label className="text-sm font-medium text-foreground">Current Password</label>
                  <Input type="password" className="mt-1" placeholder="Enter current password" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">New Password</label>
                  <Input type="password" className="mt-1" placeholder="Enter new password" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Confirm New Password</label>
                  <Input type="password" className="mt-1" placeholder="Confirm new password" />
                </div>
                <Button className="bg-patient hover:bg-patient/90">Update Password</Button>
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                </div>
                <Switch />
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <h4 className="font-medium text-destructive mb-2">Sign Out</h4>
              <p className="text-sm text-muted-foreground mb-3">Sign out from your account on this device</p>
              <Button variant="outline" onClick={handleLogout}>Sign Out</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "notifications" && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 space-y-6">
            <div>
              <h3 className="font-semibold text-foreground mb-4">Email Notifications</h3>
              <div className="space-y-3">
                {[
                  { key: "emailReminders" as const, label: "Appointment reminders" },
                  { key: "emailConfirmations" as const, label: "Booking confirmations" },
                  { key: "emailDoctorUpdates" as const, label: "Doctor updates" },
                  { key: "emailNewsletter" as const, label: "Health tips newsletter" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{item.label}</span>
                    <Switch checked={notifs[item.key]} onCheckedChange={v => setNotifs({ ...notifs, [item.key]: v })} />
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <h3 className="font-semibold text-foreground mb-4">SMS Notifications</h3>
              <div className="space-y-3">
                {[
                  { key: "smsReminders" as const, label: "Appointment reminders" },
                  { key: "smsUrgent" as const, label: "Urgent updates" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{item.label}</span>
                    <Switch checked={notifs[item.key]} onCheckedChange={v => setNotifs({ ...notifs, [item.key]: v })} />
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <label className="text-sm font-medium text-foreground">Remind me before</label>
              <select value={notifs.timing} onChange={e => setNotifs({ ...notifs, timing: e.target.value })} className="mt-1 block w-48 text-sm border border-border rounded-lg px-3 py-2 bg-background">
                <option value="24">24 hours</option>
                <option value="12">12 hours</option>
                <option value="2">2 hours</option>
              </select>
            </div>
            <Button onClick={handleSaveNotifications} className="bg-patient hover:bg-patient/90">Save Preferences</Button>
          </CardContent>
        </Card>
      )}

      {tab === "privacy" && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-6 space-y-6">
            <div>
              <h3 className="font-semibold text-foreground mb-2">Data Sharing</h3>
              <p className="text-sm text-muted-foreground mb-3">Control how your data is shared with healthcare providers</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Share medical history with new doctors</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Allow anonymous data for research</span>
                  <Switch />
                </div>
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <h3 className="font-semibold text-destructive mb-2">Danger Zone</h3>
              <p className="text-sm text-muted-foreground mb-3">Permanently delete your account and all associated data</p>
              <Button variant="destructive">Delete Account</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PatientSettings;
