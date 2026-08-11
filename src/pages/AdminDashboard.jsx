import { useMemo, useState } from "react";
import AppLayout from "../layouts/AppLayout";
import Badge from "../components/Badge";
import PageHeader from "../components/PageHeader";
import ProfileForm from "../components/ProfileForm";
import StatCard from "../components/StatCard";
import { useDemo } from "../context/DemoContext";
import { useDashboardUser } from "../hooks/useDashboardUser";

const tabs = [
  { id: "analytics", label: "Analytics" }, { id: "allRequests", label: "All Requests" },
  { id: "breached", label: "Breached Requests" }, { id: "slaRules", label: "SLA Management" },
  { id: "staffPerformance", label: "Staff Performance" }, { id: "profile", label: "Profile" },
];
const emptyRule = { category: "", priority: "", allowedTime: "", warningThreshold: "" };

export default function AdminDashboard() {
  const { requests, users, staff, rules, updateRequest, updateUser, saveRule } = useDemo();
  const dashboardUser = useDashboardUser(users.admin, "Admin");
  const [tab, setTab] = useState("analytics");
  const [filters, setFilters] = useState({ category: "all", sla: "all", staff: "all" });
  const [selectedId, setSelectedId] = useState("");
  const [rule, setRule] = useState(emptyRule);
  const selected = requests.find((request) => request.id === selectedId);
  const breached = requests.filter((request) => request.slaStatus === "Breached");
  const resolved = requests.filter((request) => request.status === "Resolved");
  const averageHours = resolved.length ? Math.round(resolved.reduce((sum, request) => sum + (new Date(request.updatedAt) - new Date(request.createdAt)) / 3_600_000, 0) / resolved.length) : 0;
  const activeStaff = new Set(requests.map((request) => request.assignedTo).filter(Boolean)).size;
  const filtered = useMemo(() => requests.filter((request) =>
    (filters.category === "all" || request.category === filters.category) &&
    (filters.sla === "all" || request.slaStatus === filters.sla) &&
    (filters.staff === "all" || (filters.staff === "unassigned" ? !request.assignedTo : request.assignedTo === filters.staff))
  ), [requests, filters]);
  const statuses = ["Open", "In Progress", "Waiting", "Resolved"].map((status) => ({ status, count: requests.filter((request) => request.status === status).length }));
  const priorities = ["High", "Medium", "Low"].map((priority) => ({ priority, count: requests.filter((request) => request.priority === priority).length }));

  const ruleSubmit = (event) => {
    event.preventDefault();
    saveRule({ ...rule, allowedTime: Number(rule.allowedTime), warningThreshold: Number(rule.warningThreshold) });
    setRule(emptyRule);
  };
  const staffName = (id) => staff.find((member) => member.id === id)?.name || "Unassigned";

  return (
    <AppLayout user={dashboardUser} tabs={tabs} activeTab={tab} onTabChange={setTab} admin>
      {tab === "analytics" && <>
        <PageHeader title="Analytics Dashboard" subtitle="Overview of system performance and metrics" />
        <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Requests" value={requests.length} icon="▤" />
          <StatCard label="Breach Count" value={breached.filter((r) => r.status !== "Resolved").length} icon="!" tone="red" />
          <StatCard label="Avg Resolution Time" value={`${averageHours}h`} icon="◷" tone="green" />
          <StatCard label="Active Staff" value={activeStaff} icon="●" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card"><h2 className="mb-6 text-lg font-semibold">Request Status Distribution</h2><div className="space-y-4">{statuses.map(({ status, count }) => <div key={status}><div className="mb-1 flex justify-between text-sm"><span>{status}</span><b>{count}</b></div><div className="h-3 rounded-full bg-gray-200 dark:bg-slate-700"><div className="h-3 rounded-full bg-blue-500" style={{ width: `${requests.length ? count / requests.length * 100 : 0}%` }} /></div></div>)}</div></section>
          <section className="card"><h2 className="mb-6 text-lg font-semibold">Priority Breakdown</h2><div className="flex h-56 items-end justify-around gap-6 border-b border-gray-200 px-8 dark:border-slate-700">{priorities.map(({ priority, count }, index) => <div key={priority} className="flex h-full flex-1 flex-col justify-end text-center"><span className="mb-2 font-bold">{count}</span><div className={`mx-auto w-full max-w-24 rounded-t ${["bg-red-500", "bg-orange-500", "bg-blue-500"][index]}`} style={{ height: `${Math.max(8, count / Math.max(1, ...priorities.map((item) => item.count)) * 75)}%` }} /><span className="mt-2 text-sm">{priority}</span></div>)}</div></section>
        </div>
      </>}

      {tab === "allRequests" && <>
        <PageHeader title="All Requests" subtitle="View and manage all service requests" />
        <div className="card mb-6 flex flex-wrap items-end gap-4">
          <Filter label="Category" value={filters.category} onChange={(value) => setFilters({ ...filters, category: value })} options={["all", "IT", "Electrical", "Hostel", "Plumbing", "Other"]} />
          <Filter label="SLA Status" value={filters.sla} onChange={(value) => setFilters({ ...filters, sla: value })} options={["all", "Within", "Near Breach", "Breached"]} />
          <Filter label="Staff" value={filters.staff} onChange={(value) => setFilters({ ...filters, staff: value })} options={["all", "unassigned", ...staff.map((member) => member.id)]} labels={{ ...Object.fromEntries(staff.map((member) => [member.id, member.name])), all: "All Staff", unassigned: "Unassigned" }} />
        </div>
        <RequestsTable requests={filtered} staffName={staffName} onView={setSelectedId} />
      </>}

      {tab === "breached" && <>
        <PageHeader title="Breached Requests" subtitle="Manage SLA breached and time-exceeded requests" />
        <div className="mb-6 grid gap-6 sm:grid-cols-2"><StatCard label="Total Breached" value={breached.length} icon="!" tone="red" /><StatCard label="Critical Priority" value={breached.filter((r) => r.priority === "High").length} icon="⚡" tone="orange" /></div>
        <div className="table-wrap"><table className="data-table"><thead><tr>{["Request ID", "Title", "Category", "Priority", "Assigned To", "Time Exceeded"].map((item) => <th key={item}>{item}</th>)}</tr></thead>
          <tbody>{breached.map((request) => <tr key={request.id}><td>{request.reqId}</td><td>{request.title}</td><td>{request.category}</td><td><Badge>{request.priority}</Badge></td><td>{staffName(request.assignedTo)}</td><td>{Math.max(0, Math.floor((Date.now() - new Date(request.deadline)) / 3_600_000))}h exceeded</td></tr>)}</tbody></table></div>
      </>}

      {tab === "slaRules" && <>
        <PageHeader title="SLA Management" subtitle="Configure SLA rules and timeframes" />
        <section className="card mb-6"><h2 className="mb-4 text-lg font-semibold">Current SLA Rules</h2><div className="table-wrap"><table className="data-table"><thead><tr>{["Category", "Priority", "Allowed Time", "Warning Threshold"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{rules.map((item) => <tr key={`${item.category}-${item.priority}`}><td>{item.category}</td><td><Badge>{item.priority}</Badge></td><td>{item.allowedTime} hours</td><td>{item.warningThreshold} hours</td></tr>)}</tbody></table></div></section>
        <form className="card space-y-6" onSubmit={ruleSubmit}><h2 className="text-lg font-semibold">Add/Edit SLA Rule</h2><div className="grid gap-6 sm:grid-cols-2">
          <SelectField label="Category *" value={rule.category} onChange={(value) => setRule({ ...rule, category: value })} options={["IT", "Electrical", "Hostel", "Plumbing", "Other"]} />
          <SelectField label="Priority *" value={rule.priority} onChange={(value) => setRule({ ...rule, priority: value })} options={["High", "Medium", "Low"]} />
          <NumberField label="Allowed Time (hours) *" value={rule.allowedTime} onChange={(value) => setRule({ ...rule, allowedTime: value })} />
          <NumberField label="Warning Threshold (hours) *" value={rule.warningThreshold} onChange={(value) => setRule({ ...rule, warningThreshold: value })} />
        </div><button className="btn-primary">Save Rule</button></form>
      </>}

      {tab === "staffPerformance" && <>
        <PageHeader title="Staff Performance" subtitle="Overview of staff details and performance metrics" />
        <div className="table-wrap"><table className="data-table"><thead><tr>{["Name", "Email", "Mobile", "Total Assigned", "Resolved", "Breached", "Performance"].map((item) => <th key={item}>{item}</th>)}</tr></thead>
          <tbody>{staff.map((member) => {
            const assigned = requests.filter((request) => request.assignedTo === member.id);
            const complete = assigned.filter((request) => request.status === "Resolved").length;
            return <tr key={member.id}><td>{member.name}</td><td>{member.email}</td><td>{member.mobile}</td><td>{assigned.length}</td><td>{complete}</td><td>{assigned.filter((request) => request.slaStatus === "Breached").length}</td><td className="font-semibold">{assigned.length ? Math.round(complete / assigned.length * 100) : 0}%</td></tr>;
          })}</tbody></table></div>
      </>}
      {tab === "profile" && <><PageHeader title="Profile" subtitle="Manage your account information" /><ProfileForm user={dashboardUser} onSave={(changes) => updateUser("admin", changes)} /></>}

      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedId("")}>
        <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto" onClick={(event) => event.stopPropagation()}>
          <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-4 dark:border-slate-700"><h2 className="text-xl font-semibold">Request Details</h2><button onClick={() => setSelectedId("")} className="text-2xl">×</button></div>
          <div className="grid gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-3 dark:bg-slate-900">
            {[["Request ID", selected.reqId], ["Category", selected.category], ["Priority", selected.priority], ["Status", selected.status], ["SLA Status", selected.slaStatus], ["Deadline", new Date(selected.deadline).toLocaleString()]].map(([label, value]) => <div key={label}><p className="text-xs font-semibold uppercase text-gray-500">{label}</p><p className="mt-1">{value}</p></div>)}
          </div>
          <div className="my-5"><h3 className="font-semibold">{selected.title}</h3><p className="mt-2 text-sm text-gray-600 dark:text-slate-300">{selected.description}</p></div>
          <div><label className="label">Assigned Staff</label><select className="field" value={selected.assignedTo || ""} onChange={(event) => updateRequest(selected.id, { assignedTo: event.target.value || null })}><option value="">Unassigned</option>{staff.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select></div>
        </div>
      </div>}
    </AppLayout>
  );
}

function RequestsTable({ requests, staffName, onView }) {
  return <div className="table-wrap"><table className="data-table"><thead><tr>{["Request ID", "Title", "Category", "Priority", "Status", "SLA Status", "Assigned To", "Deadline", "Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{requests.map((request) => <tr key={request.id}><td>{request.reqId}</td><td>{request.title}</td><td>{request.category}</td><td><Badge>{request.priority}</Badge></td><td><Badge>{request.status}</Badge></td><td><Badge>{request.slaStatus}</Badge></td><td>{staffName(request.assignedTo)}</td><td>{new Date(request.deadline).toLocaleDateString()}</td><td><button className="btn-link" onClick={() => onView(request.id)}>View</button></td></tr>)}</tbody></table></div>;
}
function Filter({ label, value, onChange, options, labels = {} }) {
  return <div><label className="label">{label}:</label><select className="field w-auto min-w-44" value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{labels[option] || (option === "all" ? `All ${label}` : option)}</option>)}</select></div>;
}
function SelectField({ label, value, onChange, options }) {
  return <div><label className="label">{label}</label><select className="field" value={value} onChange={(event) => onChange(event.target.value)} required><option value="">Select option</option>{options.map((option) => <option key={option}>{option}</option>)}</select></div>;
}
function NumberField({ label, value, onChange }) {
  return <div><label className="label">{label}</label><input className="field" type="number" min="1" value={value} onChange={(event) => onChange(event.target.value)} required /></div>;
}
