import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { doctorInfo } from "@/data/mockDoctorData";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();

  return (
    <div className="max-w-2xl space-y-6">
      <Card className="border shadow-sm">
        <CardHeader><CardTitle className="text-lg">Profile Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Full Name</label>
            <Input defaultValue={doctorInfo.name} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Email</label>
            <Input defaultValue={doctorInfo.email} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Specialization</label>
            <Input defaultValue={doctorInfo.specialization} />
          </div>
          <Button className="bg-dash-green hover:bg-dash-green/90"
            onClick={() => toast({ title: "✅ Settings saved" })}>
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardHeader><CardTitle className="text-lg">Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Current Password</label>
            <Input type="password" placeholder="Enter current password" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">New Password</label>
            <Input type="password" placeholder="Enter new password" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Confirm New Password</label>
            <Input type="password" placeholder="Confirm new password" />
          </div>
          <Button className="bg-dash-green hover:bg-dash-green/90"
            onClick={() => toast({ title: "✅ Password updated" })}>
            Update Password
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
