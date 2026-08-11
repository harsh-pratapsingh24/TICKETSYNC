import { useMemo, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import Badge from "../components/Badge";
import PageHeader from "../components/PageHeader";
import ProfileForm from "../components/ProfileForm";
import StatCard from "../components/StatCard";
import { useDemo } from "../context/DemoContext";
import { useDashboardUser } from "../hooks/useDashboardUser";

const tabs = [{ id: "assigned", label: "Dashboard" }, { id: "update", label: "Update Status" }, { id: "profile", label: "Profile" }];

export default function StaffDashboard() {
  const { requests, users, updateRequest, updateUser } = useDemo();
  const dashboardUser = useDashboardUser(users.staff, "Staff");
  const [tab, setTab] = useState("assigned");
  const [priority, setPriority] = useState("all");
  const [sla, setSla] = useState("all");
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [recent, setRecent] = useState([]);
  const assigned = useMemo(() => requests.filter((request) => request.assignedTo === users.staff.id), [requests, users.staff.id]);
  const filtered = assigned.filter((request) => (priority === "all" || request.priority === priority) && (sla === "all" || request.slaStatus === sla));
  const selected = assigned.find((request) => request.id === selectedId);

  const openUpdate = (request) => { setSelectedId(request.id); setStatus(""); setNotes(""); setTab("update"); };
  const searchRequest = () => {
    const request = assigned.find((item) => item.reqId.toLowerCase() === search.trim().toLowerCase());
    if (!request) return alert("Request not found");
    openUpdate(request);
  };
  const submit = (event) => {
    event.preventDefault();
    updateRequest(selected.id, { status, resolutionNotes: notes, slaStatus: status === "Resolved" ? "Within" : selected.slaStatus });
    setRecent((current) => [{ reqId: selected.reqId, status, time: new Date().toLocaleString() }, ...current].slice(0, 8));
    setSelectedId(""); setStatus(""); setNotes("");
  };

  return (
    <AppLayout user={dashboardUser} tabs={tabs} activeTab={tab} onTabChange={setTab}>
      {tab === "assigned" && <>
        <PageHeader title="Assigned Requests" subtitle="Requests assigned to you, sorted by urgency" />
        <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Assigned" value={filtered.length} icon="▤" />
          <StatCard label="Pending" value={filtered.filter((r) => r.status === "Open").length} icon="◷" tone="orange" />
          <StatCard label="In Progress" value={filtered.filter((r) => r.status === "In Progress").length} icon="↻" />
          <StatCard label="Breached SLA" value={filtered.filter((r) => r.slaStatus === "Breached").length} icon="!" tone="red" />
        </div>
        <div className="card mb-6 flex flex-wrap items-center gap-4">
          <label className="text-sm font-medium">Filter by Priority:</label>
          <select className="field w-auto" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="all">All Priorities</option>{["High", "Medium", "Low"].map((item) => <option key={item}>{item}</option>)}</select>
          <select className="field w-auto" value={sla} onChange={(e) => setSla(e.target.value)}><option value="all">All SLA Status</option>{["Breached", "Near Breach", "Within"].map((item) => <option key={item}>{item}</option>)}</select>
        </div>
        <div className="table-wrap"><table className="data-table"><thead><tr>{["Request ID", "Title", "Category", "Priority", "Status", "SLA Status", "Deadline", "Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead>
          <tbody>{filtered.map((request) => <tr key={request.id}><td>{request.reqId}</td><td>{request.title}</td><td>{request.category}</td><td><Badge>{request.priority}</Badge></td><td><Badge>{request.status}</Badge></td><td><Badge>{request.slaStatus}</Badge></td><td>{new Date(request.deadline).toLocaleString()}</td><td><button className="btn-link" onClick={() => openUpdate(request)}>Update</button></td></tr>)}</tbody></table></div>
      </>}

      {tab === "update" && <>
        <PageHeader title="Update Status" subtitle="Update progress and status of assigned requests" />
        <div className="mb-6 max-w-2xl"><label className="label">Search by Request ID</label><div className="flex gap-2"><input className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Enter Request ID (e.g., REQ001)" /><button className="btn-primary" onClick={searchRequest}>Search</button></div></div>
        <section className="card mb-6"><h3 className="mb-4 text-lg font-semibold">Recent Updates</h3>{recent.length ? recent.map((item) => <p key={`${item.reqId}-${item.time}`} className="border-b border-gray-200 py-2 text-sm dark:border-slate-700">Request <b>{item.reqId}</b> → <b>{item.status}</b> <small className="block text-gray-500">{item.time}</small></p>) : <p className="text-gray-500">No updates yet</p>}</section>
        {selected && <form onSubmit={submit} className="card">
          <h3 className="mb-4 text-lg font-semibold">Request Details</h3>
          <div className="mb-6 grid gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-3 dark:bg-slate-900">
            {[["Request ID", selected.reqId], ["Category", selected.category], ["Priority", selected.priority], ["Current Status", selected.status], ["SLA Status", selected.slaStatus], ["Deadline", new Date(selected.deadline).toLocaleString()]].map(([label, value]) => <div key={label}><p className="text-xs font-semibold uppercase text-gray-500">{label}</p><p className="mt-1 text-sm">{value}</p></div>)}
          </div>
          <h4 className="font-semibold">{selected.title}</h4><p className="mb-6 text-sm text-gray-600 dark:text-slate-300">{selected.description}</p>
          <div className="space-y-5"><div><label className="label">Change Status *</label><select className="field" value={status} onChange={(e) => setStatus(e.target.value)} required><option value="">Select new status</option>{["In Progress", "Waiting", "Resolved"].map((item) => <option key={item}>{item}</option>)}</select></div>
          <div><label className="label">Resolution Notes</label><textarea className="field min-h-28" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          <button className="btn-primary">Save Update</button></div>
        </form>}
      </>}
      {tab === "profile" && <><PageHeader title="Profile" subtitle="Manage your account information" /><ProfileForm user={dashboardUser} onSave={(changes) => updateUser("staff", changes)} /></>}
    </AppLayout>
  );
}
