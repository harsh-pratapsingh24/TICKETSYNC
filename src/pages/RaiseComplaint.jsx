import { useEffect, useMemo, useRef, useState } from "react";
import "../../global.css";
import {
  getDepartments,
  getSubcategories,
  getIssues,
  getSeverity,
  requiresRoom,
  severityToPriority,
} from "../../issue-config.js";

/* ── Searchable Select component ──────────────────────────────────────────
   Lightweight, dependency-free searchable dropdown (ported from the HTML). */
function SearchableSelect({ placeholder, options, value, disabled, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, []);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (open) {
      setSearch("");
      const t = setTimeout(() => searchRef.current && searchRef.current.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  const matches = useMemo(() => {
    const f = search.trim().toLowerCase();
    return (options || []).filter((o) => o.toLowerCase().includes(f));
  }, [options, search]);

  return (
    <div
      ref={rootRef}
      className={`searchable-select${open ? " open" : ""}${disabled ? " disabled" : ""}`}
    >
      <button
        type="button"
        className="ss-trigger"
        aria-haspopup="listbox"
        onClick={() => (disabled ? null : setOpen((o) => !o))}
      >
        <span className={`ss-value${value ? "" : " ss-placeholder"}`}>
          {value || placeholder}
        </span>
        <span className="material-symbols-outlined ss-caret">expand_more</span>
      </button>
      <div className="ss-panel" role="listbox">
        <div className="ss-search-wrap">
          <span className="material-symbols-outlined ss-search-icon">search</span>
          <input
            ref={searchRef}
            className="ss-search"
            type="text"
            placeholder="Search…"
            autoComplete="off"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="ss-list">
          {matches.length === 0 ? (
            <div className="ss-empty">No matches</div>
          ) : (
            matches.map((o) => (
              <div
                key={o}
                className={`ss-option${o === value ? " selected" : ""}`}
                role="option"
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
              >
                {o}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StepNumber({ n, active }) {
  return (
    <span className={active ? "step-number-active" : "step-number-inactive"} id={`step-num-${n}`}>
      {n}
    </span>
  );
}

export default function RaiseComplaint() {
  const [department, setDepartment] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [issue, setIssue] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [avatar, setAvatar] = useState("?");
  const [logoTitle, setLogoTitle] = useState("Student Portal");
  const [logoSub, setLogoSub] = useState("TicketSync Official");

  const severity = useMemo(
    () => (issue ? getSeverity(department, subcategory, issue) : 0),
    [department, subcategory, issue]
  );
  const subOptions = useMemo(() => (department ? getSubcategories(department) : []), [department]);
  const issueOptions = useMemo(
    () => (department && subcategory ? getIssues(department, subcategory) : []),
    [department, subcategory]
  );

  const needsRoom = useMemo(
    () => Boolean(subcategory) && requiresRoom(department, subcategory),
    [department, subcategory]
  );
  const showSubcategoryStep = Boolean(department);
  const showIssueStep = Boolean(department && subcategory);
  const showRoomStep = showIssueStep && needsRoom;
  const showAttachmentStep = Boolean(issue);

  const isFormValid = useMemo(() => {
    if (!department || !subcategory || !issue) return false;
    if (requiresRoom(department, subcategory)) return roomNo.trim().length > 0;
    return true;
  }, [department, subcategory, issue, roomNo]);

  // Step 1: Wait for TicketSyncDB (Supabase auth) and sync sidebar identity
  useEffect(() => {
    let unsub;
    let isMounted = true;
    (async () => {
      try {
        let attempts = 0;
        while (!window.TicketSyncDB && attempts < 50) {
          await new Promise((r) => setTimeout(r, 100));
          attempts += 1;
        }
        if (!window.TicketSyncDB || !isMounted) return;

        unsub = window.TicketSyncDB.onAuthStateChanged((user) => {
          if (!isMounted) return;
          if (!user) {
            window.location.href = "login.html";
            return;
          }
          const initials = user.name
            ? user.name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()
            : user.email
              ? user.email.substring(0, 2).toUpperCase()
              : "?";
          setAvatar(initials);
          setLogoTitle(user.name || "Student");
          setLogoSub(user.organization || user.email || "TicketSync");
        });
      } catch (e) {
        console.warn("Failed to load auth module:", e);
      }
    })();
    return () => {
      isMounted = false;
      if (typeof unsub === "function") unsub();
    };
  }, []);

  const handleDepartment = (dept) => {
    setDepartment(dept);
    setSubcategory("");
    setIssue("");
  };

  const handleSubcategory = (sub) => {
    setSubcategory(sub);
    setIssue("");
  };

  const handleIssue = (val) => setIssue(val);

  const handleAttachment = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) {
      setAttachmentName("");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("Image is too large. Maximum size is 10 MB.");
      e.target.value = "";
      setAttachmentName("");
      return;
    }
    setAttachmentName(file.name);
  };

  const handleLogout = async (e) => {
    e.preventDefault();
    if (window.TicketSyncDB) await window.TicketSyncDB.signOut();
    window.location.href = "login.html";
  };

  const submitComplaint = async () => {
    if (!isFormValid) {
      alert("Please complete all required selections before submitting.");
      return;
    }
    if (!window.TicketSyncDB || typeof window.TicketSyncDB.createTicket !== "function") {
      alert("The app is still loading. Please wait a moment and try again.");
      return;
    }

    const effectiveRoom = requiresRoom(department, subcategory) ? roomNo.trim() : "";
    const priority = severityToPriority(severity);
    const title = `${subcategory} - ${issue}`;
    const description = [
      `Department: ${department}`,
      `Subcategory: ${subcategory}`,
      `Specific Issue: ${issue}`,
      effectiveRoom ? `Room / Location: ${effectiveRoom}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    setSubmitting(true);
    try {
      const ticket = await window.TicketSyncDB.createTicket(
        title,
        department,
        subcategory,
        description,
        {
          priority,
          severity,
          specificIssue: issue,
          roomNo: effectiveRoom,
        }
      );
      const params = new URLSearchParams({
        ticketId: ticket.ticketId,
        docId: ticket.id,
        category: ticket.category,
        eta: ticket.etaHours,
        priority: ticket.priority,
      });
      window.location.href = `complaint-success.html?${params.toString()}`;
    } catch (err) {
      console.error("Ticket submission failed:", err);
      alert("Failed to submit ticket: " + (err?.message || err));
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Mesh Background */}
      <div className="bg-mesh">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      {/* Sidebar */}
      <aside className="layout-sidebar glass-sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              confirmation_number
            </span>
          </div>
          <div>
            <div className="sidebar-logo-title">{logoTitle}</div>
            <div className="sidebar-logo-sub">{logoSub}</div>
          </div>
        </div>
        <a href="raise-complaint.html" className="btn-new-ticket">
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add_circle</span> New Ticket
        </a>
        <nav className="sidebar-nav">
          <a href="dashboard.html" className="nav-item"><span className="material-symbols-outlined">dashboard</span>Dashboard</a>
          <a href="my-tickets.html" className="nav-item"><span className="material-symbols-outlined">confirmation_number</span>My Tickets</a>
          <a href="raise-complaint.html" className="nav-item active"><span className="material-symbols-outlined">add_circle</span>Raise Complaint</a>
          <a href="notifications.html" className="nav-item"><span className="material-symbols-outlined">notifications</span>Notifications</a>
          <a href="settings.html" className="nav-item"><span className="material-symbols-outlined">settings</span>Settings</a>
        </nav>
        <div className="sidebar-footer">
          <a href="#" className="nav-item" id="logout-btn" onClick={handleLogout}><span className="material-symbols-outlined">logout</span>Logout</a>
          <a href="#" className="nav-item"><span className="material-symbols-outlined">contact_support</span>Help</a>
        </div>
      </aside>

      {/* Header */}
      <header className="layout-header glass-header">
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span className="header-brand">Raise Complaint</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <a href="dashboard.html" className="btn btn-secondary btn-sm" style={{ gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span> Dashboard
          </a>
          <a href="notifications.html" className="header-icon-btn" style={{ textDecoration: "none", position: "relative" }}><span className="material-symbols-outlined">notifications</span><span className="notif-dot"></span></a>
          <a href="settings.html?tab=account" style={{ textDecoration: "none", display: "block" }} title="My Account">
            <div
              className="avatar"
              id="header-avatar"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "white", background: "var(--primary)" }}
            >
              {avatar}
            </div>
          </a>
        </div>
      </header>

      <main className="layout-main">
        <div className="page-content" style={{ maxWidth: 960 }}>

          {/* Page Heading */}
          <div style={{ marginBottom: 32 }}>
            <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--on-surface)", marginBottom: 8 }}>Raise a Complaint</h1>
            <p style={{ fontSize: 14, color: "var(--on-surface-variant)", lineHeight: 1.6 }}>Your complaint will be automatically routed to the concerned department for swift resolution.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>

            {/* ── Main Form ── */}
            <div className="glass-card" style={{ borderRadius: 28, padding: 32 }}>

              {/* Step 1: Department */}
              <div className="step-block reveal-step" style={{ marginBottom: 32 }}>
                <div className="step-connector-line"></div>
                <div className="step-line">
                  <StepNumber n={1} active={true} />
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>Department</h3>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="dd-department">Select Department</label>
                  <SearchableSelect
                    placeholder="Choose a department"
                    options={getDepartments()}
                    value={department}
                    disabled={false}
                    onChange={handleDepartment}
                  />
                </div>
              </div>

              {/* Step 2: Subcategory */}
              {showSubcategoryStep && (
              <div className="step-block reveal-step" style={{ marginBottom: 32 }}>
                <div className="step-connector-line"></div>
                <div className="step-line">
                  <StepNumber n={2} active={Boolean(department)} />
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>Subcategory</h3>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="dd-subcategory">Select Subcategory</label>
                  <SearchableSelect
                    placeholder="Choose a subcategory"
                    options={subOptions}
                    value={subcategory}
                    disabled={!department}
                    onChange={handleSubcategory}
                  />
                </div>
              </div>
              )}

              {/* Step 3: Specific Issue */}
              {showIssueStep && (
              <div className="step-block reveal-step" style={{ marginBottom: 32 }}>
                <div className="step-connector-line"></div>
                <div className="step-line">
                  <StepNumber n={3} active={Boolean(subcategory)} />
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>Specific Issue</h3>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="dd-issue">Select Specific Issue</label>
                  <SearchableSelect
                    placeholder="Choose a specific issue"
                    options={issueOptions}
                    value={issue}
                    disabled={!subcategory}
                    onChange={handleIssue}
                  />
                </div>
              </div>
              )}

              {/* Step 4: Room / Location (conditional) */}
              {showRoomStep && (
              <div className="step-block reveal-step" style={{ marginBottom: 32 }} id="room-step">
                <div className="step-connector-line"></div>
                <div className="step-line">
                  <StepNumber n={4} active={needsRoom} />
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>Room / Location No.</h3>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="room-no">Room / Location Number</label>
                  <input
                    className="form-input"
                    id="room-no"
                    type="text"
                    maxLength={30}
                    placeholder="e.g. Block A - Room 402"
                    value={roomNo}
                    onChange={(e) => setRoomNo(e.target.value)}
                  />
                </div>
              </div>
              )}

              {/* Step 5: Attachment (optional) */}
              {showAttachmentStep && (
              <div className="step-block reveal-step">
                <div className="step-line">
                  <StepNumber n={5} active={Boolean(issue)} />
                  <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                    Photo <span style={{ fontWeight: 500, color: "var(--on-surface-variant)", fontSize: 13 }}>(Optional)</span>
                  </h3>
                </div>
                <label className="upload-zone" htmlFor="attachment-input" style={{ cursor: "pointer" }}>
                  <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--on-surface-variant)" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 28 }}>upload_file</span>
                  </div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, color: "var(--on-surface)" }} id="upload-text">
                      {attachmentName || "Click to upload or drag and drop"}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--on-surface-variant)", marginTop: 4 }}>One image (Max 10 MB)</p>
                  </div>
                  <input id="attachment-input" type="file" accept="image/*" style={{ display: "none" }} onChange={handleAttachment} />
                </label>
              </div>
              )}

              {/* Footer Actions */}
              {isFormValid && (
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.3)", paddingTop: 24, marginTop: 32, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <a href="dashboard.html" className="btn btn-ghost">Cancel &amp; Discard</a>
                <button
                  id="submit-btn"
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: "14px 28px", fontSize: 15, gap: 8, opacity: isFormValid && !submitting ? "" : 0.6, pointerEvents: isFormValid && !submitting ? "" : "none" }}
                  onClick={submitComplaint}
                  disabled={!isFormValid || submitting}
                >
                  {submitting ? "Submitting…" : "Submit Complaint"}
                  {!submitting && <span className="material-symbols-outlined" style={{ fontSize: 18 }}>send</span>}
                </button>
              </div>
              )}
            </div>

            {/* ── Side Info Column ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16, position: "sticky", top: 88 }}>

              {/* Priority Card (hidden until the ticket is submitted) */}
              <div className="glass-card" id="priority-card" style={{ borderRadius: 20, padding: 20, display: "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className="text-label-caps" style={{ color: "var(--on-surface-variant)" }}>Priority</span>
                  <div style={{ position: "relative" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--outline)", cursor: "help" }}>help</span>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span id="priority-dot" style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--outline)", display: "inline-block" }}></span>
                  <span id="priority-value" style={{ fontSize: 20, fontWeight: 700, color: "var(--on-surface-variant)" }}>—</span>
                </div>
                <p id="priority-note" style={{ fontSize: 12, color: "var(--on-surface-variant)", fontStyle: "italic", marginTop: 6 }}>Auto-calculated from the selected issue.</p>
              </div>

              {/* Info Card */}
              <div className="glass-card" style={{ borderRadius: 20, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className="text-label-caps" style={{ color: "var(--on-surface-variant)" }}>Resolution</span>
                  <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--primary)" }}>schedule</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--on-surface-variant)", lineHeight: 1.6 }}>
                  Priority and the expected resolution time are assigned automatically once your ticket is submitted.
                </p>
              </div>

              {/* Quick Tips */}
              <div style={{ background: "rgba(0,63,177,0.05)", border: "1px solid rgba(0,63,177,0.12)", borderRadius: 20, padding: 20, backdropFilter: "blur(8px)" }}>
                <h4 style={{ fontSize: 15, fontWeight: 700, color: "var(--primary)", marginBottom: 12 }}>Quick Tips</h4>
                <ul style={{ display: "flex", flexDirection: "column", gap: 10, listStyle: "none" }}>
                  <li style={{ display: "flex", gap: 8, fontSize: 13, color: "var(--on-surface-variant)" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--primary)", flexShrink: 0, marginTop: 1 }}>check_circle</span>
                    Attach clear photos of the damage.
                  </li>
                  <li style={{ display: "flex", gap: 8, fontSize: 13, color: "var(--on-surface-variant)" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--primary)", flexShrink: 0, marginTop: 1 }}>check_circle</span>
                    Double-check your room number.
                  </li>
                  <li style={{ display: "flex", gap: 8, fontSize: 13, color: "var(--on-surface-variant)" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--primary)", flexShrink: 0, marginTop: 1 }}>check_circle</span>
                    Be specific about time it started.
                  </li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Component-scoped styles (ported from the HTML page) */}
      <style>{`
        .step-block { position: relative; padding-left: 0; }
        .reveal-step { animation: stepReveal 180ms ease both; }
        .step-line { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
        .step-connector-line { display: none; }
        .step-block:last-child .step-connector-line { display: none; }

        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes stepReveal {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ── Searchable Select ── */
        .searchable-select { position: relative; width: 100%; }
        .ss-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(0,63,177,0.18);
          background: rgba(255,255,255,0.55);
          backdrop-filter: blur(6px);
          font-size: 14px;
          font-weight: 500;
          color: var(--on-surface);
          cursor: pointer;
          transition: border-color .15s, box-shadow .15s, background .15s;
          text-align: left;
        }
        .ss-trigger:hover { border-color: var(--primary); }
        .searchable-select.open .ss-trigger {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(0,63,177,0.12);
        }
        .searchable-select.disabled .ss-trigger {
          opacity: 0.5;
          cursor: not-allowed;
          background: rgba(0,0,0,0.03);
        }
        .ss-value { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ss-placeholder { color: var(--on-surface-variant); font-weight: 400; }
        .ss-caret {
          font-size: 20px;
          color: var(--on-surface-variant);
          transition: transform .15s;
          flex-shrink: 0;
        }
        .searchable-select.open .ss-caret { transform: rotate(180deg); }
        .ss-panel {
          position: static;
          margin-top: 8px;
          width: 100%;
          z-index: 50;
          display: none;
          flex-direction: column;
          background: #ffffff;
          backdrop-filter: blur(16px);
          border: 1px solid rgba(0,63,177,0.15);
          border-radius: 14px;
          box-shadow: 0 12px 32px rgba(0,20,60,0.18);
          overflow: hidden;
        }
        .searchable-select.open .ss-panel { display: flex; }
        .ss-search-wrap {
          position: relative;
          padding: 10px 10px 6px;
          border-bottom: 1px solid rgba(0,0,0,0.08);
          background: #f8fafc;
        }
        .ss-search-icon {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 18px;
          color: var(--on-surface-variant);
        }
        .ss-search {
          width: 100%;
          padding: 8px 10px 8px 34px;
          border-radius: 9px;
          border: 1px solid rgba(0,0,0,0.1);
          background: #ffffff;
          font-size: 13px;
          color: var(--on-surface);
          outline: none;
        }
        .ss-search::placeholder { color: var(--on-surface-variant); }
        .ss-search:focus { border-color: var(--primary); }
        .ss-list { max-height: 220px; overflow-y: auto; padding: 6px; background: #ffffff; }
        .ss-option {
          padding: 9px 12px;
          border-radius: 9px;
          font-size: 14px;
          color: var(--on-surface);
          cursor: pointer;
          transition: background .12s;
        }
        .ss-option:hover { background: rgba(0,63,177,0.08); }
        .ss-option.selected {
          background: rgba(0,63,177,0.12);
          color: var(--primary);
          font-weight: 600;
        }
        .ss-empty {
          padding: 14px;
          text-align: center;
          font-size: 13px;
          color: var(--on-surface-variant);
        }
        html.dark .step-connector-line { background: rgba(255,255,255,0.12); }
        html.dark .ss-trigger {
          background: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.14);
          color: var(--on-surface);
        }
        html.dark .searchable-select.disabled .ss-trigger { background: rgba(255,255,255,0.03); }
        html.dark .ss-panel { background: #14161e; border-color: rgba(255,255,255,0.1); }
        html.dark .ss-search-wrap { background: rgba(255,255,255,0.04); border-bottom-color: rgba(255,255,255,0.08); }
        html.dark .ss-search { background: rgba(255,255,255,0.06); color: var(--on-surface); border-color: rgba(255,255,255,0.12); }
        html.dark .ss-list { background: #14161e; }
        html.dark .ss-option { color: var(--on-surface); }
        html.dark .ss-option:hover { background: rgba(255,255,255,0.08); }
        html.dark .ss-option.selected { background: rgba(99,140,255,0.2); color: #93b4ff; }
      `}</style>
    </>
  );
}
