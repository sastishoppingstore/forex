import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/contexts/BrandingContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Mail,
  Phone,
  Globe,
} from "lucide-react";

export default function Profile() {
  const { branding } = useBranding();
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [country, setCountry] = useState(user?.country ?? "");

  const kycSteps = [
    { label: "Identity Document", status: user?.kycStatus === "verified" ? "complete" : "pending" },
    { label: "Proof of Address", status: user?.kycStatus === "verified" ? "complete" : "pending" },
    { label: "Selfie Verification", status: user?.kycStatus === "verified" ? "complete" : "pending" },
  ];

  const kycStatusIcon = () => {
    switch (user?.kycStatus) {
      case "verified":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16">
        <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <h2 className="text-xl font-semibold mb-2">Not Authenticated</h2>
        <p className="text-muted-foreground">Please login to view your profile</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and verification
        </p>
      </div>

      {/* Account Status */}
      <div className="rounded-xl border p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold"
               style={{ color: branding.primaryColor }}>
            {user.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">{user.name || "Trader"}</h2>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" />
                {user.email || "No email"}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={user.status === "active" ? "default" : "destructive"}>
                {user.status}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {user.role}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <div className="rounded-xl border p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <User className="h-4 w-4" />
          Personal Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input value={user.email ?? ""} disabled />
          </div>
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
              Phone
            </Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1-234-567-8900"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              Country
            </Label>
            <Input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="United States"
            />
          </div>
        </div>
        <button
          className="px-4 py-2 rounded-lg text-white font-medium text-sm transition-opacity hover:opacity-90"
          style={{ backgroundColor: branding.primaryColor }}
          onClick={() =>
            toast({ title: "Profile updated (demo)" })
          }
        >
          Save Changes
        </button>
      </div>

      {/* KYC Verification */}
      <div className="rounded-xl border p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4" />
            KYC Verification
          </h3>
          <div className="flex items-center gap-2">
            {kycStatusIcon()}
            <Badge
              variant={
                user.kycStatus === "verified"
                  ? "default"
                  : user.kycStatus === "rejected"
                  ? "destructive"
                  : "secondary"
              }
              className="capitalize"
            >
              {user.kycStatus}
            </Badge>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Complete identity verification to unlock full trading features.
          Verified users can deposit and withdraw without limits.
        </p>

        <div className="space-y-3">
          {kycSteps.map((step, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 rounded-lg border"
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  step.status === "complete"
                    ? "bg-green-500/10 text-green-500"
                    : "bg-yellow-500/10 text-yellow-500"
                }`}
              >
                {step.status === "complete" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{step.label}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {step.status}
                </p>
              </div>
            </div>
          ))}
        </div>

        {user.kycStatus !== "verified" && (
          <button
            className="w-full py-2.5 rounded-lg text-white font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: branding.primaryColor }}
            onClick={() =>
              toast({
                title: "KYC Upload",
                description: "Document upload would open here",
              })
            }
          >
            Start Verification
          </button>
        )}
      </div>

      {/* Security */}
      <div className="rounded-xl border p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Security Settings
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg border">
            <div>
              <p className="text-sm font-medium">Two-Factor Authentication</p>
              <p className="text-xs text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
            <Badge variant={user.twoFactorEnabled ? "default" : "outline"}>
              {user.twoFactorEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg border">
            <div>
              <p className="text-sm font-medium">Last Login</p>
              <p className="text-xs text-muted-foreground">
                {user.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleString()
                  : "Never"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
