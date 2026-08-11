const features = [
  {
    icon: "speed",
    title: "SLA Tracking",
    text: "Real-time monitoring of response times and resolution benchmarks.",
  },
  {
    icon: "verified_user",
    title: "Accountability",
    text: "Granular audit trails for every stakeholder action.",
  },
  {
    icon: "analytics",
    title: "Analytics & Reporting",
    text: "Automated documentation export for compliance and review cycles.",
  },
];

export default function AuthShell({ children, backTo = "/" }) {
  return (
    <div className="auth-split">
      <section className="left-panel">
        <div className="left-light" />
        <div className="left-decor" />

        <a href="/" className="auth-brand">
          <span className="material-symbols-outlined auth-brand-icon">confirmation_number</span>
          <span>TicketSync</span>
        </a>

        <div className="auth-hero">
          <h1>
            Every complaint raised. Every issue resolved. Every action accounted for.
          </h1>
          {features.map((feature) => (
            <div key={feature.icon} className="feature-point">
              <div className="feature-icon">
                <span className="material-symbols-outlined">{feature.icon}</span>
              </div>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="auth-eyebrow">Institutional Grade Reliability</p>
      </section>

      <section className="right-panel">
        <div className="right-blob-1" />
        <div className="right-blob-2" />

        <a href={backTo} className="auth-back btn btn-secondary">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
          Back to Home
        </a>

        <div className="auth-right-inner">{children}</div>
      </section>
    </div>
  );
}
