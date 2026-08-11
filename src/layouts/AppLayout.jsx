import Navbar from "../components/Navbar";
import Tabs from "../components/Tabs";

export default function AppLayout({ user, tabs, activeTab, onTabChange, admin, children }) {
  return (
    <div className="min-h-screen">
      <Navbar user={user} admin={admin} />
      <Tabs tabs={tabs} activeTab={activeTab} onChange={onTabChange} />
      <main className="container-shell py-8">{children}</main>
    </div>
  );
}

