"use client";

import { useEffect, useState } from "react";

type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  ownerProfile?: { ownerType: string; verificationStatus: string } | null;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const resetPassword = async (id: string) => {
    if (!confirm("Reset this user's password? A new temporary password will be emailed to them.")) return;
    await fetch(`/api/admin/users/${id}/reset-password`, { method: "POST" });
    alert("Password reset and emailed.");
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Delete this user permanently?")) return;
    await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Manage Users</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
        >
          + Create User
        </button>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-ink/60">Loading users...</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-ink/50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone}</td>
                  <td className="px-4 py-3">
                    {u.role}
                    {u.ownerProfile ? ` (${u.ownerProfile.ownerType})` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setEditing(u)} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium hover:bg-slate-200">
                        Edit
                      </button>
                      <button onClick={() => resetPassword(u.id)} className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 hover:bg-amber-200">
                        Reset Password
                      </button>
                      <button onClick={() => deleteUser(u.id)} className="rounded-md bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-200">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} onCreated={load} />}
      {editing && <EditUserModal user={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="text-ink/50 hover:text-ink">✕</button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function CreateUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", role: "CUSTOMER", ownerType: "HOMEOWNER" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        ownerType: form.role === "OWNER" ? form.ownerType : undefined,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Failed to create user");
    onCreated();
    onClose();
  };

  return (
    <Modal title="Create user" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Full name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} />
        <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
        <Field label="Phone (98XXXXXXXX)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <div>
          <label className="mb-1 block text-xs text-ink/60">Role</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm">
            <option value="CUSTOMER">Customer</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
        {form.role === "OWNER" && (
          <div>
            <label className="mb-1 block text-xs text-ink/60">Owner type</label>
            <select value={form.ownerType} onChange={(e) => setForm({ ...form, ownerType: e.target.value })} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm">
              <option value="HOMEOWNER">Homeowner</option>
              <option value="HOSTELOWNER">Hostel Owner</option>
            </select>
          </div>
        )}
        <p className="text-xs text-ink/50">A system-generated password will be emailed to the user.</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          onClick={submit}
          disabled={loading || !form.fullName || !form.email || !form.phone}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create user"}
        </button>
      </div>
    </Modal>
  );
}

function EditUserModal({ user, onClose, onSaved }: { user: AdminUser; onClose: () => void; onSaved: () => void }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, phone }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Failed to update user");
    onSaved();
    onClose();
  };

  return (
    <Modal title="Edit user" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Full name" value={fullName} onChange={setFullName} />
        <Field label="Email" value={email} onChange={setEmail} />
        <Field label="Phone" value={phone} onChange={setPhone} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button onClick={submit} disabled={loading} className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
          {loading ? "Saving..." : "Save changes"}
        </button>
      </div>
    </Modal>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-ink/60">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm" />
    </div>
  );
}
