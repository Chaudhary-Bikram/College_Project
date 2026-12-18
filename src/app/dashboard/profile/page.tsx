"use client";

import { useEffect, useState } from "react";

type ProfileData = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  identityVerificationStatus: string;
  ownerProfile?: { ownerType: string; verificationStatus: string } | null;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setProfile(d.user))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="mx-auto max-w-2xl px-4 py-10 text-sm text-ink/60">Loading profile...</div>;
  if (!profile) return <div className="mx-auto max-w-2xl px-4 py-10 text-sm text-red-600">Could not load profile.</div>;

  const isAdmin = profile.role === "ADMIN";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-2xl font-semibold">My Profile</h1>

      {isAdmin ? (
        <>
          <SectionCard title="Account details">
            <Row label="Name" value={profile.fullName} />
            <Row label="Email" value={profile.email} />
            <Row label="Phone" value={profile.phone} />
            <Row label="Role" value={profile.role} />
          </SectionCard>
          <PasswordSection />
        </>
      ) : (
        <>
          <SectionCard title="Role">
            <p className="text-sm text-ink/70">
              {profile.role}
              {profile.ownerProfile ? ` · ${profile.ownerProfile.ownerType.replace(/OWNER$/, " Owner")}` : ""}
            </p>
          </SectionCard>
          <NameSection fullName={profile.fullName} />
          <EmailSection email={profile.email} verified={profile.emailVerified} />
          <PhoneSection phone={profile.phone} verified={profile.phoneVerified} />
          <PasswordSection />
        </>
      )}
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="font-medium">{title}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-2 flex items-center justify-between text-sm first:mt-0">
      <span className="text-ink/50">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function NameSection({ fullName }: { fullName: string }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(fullName);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: value }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setMsg(data.error);
    setEditing(false);
    setMsg("Name updated.");
  };

  return (
    <SectionCard title="Full name">
      {editing ? (
        <div className="flex gap-2">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button onClick={save} disabled={loading || !value.trim()} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            Save
          </button>
          <button onClick={() => setEditing(false)} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium hover:bg-slate-200">
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-sm text-ink/80">{fullName}</p>
          <button onClick={() => setEditing(true)} className="text-sm font-medium text-primary underline">Edit</button>
        </div>
      )}
      {msg && <p className="mt-2 text-xs text-ink/60">{msg}</p>}
    </SectionCard>
  );
}

function EmailSection({ email, verified }: { email: string; verified: boolean }) {
  const [step, setStep] = useState<"idle" | "otp">("idle");
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const requestChange = async () => {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/profile/change-email/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newEmail }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setMsg(data.error);
    setStep("otp");
    setMsg(data.message);
  };

  const confirmChange = async () => {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/profile/change-email/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp }),
    });
    const data = await res.json();
    setLoading(false);
    setMsg(data.message ?? data.error);
    if (res.ok) window.location.reload();
  };

  return (
    <SectionCard title="Email address">
      <p className="text-sm text-ink/70">
        {email} {verified && <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">Verified</span>}
      </p>

      {step === "idle" ? (
        <div className="mt-3 flex gap-2">
          <input
            placeholder="New email address"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button onClick={requestChange} disabled={loading || !newEmail} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            Change
          </button>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <input
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button onClick={confirmChange} disabled={loading || otp.length !== 6} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            Confirm
          </button>
        </div>
      )}
      {msg && <p className="mt-2 text-xs text-ink/60">{msg}</p>}
    </SectionCard>
  );
}

function PhoneSection({ phone, verified }: { phone: string; verified: boolean }) {
  const [step, setStep] = useState<"idle" | "otp">("idle");
  const [newPhone, setNewPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const requestChange = async () => {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/profile/change-phone/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPhone }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setMsg(data.error);
    setStep("otp");
    setMsg(data.message);
  };

  const confirmChange = async () => {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/profile/change-phone/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp }),
    });
    const data = await res.json();
    setLoading(false);
    setMsg(data.message ?? data.error);
    if (res.ok) window.location.reload();
  };

  return (
    <SectionCard title="Phone number">
      <p className="text-sm text-ink/70">
        {phone} {verified && <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">Verified</span>}
      </p>
      <p className="mt-1 text-xs text-ink/50">Confirmation codes are sent to your registered email.</p>

      {step === "idle" ? (
        <div className="mt-3 flex gap-2">
          <input
            placeholder="New phone (98XXXXXXXX)"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button onClick={requestChange} disabled={loading || !newPhone} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            Change
          </button>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <input
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button onClick={confirmChange} disabled={loading || otp.length !== 6} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            Confirm
          </button>
        </div>
      )}
      {msg && <p className="mt-2 text-xs text-ink/60">{msg}</p>}
    </SectionCard>
  );
}

function PasswordSection() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/profile/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    setMsg(data.message ?? data.error);
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  return (
    <SectionCard title="Change password">
      <div className="space-y-2">
        <input
          type="password"
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <input
          type="password"
          placeholder="New password (min 8 characters)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <button
          onClick={submit}
          disabled={loading || !currentPassword || newPassword.length < 8}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Update password
        </button>
      </div>
      {msg && <p className="mt-2 text-xs text-ink/60">{msg}</p>}
    </SectionCard>
  );
}
