import { useEffect, useState } from "react";

export default function ProfileForm({ user, onSave }) {
  const [form, setForm] = useState({ name: user.name, mobile: user.mobile || "", password: "", confirmation: "" });
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => setForm((current) => ({ ...current, name: user.name, mobile: user.mobile || "" })), [user]);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = (event) => {
    event.preventDefault();
    if (form.password && (form.password.length < 6 || form.password !== form.confirmation)) {
      alert(form.password !== form.confirmation ? "Passwords do not match" : "Password must be at least 6 characters");
      return;
    }
    onSave({ name: form.name, mobile: form.mobile });
    setForm({ ...form, password: "", confirmation: "" });
    alert("Profile updated successfully");
  };

  return (
    <>
      <div className="mb-8 flex items-center gap-4">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-700 text-3xl font-semibold text-white">{user.name[0]}</span>
        <div><h3 className="text-xl font-bold">{user.name}</h3><p className="text-gray-500 dark:text-slate-400">{user.role}</p></div>
      </div>
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <div><label className="label">Full Name</label><input className="field" name="name" value={form.name} onChange={update} /></div>
        <div><label className="label">Email</label><input className="field" value={user.email} disabled /></div>
        <div><label className="label">Mobile Number</label><input className="field" name="mobile" value={form.mobile} onChange={update} /></div>
        <button type="button" className="btn-link" onClick={() => setShowPassword((value) => !value)}>Forgot / Change Password?</button>
        {showPassword && <div className="grid gap-6 sm:grid-cols-2">
          <div><label className="label">New Password</label><input type="password" className="field" name="password" value={form.password} onChange={update} /></div>
          <div><label className="label">Confirm Password</label><input type="password" className="field" name="confirmation" value={form.confirmation} onChange={update} /></div>
        </div>}
        <button className="btn-primary">Save Changes</button>
      </form>
    </>
  );
}
