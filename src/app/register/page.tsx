"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", role: "CUSTOMER", ownerType: "HOMEOWNER" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ownerType: form.role === "OWNER" ? form.ownerType : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Registration failed");
      router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-primary/5 to-surface px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link href="/" className="font-display text-2xl font-semibold text-primary">
          GharSewa
        </Link>
        <h1 className="mt-6 font-display text-2xl font-semibold text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-ink/60">Join GharSewa as a customer or a homeowner.</p>

      <div className="mt-6 space-y-4">
        <div className="flex gap-2">
          {["CUSTOMER", "OWNER"].map((r) => (
            <button
              key={r}
              onClick={() => setForm({ ...form, role: r })}
              className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium ${
                form.role === r ? "border-primary bg-primary/10 text-primary" : "border-slate-200"
              }`}
            >
              {r === "CUSTOMER" ? "I'm a Customer" : "I'm a Homeowner / Hostel Owner"}
            </button>
          ))}
        </div>

        {form.role === "OWNER" && (
          <div>
            <p className="mb-1 text-xs text-ink/60">What are you listing?</p>
            <div className="flex gap-2">
              {[
                { key: "HOMEOWNER", label: "Homeowner (Room/Apartment/Office)" },
                { key: "HOSTELOWNER", label: "Hostel Owner (Hostel only)" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setForm({ ...form, ownerType: opt.key })}
                  className={`flex-1 rounded-md border px-3 py-2 text-xs font-medium ${
                    form.ownerType === opt.key ? "border-primary bg-primary/10 text-primary" : "border-slate-200"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <Field label="Full name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} />
        <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
        <Field
          label="Phone (98XXXXXXXX)"
          value={form.phone}
          onChange={(v) => setForm({ ...form, phone: v })}
        />
        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={submit}
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center text-sm text-ink/60">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary">
            Log in
          </Link>
        </p>
      </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink/60">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </div>
  );
}
